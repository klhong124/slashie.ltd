import type { SiteCopy } from "@/content/types";
import { company, registeredOffice } from "@/content/company";

/**
 * English copy. The Slashie product lines (tagline, summary, category, Slashie Pro)
 * are locked and must stay verbatim.
 */
export const en: SiteCopy = {
  locale: "en",
  htmlLang: "en-GB",
  ogLocale: "en_GB",
  chrome: {
    skip: "Skip to content",
    menu: "Menu",
    close: "Close",
    navAria: "Primary",
    languageLabel: "Language",
    nav: [
      { href: "/products", label: "Products" },
      { href: "/contact", label: "Contact" },
    ],
    cta: { href: "/contact", label: "Contact" },
    footer: {
      tagline:
        "Slashie Ltd is a UK software company. We build and run our own products: SlashieApp, a map-first local task marketplace, and Dan (單), an AI-driven POS and ordering system.",
      pages: "Pages",
      products: "Products",
      contact: "Contact",
      register: "Companies House record",
      registration: `${company.name} is a company registered in ${company.jurisdiction}. Company no. ${company.number}. Registered office: ${registeredOffice}.`,
      careers: "Careers",
      privacy: "Privacy",
    },
    mobileCta: "Contact",
    newTab: "opens in a new tab",
  },
  ctaBand: {
    title: "Questions about our products?",
    body: "Email Slashie Ltd at hello@slashie.ltd. Write in Cantonese or English.",
    primary: { href: "/contact", label: "Contact" },
    secondary: { href: "/products", label: "See our products" },
  },
  home: {
    meta: {
      title: "Slashie Ltd | The UK company behind SlashieApp and Dan",
      description:
        "Slashie Ltd is a UK software company. We build SlashieApp, a map-first local task marketplace, and Dan (單), an AI-driven POS and ordering system for restaurants, food shops and small e-commerce.",
    },
    hero: {
      eyebrow: "UK software company",
      title: "The company behind SlashieApp and Dan.",
      lede: "Slashie Ltd builds and runs its own products. SlashieApp is a map-first local task marketplace. Dan (單) is an AI-driven POS and ordering system for restaurants, food shops and small e-commerce.",
      continuation:
        "This site introduces the company and its products. Open slashie.app or dan.partners to use them. The company site is available in English and Traditional Chinese.",
      primary: { href: "/products", label: "See our products" },
      secondary: { href: "/contact", label: "Contact" },
      chips: ["UK registered company", "SlashieApp", "Dan (單)"],
    },
    brief: {
      title: "Our products",
      status: "From Slashie Ltd",
      rows: [
        { label: "SlashieApp", value: "Map-first local tasks" },
        { label: "Dan (單)", value: "POS and ordering" },
        { label: "Company", value: "Slashie Ltd" },
        { label: "Email", value: "hello@slashie.ltd" },
      ],
    },
    trust: [
      { label: "Companies House", value: `No. ${company.number}`, href: company.registerUrl },
      { label: "SlashieApp", value: "slashie.app", href: "https://slashie.app" },
      { label: "Dan (單)", value: "dan.partners", href: "https://dan.partners" },
      {
        label: "Check our speed",
        value: "PageSpeed Insights",
        href: `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(company.url)}`,
      },
    ],
    products: {
      eyebrow: "Products",
      title: "Software we build and run",
      lede: "SlashieApp and Dan are separate products from Slashie Ltd. Dan trades under Slashie Ltd.",
      more: { href: "/products", label: "Read more about our products" },
    },
    about: {
      eyebrow: "The company",
      title: "Slashie Ltd, in brief",
      lede: "A UK company that makes its own software products.",
      items: [
        {
          title: "Our own products",
          body: "Slashie Ltd builds SlashieApp and Dan. This website is the company introduction to those products.",
        },
        {
          title: "UK registered",
          body: `Slashie Ltd is registered in England and Wales, company no. ${company.number}.`,
        },
        {
          title: "English and Traditional Chinese",
          body: "This company site is available in English and Traditional Chinese, written in a Hong Kong voice.",
        },
        {
          title: "Company contact",
          body: "Write to hello@slashie.ltd in Cantonese or English. We reply from that company address.",
        },
      ],
    },
    faq: {
      eyebrow: "FAQ",
      title: "Questions about Slashie Ltd",
      items: [
        {
          question: "What does Slashie Ltd do?",
          answer:
            "Slashie Ltd is a UK software company. We build and run our own products: SlashieApp and Dan (單).",
        },
        {
          question: "What is SlashieApp?",
          answer:
            "SlashieApp is a map-first local task marketplace at slashie.app. People post a task, nearby workers send quotes, and payment stays between them. Slashie takes no cut of the job.",
        },
        {
          question: "What is Dan?",
          answer:
            "Dan (單) is an AI-driven POS and ordering system for restaurants, food shops and small e-commerce. Details and demos are at dan.partners.",
        },
        {
          question: "How do I contact the company?",
          answer: "Email hello@slashie.ltd in Cantonese or English. Company details are on the contact page.",
        },
      ],
    },
  },
  products: {
    meta: {
      title: "Products: SlashieApp and Dan",
      description:
        "Products from Slashie Ltd: SlashieApp, a map-first local task marketplace at slashie.app, and Dan (單), an AI-driven POS and ordering system at dan.partners.",
    },
    hero: {
      eyebrow: "Products",
      title: "Products we build and run.",
      lede: "Slashie Ltd is the UK company behind SlashieApp and Dan. SlashieApp and Dan are separate products. Dan trades under Slashie Ltd.",
    },
    slashie: {
      name: "SlashieApp",
      tagline: "Help around the corner. Post a task. Get local quotes. Pay directly.",
      summary:
        "Post a task, get quotes from nearby workers, pick who you want. You pay the worker directly — Slashie takes no cut of the job.",
      category: "We're a local services marketplace.",
      highlights: ["Free for customers", "Workers get a free monthly quote allowance", "No cut of the job"],
      points: [
        {
          title: "Free for customers",
          body: "Posting a task, comparing quotes and choosing a worker cost nothing.",
        },
        {
          title: "Free quotes for workers",
          body: "On the free plan, a worker can quote on up to 3 tasks a month. Slashie Pro removes that limit. Details are on slashie.app/pricing.",
        },
        {
          title: "No cut of the job",
          body: "Customers pay workers directly, outside Slashie. Slashie never holds job money, and never takes a share of the job.",
        },
      ],
      link: "Open slashie.app",
      howTitle: "How SlashieApp works",
      customers: {
        title: "For customers",
        steps: [
          "Post your task with a description, photos, location and budget.",
          "Workers nearby send you quotes.",
          "Compare quotes and pick the worker you want.",
          "Pay the worker directly once the job is done.",
        ],
      },
      workers: {
        title: "For workers",
        steps: [
          "Browse tasks near you by category, budget and distance.",
          "Send a quote with your price, message and timeline.",
          "Do the job once a customer picks you.",
          "Get paid directly by the customer.",
        ],
      },
    },
    dan: {
      wordmark: "Dan",
      homeSublabel: "Dan (單)",
      sublabel: "Dan (單), a separate product that trades under Slashie Ltd",
      dictionary: {
        character: "單",
        reading: "daan¹",
        pos: "noun",
        gloss: "an order slip; the bill",
      },
      title: "POS and ordering for shops.",
      homeBody:
        "Dan (單) is an AI-driven POS and ordering system for restaurants, food shops and small e-commerce. Shops can take orders on their own page, at the table and at the counter. Menus and kitchen tickets can be in Chinese, English, or both.",
      paragraphs: [
        "Dan (單) is an AI-driven POS and ordering system for restaurants, food shops and small e-commerce.",
        "Shops can take collection orders, table orders, or both. Customers order on the shop's own page. Paid orders land on the shop's orders board.",
        "Menus and kitchen tickets can be in Chinese, English, or both. Dan can run beside the till a shop already uses.",
        "An AI assistant can help with the menu and sales, and make changes the shop confirms.",
        "Current details, demos and pricing are on dan.partners.",
      ],
      status: "Dan is available at dan.partners.",
      link: "Open dan.partners",
      contact: { href: "/contact", label: "Contact" },
    },
  },
  contact: {
    meta: {
      title: "Contact Slashie Ltd",
      description:
        "Email Slashie Ltd at hello@slashie.ltd. Write in Cantonese or English about SlashieApp, Dan, or the company.",
    },
    hero: {
      eyebrow: "Contact",
      title: "Contact Slashie Ltd.",
      lede: "Email us in Cantonese or English. We reply from hello@slashie.ltd.",
    },
    emailLabel: "Email",
    subject: "Company enquiry",
    include: {
      eyebrow: "What to send",
      title: "A few lines is enough",
      items: [
        "Whether your note is about SlashieApp, Dan, or the company",
        "A short description of your question",
        "Whether you prefer Cantonese or English",
      ],
    },
    languages: {
      title: "廣東話 or English",
      body: "Write in whichever language is easier. We'll reply in the same one.",
    },
    companyTitle: "Company details",
    numberLabel: "Company no. (England and Wales)",
    officeLabel: "Registered office",
    builder: {
      title: "Write your message here",
      lede: "Fill in what you can. We'll open it in your email app, addressed to us. Nothing is stored on this site.",
      name: "Your name",
      business: "Business or shop (optional)",
      need: "What is this about?",
      needs: ["SlashieApp", "Dan (單)", "Company information", "Careers", "Something else"],
      language: "Preferred language",
      languages: ["廣東話 Cantonese", "English"],
      message: "Your message",
      messagePlaceholder: "A few lines about SlashieApp, Dan, or the company…",
      submit: "Open in email app",
      copy: "Copy email address",
      copied: "Copied",
      bodyLabels: { name: "Name", business: "Business", need: "Topic", language: "Preferred language" },
    },
  },
  careers: {
    meta: {
      title: "Careers",
      description: `Slashie Ltd is a UK software company that builds SlashieApp and Dan. No roles are advertised at the moment. Speculative applications are welcome at ${company.careersEmail}.`,
    },
    hero: {
      eyebrow: "Careers",
      title: "Work with Slashie Ltd.",
      lede: "Slashie Ltd is a UK software company. We build and run our own products, SlashieApp and Dan.",
    },
    openings: {
      title: "No advertised openings",
      body: "There are no roles advertised at the moment. We still welcome speculative applications and introductions from engineers and designers.",
    },
    include: {
      eyebrow: "Your email",
      title: "What to include",
      items: [
        "A short introduction",
        "What you would like to work on",
        "Links to a portfolio, CV, GitHub or LinkedIn",
      ],
    },
    emailLabel: "Email us",
    cta: "Send a careers enquiry",
    subject: "Careers enquiry",
  },
  privacy: {
    meta: {
      title: "Privacy",
      description: "How Slashie Ltd handles personal data on slashie.ltd and when you email us.",
    },
    hero: {
      eyebrow: "Privacy",
      title: "Privacy notice",
      lede: "Short and plain: what this site collects, and what we do with your emails.",
    },
    /** TODO(owner): Have this notice reviewed before relying on it. */
    sections: [
      {
        title: "Browsing this site",
        body: "This site sets no cookies and runs no analytics or advertising trackers. Our hosting provider, Vercel, may keep standard server logs such as IP addresses to run and protect the site.",
      },
      {
        title: "When you email us",
        body: "If you email hello@slashie.ltd, we use your message and contact details to reply. We do not sell them or use them for unrelated marketing.",
      },
      {
        title: "When you use the chat assistant",
        body: "The assistant is an AI. Your messages are sent to Anthropic, which runs the model, to write the replies, and Anthropic handles them under its own terms. This site does not store the chat. We keep your IP address in memory for a short time to limit how many questions one visitor can ask. Please leave out personal or confidential details.",
      },
      {
        title: "Your rights",
        body: "Under UK data protection law you can ask what we hold about you, and ask us to correct or delete it. Email hello@slashie.ltd.",
      },
      {
        title: "Who is responsible",
        body: `${company.name}, company no. ${company.number}, registered office ${registeredOffice}.`,
      },
    ],
    updated: "Last updated 25 December 2026",
  },
};
