import Anthropic from "@anthropic-ai/sdk";
import type { MessageStreamEvent, StopReason } from "@anthropic-ai/sdk/resources/messages";
import { chatCopy, fill, type ChatCopy } from "@/content/chat";
import { MAX_MESSAGE_LENGTH, RATE_LIMITS } from "@/lib/chat/limits";
import { createRateLimiter } from "@/lib/chat/rate-limit";
import { getVisitorId, isSameOrigin, localeOf, parseChatRequest } from "@/lib/chat/request";
import { buildSystemPrompt, siteLanguageNote } from "@/lib/chat/system-prompt";

/** Seconds before Vercel cuts a reply off. Most take a few. */
export const maxDuration = 60;

const DEFAULT_MODEL = "claude-haiku-5-5";

/** Room for a short answer and for the thinking before it, which counts too. */
const MAX_TOKENS = 2_048;

const limiter = createRateLimiter(RATE_LIMITS);

/** The copy can't change while the server runs, so this is built once. */
const systemPrompt = buildSystemPrompt();

/** Errors are JSON with a message for the visitor. A reply is plain text, so the status tells them apart. */
function fail(status: number, code: string, message: string, headers?: Record<string, string>) {
  return Response.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

/** The text of Claude's reply as it arrives, ending with a line of explanation if it was cut short. */
async function* readReply(
  events: AsyncIterable<MessageStreamEvent>,
  endings: ChatCopy["endings"],
): AsyncGenerator<string> {
  let answered = false;
  let stopReason: StopReason | null = null;

  for await (const event of events) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      answered ||= event.delta.text.trim() !== "";
      yield event.delta.text;
    } else if (event.type === "message_delta") {
      stopReason = event.delta.stop_reason;
    }
  }

  if (!stopReason) throw new Error("The reply ended early.");
  const gap = answered ? "\n\n" : "";
  if (stopReason === "refusal") yield `${gap}${endings.refused}`;
  else if (!answered) yield endings.empty;
  else if (stopReason === "max_tokens") yield `${gap}${endings.cutShort}`;
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const { errors, endings } = chatCopy[localeOf(body)];

  if (!isSameOrigin(request.headers)) return fail(403, "forbidden", errors.forbidden);

  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY is not set, so the chat assistant can't answer.");
    const isLocal = process.env.NODE_ENV === "development";
    return fail(503, "not_configured", isLocal ? errors.noKey : errors.unavailable);
  }

  const limit = limiter.check(getVisitorId(request.headers));
  if (!limit.ok) {
    const message = limit.period === "minute" ? fill(errors.tooFast, { seconds: limit.retryAfter }) : errors.dailyLimit;
    return fail(429, "rate_limited", message, { "Retry-After": String(limit.retryAfter) });
  }

  const chat = parseChatRequest(body);
  if (!chat.ok) return fail(400, "invalid_request", fill(errors[chat.reason], { max: MAX_MESSAGE_LENGTH }));

  try {
    // The timeout covers the wait for the first byte. `maxDuration` covers the rest.
    const anthropic = new Anthropic({ apiKey, maxRetries: 1, timeout: 20_000 });
    // No sampling parameters, thinking budget or effort: the current models reject
    // some of them, and leaving them out lets ANTHROPIC_MODEL name any model.
    const events = await anthropic.messages.create(
      {
        model: process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL,
        max_tokens: MAX_TOKENS,
        system: [
          // The same for everyone, so all but the first question read it from the cache.
          { type: "text", text: systemPrompt, cache_control: { type: "ephemeral" } },
          { type: "text", text: siteLanguageNote(chat.locale) },
        ],
        messages: chat.messages,
        stream: true,
      },
      { signal: request.signal },
    );

    const reply = readReply(events, endings);
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async pull(controller) {
        try {
          const { done, value } = await reply.next();
          if (done) controller.close();
          else controller.enqueue(encoder.encode(value));
        } catch (error) {
          if (!request.signal.aborted) logFailure(error);
          controller.error(error);
        }
      },
      // The visitor closed the page or started a new chat, so stop paying for the reply.
      cancel: () => events.controller.abort(),
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (!request.signal.aborted) logFailure(error);
    const status = error instanceof Anthropic.APIError ? error.status : undefined;
    return status === 429 || status === 529
      ? fail(503, "busy", errors.busy)
      : fail(503, "unavailable", errors.unavailable);
  }
}

/** Says what broke. Visitors' messages are never logged. */
function logFailure(error: unknown) {
  if (error instanceof Anthropic.APIError) {
    console.error(`The chat got an error from Claude (request ${error.requestID ?? "unknown"}): ${error.message}`);
  } else {
    console.error("The chat couldn't answer:", error);
  }
}
