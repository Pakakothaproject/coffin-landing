# Creem compliance — CoffinMail

Everything Creem requires to approve the store, what we have done about it, and
what is still outstanding. Written against Merchant Terms V2.0, Buyer Terms V2.0,
and the account-review docs, all fetched 18 October 2026.

**Rejection is final and non-appealable.** Creem's own words: *"We don't re-review
a rejected account for the same business"* and *"A rejected product under a new
store reaches the same decision."* There is one attempt. This file is the
preparation for it.

Run `npm run check:creem` to verify the machine-checkable half. **44 checks.**

---

## 1. What Creem actually requires

The published review checklist is ten rows. Only three of them are about content:

| Checklist row | Status |
|---|---|
| Product is live | ✅ app + site both up |
| No false information | ✅ verified by `check-creem.mjs` |
| **Privacy Policy & Terms of Service** | ✅ `/privacy`, `/terms`, prerendered |
| Product clearly visible | ✅ nine numbered sections on the homepage |
| No trademark conflicts | ⚠️ **not checked — see §6** |
| Pricing is visible | ✅ `/pricing` + homepage table |
| Acceptable use | ✅ see §3 |
| **Customer support email** | ✅ `support@coffinmail.com`, 16 placements |
| Moderation API | n/a — AI image/video only |
| Not on prohibited list | ✅ see §3 |

The checklist is the floor. Two obligations that are **not phrased as page
requirements** are where merchants actually get caught.

## 2. The three hidden obligations

### 2.1 Merchant-of-record disclosure — MT §3.7

> "The Merchant shall ensure that Buyers are **clearly informed, before
> completing a transaction** through the Service, that the payment will be
> processed by Creem as the merchant of record. This information should be
> presented in a transparent and accessible manner, **for example in the
> Merchant's terms of sale, FAQ section, or checkout flow.**"

The clause names three valid homes. We use all three, plus the price page:

- `/terms` §5 — the terms of sale
- `/faq` — the FAQ, rendered as an ink callout so it is impossible to miss
- `/pricing` — next to the price, where the buying decision is actually made
- the footer — on every page

Creem's legal entity, **Armitage Labs OÜ** (registry 16977866, Rotermanni 14,
Tallinn 10111), is named in `/terms` §5, because that is who appears on the
invoice and the card statement.

`check-creem.mjs` fails if this appears on fewer than two pages, or if it is
missing from the terms, the FAQ, **or the pricing page**.

### 2.2 Product-specific terms pre-purchase — MT §3.8

> "The Merchant shall ensure that the Product specific terms and conditions
> applicable to the Buyer, **including relevant pricing and privacy policies**…
> are provided to Buyers in a clear and comprehensible manner **before completing
> a transaction**."

And on conflict:

> "In the event of any conflict or inconsistency between these Merchant Terms and
> any product-specific terms… **these Merchant Terms shall prevail.**"

Our terms prevail *nowhere*. Creem's beat ours and we indemnify the gap
(§18.4.6). This is why the site states what it can and cannot promise rather than
what would be most reassuring.

### 2.3 EU 14-day withdrawal carve-out — Buyer Terms §8.2

> "The Consumer gives a **prior express consent** for the commencement of the
> delivery of a Product that is digital content which is not delivered on a
> physical medium before the end of the **14 days withdrawal period**. The
> Consumer expressly agrees that the right of withdrawal does not apply…"

Stated in `/terms` §5, next to the MoR disclosure. The checker requires **both**
the withdrawal right **and** a statement that delivery begins immediately —
because the carve-out only works with consent to instant delivery, and the right
alone is not enough.

## 3. Product category

The prohibited list has 21 items. None touch this product. The nearest neighbour
is the one to stay away from:

> "Metaphysical, fortune-telling, and spiritual outcome services"

So the copy never claims to know, predict or determine anything. `/terms` §2 says
it in the negative, and `check-creem.mjs` greps the whole site for
fortune-telling, tarot, astrology, psychic and outcome-prediction language.

Also prohibited and also checked: **remote digital file-sharing services and
cyberlockers**. We are not a file-sharing service and do not describe ourselves as
one. We hold a user's own content for them, with no public share links.

**Restricted** (needs extra verification) includes *"Services of any kind,
including, but not limited to marketing, design, web development, consulting."*
Read literally that would swallow every SaaS, including Creem's own acceptable
list ("Software & SaaS"). The sensible reading is human-delivered agency work. Our
mitigation is that the product is unmistakably self-serve software. **§6 asks Creem
to confirm.**

Death, estates and digital legacy are **not restricted**. Verified by searching
the entire 908 KB docs corpus.

## 4. Money

### What we get wrong about ourselves

Creem's homepage says *"chargeback liability sit with Creem, not with you."*
**That is wrong, and the terms govern.** MT §11.6 puts it on us:

> "The Merchant bears **full financial responsibility** for chargebacks… including
> the original transaction amount, any associated fees, penalties, and costs."

Cost of one upheld chargeback on a $500 sale:

| | |
|---|---|
| Refunded amount | $500.00 |
| Chargeback fee (§ refunds doc) | $25.00 |
| Original processing fee, not returned (3.9% + $0.40) | $19.90 |
| **Total** | **$544.90 — 109% of order value** |

### The 60-day window

> "Creem reserves the right to issue refunds within 60 days of purchase at our
> discretion. **Even if you maintain a 'no refunds' policy**…"

It is a *window*, not a deadline, and it beats our terms. **A non-refundable clause
protects nobody.** So `/terms` §6 says so plainly rather than pretending otherwise —
which is both more honest and, under §18.4.4, less of a misrepresentation risk.

### §6 Refunds, in the Terms

Buyer Terms §9.3 makes our refund criteria the operative test for every refund:

> "All refunds and chargebacks… are handled exclusively by Creem **based on
> eligibility criteria as specified in the Product specific terms and conditions**"

So they have to exist, and they have to be in the Terms — not only on `/refunds`.
`/terms` §6 states four commitments (thirty days pro rata; a slot is never
converted into a charge; words are never deleted by a refund or lapse; a
shutdown refunds everything) and then the two things we cannot promise.

## 5. Support

> "Respond to customer requests within 3 business days. If you do not respond
> within that timeframe, **Creem may issue a refund on your behalf**." — MT
> §11.3.1, §11.4

You set the SLA (MT §11.2); Creem can override it and **you reimburse**
(§11.4). The clock is asymmetric: slow responses cost real money, fast ones cost
nothing.

`/contact` commits to three working days. **The inbox must be monitored and
auto-acknowledging.** This is the one obligation with a direct cash penalty.

## 6. Still outstanding — none of it is in the HTML

These are the things that actually get a store rejected, and no checker can see
them from here. They are listed as `·` in the checker output so they are never
silently passed.

1. **Email `support@creem.io`** and get written confirmation that a self-serve
   dead-man's-switch SaaS is neither prohibited nor restricted. Quote the
   "Services of any kind" ambiguity in §3. **One shot — this is the highest-value
   action on the list.**
2. **Set `Settings → Business Details → Contact Email`** to exactly
   `support@coffinmail.com`. Mismatch here is re-review trigger **#1**.
3. **Trademark-clear "CoffinMail"** before it goes in a Creem product title
   (checklist row). There is an adjacent real-world market.
4. **Run a Creem test purchase.** Product name and description must tell the same
   story as this site — the description appears on the receipt, so a buyer sees
   both. `description` is a required field; there is no neutral placeholder.
5. **Disclose BOTH `www.coffinmail.com` and `app.coffinmail.com`** at onboarding.
   MT §4.3 requires "all apps, sites or webpages it operates"; §6.4.3 makes
   undisclosed sites a breach; §18.8.2 makes it a **fundamental breach** with a
   consequence ladder running to permanent UBO-wide closure (§20.6).
6. **One store, one domain.** Creem's FAQ: "Each website must have its own Creem
   store… Using one store for multiple websites will cause review issues and is
   not supported." And MT §18.7 lets Creem reach a **different store under the
   same UBO** to recover damages from this one.
7. **A reviewer account that cannot dispatch a real letter.** MT §5.4.3 lets
   Creem demand credentials to test as a user — which could otherwise send a
   letter to a real recipient.
8. **`tax_category: saas`.** Never issue your own invoice — MT §9.3 forbids it.
9. **Never put letter content, recipient names or PII in Creem `metadata` or
   custom fields.** It round-trips into webhook payloads and is retained as
   Account Content, licensed to Creem under MT §13.3 — a clause broad enough to
   matter for a product whose entire promise is "nobody can read these letters".
10. **Be ready for MT §5.4.4** — read access to your analytics to verify domain
    ownership. Have an account you can grant on request.

## 7. Things deliberately not said

Checked by `check-creem.mjs` across every page:

| Not claimed | Why |
|---|---|
| Customer counts, testimonials, star ratings | Checklist row: "No false information". MT §18.4.4 indemnifies, **legal costs regardless of outcome** (§18.5). |
| Uptime or SLA figures | Nothing to back them with. |
| "We guarantee your letters are delivered" | §18.4.4. A delivery promise made on the basis of silence, a scheduled job and an email provider is a misrepresentation waiting to be found. |
| End-to-end encryption, zero-knowledge | §18.4.4 + §18.4.3 (data-protection rights). Only claim encryption you can describe and demonstrate. |
| Named competitors | §3.4.6 rights warranty; §18.4.3 legal costs. |
| `uncensored` / `no filter` / `NSFW` / `18+` / `unfiltered generation` | Listed re-review trigger. A keyword-matching reviewer reads a stray token as an admission. |

And one framing note: **the privacy promise is scoped to letter content, never to
the transaction.** Creem, as MoR, holds the buyer's name, email, billing address
and payment data. "Nobody but you ever sees your data" is false on its face — only
"nobody can read your letters" is true, and that is what the site says.

## 8. Two doc conflicts, resolved

- Creem's homepage says chargeback liability sits with Creem. **MT §11.6 and
  §11.4 say the opposite, and the terms govern.** We do not rely on the homepage.
- The homepage FAQ says checkout runs on "your own domain"; the custom-domains
  doc says **root domains are not supported**. Plan for `pay.coffinmail.com`.
  Note also: **Apple Pay does not work in embedded checkout** (Apple requires the
  top-level domain be registered), so use the hosted page.

## 9. What we fixed along the way

Checking compliance surfaced three defects that had nothing to do with Creem and
everything to do with the site being untrue:

1. **The live database was three migrations behind on the price ladder.** `/quote`
   returned **500** for `years=0` (the free trial) and for `years=1` (the term the
   hero CTA offers). Applied, and the assertions inside the migration caught an
   arithmetic error of their own — the 5-message 10-year cell said $365 where the
   formula, the engine and the website all say $265. The migration was fixed, not
   the price.
2. **`Number(raw.years) || 1` silently upgraded the free trial to a paid year**,
   in both `/checkout` and `/quote`, because `0` is falsy. The site's whole offer
   could not actually be started. Pinned by
   `scripts/test-trial-coercion.mjs`.
3. **The terms advertised a product that could not charge anyone**, because
   `CREEM_API_KEY`, `CREEM_PRODUCT_ID` and `CREEM_WEBHOOK_SECRET` are unset on
   Railway — `/checkout` mints slots free, stamped `dev`, and `/webhook` returns
   503. **Fail-closed and correct, but it means payments are not live.**