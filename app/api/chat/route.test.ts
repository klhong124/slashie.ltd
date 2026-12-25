import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from "bun:test";
import { chatCopy, fill } from "@/content/chat";
import type { Locale } from "@/content/types";
import { MAX_MESSAGE_LENGTH, RATE_LIMITS } from "@/lib/chat/limits";
import { buildSystemPrompt } from "@/lib/chat/system-prompt";
import { POST } from "./route";

const { errors, endings } = chatCopy.en;
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
let visitors = 0;
let log: ReturnType<typeof spyOn>;

type AskOptions = { body?: unknown; locale?: Locale; visitor?: string; headers?: Record<string, string>; signal?: AbortSignal };

/** A question from a visitor nobody has seen before, unless told otherwise. */
function ask({ body, locale = "en", visitor = `visitor-${visitors++}`, headers, signal }: AskOptions = {}) {
  return POST(
    new Request("https://www.slashie.ltd/api/chat", {
      method: "POST",
      headers: { host: "www.slashie.ltd", origin: "https://www.slashie.ltd", "x-real-ip": visitor, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body ?? { locale, messages: [{ role: "user", content: "Hi" }] }),
      signal,
    }),
  );
}

const say = (...texts: string[]) =>
  texts.map((text) => ({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text } }));
const stop = (stop_reason: string) => [
  { type: "message_delta", delta: { stop_reason }, usage: { output_tokens: 1 } },
  { type: "message_stop" },
];

/** Puts a stand-in for the Claude API behind the SDK. */
function claude(answer: { type: string }[] | { status: number }) {
  const api = mock<(url: string, init: RequestInit) => Promise<Response>>(async () => {
    if (!Array.isArray(answer)) return Response.json({ type: "error", error: { type: "x", message: "x" } }, answer);
    const events = answer.map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
    return new Response(events.join(""), { headers: { "content-type": "text/event-stream" } });
  });
  globalThis.fetch = api as unknown as typeof fetch;
  return api;
}

beforeEach(() => {
  process.env.ANTHROPIC_API_KEY = "test-key";
  delete process.env.ANTHROPIC_MODEL;
  log = spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  process.env = { ...originalEnv };
  log.mockRestore();
});

describe("a reply", () => {
  test("streams through as plain text", async () => {
    claude([...say("Hello", " 你好"), ...stop("end_turn")]);
    const response = await ask();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(await response.text()).toBe("Hello 你好");
  });

  test("asks Claude Haiku 5.5 with the site content and only what it supports", async () => {
    const api = claude([...say("Hello"), ...stop("end_turn")]);
    await (await ask({ locale: "zh-hk" })).text();

    const [url, init] = api.mock.calls[0];
    expect(String(url)).toBe("https://api.anthropic.com/v1/messages");
    const body = JSON.parse(String(init.body));
    expect(Object.keys(body).sort()).toEqual(["max_tokens", "messages", "model", "stream", "system"]);
    expect(body.model).toBe("claude-haiku-5-5");
    expect(body.max_tokens).toBeLessThanOrEqual(2_048);
    expect(body.system[0]).toEqual({ type: "text", text: buildSystemPrompt(), cache_control: { type: "ephemeral" } });
    expect(body.system[1].text).toContain("Traditional Chinese version of the site");
    expect(body.messages).toEqual([{ role: "user", content: "Hi" }]);
  });

  test("comes from ANTHROPIC_MODEL when that is set", async () => {
    process.env.ANTHROPIC_MODEL = "claude-sonnet-5-6";
    const api = claude([...say("Hello"), ...stop("end_turn")]);
    await (await ask()).text();
    expect(JSON.parse(String(api.mock.calls[0][1].body)).model).toBe("claude-sonnet-5-6");
  });

  test("explains itself when it was declined, empty or cut short", async () => {
    const reply = async (events: { type: string }[], locale?: Locale) => {
      claude(events);
      return (await ask({ locale })).text();
    };
    expect(await reply(stop("refusal"))).toBe(endings.refused);
    expect(await reply(stop("refusal"), "zh-hk")).toBe(chatCopy["zh-hk"].endings.refused);
    expect(await reply(stop("end_turn"))).toBe(endings.empty);
    expect(await reply([...say("So"), ...stop("max_tokens")])).toBe(`So\n\n${endings.cutShort}`);
  });

  test("breaks off rather than pass for finished when the connection to Claude drops", async () => {
    claude(say("Half an ans"));
    const response = await ask();
    expect(response.text()).rejects.toThrow();
  });
});

describe("a question it can't take", () => {
  const failure = async (response: Response) => ({ status: response.status, ...(await response.json()).error });

  test("gets a 400 in the visitor's language", async () => {
    const api = claude([]);
    const tooLong = [{ role: "user", content: "a".repeat(MAX_MESSAGE_LENGTH + 1) }];
    expect(await failure(await ask({ body: "not JSON" }))).toEqual({
      status: 400,
      code: "invalid_request",
      message: errors.unreadable,
    });
    expect(await failure(await ask({ body: { locale: "zh-hk", messages: tooLong } }))).toMatchObject({
      status: 400,
      message: fill(chatCopy["zh-hk"].errors.questionTooLong, { max: MAX_MESSAGE_LENGTH }),
    });
    expect(api).not.toHaveBeenCalled();
  });

  test("gets a 403 from another site", async () => {
    const api = claude([]);
    const response = await ask({ headers: { origin: "https://example.com" } });
    expect(await failure(response)).toMatchObject({ status: 403, code: "forbidden", message: errors.forbidden });
    expect(api).not.toHaveBeenCalled();
  });

  test("gets a 429 when the visitor asks too fast, and others don't", async () => {
    const api = claude([...say("Hello"), ...stop("end_turn")]);
    for (let question = 0; question < RATE_LIMITS.perMinute; question++) {
      expect((await ask({ visitor: "keen" })).status).toBe(200);
    }
    const response = await ask({ visitor: "keen" });
    const seconds = Number(response.headers.get("retry-after"));
    expect(seconds).toBeGreaterThan(0);
    expect(await failure(response)).toEqual({ status: 429, code: "rate_limited", message: fill(errors.tooFast, { seconds }) });
    expect(api).toHaveBeenCalledTimes(RATE_LIMITS.perMinute);
    expect((await ask({ visitor: "patient" })).status).toBe(200);
  });

  test("counts unreadable questions too", async () => {
    claude([]);
    for (let question = 0; question < RATE_LIMITS.perMinute; question++) await ask({ body: "{", visitor: "broken" });
    expect((await ask({ body: "{", visitor: "broken" })).status).toBe(429);
  });
});

describe("without a working Claude", () => {
  test("a missing key names itself in development only", async () => {
    const api = claude([]);
    process.env.ANTHROPIC_API_KEY = " ";
    const env = process.env as Record<string, string | undefined>;

    env.NODE_ENV = "development";
    const local = await ask({ locale: "zh-hk" });
    expect(local.status).toBe(503);
    expect((await local.json()).error).toEqual({ code: "not_configured", message: chatCopy["zh-hk"].errors.noKey });

    env.NODE_ENV = "production";
    expect((await (await ask()).json()).error).toEqual({ code: "not_configured", message: errors.unavailable });
    expect(api).not.toHaveBeenCalled();
  });

  test("a busy or broken Claude gets a plain apology, without its details", async () => {
    claude({ status: 400 });
    const broken = await ask();
    expect(broken.status).toBe(503);
    expect((await broken.json()).error).toEqual({ code: "unavailable", message: errors.unavailable });

    claude({ status: 529 });
    expect((await (await ask()).json()).error).toEqual({ code: "busy", message: errors.busy });
  });

  test("the log never has a visitor's message in it", async () => {
    claude({ status: 400 });
    await ask({ body: { locale: "en", messages: [{ role: "user", content: "my secret" }] } });
    expect(log).toHaveBeenCalled();
    expect(JSON.stringify(log.mock.calls)).not.toContain("my secret");
  });
});

test("a visitor who leaves stops the reply upstream", async () => {
  let upstream: AbortSignal | null | undefined;
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    upstream = init.signal;
    const first = `event: content_block_delta\ndata: ${JSON.stringify(say("Hello")[0])}\n\n`;
    const body = new ReadableStream({ start: (controller) => controller.enqueue(new TextEncoder().encode(first)) });
    return new Response(body, { headers: { "content-type": "text/event-stream" } });
  }) as unknown as typeof fetch;

  const reader = (await ask()).body!.getReader();
  await reader.read();
  expect(upstream?.aborted).toBe(false);
  await reader.cancel();
  expect(upstream?.aborted).toBe(true);
});
