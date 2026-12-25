import { describe, expect, test } from "bun:test";
import { languageOf, parseMarkdown, resolveLink, toPlainText } from "./markdown";

const text = (value: string) => ({ type: "text" as const, text: value });

describe("parseMarkdown", () => {
  test("reads paragraphs, lists, bold and links", () => {
    expect(parseMarkdown("Two **products**:\n- [Dan](/products)\n- Slashie\n\nAsk away.")).toEqual([
      { type: "p", children: [text("Two "), { type: "strong", children: [text("products")] }, text(":")] },
      { type: "ul", items: [[{ type: "link", href: "/products", children: [text("Dan")] }], [text("Slashie")]] },
      { type: "p", children: [text("Ask away.")] },
    ]);
    expect(parseMarkdown("1. Post\n2. Choose")).toEqual([{ type: "ol", items: [[text("Post")], [text("Choose")]] }]);
  });

  test("links bare addresses without the full stop after them", () => {
    expect(parseMarkdown("Email hello@slashie.ltd.")).toEqual([
      {
        type: "p",
        children: [
          text("Email "),
          { type: "link", href: "mailto:hello@slashie.ltd", children: [text("hello@slashie.ltd")] },
          text("."),
        ],
      },
    ]);
    expect(parseMarkdown("去 https://slashie.app。")[0]).toMatchObject({ children: [{}, { href: "https://slashie.app" }, {}] });
  });

  test("leaves HTML and half-written Markdown as text", () => {
    const html = '<img src=x onerror="alert(1)">';
    expect(parseMarkdown(html)).toEqual([{ type: "p", children: [text(html)] }]);
    expect(parseMarkdown("See [Conta")).toEqual([{ type: "p", children: [text("See [Conta")] }]);
    expect(parseMarkdown("**Not yet")).toEqual([{ type: "p", children: [text("**Not yet")] }]);
  });
});

test("toPlainText drops the symbols and the addresses", () => {
  expect(toPlainText("See **[Contact](/contact)**:\n- one\n- two")).toBe("See Contact:\none\ntwo");
});

describe("resolveLink", () => {
  test("keeps a visitor in their language on this site", () => {
    expect(resolveLink("/contact", "en")).toEqual({ href: "/contact", isInternal: true });
    expect(resolveLink("/contact", "zh-hk")).toEqual({ href: "/zh-hk/contact", isInternal: true });
    expect(resolveLink("/zh-hk/products#dan", "en")).toEqual({ href: "/products#dan", isInternal: true });
    expect(resolveLink("https://www.slashie.ltd/zh-hk", "zh-hk")).toEqual({ href: "/zh-hk", isInternal: true });
  });

  test("lets email and other secure sites through", () => {
    expect(resolveLink("mailto:hello@slashie.ltd", "en")).toEqual({ href: "mailto:hello@slashie.ltd", isInternal: false });
    expect(resolveLink("https://slashie.app", "en")).toEqual({ href: "https://slashie.app/", isInternal: false });
  });

  test("makes no link of anything else", () => {
    for (const target of ["javascript:alert(1)", "data:text/html,x", "http://example.com", "/made-up", "https://"]) {
      expect(resolveLink(target, "en")).toBeNull();
    }
  });
});

test("languageOf tells Chinese from English with Chinese names in it", () => {
  expect(languageOf("Dan 係咩嚟？")).toBe("zh-HK");
  expect(languageOf("What is Dan (單)?")).toBe("en-GB");
});
