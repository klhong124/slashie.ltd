import { company } from "@/content/company";
import { getCopy, localeHref } from "@/content/get-copy";
import { locales, pagePaths, type Locale, type PagePath, type SiteCopy } from "@/content/types";

type Content = string | boolean | readonly Content[] | { readonly [key: string]: Content };

/**
 * Copy as an indented outline, labelled with the names it has in the copy files.
 * It knows nothing about any page, so new copy reaches the assistant by itself.
 */
function outline(content: Content, locale: Locale): string[] {
  if (typeof content === "string") return content.trim() ? [content] : [];
  if (typeof content === "boolean") return [content ? "yes" : "no"];

  if (Array.isArray(content)) {
    return content.flatMap((item: Content) =>
      outline(item, locale).map((line, index) => (index === 0 ? `- ${line}` : `  ${line}`)),
    );
  }

  return Object.entries(content).flatMap(([key, value]) => {
    const lines = outline(key === "href" && typeof value === "string" ? localeHref(locale, value) : value, locale);
    if (lines.length === 0) return [];
    return typeof value === "object" ? [`${key}:`, ...lines.map((line) => `  ${line}`)] : [`${key}: ${lines[0]}`];
  });
}

/** The copy of a page. Its name in the copy files is its path, and "home" for "/". */
function pageCopy(copy: SiteCopy, path: PagePath): Content {
  const name = path === "/" ? "home" : path.slice(1);
  const content = (copy as unknown as Record<string, Content | undefined>)[name];
  if (!content) throw new Error(`No copy named "${name}" for the page ${path}.`);
  return content;
}

function siteIn(locale: Locale): string {
  const copy = getCopy(locale);
  const pages = pagePaths.map((path) =>
    [`<page path="${localeHref(locale, path)}">`, ...outline(pageCopy(copy, path), locale), "</page>"].join("\n"),
  );
  const everyPage = outline({ footer: copy.chrome.footer.tagline, contact: copy.ctaBand }, locale);
  return [
    `<site language="${copy.htmlLang}">`,
    ["<every-page>", ...everyPage, "</every-page>"].join("\n"),
    ...pages,
    "</site>",
  ].join("\n");
}

/**
 * Everything the assistant may talk about: the public company facts and the copy
 * of every published page, in both languages, from the files the pages render.
 */
export function buildSiteContext(): string {
  return [
    ["<company>", ...outline(company, "en"), "</company>"].join("\n"),
    ...locales.map(siteIn),
  ].join("\n\n");
}
