import type { SiteCopy } from "@/content/types";
import { company, registeredOffice } from "@/content/company";

/**
 * Hong Kong Traditional Chinese. Body copy is written Chinese (書面語).
 * Slashie product lines are faithful translations of the locked English copy,
 * and "Slashie Pro" stays the product name.
 */
export const zhHk: SiteCopy = {
  locale: "zh-hk",
  htmlLang: "zh-HK",
  ogLocale: "zh_HK",
  chrome: {
    skip: "跳至主要內容",
    menu: "選單",
    close: "關閉",
    navAria: "主要導覽",
    languageLabel: "語言",
    nav: [
      { href: "/products", label: "產品" },
      { href: "/contact", label: "聯絡" },
    ],
    cta: { href: "/contact", label: "聯絡" },
    footer: {
      tagline:
        "Slashie Ltd 是一間英國軟件公司。我們開發並營運自家產品：地圖優先的本地任務市集 SlashieApp，以及人工智能驅動的收銀及落單系統 Dan（單）。",
      pages: "頁面",
      products: "產品",
      contact: "聯絡",
      register: "公司註冊紀錄",
      registration: `${company.name} 是一間在英格蘭及威爾斯註冊的公司。公司編號 ${company.number}。註冊辦事處：${registeredOffice}。`,
      careers: "招聘",
      privacy: "私隱",
    },
    mobileCta: "聯絡",
    newTab: "於新分頁開啟",
  },
  ctaBand: {
    title: "對我們的產品有疑問？",
    body: "請電郵 Slashie Ltd：hello@slashie.ltd。可用廣東話或英文書寫。",
    primary: { href: "/contact", label: "聯絡" },
    secondary: { href: "/products", label: "查看產品" },
  },
  home: {
    meta: {
      title: "Slashie Ltd｜SlashieApp 與 Dan 背後的英國公司",
      description:
        "Slashie Ltd 是一間英國軟件公司。我們開發地圖優先的本地任務市集 SlashieApp，以及為餐廳、食品店和小型網店而設、由人工智能驅動的收銀及落單系統 Dan（單）。",
    },
    hero: {
      eyebrow: "英國軟件公司",
      title: "SlashieApp 與 Dan 背後的公司。",
      lede: "Slashie Ltd 開發並營運自家產品。SlashieApp 是地圖優先的本地任務市集。Dan（單）是為餐廳、食品店和小型網店而設、由人工智能驅動的收銀及落單系統。",
      continuation:
        "本網站介紹公司及其產品。使用產品請前往 slashie.app 或 dan.partners。公司網站備有英文及繁體中文。",
      primary: { href: "/products", label: "查看產品" },
      secondary: { href: "/contact", label: "聯絡" },
      chips: ["英國註冊公司", "SlashieApp", "Dan（單）"],
    },
    brief: {
      title: "我們的產品",
      status: "Slashie Ltd 出品",
      rows: [
        { label: "SlashieApp", value: "地圖優先的本地任務" },
        { label: "Dan（單）", value: "收銀及落單" },
        { label: "公司", value: "Slashie Ltd" },
        { label: "電郵", value: "hello@slashie.ltd" },
      ],
    },
    trust: [
      { label: "英國公司註冊處", value: `編號 ${company.number}`, href: company.registerUrl },
      { label: "SlashieApp", value: "slashie.app", href: "https://slashie.app" },
      { label: "Dan（單）", value: "dan.partners", href: "https://dan.partners" },
      {
        label: "測試本網站速度",
        value: "PageSpeed Insights",
        href: `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(`${company.url}/zh-hk`)}`,
      },
    ],
    products: {
      eyebrow: "產品",
      title: "我們開發並營運的軟件",
      lede: "SlashieApp 與 Dan 是 Slashie Ltd 的兩項獨立產品。Dan 以 Slashie Ltd 名義經營。",
      more: { href: "/products", label: "了解我們的產品" },
    },
    about: {
      eyebrow: "公司",
      title: "Slashie Ltd 簡介",
      lede: "一間開發自家軟件產品的英國公司。",
      items: [
        {
          title: "自家產品",
          body: "Slashie Ltd 開發 SlashieApp 與 Dan。本網站向公眾介紹公司及這兩項產品。",
        },
        {
          title: "英國註冊",
          body: `Slashie Ltd 在英格蘭及威爾斯註冊，公司編號 ${company.number}。`,
        },
        {
          title: "英文及繁體中文",
          body: "本網站備有英文及繁體中文，中文以香港語氣書寫。",
        },
        {
          title: "公司聯絡",
          body: "可用廣東話或英語電郵 hello@slashie.ltd。我們會以這個公司地址回覆。",
        },
      ],
    },
    faq: {
      eyebrow: "常見問題",
      title: "關於 Slashie Ltd",
      items: [
        {
          question: "Slashie Ltd 做甚麼？",
          answer: "Slashie Ltd 是一間英國軟件公司。我們開發並營運自家產品：SlashieApp 與 Dan（單）。",
        },
        {
          question: "SlashieApp 是甚麼？",
          answer:
            "SlashieApp 是 slashie.app 上地圖優先的本地任務市集。用戶發佈任務，附近的工作者報價，付款由雙方直接處理。Slashie 不會從工作中抽成。",
        },
        {
          question: "Dan 是甚麼？",
          answer:
            "Dan（單）是為餐廳、食品店和小型網店而設、由人工智能驅動的收銀及落單系統。詳情及示範見 dan.partners。",
        },
        {
          question: "如何聯絡公司？",
          answer: "請以廣東話或英語電郵 hello@slashie.ltd。公司資料見聯絡頁。",
        },
      ],
    },
  },
  products: {
    meta: {
      title: "產品：SlashieApp 及 Dan",
      description:
        "Slashie Ltd 的產品：slashie.app 上地圖優先的本地任務市集 SlashieApp，以及 dan.partners 上由人工智能驅動的收銀及落單系統 Dan（單）。",
    },
    hero: {
      eyebrow: "產品",
      title: "我們自行開發並營運的產品。",
      lede: "Slashie Ltd 是 SlashieApp 與 Dan 背後的英國公司。SlashieApp 與 Dan 是兩項獨立產品。Dan 以 Slashie Ltd 名義經營。",
    },
    slashie: {
      name: "SlashieApp",
      tagline: "幫手就在街角。發佈任務。收取本地報價。直接付款。",
      summary:
        "發佈任務，向附近的工作者收取報價，再選擇你想要的人。你直接付款給工作者 —— Slashie 不會從工作中抽成。",
      category: "我們是本地服務市集。",
      highlights: ["顧客免費", "工作者每月享有免費報價額度", "不從工作抽成"],
      points: [
        {
          title: "顧客免費",
          body: "發佈任務、比較報價和選擇工作者，全部免費。",
        },
        {
          title: "工作者每月免費報價",
          body: "免費計劃下，工作者每月最多可為 3 項任務報價；訂閱 Slashie Pro 即可取消此上限。詳情見 slashie.app/pricing。",
        },
        {
          title: "不從工作抽成",
          body: "顧客在 Slashie 以外直接付款給工作者。Slashie 不會代收或保管工作酬金，亦不會從中抽成。",
        },
      ],
      link: "前往 slashie.app",
      howTitle: "SlashieApp 如何運作",
      customers: {
        title: "顧客",
        steps: [
          "發佈任務，附上描述、相片、地點和預算。",
          "附近的工作者向你報價。",
          "比較報價，選擇你想要的工作者。",
          "工作完成後，直接付款給工作者。",
        ],
      },
      workers: {
        title: "工作者",
        steps: [
          "按類別、預算和距離瀏覽附近的任務。",
          "提交報價，附上價錢、留言和時間。",
          "顧客選中你之後開工。",
          "由顧客直接付款給你。",
        ],
      },
    },
    dan: {
      wordmark: "Dan",
      homeSublabel: "Dan（單）",
      sublabel: "Dan（單），一項以 Slashie Ltd 名義經營的獨立產品",
      dictionary: {
        character: "單",
        reading: "daan¹",
        pos: "名詞",
        gloss: "訂單；賬單",
      },
      title: "為店舖而設的收銀及落單系統。",
      homeBody:
        "Dan（單）是為餐廳、食品店和小型網店而設、由人工智能驅動的收銀及落單系統。店舖可在自己的網頁、餐桌和櫃檯接收訂單。餐牌和廚房單據可用中文、英文或兩者。",
      paragraphs: [
        "Dan（單）是為餐廳、食品店和小型網店而設、由人工智能驅動的收銀及落單系統。",
        "店舖可接受自取訂單、堂食訂單，或同時接受兩者。顧客在店舖自己的網頁下單。已付款的訂單會送到店舖的訂單板。",
        "餐牌和廚房單據可用中文、英文或兩者。Dan 可以與店舖現有的收銀機並行使用。",
        "人工智能助手可協助查詢餐牌和銷售，並在店舖確認後作出更改。",
        "現行詳情、示範和收費見 dan.partners。",
      ],
      status: "Dan 現已於 dan.partners 提供。",
      link: "前往 dan.partners",
      contact: { href: "/contact", label: "聯絡" },
    },
  },
  contact: {
    meta: {
      title: "聯絡 Slashie Ltd",
      description: "電郵 hello@slashie.ltd 聯絡 Slashie Ltd。可用廣東話或英語查詢 SlashieApp、Dan 或公司資料。",
    },
    hero: {
      eyebrow: "聯絡",
      title: "聯絡 Slashie Ltd。",
      lede: "可用廣東話或英語電郵給我們。我們會由 hello@slashie.ltd 回覆。",
    },
    emailLabel: "電郵",
    subject: "公司查詢",
    include: {
      eyebrow: "寫甚麼",
      title: "幾句就夠",
      items: ["查詢關於 SlashieApp、Dan 還是公司", "簡短說明你的問題", "想用廣東話還是英語"],
    },
    languages: {
      title: "廣東話 or English",
      body: "用哪種語言寫都可以，我們會用同一種語言回覆。",
    },
    companyTitle: "公司資料",
    numberLabel: "公司編號（英格蘭及威爾斯）",
    officeLabel: "註冊辦事處",
    builder: {
      title: "在此寫下你的訊息",
      lede: "填寫你知道的資料即可。我們會在你的電郵程式中開啟一封寄給我們的電郵，本網站不會儲存任何資料。",
      name: "你的名字",
      business: "公司或店舖（可選）",
      need: "這是關於甚麼？",
      needs: ["SlashieApp", "Dan（單）", "公司資料", "招聘", "其他"],
      language: "想用的語言",
      languages: ["廣東話", "English 英語"],
      message: "你的訊息",
      messagePlaceholder: "關於 SlashieApp、Dan 或公司的幾句話……",
      submit: "用電郵程式開啟",
      copy: "複製電郵地址",
      copied: "已複製",
      bodyLabels: { name: "名字", business: "公司", need: "主題", language: "語言" },
    },
  },
  careers: {
    meta: {
      title: "招聘",
      description: `Slashie Ltd 是一間開發 SlashieApp 與 Dan 的英國軟件公司。目前沒有公開招聘的職位。歡迎自薦，請電郵 ${company.careersEmail}。`,
    },
    hero: {
      eyebrow: "招聘",
      title: "與 Slashie Ltd 共事",
      lede: "Slashie Ltd 是一間英國軟件公司。我們開發並營運自家產品 SlashieApp 與 Dan。",
    },
    openings: {
      title: "目前沒有公開職缺",
      body: "我們目前沒有刊登任何職位。我們仍然歡迎工程師和設計師自薦及引薦。",
    },
    include: {
      eyebrow: "來信",
      title: "電郵請包括",
      items: ["簡短的自我介紹", "你希望參與的工作", "作品集、履歷、GitHub 或 LinkedIn 的連結"],
    },
    emailLabel: "電郵我們",
    cta: "發送職位查詢",
    subject: "職位查詢",
  },
  privacy: {
    meta: {
      title: "私隱",
      description: "Slashie Ltd 如何在 slashie.ltd 及你電郵我們時處理個人資料。",
    },
    hero: {
      eyebrow: "私隱",
      title: "私隱聲明",
      lede: "簡短清楚：本網站收集甚麼，以及我們如何處理你的電郵。",
    },
    /** TODO(owner): Have this notice reviewed before relying on it. */
    sections: [
      {
        title: "瀏覽本網站",
        body: "本網站不設 cookies，亦沒有任何分析或廣告追蹤程式。我們的寄存服務供應商 Vercel 可能會保留標準伺服器記錄（例如 IP 地址），以運作及保護網站。",
      },
      {
        title: "當你電郵我們",
        body: "如你電郵 hello@slashie.ltd，我們會使用你的訊息和聯絡資料回覆你。我們不會出售這些資料，亦不會用於無關的推廣。",
      },
      {
        title: "當你使用對話助理",
        body: "助理由人工智能驅動。你的訊息會傳送至營運該模型的 Anthropic 以撰寫回覆，並由 Anthropic 按其條款處理。本網站不會儲存對話內容。我們會在記憶體中短暫保留你的 IP 地址，以限制每位訪客的提問次數。請勿輸入個人或機密資料。",
      },
      {
        title: "你的權利",
        body: "根據英國資料保護法例，你可以查詢我們持有你的哪些資料，並要求更正或刪除。請電郵 hello@slashie.ltd。",
      },
      {
        title: "負責機構",
        body: `${company.name}，公司編號 ${company.number}，註冊辦事處：${registeredOffice}。`,
      },
    ],
    updated: "最後更新：2026 年 12 月 25 日",
  },
};
