import { company } from "@/content/company";
import { localeHref, unprefixedPath } from "@/content/get-copy";
import { pagePaths, type Locale } from "@/content/types";

export type Inline =
  | { type: "text"; text: string }
  | { type: "strong"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export type Block = { type: "p"; children: Inline[] } | { type: "ul" | "ol"; items: Inline[][] };

/** Bold (1), a link's label (2) and target (3), a bare web address (4) or a bare email address (5). */
const INLINE =
  /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^()\s]+)\)|(https?:\/\/[\w./?=&%#~+-]*[\w/])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

function parseInline(source: string): Inline[] {
  const parts: Inline[] = [];
  let end = 0;
  for (const match of source.matchAll(INLINE)) {
    if (match.index > end) parts.push({ type: "text", text: source.slice(end, match.index) });
    end = match.index + match[0].length;

    const [, strong, label, target, url, email] = match;
    if (strong) parts.push({ type: "strong", children: parseInline(strong) });
    else if (label) parts.push({ type: "link", href: target, children: [{ type: "text", text: label }] });
    else if (url) parts.push({ type: "link", href: url, children: [{ type: "text", text: url }] });
    else parts.push({ type: "link", href: `mailto:${email}`, children: [{ type: "text", text: email }] });
  }
  if (end < source.length) parts.push({ type: "text", text: source.slice(end) });
  return parts;
}

/**
 * The little Markdown the assistant is asked to write: paragraphs, lists, bold
 * and links. Anything else, HTML and images included, stays the text it is.
 */
export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let isNewParagraph = true;

  for (const line of source.split("\n")) {
    const text = line.trim();
    if (!text) {
      isNewParagraph = true;
      continue;
    }

    const item = /^([-*•]|\d+[.)])\s+(.+)$/.exec(text);
    const last = blocks.at(-1);
    if (item) {
      const type = /^\d/.test(item[1]) ? "ol" : "ul";
      const content = parseInline(item[2]);
      if (last?.type === type) last.items.push(content);
      else blocks.push({ type, items: [content] });
    } else {
      const content = parseInline(text.replace(/^#{1,6}\s+/, ""));
      if (last?.type === "p" && !isNewParagraph) last.children.push({ type: "text", text: "\n" }, ...content);
      else blocks.push({ type: "p", children: content });
    }
    isNewParagraph = false;
  }
  return blocks;
}

const plain = (parts: Inline[]): string =>
  parts.map((part) => (part.type === "text" ? part.text : plain(part.children))).join("");

/** A reply as a screen reader should say it, without the symbols and addresses. */
export function toPlainText(source: string): string {
  return parseMarkdown(source)
    .flatMap((block) => (block.type === "p" ? [plain(block.children)] : block.items.map(plain)))
    .join("\n");
}

/**
 * Where a link in a reply leads, or nothing if it shouldn't be one. Links to this
 * site keep the visitor in their language, which also keeps the chat, and only
 * go to pages that exist.
 */
export function resolveLink(target: string, locale: Locale): { href: string; isInternal: boolean } | null {
  if (!URL.canParse(target, company.url)) return null;
  const url = new URL(target, company.url);
  if (url.protocol === "mailto:") return { href: url.href, isInternal: false };
  if (url.protocol !== "https:") return null;
  if (url.host.replace(/^www\./, "") !== new URL(company.url).host) return { href: url.href, isInternal: false };

  const path = unprefixedPath(url.pathname);
  if (!(pagePaths as readonly string[]).includes(path)) return null;
  return { href: localeHref(locale, `${path}${url.hash}`), isInternal: true };
}

/** The language of a message, for screen readers and fonts. An English one may have a Chinese name in it. */
export function languageOf(text: string): "en-GB" | "zh-HK" {
  const chinese = text.match(/[\u3400-\u9fff]/g)?.length ?? 0;
  return chinese * 4 > text.length ? "zh-HK" : "en-GB";
}
