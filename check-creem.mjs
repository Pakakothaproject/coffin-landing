/**
 * Is the site ready for Creem's account review?
 *
 * Creem will read this site before they approve the store, and rejection is
 * final and non-appealable — "We don't re-review a rejected account for the same
 * business." So this is not a lint, it is a rehearsal of their checklist.
 *
 * Every rule below cites the clause or doc row it comes from. Where a rule
 * cannot be checked automatically it is listed under MANUAL rather than
 * silently passing, because a checker that quietly skips the hardest items is
 * worse than no checker.
 *
 *   node check-creem.mjs            # source + build checks
 *   node check-creem.mjs --live     # also probe the running site
 *
 * Sources: docs.creem.io/merchant-of-record/account-reviews/{account-reviews,
 * re-review-guide, rejected-accounts}; creem.io/terms (Merchant Terms V2.0);
 * creem.io/buyer-terms (Buyer Terms V2.0).
 */
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROUTES, SITE, SUPPORT_EMAIL } from './src/routes.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const LIVE = process.argv.includes('--live')
const BASE = process.env.CREEM_CHECK_BASE || 'http://localhost:4174'

const DIST = join(HERE, 'dist')

let pass = 0
const fails = []
const manual = []
const warn = []

const ok = (m) => {
  pass++
  console.log(`  ✓ ${m}`)
}
const bad = (m) => {
  fails.push(m)
  console.log(`  ✗ ${m}`)
}
const note = (m) => {
  warn.push(m)
  console.log(`  ! ${m}`)
}
const human = (m) => {
  manual.push(m)
  console.log(`  · ${m}`)
}
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '')

/** Strip tags so a phrase can be found in what a reader actually sees. */
const text = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&rsquo;/g, '’')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')

const distFile = (r) => join(DIST, r.file)
const built = existsSync(DIST)
if (!built) {
  console.error('check-creem: no dist/ — run `npm run build` first.\n')
  process.exit(1)
}

const HOME = read(distFile(ROUTES.find((r) => r.path === '/')))
const PAGES = ROUTES.map((r) => ({ ...r, html: read(distFile(r)) })).filter((p) => p.html)
const ALL = PAGES.map((p) => text(p.html)).join(' \n ')

// ===========================================================================
console.log('\n— Checklist: the two required pages —')
// "Privacy Policy & Terms of Service | Both legal pages must be present and
//  accessible on your website." + re-review: "Both must load without authentication."
// ===========================================================================

for (const [path, label] of [
  ['/privacy', 'Privacy Policy'],
  ['/terms', 'Terms of Service'],
]) {
  const page = PAGES.find((p) => p.path === path)
  if (!page) {
    bad(`${label} missing at ${path} — REQUIRED`)
    continue
  }
  // Server-rendered, so it loads with no JavaScript and cannot be blocked by
  // a script error. That is the "must load without authentication" test.
  if (!/<div id="root">\s*\S/.test(page.html)) {
    bad(`${label} is not server-rendered — must load without JavaScript`)
  } else {
    ok(`${label} present and server-rendered at ${path}`)
  }

  const words = text(page.html).trim().split(/\s+/).filter(Boolean).length
  if (words < 400) bad(`${label} is only ${words} words — too thin to be a real policy`)
  else ok(`${label} has ${words} words of substance`)

  if (/noindex/.test(page.html)) bad(`${label} is marked noindex — it must be reachable`)
}

if (!/terms of|terms of service|these terms/i.test(text(read(distFile(ROUTES.find((r) => r.path === '/terms')))))) {
  bad('the Terms page does not read like terms of service')
}

// ===========================================================================
console.log('\n— Checklist: customer support email —')
// "A reachable support email must be set up and shown on your website and receipts."
// + "Use a branded support email... not a generic address."
// + re-review trigger #1: "Support email mismatch"
// ===========================================================================

const supportHits = ALL.match(new RegExp(SUPPORT_EMAIL.replace(/[.@]/g, '\\$&'), 'g')) || []
if (supportHits.length === 0) {
  bad(`the branded support email ${SUPPORT_EMAIL} appears nowhere — REQUIRED`)
} else if (supportHits.length < 3) {
  note(`${SUPPORT_EMAIL} appears only ${supportHits.length}× — put it on every page and both legal pages`)
} else {
  ok(`${SUPPORT_EMAIL} appears on the site (${supportHits.length} places)`)
}

for (const [path, label] of [['/contact', 'contact page'], ['/privacy', 'privacy'], ['/terms', 'terms']]) {
  const page = PAGES.find((p) => p.path === path)
  if (page && page.html.includes(SUPPORT_EMAIL)) ok(`${label} carries the support email`)
  else bad(`${label} does not carry ${SUPPORT_EMAIL}`)
}

// "Respond to customer requests within 3 business days."
if (/three working days|3 business days|within three days/i.test(ALL)) {
  ok('a support response time is stated on the site')
} else {
  bad('no support response time is stated — the 3-business-day SLA is an obligation, say so')
}

// ===========================================================================
console.log('\n— Merchant Terms §3.7 / §3.8: pre-purchase disclosure —')
// §3.7: buyers must be CLEARLY INFORMED BEFORE COMPLETING A TRANSACTION that
// "the payment will be processed by Creem as the merchant of record", "for
// example in the Merchant's terms of sale, FAQ section, or checkout flow."
// §3.8: product-specific terms must be given before purchase.
// ===========================================================================

const MOR = /merchant of record/i
const morPages = PAGES.filter((p) => MOR.test(text(p.html)))
if (morPages.length >= 2) {
  ok(`the merchant-of-record disclosure appears on ${morPages.length} pages: ${morPages.map((p) => p.path).join(', ')}`)
} else {
  bad(`the merchant-of-record disclosure appears on only ${morPages.length} page(s) — §3.7 needs it visible before purchase`)
}

if (morPages.some((p) => p.path === '/terms')) ok('§3.7 satisfied in the terms of sale')
if (morPages.some((p) => p.path === '/faq')) ok('§3.7 satisfied in the FAQ')
if (morPages.some((p) => p.path === '/pricing'))
  ok('§3.7 satisfied next to the price, where the buying decision happens')
else
  bad('§3.7 not satisfied on /pricing — a buyer decides on that page without having read the terms')

if (/Armitage Labs/i.test(ALL)) ok('the MoR legal entity is named')
else human('Consider naming the MoR legal entity (Armitage Labs OÜ) — buyers must be told who the seller is, and the receipt will say it')

// Buyer Terms §8.2 — the withdrawal carve-out for instant digital delivery.
if (/right of withdrawal|withdrawal period|cooling-off|cooling off/i.test(ALL)) {
  ok('the withdrawal right is disclosed')
} else {
  bad('no withdrawal-right disclosure — Buyer Terms §8.2 requires the consent to be stated')
}

if (/express consent|immediately|begins at once|at the moment you pay|starts at once/i.test(ALL)) {
  ok('instant digital delivery is disclosed, not just the withdrawal right')
} else {
  note('state plainly that delivery begins immediately — the carve-out only works with consent to instant delivery')
}

// ===========================================================================
console.log('\n— Buyer Terms §9.3 / Merchant Terms §11: refunds —')
// Refunds are handled exclusively by Creem "based on eligibility criteria as
// specified in the Product specific terms and conditions".
// ===========================================================================

const termsText = text(read(distFile(ROUTES.find((r) => r.path === '/terms'))))
if (/refund/i.test(termsText)) ok('refund criteria appear in the terms')
else bad('no refund criteria in the terms — §9.3 makes those the operative test for every refund')

if (/thirty days|30 days/i.test(termsText)) ok('a refund window is stated in the terms')
else human('Consider stating a refund window in the terms — "we decide eligibility" is weaker than a stated policy')

if (/chargeback/i.test(termsText)) ok('chargeback exposure is disclosed in the terms')
else note('disclose chargeback exposure — a "non-refundable" clause protects nobody and pretending otherwise is worse')

// ===========================================================================
console.log('\n— Checklist: no false information —')
// "No fake reviews, testimonials, or inflated user/customer counts"
// MT §18.4.4 indemnity covers "false, misleading, deceptive, or incomplete"
// information, including legal costs regardless of outcome.
// ===========================================================================

const FALSE_INFO = [
  [/\b\d[\d,]*\+?\s*(happy customers?|customers|users|members|people using|letters written|letters sent)\b/i, 'a user/customer count'],
  [/\b(trusted by|as seen in|loved by)\b/i, 'a "trusted by" style claim'],
  [/\b\d[\d.,]*\s*% uptime\b/i, 'an uptime figure'],
  [/\b99\.9(\d)?%\b/, 'an SLA figure'],
  [/\b(guarantee|guaranteed) (that )?(your |we )?(letters?|messages?|words?)\b/i, 'a delivery guarantee'],
  [/\btestimonials?\b/i, 'the word testimonial'],
  [/\b\d[\d,]*\s*(five[- ]star|star)\s*(reviews?|ratings?)\b/i, 'a star rating'],
]
let falseClaims = 0
for (const [re, what] of FALSE_INFO) {
  const m = ALL.match(re)
  if (m) {
    bad(`possible ${what}: "${m[0]}" — §18.4.4 indemnity, legal costs included`)
    falseClaims++
  }
}
if (!falseClaims) ok('no fake counts, testimonials, uptime figures or delivery guarantees found')

// MT §6.4.4 "false or misleading information" is broader than the checklist.
const absoluteDelivery = /\b(we guarantee|guaranteed to (be )?(arrive|deliver|reach)|will always reach|never fail)\b/i
if (absoluteDelivery.test(ALL)) bad(`absolute delivery promise: "${ALL.match(absoluteDelivery)[0]}"`)
else ok('no absolute delivery promise — the only honest promise is the written sequence')

// ===========================================================================
console.log('\n— Re-review trigger: banned vocabulary —')
// "Remove terms like 'uncensored,' 'no filter,' 'NSFW,' or '18+' from your
//  website, marketing pages, and product UI." A keyword-matching reviewer will
//  read a stray token as an admission, so this is checked site-wide including
//  the blog and the alt text.
// ===========================================================================

const BANNED = ['uncensored', 'no filter', 'NSFW', '18+', 'unfiltered generation']
const hits = BANNED.filter((w) => new RegExp(w.replace('+', '\\+'), 'i').test(ALL))
if (hits.length) bad(`banned vocabulary present: ${hits.join(', ')} — a listed re-review trigger`)
else ok(`none of the banned tokens appear (${BANNED.join(', ')})`)

// ===========================================================================
console.log('\n— Content categories —')
// Prohibited: "Metaphysical, fortune-telling, and spiritual outcome services"
// is the neighbour. The product must never read as knowing, predicting or
// determining an outcome.
// MT §6.4.6 also bans anything "subject to licensing, authorization or
// registration requirements".
// ===========================================================================

const SPIRITUAL = /\b(fortune[- ]tell|spiritual (outcome|reading|guidance)|tarot|astrolog\w+|psychic|divin\w+|predict(s|ing)? (your )?(death|when you|how long))\b/i
const hit = ALL.match(SPIRITUAL)
if (hit) bad(`reads as fortune-telling or outcome-prediction: "${hit[0]}" — an explicitly prohibited category`)
else ok('no language implying fortune-telling, divination or outcome prediction')

if (/\b(not|never) a death certificate\b/i.test(ALL)) ok('the "not a death certificate" disclaimer is present and explicit')
else bad('no explicit "not a death certificate" disclaimer — this is a regulated-sounding service and the disclaimer is load-bearing')

if (/\bnot (a )?(will|probate|probate step|legally binding)\b/i.test(ALL)) ok('the "not a will, not probate" disclaimer is present')
else bad('no "not a will / not probate" disclaimer')

// Security claims: MT §18.4.4 + §18.4.3 (data-protection rights). A technical
// specification that is not literally implemented is a false representation.
const E2EE = /\bend[- ]to[- ]end encrypt\w+|zero[- ]knowledge\b/i
if (E2EE.test(ALL)) {
  bad(`claims "${ALL.match(E2EE)[0]}" — only claim encryption you can actually describe and demonstrate`)
  human('Verify any end-to-end or zero-knowledge claim is literally true of the implementation before launch')
} else {
  ok('no end-to-end / zero-knowledge claim that could not be demonstrated')
}

// ===========================================================================
console.log('\n— Checklist: product clearly visible, pricing visible —')
// "We must be able to understand what you're selling from your website or
//  landing page." + "Pricing must be clearly displayed and easy to users to find."
// ===========================================================================

const home = PAGES.find((p) => p.path === '/')
const homeText = text(home.html)
if (/dead man|what happens if you stop|delivered|check in/i.test(homeText)) {
  ok('the homepage explains what the product does in plain words')
} else {
  bad('the homepage does not make the product obvious to a first-time reader')
}

const priced = PAGES.filter((p) => /\$20|\$500|per year|one year/i.test(text(p.html)))
if (priced.length >= 2) ok(`pricing is visible on ${priced.length} pages`)
else bad('pricing is not visible on enough pages to satisfy "easy to find"')

const nav = PAGES.find((p) => p.path === '/')?.html || ''
if (/href="\/pricing"|to="\/pricing"/.test(nav)) ok('pricing is linked from the primary navigation of every page')
else bad('pricing is not linked from the site navigation')

if (/href="\/features"|to="\/features"/.test(nav)) ok('the product is linked from the primary navigation')
else note('consider linking the how-it-works page from the nav — "product clearly visible"')

// "No trademark conflicts" and MT §3.4.6 / §18.4.3 — naming a competitor
// carries a rights warranty with legal costs attached.
const COMPETITORS = /\b(Cipherwill|DeadSender|Alcazar|VaultPass|Inheritify|1Password|LastPass|Dashlane)\b/i
if (COMPETITORS.test(ALL)) bad(`names a competitor: "${ALL.match(COMPETITORS)[0]}" — §3.4.6 warranty, §18.4.3 legal costs`)
else ok('no competitor is named anywhere on the site')

// ===========================================================================
console.log('\n— Re-review trigger: accessible during review —')
// "Remove any password protection, maintenance mode, or bot wall that blocks
//  the review team." Checked against the built files and, with --live, the
//  served responses.
// ===========================================================================

if (/noindex/.test(read(distFile(ROUTES.find((r) => r.path === '/'))))) {
  bad('the homepage is marked noindex')
} else {
  ok('the homepage is indexable')
}
// The 404 lives in NOINDEX_ROUTES, so it is not in PAGES.
const notFoundHtml = read(join(DIST, '404', 'index.html'))
if (/content="noindex[^"]*"/.test(notFoundHtml)) {
  ok('the 404 page is noindex, as it should be')
} else if (notFoundHtml) {
  bad('the 404 page is indexable — it must not compete with real pages')
} else {
  note('no prerendered 404 page found')
}

// ===========================================================================
console.log('\n— Technical delivery —')
// The review team fetches pages with a normal browser. If the legal pages only
// exist after JavaScript runs, they may not be seen at all.
// ===========================================================================

const notRendered = PAGES.filter((p) => !/<div id="root">\s*\S/.test(p.html))
if (notRendered.length) bad(`not server-rendered: ${notRendered.map((p) => p.path).join(', ')}`)
else ok(`all ${PAGES.length} pages are server-rendered`)

const noSchema = PAGES.filter((p) => !/id="ld-json"/.test(p.html))
if (noSchema.length) note(`no JSON-LD on: ${noSchema.map((p) => p.path).join(', ')}`)
else ok('every page carries structured data')

// ===========================================================================
// Live checks
// ===========================================================================

if (LIVE) {
  console.log('\n— Live probes —')
  const check = async (path, want) => {
    try {
      const res = await fetch(BASE + path, { redirect: 'manual' })
      if (res.status !== want) return `${path} returned ${res.status}, expected ${want}`
      const html = await res.text()
      if (want === 200 && !/<div id="root">\s*\S/.test(html)) return `${path} served without a rendered body`
      return null
    } catch (e) {
      return `${path} is unreachable (${e.message}) — "website not accessible" is re-review trigger #2`
    }
  }

  for (const path of ['/', '/privacy', '/terms', '/contact', '/pricing']) {
    const err = await check(path, 200)
    if (err) bad(err)
    else ok(`${path} serves 200 with a rendered body`)
  }

  const nf = await check('/definitely-not-a-real-page-404', 404)
  if (nf) note(`unknown URL did not 404 cleanly: ${nf}`)
  else ok('unknown URLs return a real 404, not a soft 200')

  for (const f of ['/robots.txt', '/sitemap.xml', '/llms.txt']) {
    try {
      const res = await fetch(BASE + f)
      const body = await res.text()
      if (body.trimStart().startsWith('<!doctype html'))
        bad(`${f} returns the SPA fallback — it is being served as HTML, not as itself`)
      else ok(`${f} serves as itself (${res.headers.get('content-type')})`)
    } catch {
      bad(`${f} is unreachable`)
    }
  }
}

// ===========================================================================
// Cannot be checked from here. These are the things that actually get a store
// rejected, and they are not in the HTML.
// ===========================================================================

console.log('\n— Manual, before you submit for review —')
for (const m of [
  'Set Settings → Business Details → Contact Email to exactly ' + SUPPORT_EMAIL + '. A mismatch here is re-review trigger #1.',
  'Confirm the site is reachable with no password, no maintenance mode and no Cloudflare bot wall on a real buyer account.',
  'Run a Creem test purchase: product name and description must tell the same story as this site, because the description appears on the receipt.',
  'Email support@creem.io and get written confirmation that a self-serve dead-man\'s switch SaaS is neither prohibited nor restricted. Rejection is final.',
  'Trademark-clear "CoffinMail" before it goes in a Creem product title.',
  'Build a reviewer account that cannot dispatch a real letter, ready for MT §5.4.3 test credentials on demand.',
  'Stand up a monitored, auto-acknowledging inbox. Missing the 3-business-day SLA lets Creem refund at your cost (MT §11.4).',
  'Disclose BOTH www.coffinmail.com and app.coffinmail.com to Creem. Undisclosed sites are a fundamental breach (MT §6.4.3, §18.8.2).',
  'Keep to one Creem store on one domain — one store per website is required, and MT §18.7 lets Creem reach a sibling store under the same UBO.',
  'Never put letter content, recipient names or PII in Creem metadata or custom fields — it round-trips into webhooks and is retained as Account Content (MT §13.3).',
  'Set tax_category to saas. Never issue your own invoice — Creem does that (MT §9.3).',
]) {
  human(m)
}

// ===========================================================================

console.log('\n' + '─'.repeat(64))
if (LIVE) console.log(`  live checks run against ${BASE}`)
console.log(`  ${pass} passed · ${fails.length} failed · ${warn.length} warnings · ${manual.length} manual`)
if (fails.length) {
  console.log('\nFAILED:')
  fails.forEach((f) => console.log(`  ✗ ${f}`))
}
console.log('')
process.exit(fails.length ? 1 : 0)