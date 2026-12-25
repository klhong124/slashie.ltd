import { company, registeredOffice } from "@/content/company";
import { localeHref } from "@/content/get-copy";
import type { Faq, SiteCopy } from "@/content/types";

const orgId = `${company.url}/#organization`;

const absolute = (path: string) => `${company.url}${path === "/" ? "" : path}`;

/** Company-wide graph: the business, its products and the website. */
export function organizationJsonLd(copy: SiteCopy) {
  const inLanguage = copy.htmlLang;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: company.name,
        legalName: company.legalName,
        url: company.url,
        logo: `${company.url}/brand/slashie-mark.svg`,
        image: `${company.url}/brand/slashie-ltd.png`,
        email: company.email,
        description: copy.home.meta.description,
        slogan: copy.home.hero.title,
        knowsLanguage: ["en-GB", "yue", "zh-Hant-HK"],
        identifier: {
          "@type": "PropertyValue",
          propertyID: "UK Companies House number",
          value: company.number,
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: company.office.street,
          addressLocality: company.office.locality,
          postalCode: company.office.postalCode,
          addressCountry: company.office.country,
        },
        location: { "@type": "Place", address: registeredOffice },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: company.email,
          areaServed: "GB",
          availableLanguage: ["English", "Cantonese"],
        },
        brand: [
          { "@type": "Brand", name: "SlashieApp", url: "https://slashie.app" },
          { "@type": "Brand", name: "Dan", url: "https://dan.partners" },
        ],
        makesOffer: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "SoftwareApplication",
              name: "SlashieApp",
              applicationCategory: "MarketplaceApplication",
              url: "https://slashie.app",
              description: copy.products.slashie.summary,
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "SoftwareApplication",
              name: "Dan",
              applicationCategory: "BusinessApplication",
              url: "https://dan.partners",
              description: copy.products.dan.homeBody,
            },
          },
        ],
        sameAs: [company.linkedin, company.githubOrg, company.registerUrl],
      },
      {
        "@type": "WebSite",
        "@id": `${company.url}/#website-${copy.locale}`,
        url: absolute(localeHref(copy.locale, "/")),
        name: company.name,
        inLanguage,
        publisher: { "@id": orgId },
      },
    ],
  };
}

export function faqJsonLd(items: Faq[], locale: SiteCopy["htmlLang"]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbJsonLd(copy: SiteCopy, path: string, name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: company.name, item: absolute(localeHref(copy.locale, "/")) },
      { "@type": "ListItem", position: 2, name, item: absolute(localeHref(copy.locale, path)) },
    ],
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
