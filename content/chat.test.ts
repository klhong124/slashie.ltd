import { expect, test } from "bun:test";
import { chatCopy, fill } from "./chat";

const bracesOf = (section: Record<string, string>) =>
  Object.fromEntries(Object.entries(section).map(([key, line]) => [key, line.match(/\{\w+\}/g) ?? []]));

test("both languages have the same braces to fill in", () => {
  for (const section of ["ui", "errors", "endings"] as const) {
    expect(bracesOf(chatCopy["zh-hk"][section])).toEqual(bracesOf(chatCopy.en[section]));
  }
});

test("fill puts values in the braces", () => {
  expect(fill("{length} of {max}", { length: 0, max: 800 })).toBe("0 of 800");
});
