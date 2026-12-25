import type { Locale } from "@/content/types";

/**
 * Words of the chat assistant. They stay apart from the site copy, because the
 * assistant learns what the company does from that copy and not from here.
 * Braces mark what the code fills in.
 */
export type ChatCopy = {
  /** Shown in the browser. */
  ui: {
    launcher: string;
    name: string;
    subtitle: string;
    greeting: string;
    startersLabel: string;
    conversation: string;
    /** Read out by screen readers before a visitor's own message. */
    you: string;
    typing: string;
    inputLabel: string;
    placeholder: string;
    send: string;
    newChat: string;
    close: string;
    retry: string;
    /** {length} and {max} */
    tooLong: string;
    full: string;
    /** {email} */
    emailInstead: string;
    offline: string;
    disclaimer: string;
    privacy: string;
  };
  /** Sent by the server when a question can't be answered. */
  errors: {
    unreadable: string;
    empty: string;
    /** {max} */
    questionTooLong: string;
    chatTooLong: string;
    forbidden: string;
    /** {seconds} */
    tooFast: string;
    dailyLimit: string;
    busy: string;
    unavailable: string;
    /** Only shown in local development. */
    noKey: string;
  };
  /** Added by the server to a reply that was declined, came back empty or was cut short. */
  endings: {
    refused: string;
    empty: string;
    cutShort: string;
  };
};

export const chatCopy: Record<Locale, ChatCopy> = {
  en: {
    ui: {
      launcher: "Ask the assistant",
      name: "Slashie Ltd assistant",
      subtitle: "Ask in English or 中文",
      greeting:
        "Hi, I'm the Slashie Ltd assistant. I'm an AI, and I answer questions about the company from what's on this website. What would you like to know?",
      startersLabel: "Questions to start with",
      conversation: "Conversation",
      you: "You",
      typing: "The assistant is typing…",
      inputLabel: "Your question",
      placeholder: "Ask about Slashie Ltd",
      send: "Send question",
      newChat: "New chat",
      close: "Close chat",
      retry: "Try again",
      tooLong: "{length} of {max} characters. Please shorten your question.",
      full: "This chat is full. Start a new one to keep asking.",
      emailInstead: "You can also email {email}.",
      offline: "I lost the connection. Please check yours and try again.",
      disclaimer: "AI answers can be wrong. Messages go to Anthropic, which runs the model.",
      privacy: "Privacy",
    },
    errors: {
      unreadable: "Sorry, I couldn't read that message. Please try again.",
      empty: "Please type a question first.",
      questionTooLong: "That's a long one. Please keep each question to {max} characters.",
      chatTooLong: "This chat has got long. Please start a new chat to keep asking.",
      forbidden: "The assistant only answers on Slashie Ltd's own site.",
      tooFast: "That was a lot of questions at once. Please try again in {seconds} seconds.",
      dailyLimit: "You've asked all the questions I can take in a day. Please come back tomorrow.",
      busy: "Sorry, I'm a bit busy right now. Please try again in a minute.",
      unavailable: "Sorry, I'm not available right now.",
      noKey: "The assistant needs an API key. Add ANTHROPIC_API_KEY to .env.local, then restart the dev server.",
    },
    endings: {
      refused: "Sorry, I can't help with that. You can ask me about Slashie Ltd, or start a new chat.",
      empty: "Sorry, I lost my words there. Could you ask that another way?",
      cutShort: "I ran out of room there. Ask me to go on, or about one part of it.",
    },
  },
  "zh-hk": {
    ui: {
      launcher: "問問助理",
      name: "Slashie Ltd 助理",
      subtitle: "可用中文或 English 提問",
      greeting:
        "你好，我是 Slashie Ltd 的人工智能助理，會根據本網站的內容回答關於公司的問題。你想了解甚麼？",
      startersLabel: "可以這樣開始",
      conversation: "對話",
      you: "你",
      typing: "助理正在輸入……",
      inputLabel: "你的問題",
      placeholder: "輸入關於 Slashie Ltd 的問題",
      send: "發送問題",
      newChat: "新對話",
      close: "關閉對話",
      retry: "再試一次",
      tooLong: "已輸入 {length} 字，上限為 {max} 字。請縮短你的問題。",
      full: "這個對話已滿。請開始新對話，再繼續提問。",
      emailInstead: "你亦可電郵至 {email}。",
      offline: "連線中斷了。請檢查你的網絡，然後再試一次。",
      disclaimer: "人工智能的回答可能有誤。訊息會傳送至營運該模型的 Anthropic。",
      privacy: "私隱",
    },
    errors: {
      unreadable: "抱歉，我讀不到這則訊息。請再試一次。",
      empty: "請先輸入問題。",
      questionTooLong: "這個問題有點長。每個問題請以 {max} 字為限。",
      chatTooLong: "這個對話已經很長。請開始新對話，再繼續提問。",
      forbidden: "助理只會在 Slashie Ltd 的網站上回答問題。",
      tooFast: "你剛才一口氣問了很多問題。請在 {seconds} 秒後再試。",
      dailyLimit: "你今天的提問次數已達上限，歡迎明天再來。",
      busy: "抱歉，我現在有點忙。請過一分鐘再試。",
      unavailable: "抱歉，我暫時未能提供服務。",
      noKey: "助理需要 API key。請在 .env.local 加入 ANTHROPIC_API_KEY，然後重新啟動開發伺服器。",
    },
    endings: {
      refused: "抱歉，這方面我幫不上忙。你可以問我關於 Slashie Ltd 的問題，或開始新對話。",
      empty: "抱歉，我一時答不上來。可以換個方式再問一次嗎？",
      cutShort: "篇幅所限，我先說到這裡。你可以叫我繼續，或只問其中一部分。",
    },
  },
};

/** Fills in the braces of a line above. */
export function fill(line: string, values: Record<string, string | number>): string {
  return line.replace(/\{(\w+)\}/g, (braces, name: string) => String(values[name] ?? braces));
}
