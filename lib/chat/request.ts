import { isIP } from "node:net";
import { z } from "zod";
import { locales, type Locale } from "@/content/types";
import { MAX_HISTORY_LENGTH, MAX_MESSAGE_LENGTH, MAX_QUESTIONS } from "./limits";

/** Why a request can't be answered. `content/chat.ts` has the words for each. */
const reasons = ["unreadable", "empty", "questionTooLong", "chatTooLong"] as const;
export type InvalidReason = (typeof reasons)[number];
const because = (reason: InvalidReason) => reason;

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1, because("empty")),
});

const messagesSchema = z
  .array(messageSchema)
  .min(1, because("empty"))
  .max(MAX_QUESTIONS * 2 - 1, because("chatTooLong"))
  // Visitor and assistant take turns, and the visitor has the last word. A chat
  // that ended with the assistant would put words in its mouth.
  .refine(
    (messages) =>
      messages.length % 2 === 1 && messages.every(({ role }, index) => role === (index % 2 ? "assistant" : "user")),
  )
  .refine(
    (messages) => messages.every(({ role, content }) => role !== "user" || content.length <= MAX_MESSAGE_LENGTH),
    because("questionTooLong"),
  )
  .refine(
    (messages) => messages.reduce((total, { content }) => total + content.length, 0) <= MAX_HISTORY_LENGTH,
    because("chatTooLong"),
  );

const chatSchema = z.object({ locale: z.enum(locales), messages: messagesSchema });

export type ChatMessage = z.infer<typeof messageSchema>;
export type ChatRequest = z.infer<typeof chatSchema>;

/** Checks the body of a chat request. */
export function parseChatRequest(
  body: unknown,
): ({ ok: true } & ChatRequest) | { ok: false; reason: InvalidReason } {
  const result = chatSchema.safeParse(body);
  if (result.success) return { ok: true, ...result.data };
  // Anything Zod worded itself is a request our own page wouldn't send.
  const message = result.error.issues[0]?.message;
  return { ok: false, reason: reasons.find((reason) => reason === message) ?? "unreadable" };
}

/** The language to explain a failure in, also when the rest of the body is no good. */
export function localeOf(body: unknown): Locale {
  const result = z.object({ locale: z.enum(locales) }).safeParse(body);
  return result.success ? result.data.locale : "en";
}

/**
 * Whether a page of this site sent the request. Browsers always set `Origin` on
 * a POST and pages can't change it, so other sites can't use the assistant from
 * their visitors' browsers. A script can still forge it; the rate limits are for that.
 */
export function isSameOrigin(headers: Headers): boolean {
  const origin = headers.get("origin");
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  if (!origin || !host || !URL.canParse(origin)) return false;
  return new URL(origin).host === host;
}

/** Home and phone connections get a whole IPv6 /64, so only that half tells visitors apart. */
function withoutIPv6Host(address: string): string {
  const url = `http://[${address}]`;
  if (isIP(address) !== 6 || !URL.canParse(url)) return address;
  // The URL parser writes the address in its short form: lower case, with one "::" at most.
  const [start, end = ""] = new URL(url).hostname.slice(1, -1).split("::");
  const [head, tail] = [start, end].map((groups) => groups.split(":").filter(Boolean));
  const zeros = Array<string>(8 - head.length - tail.length).fill("0");
  return `${[...head, ...zeros, ...tail].slice(0, 4).join(":")}::/64`;
}

/**
 * The address to count a visitor's questions under. Vercel sets these headers
 * itself, so a visitor can't choose them. That stops being true if a proxy such
 * as Cloudflare is ever put in front of the site: they would then hold its address.
 */
export function getVisitorId(headers: Headers): string {
  const address = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim();
  return address ? withoutIPv6Host(address) : "unknown";
}
