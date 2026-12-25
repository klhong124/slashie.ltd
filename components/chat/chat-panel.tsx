"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { ExchangeMessages, Greeting } from "@/components/chat/chat-messages";
import type { Chat } from "@/components/chat/use-chat";
import { fill, type ChatCopy } from "@/content/chat";
import { localeHref } from "@/content/get-copy";
import type { Locale } from "@/content/types";
import { MAX_MESSAGE_LENGTH } from "@/lib/chat/limits";
import { toPlainText } from "@/lib/chat/markdown";

/** Enough room for a box beside the page. Anything smaller gets a sheet over it. */
const ROOM_FOR_A_BOX = "(min-width: 1024px) and (min-height: 560px)";
const TOUCH = "(pointer: coarse)";

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const iconButton =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap text-muted transition-colors duration-150 hover:bg-subtle hover:text-ink";

type PanelProps = {
  chat: Chat;
  locale: Locale;
  ui: ChatCopy["ui"];
  email: string;
  starters: string[];
  newTab: string;
  onClose: () => void;
};

/**
 * The chat itself: a box in the corner that leaves the page usable, or a modal
 * sheet where it has to cover the page anyway. A native `<dialog>` does both,
 * including the focus trap and handing focus back on close.
 */
export default function ChatPanel({ chat, locale, ui, email, starters, newTab, onClose }: PanelProps) {
  const { exchanges, draft, setDraft, ask, reset, isWaiting, isFull } = chat;
  const isBox = useMediaQuery(ROOM_FOR_A_BOX);
  const isTouch = useMediaQuery(TOUCH);
  const id = useId();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  /** Whether the visitor is reading the newest message, and so wants to stay with it. */
  const isAtEnd = useRef(true);

  /** On a touch screen the input would open the keyboard over the conversation. */
  const focusChat = () => (isTouch ? logRef : inputRef).current?.focus({ preventScroll: true });

  // A layout effect, because its cleanup runs while the dialog is still in the
  // page, which is when closing it can hand focus back to the launcher.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isBox) dialog.show();
    else dialog.showModal();
    if (!isTouch) inputRef.current?.focus({ preventScroll: true });
    return () => dialog.close();
  }, [isBox, isTouch]);

  useLayoutEffect(() => {
    const log = logRef.current;
    // An empty chat stays at the top, with the greeting.
    if (log && exchanges.length > 0 && isAtEnd.current) log.scrollTop = log.scrollHeight;
  }, [exchanges, isFull]);

  // The input goes away when the chat is full, and would take the focus with it.
  useLayoutEffect(() => {
    if (isFull && document.activeElement === document.body) logRef.current?.focus({ preventScroll: true });
  }, [isFull]);

  const question = draft.trim();
  const isTooLong = question.length > MAX_MESSAGE_LENGTH;
  const canSend = question !== "" && !isTooLong && !isWaiting;

  const send = (text: string) => {
    isAtEnd.current = true;
    ask(text);
    focusChat();
  };
  const sendDraft = () => {
    if (!canSend) return;
    send(question);
    setDraft("");
  };
  const startAgain = () => {
    reset();
    focusChat();
  };

  const last = exchanges.at(-1);
  const announcement =
    last && { waiting: ui.typing, done: `${ui.name}: ${toPlainText(last.reply)}`, failed: last.error }[last.status];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-name`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // The browser can close a dialog by itself, for one with Android's back
      // button. Moving between box and sheet closes it too, but opens it again.
      onClose={() => {
        if (!dialogRef.current?.open) onClose();
      }}
      onClick={(event) => {
        if (isBox) return;
        const target = event.target as Element;
        // The dialog itself is only hit outside its contents, on the backdrop.
        if (target === dialogRef.current || target.closest('a[href^="/"]')) onClose();
      }}
      className={`rise fixed top-auto left-auto z-40 m-0 max-h-none max-w-none overflow-hidden border-line bg-surface p-0 text-base leading-6 text-ink shadow-e2 backdrop:bg-ink/40 ${
        isBox
          ? "right-6 bottom-[5.25rem] h-[min(38rem,calc(100dvh-10.25rem))] w-[25rem] rounded-2xl border"
          : "right-0 bottom-0 h-[min(85dvh,44rem)] w-full rounded-t-2xl border-t sm:right-4 sm:bottom-4 sm:h-[min(44rem,calc(100dvh-2rem))] sm:w-[26rem] sm:rounded-2xl sm:border"
      }`}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center border-b border-line py-2.5 pr-2 pl-4">
          <Image src="/brand/slashie-mark.svg" alt="" width={32} height={32} className="size-8 shrink-0" />
          <div className="mr-auto ml-3 min-w-0 leading-5">
            <h2 id={`${id}-name`} className="font-medium tracking-[-0.01em]">
              {ui.name}
            </h2>
            <p className="text-xs text-subtle-text">{ui.subtitle}</p>
          </div>
          {exchanges.length > 0 ? (
            <button type="button" onClick={startAgain} className={`${iconButton} px-3`}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                <path
                  d="M3 3v3.5h3.5M3.4 6.3A5 5 0 1 1 3 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="max-[24rem]:sr-only">{ui.newChat}</span>
            </button>
          ) : null}
          <button type="button" aria-label={ui.close} onClick={onClose} className={iconButton}>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        {/* Focusable so a keyboard can scroll it. */}
        <div
          ref={logRef}
          tabIndex={0}
          role="region"
          aria-label={ui.conversation}
          onScroll={(event) => {
            const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
            isAtEnd.current = scrollHeight - scrollTop - clientHeight < 48;
          }}
          className="flex-1 overflow-y-auto overscroll-contain p-4 focus-visible:-outline-offset-2"
        >
          <ol className="space-y-3">
            <li>
              <Greeting ui={ui} />
            </li>
            {exchanges.map((exchange) => (
              <ExchangeMessages
                key={exchange.id}
                exchange={exchange}
                locale={locale}
                ui={ui}
                email={email}
                newTab={newTab}
                onRetry={() => send(exchange.question)}
              />
            ))}
          </ol>

          {exchanges.length === 0 ? (
            <ul aria-label={ui.startersLabel} className="mt-4 flex flex-col items-start gap-2">
              {starters.map((starter) => (
                <li key={starter}>
                  <button
                    type="button"
                    onClick={() => send(starter)}
                    className="min-h-11 rounded-2xl border border-line-strong bg-surface px-4 py-2 text-left text-sm font-medium transition-colors duration-150 hover:border-accent hover:bg-[#e7fbf0]"
                  >
                    {starter}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* The whole reply once it is finished. Announcing it as it streams would
            read it out in fragments. */}
        <p role="status" className="sr-only">
          {announcement}
        </p>

        <div className="border-t border-line p-3">
          {isFull ? (
            <div className="flex items-center justify-between gap-4 pl-1">
              <p className="text-sm text-muted">{ui.full}</p>
              <button
                type="button"
                onClick={startAgain}
                className="min-h-11 shrink-0 rounded-full bg-action px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-action-hover active:bg-action-pressed"
              >
                {ui.newChat}
              </button>
            </div>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendDraft();
              }}
              className="flex items-end gap-2"
            >
              <label htmlFor={`${id}-question`} className="sr-only">
                {ui.inputLabel}
              </label>
              <textarea
                ref={inputRef}
                id={`${id}-question`}
                rows={1}
                value={draft}
                placeholder={ui.placeholder}
                aria-invalid={isTooLong || undefined}
                aria-describedby={`${id}-length`}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.shiftKey) return;
                  // Enter also confirms a word in Chinese input. Safari ends the
                  // composition first and only shows it in the key code.
                  if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                  event.preventDefault();
                  sendDraft();
                }}
                // 16px at least, or iOS zooms the page when it gets focus.
                className="block field-sizing-content max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-line-strong bg-surface px-3.5 py-2.5 text-base leading-[1.375rem] transition-[border-color,box-shadow] duration-150 placeholder:text-subtle-text hover:border-line-hover focus:border-accent focus:shadow-[0_0_0_3px_#c6f6dd] focus:outline-none aria-invalid:border-[#b83a2e]"
              />
              <button
                type="submit"
                aria-label={ui.send}
                disabled={!canSend}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-action text-ink transition-colors duration-150 hover:bg-action-hover active:bg-action-pressed disabled:bg-subtle disabled:text-subtle-text"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                  <path
                    d="M8 13V3M4 7l4-4 4 4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </form>
          )}

          <p id={`${id}-length`} className={isTooLong ? "mt-2 px-1 text-xs text-[#902d24]" : "hidden"}>
            {fill(ui.tooLong, { length: question.length, max: MAX_MESSAGE_LENGTH })}
          </p>
          <p className="mt-2 px-1 text-xs leading-5 text-subtle-text">
            {ui.disclaimer}{" "}
            <Link href={localeHref(locale, "/privacy")} className="whitespace-nowrap underline underline-offset-2 hover:text-link">
              {ui.privacy}
            </Link>
          </p>
        </div>
      </div>
    </dialog>
  );
}
