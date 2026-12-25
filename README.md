# Slashie Ltd

Corporate site for [Slashie Ltd](https://slashie.ltd), a UK company (no. 17276315) that helps Cantonese-speaking business owners in the UK grow their business with websites, apps and online systems.

## Pages

| Page | English | 繁中 (zh-HK) |
| --- | --- | --- |
| Home | `/` | `/zh-hk` |
| Services & solutions | `/services` | `/zh-hk/services` |
| Products (Slashie, DanPartners) | `/products` | `/zh-hk/products` |
| Pricing | `/pricing` | `/zh-hk/pricing` |
| Team | `/team` | `/zh-hk/team` |
| Careers | `/careers` | `/zh-hk/careers` |
| Contact (enquiry builder) | `/contact` | `/zh-hk/contact` |
| Privacy | `/privacy` | `/zh-hk/privacy` |

Routes live in `app/[lang]/`. `proxy.ts` serves English from unprefixed URLs by rewriting them to `/en/...`, and redirects any `/en/...` URL to its unprefixed form. Search engines get per-page titles, descriptions, canonical and hreflang links (en-GB, zh-HK, x-default), a bilingual sitemap, and JSON-LD for the business (ProfessionalService with languages and UK service area), its services, FAQs and breadcrumbs. All copy lives in typed files: `content/types.ts`, `content/en.ts` and `content/zh-hk.ts`. The visual system follows [slashie.app](https://slashie.app): Geist, the green `#00DC82` pill, white cards with a hairline and a light shadow.

## Requirements

- [Bun](https://bun.sh) 1.4 or newer
- Node.js 22, which Next.js uses under the hood

## Run

```bash
bun install
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
bun run build
bun start
```

`bun run lint` runs ESLint and `bun run test` runs the unit tests.

The site itself needs no environment variables. The chat assistant needs one, below. Do not commit secrets.

## Chat assistant

The button in the corner of every page opens an AI assistant that answers in English or Traditional Chinese, from this site's published copy and nothing else.

| Variable | Needed | What it does |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Yes | Lets `/api/chat` call Claude. Only the server reads it. Without it the assistant opens and says it isn't available. |
| `ANTHROPIC_MODEL` | No | Any Claude model ID. Defaults to `claude-haiku-5-5`. |

For local development, copy `.env.example` to `.env.local` and add a key. On Vercel, add the key under **Settings → Environment Variables** and redeploy.

- **What it knows.** `lib/chat/context.ts` turns `content/company.ts` and every page in `pagePaths` into an outline, in both languages. Edit the copy and the assistant follows on the next deploy. Never write company facts into `lib/chat/`. The rules it answers by are in `lib/chat/system-prompt.ts`.
- **Its own words.** Labels, errors and the greeting are in `content/chat.ts`. The suggested questions are the first four of `home.faq`.
- **Limits.** `lib/chat/limits.ts` has the length of a question and of a chat, and the questions per visitor per minute and per day.
- **Privacy.** Messages go to Anthropic. The site doesn't store or log them, and the privacy page says so. Keep the two in step.

Decisions to revisit:

- **2026-12-25, temporary: rate limits live in memory.** Each server instance counts for itself and a restart forgets, because the site has no store to share counts in. Until it has one, a monthly spend limit on the API key is what caps the cost, so set one in the [Claude Console](https://platform.claude.com/spending/rate-limits).
- **2026-12-25: visitors are told apart by the address Vercel reports.** That holds while Vercel serves the domain directly. With a proxy such as Cloudflare in front, `getVisitorId` in `lib/chat/request.ts` has to change, or all visitors share one limit.

## Deploy on Vercel

1. Import the GitHub repository `klhong124/slashie.ltd`.
2. Framework preset: Next.js. Vercel uses Bun when `bun.lock` is present.
3. Add `ANTHROPIC_API_KEY` for the chat assistant. Everything else works without it.
4. Deploy. The production build command is `bun run build`.

## Point slashie.ltd at Vercel

The domain is registered and not yet pointed anywhere. After the project is deployed:

1. In the Vercel project, open **Settings → Domains** and add `slashie.ltd`. Add `www.slashie.ltd` as well if you want it to redirect.
2. At the registrar, set the DNS records Vercel shows for the domain. Vercel’s usual records, which the dashboard will confirm, are:
   - Apex (`slashie.ltd`): `A` record to `76.76.21.21`
   - `www`: `CNAME` to `cname.vercel-dns.com`
3. Wait for DNS to propagate and for Vercel to issue the certificate. HTTPS is automatic once the domain verifies.

Use the records on the Vercel domain screen if they differ from the ones above.

## Content still needed

Search for `TODO(owner)` in `content/`:

- **Pricing**: every tier shows `£TBC`. Replace `price` (and confirm each tier's `includes`) in `pricing.groups`. Do not publish invented prices or payment terms.
- **Team**: `team.members` is empty and renders nothing. Add people only when they are real and have approved their listing.
- **Pricing comparison**: confirm the feature ticks in `pricing.compare`.
- **Privacy notice**: have `privacy.sections` reviewed.
- **WhatsApp**: set `whatsapp` in `content/company.ts` to show WhatsApp buttons. Empty means hidden.
- **DanPartners**: `products.dan.summary` is a placeholder. Do not invent product or technology details there.

Registered office and company number are the details already published on [slashie.app/terms](https://slashie.app/terms) and the Companies House record. Enquiries go to hello@slashie.ltd.
