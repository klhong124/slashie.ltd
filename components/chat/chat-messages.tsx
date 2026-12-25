import Link from "next/link";
import type { ReactNode } from "react";
import type { Exchange } from "@/components/chat/use-chat";
import type { ChatCopy } from "@/content/chat";
import type { Locale } from "@/content/types";
import { languageOf, parseMarkdown, resolveLink, type Block, type Inline } from "@/lib/chat/markdown";

const linkStyle = "font-medium text-link underline underline-offset-4";

function InlineText({ parts, locale, newTab }: { parts: Inline[]; locale: Locale; newTab: string }) {
  return parts.map((part, index) => {
    if (part.type === "text") return part.text;
    const children = <InlineText parts={part.children} locale={locale} newTab={newTab} />;
    if (part.type === "strong") {
      return (
        <strong key={index} className="font-medium">
          {children}
        </strong>
      );
    }

    const link = resolveLink(part.href, locale);
    if (!link) return <span key={index}>{children}</span>;
    if (link.isInternal) {
      return (
        <Link key={index} href={link.href} className={linkStyle}>
          {children}
        </Link>
      );
    }
    const isWeb = link.href.startsWith("https:");
    return (
      <a key={index} href={link.href} className={linkStyle} {...(isWeb && { target: "_blank", rel: "noopener noreferrer" })}>
        {children}
        {isWeb ? <span className="sr-only"> ({newTab})</span> : null}
      </a>
    );
  });
}

function ReplyBlock({ block, ...rest }: { block: Block; locale: Locale; newTab: string }) {
  if (block.type === "p") {
    return (
      <p className="whitespace-pre-line">
        <InlineText parts={block.children} {...rest} />
      </p>
    );
  }
  const List = block.type;
  return (
    <List className={`space-y-1 pl-5 marker:text-accent ${List === "ul" ? "list-disc" : "list-decimal"}`}>
      {block.items.map((item, index) => (
        <li key={index}>
          <InlineText parts={item} {...rest} />
        </li>
      ))}
    </List>
  );
}

function AssistantBubble({ name, lang, children }: { name: string; lang?: string; children: ReactNode }) {
  return (
    <div className="mr-6 w-fit rounded-2xl rounded-bl-md bg-subtle px-4 py-3 [overflow-wrap:anywhere]">
      <span className="sr-only">{`${name}: `}</span>
      <div lang={lang} className="space-y-3">
        {children}
      </div>
    </div>
  );
}

export function Greeting({ ui }: { ui: ChatCopy["ui"] }) {
  return (
    <AssistantBubble name={ui.name}>
      <p>{ui.greeting}</p>
    </AssistantBubble>
  );
}

function TypingDots() {
  return (
    <span aria-hidden="true" className="flex h-6 items-center gap-1">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-1.5 animate-pulse rounded-full bg-subtle-text motion-reduce:animate-none"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

type MessageProps = {
  exchange: Exchange;
  locale: Locale;
  ui: ChatCopy["ui"];
  email: string;
  newTab: string;
  onRetry: () => void;
};

/** A question, and the reply, the typing dots, or what went wrong. */
export function ExchangeMessages({ exchange, locale, ui, email, newTab, onRetry }: MessageProps) {
  const { question, reply, status, error } = exchange;
  const [beforeEmail, afterEmail] = ui.emailInstead.split("{email}");

  return (
    <>
      <li className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#e7fbf0] px-4 py-3 whitespace-pre-wrap [overflow-wrap:anywhere]">
        <span className="sr-only">{`${ui.you}: `}</span>
        <span lang={languageOf(question)}>{question}</span>
      </li>

      {reply || status === "waiting" ? (
        <li>
          <AssistantBubble name={ui.name} lang={reply ? languageOf(reply) : undefined}>
            {reply ? (
              parseMarkdown(reply).map((block, index) => (
                <ReplyBlock key={index} block={block} locale={locale} newTab={newTab} />
              ))
            ) : (
              <TypingDots />
            )}
          </AssistantBubble>
        </li>
      ) : null}

      {status === "failed" ? (
        <li className="mr-6 rounded-2xl rounded-bl-md border border-[#f3c5c0] bg-[#fdf3f2] px-4 py-3">
          <p>{error}</p>
          <p className="mt-2 text-muted">
            {beforeEmail}
            <a href={`mailto:${email}`} className={linkStyle}>
              {email}
            </a>
            {afterEmail}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex min-h-11 items-center rounded-full border border-line-strong bg-surface px-4 text-sm font-medium transition-colors duration-150 hover:border-line-hover"
          >
            {ui.retry}
          </button>
        </li>
      ) : null}
    </>
  );
}
