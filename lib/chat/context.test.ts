import { describe, expect, test } from "bun:test";
import { company } from "@/content/company";
import { getCopy, localeHref } from "@/content/get-copy";
import { locales, pagePaths } from "@/content/types";
import { buildSiteContext } from "./context";
import { buildSystemPrompt, siteLanguageNote } from "./system-prompt";

const context = buildSiteContext();

/** Every line of copy in a value, without the paths of its links. */
function linesOf(value: unknown): string[] {
  if (typeof value === "string") return value.trim() ? [value] : [];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => (key === "href" ? [] : linesOf(child)));
}

describe("the site content the assistant works from", () => {
  for (const locale of locales) {
    test(`has every line of every published page in ${locale}`, () => {
      const copy = getCopy(locale) as unknown as Record<string, unknown>;
      const lines = pagePaths.flatMap((path) => linesOf(copy[path === "/" ? "home" : path.slice(1)]));
      expect(lines.length).toBeGreaterThan(50);
      expect(lines.filter((line) => !context.includes(line))).toEqual([]);
    });

    test(`names the pages by their address in ${locale}`, () => {
      for (const path of pagePaths) expect(context).toContain(`<page path="${localeHref(locale, path)}">`);
    });
  }

  test("has a section for the published pages and nothing else", () => {
    expect(context.match(/<page /g)).toHaveLength(pagePaths.length * locales.length);
  });

  test("has the company's public details", () => {
    for (const fact of [company.name, company.number, company.email]) expect(context).toContain(fact);
  });

  test("writes links in the language of the page they are on", () => {
    const chinese = context.slice(context.indexOf('<site language="zh-HK">'));
    expect(chinese).toContain("href: /zh-hk/contact");
    expect(chinese).not.toMatch(/href: \/(?!zh-hk)/);
  });

  test("is plain text all the way down", () => {
    expect(context).not.toMatch(/\[object|undefined|null|NaN/);
  });
});

describe("the instructions", () => {
  test("carry the site content and the address to point to", () => {
    const prompt = buildSystemPrompt();
    expect(prompt).toContain(context);
    expect(prompt).toContain(`mailto:${company.email}`);
  });

  test("state no facts of their own", () => {
    const { slashie, dan } = getCopy("en").products;
    const rules = buildSystemPrompt("");
    expect(rules).not.toMatch(/£|\d+%/);
    expect(rules).not.toContain(dan.wordmark);
    expect(rules).not.toContain(slashie.tagline);
  });

  test("say which version of the site the visitor is on", () => {
    expect(siteLanguageNote("en")).toContain("English");
    expect(siteLanguageNote("zh-hk")).toContain("Traditional Chinese");
  });
});
