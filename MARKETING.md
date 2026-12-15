# CoffinMail — the marketing site, and why it says what it says

Companion to `README.md` (what the product does) and `DEPLOY.md` (where it runs).
This file is the reasoning behind `www/`. Read it before editing copy: most of the
copy below is a deliberate consequence of something, and undoing the reasoning
silently breaks the page.

Hero and footer **visuals** are frozen. Everything between them, plus six new
pages, a blog, and the entire rendering pipeline, was built in this pass.

---

## 1. The position

**CoffinMail is not a password vault with a timer. It is a letter.**

Every direct competitor — Cipherwill, DeadSender, Alcazar, VaultPass, Inheritify —
sells a *container*: a place to put accounts, keys, seed phrases, documents. Their
headlines are about encryption and storage, and they price at $40–$999/yr.

CoffinMail's product is an *artifact*: something a person writes, in their own voice,
that arrives at the right moment to somebody who loves them. The attachments and the
sealed `.vault` file are the container. The letter is the thing.

So the homepage leads with what you can **send**. Security is a **veto criterion,
not a selling criterion** — nobody buys a dead man's switch *because* of AES-256, and
nobody refuses one because of it either.

## 2. Offerings on the homepage, mechanism on its own page

The page was rebuilt twice. The first attempt led with *how* it works — a day-by-day
ladder, an interactive clock, an architecture deep-dive. That was wrong:

- **A visitor cannot act on mechanism.** "Ten reminders over eighty days to two
  addresses" is a specification, not a reason to buy. What they can act on is: *you
  can send a letter, photographs, a recording, the passwords, where things are.*
- **The how already has a page.** `/features` carries the full sequence. Restating it
  on the homepage made the homepage a worse version of a page that already exists.

So `/` answers **what can I send, to whom, and what happens after** — and nothing
else. `/features` carries every day number, at 4,300 words, and nobody has to scroll
past reassurance to reach it.

## 3. The pages, in order

Static routes live in `src/routes.js`, which is the single source of truth read by
the router, the prerenderer, the sitemap generator and both SEO checkers.

| Route | Words | What it is for |
|---|---|---|
| `/` | ~1,950 | Nine numbered sections. Offerings first. |
| `/features` | ~4,370 | The whole mechanism, day by day. The "how" page. |
| `/pricing` | ~730 | The real schedule, computed from the product's formula. |
| `/security` | ~2,170 | Architecture, then what it does *not* protect against. |
| `/refunds` | ~1,070 | Pro-rata, automatic, and honest about Creem's discretion. |
| `/faq` | ~1,020 | Long tail, plus the second MoR disclosure. |
| `/blog` + 4 posts | ~1,200 each | The AEO/GEO surface. |
| `/privacy` | ~1,190 | One of the two pages Creem requires. |
| `/terms` | ~1,290 | The other, carrying the MoR and withdrawal notices. |
| `/contact` | ~870 | The support email Creem requires to be visible. |

## 4. Compliance — what Creem actually requires

Researched against `docs.creem.io`, Merchant Terms V2.0 and Buyer Terms V2.0.

**Required pages: exactly two.** Privacy Policy and Terms of Service. No slug is
ever specified — the requirement is existence and public accessibility. `/privacy`
and `/terms` both prerender, so neither needs JavaScript to load.

**Three obligations that are not phrased as page requirements, and are the real trap:**

1. **The merchant-of-record disclosure** (Merchant Terms §3.7). Buyers must be
   clearly told *before* completing a transaction that Creem is the merchant of
   record. The terms name your Terms page and your FAQ as valid homes, so it appears
   in **both** — `/terms` §5 and `/faq`.
2. **Product-specific terms pre-checkout** (§3.8). Same requirement, and where
   Creem's terms conflict with ours, **Creem's prevail**. Anything we leave out
   becomes our liability (§18.4.6).
3. **EU 14-day withdrawal carve-out** (Buyer Terms §8.2). Digital content delivered
   immediately needs the buyer's prior express consent, or the statutory right
   applies with no digital fallback. Stated plainly in `/terms` §5.

**Also done:**
- `support@coffinmail.com` is in the footer of every page, and the same address is
  what must be set in Creem's dashboard — a mismatch is the single most common
  re-review trigger. We commit to **three working days**, which is stricter than the
  "7 days" on Creem's help page.
- **No prohibited content.** Death, estates and digital legacy are unrestricted.
  The banned neighbour is "fortune-telling, metaphysical and spiritual outcome
  services", so the copy never claims to know, predict or determine an outcome. It
  is software, message delivery and data custody, and §2 of the terms says so in
  the negative.
- **No fake reviews, counts, uptime or security badges** — there are none, and the
  review checklist bans inventing them.
- `www` now has a `_headers` file (it did not), so it gets `X-Frame-Options: DENY`
  and immutable caching on hashed assets.

**Disclose both domains at onboarding.** Merchant Terms §6.4.3 makes it a breach to
use Creem "on apps, sites or webpages not disclosed", and §18.8.2 counts undisclosed
sites as a fundamental breach. `www.coffinmail.com` *and* `app.coffinmail.com` both
have to be given to Creem.

## 5. Rendering — the change that matters most

The site used to ship `<div id="root"></div>` and a JavaScript bundle. Google
executes that and ranks it. An answer engine, which fetches raw HTML and lifts a
sentence to quote, mostly does not — and it got an empty page.

**Every route is now a static HTML file with its own `<head>`.** `npm run build`
runs `scripts/prerender.mjs`, which renders each route through Vite's SSR loader and
writes `dist/<route>/index.html`. Fifteen files, 386–4,370 words each, readable with
JavaScript disabled. `main.jsx` hydrates rather than re-rendering.

Three things that had to be right for this to work, each found by fixing a real
error rather than by guessing:

- **`buildHead()` is pure.** It used to write tags from a `useEffect`, which never
  runs on the server. One function now produces the head for both the prerenderer and
  the browser, so they cannot drift.
- **React 19's `renderToString` emits `<link rel="preload">` for images** that the
  client never renders. Left in the body they make React find extra children and
  hydration fails on every page with an image. The prerenderer lifts them into
  `<head>`, which is what React's own streaming SSR does.
- **`vite preview` cannot verify any of this.** It runs `appType: 'spa'` and answers
  *every* path with `dist/index.html`, so a prerendered page is never actually
  served and checking against it silently tests the homepage. `npm run preview` now
  runs `scripts/serve.mjs`, which resolves `/a/b` → `/a/b/index.html` the way
  Cloudflare Pages does.

## 6. The blog

Four posts in `content/posts/*.md`, rendered by `scripts/content.mjs` — a ~60-line
markdown reader rather than a dependency. They exist to be *findable and quotable*,
not to sell. Each answers a question someone types into a search engine verbatim:
what happens to my accounts when I die, how do I start a letter, will Google do this
for me, why did I stop using the thing I paid for.

They are the reason `llms.txt` has a **question** section, and the reason the sitemap
is generated. A hand-maintained sitemap rots the moment a post is added; this one
cannot.

## 7. SEO, AEO and GEO

- **`sitemap.xml` is generated**, one entry per route and per post. The old
  hand-maintained file had five URLs and the site had five pages.
- **`llms.txt` and `/.well-known/ai.txt` are generated** from the same FAQ array the
  page renders, so the brief an answer engine reads cannot disagree with the page.
- **One head builder, two consumers.** The schema, the canonical, the title and the
  description are all produced by `buildHead()`; the prerenderer writes them into
  the file and the browser rewrites them identically on navigation.
- **The checkers read the route registry.** `check-seo.mjs` and `check-schema.mjs`
  each carried their own hardcoded copy of five paths, which meant every page added
  since was silently unchecked — the worst failure mode for a checker, because it
  looks like coverage.
- **`check-schema.mjs` now reads the built files instead of driving a browser.** It
  asserts the body is actually server-rendered, so a build that stopped prerendering
  fails the check rather than shipping empty pages.
- **JSON-LD** is `Organization` + `WebSite` + `WebPage` + `ImageObject` +
  `BreadcrumbList` everywhere, plus `FAQPage` on `/` and `/faq`, `HowTo` on `/`,
  and `BlogPosting` + `Blog` on the blog. Every referenced `@id` resolves — the
  dangling-reference walk is the assertion that keeps that true.
- **`robots.txt` fixed.** It previously allowed `CCBot` and disallowed `CCBot-
  training`, which are the same crawler. Citation bots are allowed, training crawlers
  refused.

## 8. Rules the copy must keep

From the product, not from marketing. Breaking any of these makes the site a lie.

- Three months free, **no card** — not at the start and not at the end.
- Ten reminders across eighty days, to two addresses, before anything escalates.
- A named person is **never** asked to confirm a death. Two buttons, no proof, and
  doing nothing is a complete answer.
- Silence is never a verdict. "They are alive" resets everything, once per silence,
  and the next silence gets thirty days rather than twelve.
- **Nothing ever costs more than $500.** A ceiling, not a tier.
- One payment. Nothing renews.
- No legal standing. Not a will, not probate, not a death certificate.
- Nobody at the service can read a letter. Not an admin, not support.
- **Nothing is ever deleted**, and nothing is sent because a trial lapsed.
- A slot is a promise to keep checking, not a subscription.

Every price is computed by `www/check-price.mjs` from the same formula
`public.price_cents` uses. The FAQ and HowTo schema are generated from the arrays
the page renders, and `check-schema.mjs` asserts every FAQ question appears verbatim
in the body.

### Two numbers that were wrong and are now right

Both were live on the previous page, both checkable against `engine.js`:

1. Reminders run on **day 1**, not day 3 (`REMINDER_DAYS = [1, 4, 9, …, 78]`). Day 3
   is `BACKUP_AFTER_DAYS`, a different fact about the second address.
2. The short way is **about three months** from the last check-in, not a month and a
   half. `interval (30) + grace (30) + deliver (34) = 94 days`.

## 9. Voice

Short sentences. Plain words. No skull, no ticking clock, no "final message", no
counting down at the reader. The product has a warm voice
(`src/lib/templates.js:9-21`) and the page matches it: it says hard things calmly and
then moves on.

The tone is a person who has thought about this carefully and is not in a hurry to
sell it to you. That is the only tone that works when the subject is death.

## 10. What is deliberately absent

- **Customer counts, testimonials, uptime, security badges.** There are none.
  Inventing them is the fastest way to lose a high-trust buyer and it fails Creem
  review outright.
- **"Lifetime".** A promise about *our* existence, which nobody can keep. The button
  says **Forever**, and what is actually promised is that the words are exportable
  forever.
- **Urgency, countdowns, scarcity.** Fake deadlines are fatal where the visitor is
  already anxious.
- **Anything that sounds like fortune-telling.** The banned category next to this one
  is spiritual and metaphysical outcome services, so the language is always software,
  delivery and custody.

## 11. Known issues, not in this file

1. **The live database is three migrations behind on the price ladder.**
   `/quote` 500s on `years=1` and on `years=0`, which is the free trial. The site
   quotes the intended ladder. **`supabase db push` before launch**, or the hero CTA
   leads to a 500.
2. **`Terms` §12 still has a blank.** The registered company name, address and
   governing law are to be filled in before taking payment. Creem collects this at
   onboarding but a blank on a public terms page is a weak signal in a trust
   category.
3. **`Privacy` says the site sets no cookies while loading Google Fonts.** That is
   honest as written and inconsistent in practice. Self-hosting the two families
   fixes both, and removes a render-blocking third-party request from the critical
   path.
4. **`www`'s Cloudflare Pages project is undocumented in `DEPLOY.md`** — nobody
   outside this repo knows its root directory, build command, or whether it
   rebuilds on push.