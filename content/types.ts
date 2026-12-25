export const locales = ["en", "zh-hk"] as const;

export type Locale = (typeof locales)[number];

export const pagePaths = ["/", "/products", "/careers", "/contact", "/privacy"] as const;

export type PagePath = (typeof pagePaths)[number];

/** Internal hrefs are written without a locale prefix ("/products", "/#faq"). */
export type Action = {
  href: string;
  label: string;
};

export type Meta = {
  title: string;
  description: string;
};

export type Card = {
  title: string;
  body: string;
};

export type Faq = {
  question: string;
  answer: string;
};

export type SectionIntro = {
  eyebrow: string;
  title: string;
  lede?: string;
};

export type Hero = SectionIntro & {
  primary?: Action;
  secondary?: Action;
};

export type TrustItem = {
  label: string;
  value: string;
  href: string;
};

export type StepList = {
  title: string;
  steps: string[];
};

export type SiteCopy = {
  locale: Locale;
  htmlLang: "en-GB" | "zh-HK";
  ogLocale: "en_GB" | "zh_HK";
  chrome: {
    skip: string;
    menu: string;
    close: string;
    navAria: string;
    languageLabel: string;
    nav: Action[];
    cta: Action;
    footer: {
      tagline: string;
      pages: string;
      products: string;
      contact: string;
      register: string;
      registration: string;
      careers: string;
      privacy: string;
    };
    mobileCta: string;
    newTab: string;
  };
  ctaBand: {
    title: string;
    body: string;
    primary: Action;
    secondary: Action;
  };
  home: {
    meta: Meta;
    hero: Hero & { chips: string[]; continuation: string };
    brief: {
      title: string;
      status: string;
      rows: { label: string; value: string }[];
    };
    trust: TrustItem[];
    products: SectionIntro & { more: Action };
    about: SectionIntro & { items: Card[] };
    faq: SectionIntro & { items: Faq[] };
  };
  products: {
    meta: Meta;
    hero: Hero;
    slashie: {
      name: string;
      tagline: string;
      summary: string;
      category: string;
      /** Short labels for the home teaser. */
      highlights: string[];
      points: Card[];
      link: string;
      howTitle: string;
      customers: StepList;
      workers: StepList;
    };
    dan: {
      wordmark: string;
      /** Short label under the wordmark on Home. */
      homeSublabel: string;
      /** Longer label on the products page. */
      sublabel: string;
      dictionary: {
        character: string;
        reading: string;
        pos: string;
        gloss: string;
      };
      title: string;
      /** Single intro used on Home. */
      homeBody: string;
      paragraphs: string[];
      status: string;
      link: string;
      contact: Action;
    };
  };
  contact: {
    meta: Meta;
    hero: Hero;
    emailLabel: string;
    subject: string;
    include: SectionIntro & { items: string[] };
    languages: Card;
    companyTitle: string;
    numberLabel: string;
    officeLabel: string;
    builder: {
      title: string;
      lede: string;
      name: string;
      business: string;
      need: string;
      needs: string[];
      language: string;
      languages: string[];
      message: string;
      messagePlaceholder: string;
      submit: string;
      copy: string;
      copied: string;
      bodyLabels: { name: string; business: string; need: string; language: string };
    };
  };
  careers: {
    meta: Meta;
    hero: Hero;
    openings: Card;
    include: SectionIntro & { items: string[] };
    emailLabel: string;
    cta: string;
    subject: string;
  };
  privacy: {
    meta: Meta;
    hero: Hero;
    sections: Card[];
    updated: string;
  };
};
