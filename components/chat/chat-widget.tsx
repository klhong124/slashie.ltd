"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useChat } from "@/components/chat/use-chat";
import type { ChatCopy } from "@/content/chat";
import type { Locale } from "@/content/types";

const loadPanel = () => import("@/components/chat/chat-panel");

/** Loaded on the first sign of interest, because most visitors never open it. */
const ChatPanel = dynamic(loadPanel, { ssr: false });

/** Whether a form of the page, such as the one on the contact page, is on screen. */
function useFormInView() {
  const [isInView, setIsInView] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const form = document.querySelector("main form");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting));
    observer.observe(form);
    return () => {
      observer.disconnect();
      setIsInView(false);
    };
  }, [pathname]);

  return isInView;
}

type Props = {
  locale: Locale;
  ui: ChatCopy["ui"];
  email: string;
  /** Questions that the site itself answers. */
  starters: string[];
  newTab: string;
};

/** The button in the corner that opens the chat assistant. It sits in the layout, so a chat carries on from page to page. */
export function ChatWidget(props: Props) {
  const { locale, ui } = props;
  const [isOpen, setIsOpen] = useState(false);
  const chat = useChat(locale, ui.offline);
  const isFormInView = useFormInView();

  return (
    <div
      onKeyDown={(event) => {
        // While a word is being composed, Escape belongs to the input method.
        if (event.key === "Escape" && !event.nativeEvent.isComposing) setIsOpen(false);
      }}
    >
      {/* On small screens it floats above the contact bar. Where a form is as wide
          as the screen the button would cover its fields, so it steps aside there.
          A keyboard can still reach it. */}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
        onClick={(event) => {
          // Safari doesn't focus a clicked button, and closing the panel
          // returns focus to whatever had it.
          event.currentTarget.focus();
          setIsOpen((open) => !open);
        }}
        className={`fixed right-4 bottom-[5.5rem] z-40 inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-white shadow-e2 transition-[opacity,transform] duration-150 active:scale-[0.97] motion-reduce:transform-none sm:px-4 lg:right-6 lg:bottom-6 ${
          isFormInView ? "max-lg:pointer-events-none max-lg:opacity-0 max-lg:focus-visible:opacity-100" : ""
        }`}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 text-action">
          <path
            d="M4.5 3.5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9.5L5.5 17v-3.5h-1a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M6.5 7h7M6.5 10h4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="sr-only sm:not-sr-only">{ui.launcher}</span>
      </button>

      {isOpen ? <ChatPanel {...props} chat={chat} onClose={() => setIsOpen(false)} /> : null}
    </div>
  );
}
