import { notFound } from "next/navigation";
import { TextLink } from "@/components/button-link";
import { CtaBand } from "@/components/cta-band";
import { Faq } from "@/components/faq";
import { HomeHero } from "@/components/home-hero";
import { DanCard, SlashieCard } from "@/components/product-cards";
import { Index, Section } from "@/components/section";
import { SectionHeading } from "@/components/section-heading";
import { TrustStrip } from "@/components/trust-strip";
import { getCopy, isLocale, localeHref, pageMetadata } from "@/content/get-copy";
import { JsonLd, faqJsonLd } from "@/lib/json-ld";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "/", getCopy(lang).home.meta);
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = getCopy(lang);
  const { home, products } = copy;

  return (
    <>
      <HomeHero copy={copy} />
      <div className="mx-auto w-full max-w-[80rem]">
        <TrustStrip items={home.trust} locale={lang} newTab={copy.chrome.newTab} />
      </div>

      <Section id="products" tone="canvas">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow={home.products.eyebrow} title={home.products.title} lede={home.products.lede} />
          <TextLink href={localeHref(lang, home.products.more.href)}>{home.products.more.label}</TextLink>
        </div>
        <div className="mt-12 space-y-4">
          <SlashieCard
            slashie={products.slashie}
            more={home.products.more}
            locale={lang}
            newTab={copy.chrome.newTab}
          />
          <DanCard
            dan={products.dan}
            variant="home"
            more={home.products.more}
            locale={lang}
            newTab={copy.chrome.newTab}
          />
        </div>
      </Section>

      <Section id="about">
        <SectionHeading eyebrow={home.about.eyebrow} title={home.about.title} lede={home.about.lede} />
        <ul className="mt-12 grid gap-4 md:grid-cols-2">
          {home.about.items.map((item, index) => (
            <li key={item.title} className="flex gap-5 rounded-xl border border-line bg-surface p-6 shadow-e1 md:p-8">
              <Index value={index + 1} />
              <div>
                <h3 className="text-xl leading-7 font-medium tracking-[-0.02em]">{item.title}</h3>
                <p className="mt-2 text-base leading-6 text-pretty text-muted">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="faq" tone="canvas">
        <JsonLd data={faqJsonLd(home.faq.items, copy.htmlLang)} />
        <Faq intro={home.faq} items={home.faq.items} />
      </Section>

      <CtaBand copy={copy} />
    </>
  );
}
