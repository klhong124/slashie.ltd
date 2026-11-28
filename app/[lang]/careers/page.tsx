import { notFound } from "next/navigation";
import { Arrow, ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Check, Eyebrow, Section } from "@/components/section";
import { company } from "@/content/company";
import { getCopy, isLocale, pageMetadata } from "@/content/get-copy";
import { JsonLd, breadcrumbJsonLd } from "@/lib/json-ld";

export async function generateMetadata({ params }: PageProps<"/[lang]/careers">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "/careers", getCopy(lang).careers.meta);
}

export default async function CareersPage({ params }: PageProps<"/[lang]/careers">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = getCopy(lang);
  const { careers } = copy;
  const mailto = `mailto:${company.careersEmail}?subject=${encodeURIComponent(careers.subject)}`;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(copy, "/careers", careers.meta.title)} />
      <PageHero hero={careers.hero} locale={lang} />
      <Section tone="canvas">
        <div className="max-w-3xl space-y-4">
          <section className="rounded-xl border border-line bg-surface p-6 md:p-8">
            <h2 className="text-xl leading-7 font-medium tracking-[-0.02em]">{careers.openings.title}</h2>
            <p className="mt-3 text-base leading-7 text-pretty text-muted">{careers.openings.body}</p>
          </section>
          <section className="rounded-xl border border-line bg-surface p-6 md:p-8">
            <Eyebrow>{careers.include.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-xl leading-7 font-medium tracking-[-0.02em]">{careers.include.title}</h2>
            <ul className="mt-5 space-y-3">
              {careers.include.items.map((item) => (
                <li key={item} className="flex gap-3 text-base leading-6">
                  <Check />
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border border-line bg-surface p-6 md:p-8">
            <h2 className="text-xl leading-7 font-medium tracking-[-0.02em]">{careers.emailLabel}</h2>
            <div className="mt-6">
              <ButtonLink href={mailto}>
                {careers.cta}
                <Arrow />
              </ButtonLink>
            </div>
            <p className="mt-5 text-base leading-7">
              <a
                href={`mailto:${company.careersEmail}`}
                className="font-medium break-all text-ink underline underline-offset-4"
              >
                {company.careersEmail}
              </a>
            </p>
          </section>
        </div>
      </Section>
    </>
  );
}
