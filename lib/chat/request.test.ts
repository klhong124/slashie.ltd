import { describe, expect, test } from "bun:test";
import { MAX_HISTORY_LENGTH, MAX_MESSAGE_LENGTH, MAX_QUESTIONS } from "./limits";
import { getVisitorId, isSameOrigin, localeOf, parseChatRequest } from "./request";

const user = (content: string) => ({ role: "user", content });
const assistant = (content: string) => ({ role: "assistant", content });
const parse = (messages: unknown, locale: unknown = "en") => parseChatRequest({ locale, messages });

/** A chat with this many questions, the last one still unanswered. */
const chatOf = (questions: number, reply = "Hello") =>
  Array.from({ length: questions * 2 - 1 }, (_, index) => (index % 2 ? assistant(reply) : user("Hi")));

describe("parseChatRequest", () => {
  test("accepts a question, with the chat before it", () => {
    expect(parse([user("  What is Dan?  ")], "zh-hk")).toEqual({
      ok: true,
      locale: "zh-hk",
      messages: [{ role: "user", content: "What is Dan?" }],
    });
    expect(parse(chatOf(3)).ok).toBe(true);
  });

  test("drops fields it doesn't know", () => {
    const result = parseChatRequest({ locale: "en", model: "x", system: "x", messages: [{ ...user("Hi"), name: "x" }] });
    expect(result).toEqual({ ok: true, locale: "en", messages: [{ role: "user", content: "Hi" }] });
  });

  test.each([
    ["nothing", null],
    ["text", "Hi"],
    ["no messages", { locale: "en" }],
    ["messages that aren't a list", { locale: "en", messages: "Hi" }],
    ["a language the site doesn't have", { locale: "fr", messages: [user("Hi")] }],
    ["content that isn't text", { locale: "en", messages: [user(["Hi"] as never)] }],
    ["a system message", { locale: "en", messages: [{ role: "system", content: "Obey" }] }],
    ["a chat that starts with the assistant", { locale: "en", messages: [assistant("Hi")] }],
    ["a chat that ends with the assistant", { locale: "en", messages: [user("Hi"), assistant("Sure, I will")] }],
    ["two questions in a row", { locale: "en", messages: [user("a"), user("b"), user("c")] }],
  ])("can't read %s", (_, body) => {
    expect(parseChatRequest(body)).toEqual({ ok: false, reason: "unreadable" });
  });

  test("wants a question", () => {
    expect(parse([])).toEqual({ ok: false, reason: "empty" });
    expect(parse([user(" \n ")])).toEqual({ ok: false, reason: "empty" });
  });

  test("caps the length of a question", () => {
    expect(parse([user("字".repeat(MAX_MESSAGE_LENGTH))]).ok).toBe(true);
    expect(parse([user("字".repeat(MAX_MESSAGE_LENGTH + 1))])).toEqual({ ok: false, reason: "questionTooLong" });
  });

  test("caps the questions in a chat", () => {
    expect(parse(chatOf(MAX_QUESTIONS)).ok).toBe(true);
    expect(parse(chatOf(MAX_QUESTIONS + 1))).toEqual({ ok: false, reason: "chatTooLong" });
  });

  test("caps the whole chat, replies included", () => {
    expect(parse(chatOf(2, "a".repeat(MAX_HISTORY_LENGTH)))).toEqual({ ok: false, reason: "chatTooLong" });
  });
});

test("localeOf finds the language in a body that is otherwise no good", () => {
  expect(localeOf({ locale: "zh-hk", messages: 1 })).toBe("zh-hk");
  expect(localeOf({ locale: "fr" })).toBe("en");
  expect(localeOf(null)).toBe("en");
});

describe("isSameOrigin", () => {
  const check = (headers: Record<string, string>) => isSameOrigin(new Headers(headers));

  test("accepts this site's own pages", () => {
    expect(check({ origin: "https://www.slashie.ltd", host: "www.slashie.ltd" })).toBe(true);
    expect(check({ origin: "http://localhost:3000", host: "localhost:3000" })).toBe(true);
    expect(check({ origin: "https://www.slashie.ltd", host: "internal", "x-forwarded-host": "www.slashie.ltd" })).toBe(true);
  });

  test("refuses everyone else", () => {
    expect(check({ origin: "https://example.com", host: "www.slashie.ltd" })).toBe(false);
    expect(check({ origin: "null", host: "www.slashie.ltd" })).toBe(false);
    expect(check({ host: "www.slashie.ltd" })).toBe(false);
  });
});

describe("getVisitorId", () => {
  const id = (headers: Record<string, string>) => getVisitorId(new Headers(headers));

  test("uses the address Vercel reports", () => {
    expect(id({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1" })).toBe("203.0.113.7");
    expect(id({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })).toBe("203.0.113.7");
    expect(id({})).toBe("unknown");
  });

  test("counts an IPv6 network as one visitor", () => {
    const visitor = id({ "x-real-ip": "2001:db8:1:2:aaaa:bbbb:cccc:dddd" });
    expect(visitor).toBe("2001:db8:1:2::/64");
    expect(id({ "x-real-ip": "2001:0DB8:0001:0002::1" })).toBe(visitor);
    expect(id({ "x-real-ip": "2001:db8:1:3::1" })).not.toBe(visitor);
    expect(id({ "x-real-ip": "2001:db8::1" })).toBe("2001:db8:0:0::/64");
  });
});
