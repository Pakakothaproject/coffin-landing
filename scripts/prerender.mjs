import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
// In react-router v7 the router primitives live in `react-router`, not
// `react-router-dom/server` (that subpath is not exported and importing it
// throws ERR_PACKAGE_PATH_NOT_EXPORTED).
import { StaticRouter } from 'react-router'
import { createServer } from 'vite'
import { ROUTES, NOINDEX_ROUTES, SITE, postTitle } from '../src/routes.js'

/**
 * Pre-render every route to its own HTML file.
 *
 * Why this exists: the site shipped as an empty `<div id="root">` plus a
 * JavaScript bundle. Google executes that and ranks it. An answer engine — the
 * thing that fetches raw HTML and lifts a sentence to quote — mostly does not,
 * and it got an empty page. Every word on this site had to become text in a
 * file on disk.
 *
 * It runs through Vite's own SSR module loader rather than a separate bundler
 * config, so the JSX and the aliases are transformed by exactly the machinery
 * the dev server uses. One set of rules, two outputs.
 *
 * No JSX in this file on purpose — it is run by node, not by Vite. `createElement`
 * is the whole cost of that.
 *
 * Run after `vite build`, because it reads the built `index.html` as its shell.
 */

const HERE = dirname(fileURLToPath(import.meta.url))
const DIST = join(HERE, '..', 'dist')

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('prerender: dist/index.html not found — run `vite build` first.')
  process.exit(1)
}

const shell = readFileSync(join(DIST, 'index.html'), 'utf8')

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const server = await createServer({
  root: join(HERE, '..'),
  configFile: join(HERE, '..', 'vite.config.js'),
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
})

const { default: App } = await server.ssrLoadModule('/src/App.jsx')
const { buildHead, renderHeadTags, beginHeadCapture, endHeadCapture } = await server.ssrLoadModule(
  '/src/Seo.jsx',
)
const { posts } = await server.ssrLoadModule('/src/content.js')

const PAGES = [
  ...ROUTES,
  ...NOINDEX_ROUTES.map((r) => ({ ...r, noindex: true })),
  ...posts.map((p) => ({
    path: `/blog/${p.slug}`,
    file: `blog/${p.slug}/index.html`,
    title: postTitle(p.title),
    description: p.description,
  })),
]

let built = 0

for (const page of PAGES) {
  beginHeadCapture()
  const html = renderToString(
    createElement(StaticRouter, { location: page.path }, createElement(App)),
  )
  const spec = endHeadCapture()

  const head = buildHead(
    spec || {
      title: page.title,
      description: page.description,
      path: page.path,
      noindex: page.noindex,
    },
  )

  const { metas, links, jsonLd } = renderHeadTags(head)

  // React 19's renderToString emits `<link rel="preload" as="image">` immediately
  // before an <img>, but the client render never produces those nodes — the
  // browser would then hand React a tree with extra children and hydration
  // would fail on every page with an image. Lifting them into <head> is what
  // React's own streaming SSR does, and it takes them out of the hydration tree.
  const preloads = []
  let body = html.replace(/<link rel="preload"[^>]*\/>/g, (t) => {
    preloads.push(t)
    return ''
  })

  let out = shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(head.title)}</title>`)
    // Replace the placeholder description meta with the generated head block so
    // a stale shell meta cannot survive next to the real one.
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `${metas}\n    ${links}`,
    )
    .replace(
      /<link rel="canonical"[^>]*\/>/,
      `<link rel="canonical" href="${esc(SITE + page.path)}" />\n    <script type="application/ld+json" id="ld-json">${jsonLd}</script>` +
        (preloads.length ? `\n    ${preloads.join('\n    ')}` : ''),
    )
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)

  const dir = join(DIST, dirname(page.file))
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  writeFileSync(join(DIST, page.file), out, 'utf8')
  built++
}

// ---------------------------------------------------------------------------
// sitemap.xml — generated, because it now has one entry per blog post and
// hand-maintaining that is how sitemaps rot.
// ---------------------------------------------------------------------------

const today = new Date().toISOString().slice(0, 10)
const loc = (p, lastmod) =>
  `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${lastmod || today}</lastmod>\n    <changefreq>${p === '/' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${p === '/' ? '1.0' : '0.8'}</priority>\n  </url>`

// /blog is already in ROUTES, so it is emitted with every other route and must
// not be added again — a duplicate URL in a sitemap is worse than a missing one.
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generated by scripts/prerender.mjs. Do not edit by hand. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map((r) => loc(r.path)).join('\n')}
${posts.map((p) => loc(`/blog/${p.slug}`, p.date)).join('\n')}
</urlset>
`
writeFileSync(join(DIST, 'sitemap.xml'), sitemap, 'utf8')

// ---------------------------------------------------------------------------
// llms.txt / ai.txt — the plain-text brief an answer engine reads before it
// decides whether a page is worth quoting. One file, two locations, because the
// spec and the crawler convention ask for both and they want the same answer.
// ---------------------------------------------------------------------------

const { HOME_FAQ } = await server.ssrLoadModule('/src/Seo.jsx')

const llms = `# CoffinMail

> A dead man's switch for words. You write letters, photographs, recordings and passwords now; you check in once a month; if you stop, we write to you for months first and then your words reach the people you named. Three months free, no card.

## What it is

CoffinMail keeps what a person writes now and delivers it to the people they name if they stop being able to say stop. It is a dead man's switch for messages, not a password vault and not a will.

You write letters now, in your own time. You attach photographs, recordings and papers. You can seal a list of passwords, codes and keys that is encrypted on your own device before it is uploaded, so the service never holds the key. You name the recipients. You check in once a month with a one-tap email.

If you stop answering, the service writes to you ten times across eighty days, to two email addresses. If you have nominated somebody, they receive one email with two buttons and are not asked to prove anything. If nobody replies, the letters are delivered on day 92. If nobody was nominated, they are delivered on day 80.

It determines nothing and certifies nothing. It is not a death certificate, not a probate step, and not a determination of death.

## Pricing

$20 covers one message for one year. Each further message is $5. Each further year is $5 for every message held. Nothing ever costs more than $500 — that is the price of the longest term, which the button calls Forever. Three months are free to start and no card is asked for at any point. One payment; nothing renews.

## Pages

- [Home](${SITE}/): Mails After Death — what you can send, what happens if you stop, and the price
- [How it works](${SITE}/features): the full sequence end to end, including the day numbers
- [Pricing](${SITE}/pricing): the complete schedule, the free trial, and the $500 ceiling
- [Security](${SITE}/security): how the words are actually protected, and what they are not protected against
- [Refunds](${SITE}/refunds): what you get back, how fast, and what happens to your words if you stop paying
- [Questions](${SITE}/faq): every common question, answered without hedging
- [Writing](${SITE}/blog): notes on letters, loss and digital legacy
- [Privacy](${SITE}/privacy): who can read your letters, what is held, and how to take it back
- [Terms](${SITE}/terms): including that this service never determines whether you have died
- [Contact](${SITE}/contact): support@coffinmail.com, answered within three working days

## Payments

Payments are processed by Creem as merchant of record. Creem is the legal seller on the transaction, issues the invoice, and calculates and remits any VAT or sales tax. CoffinMail never sees card details, never issues an invoice, and never asks for payment a second time.

## Questions this site answers

${HOME_FAQ.map((f) => `- **${f.question}** ${f.answer}`).join('\n')}
- **Who takes the payment?** Creem, as merchant of record. They are the legal seller on the transaction and issue the invoice.
- **Can I get my money back?** Pro rata, automatically, and a slot is never converted into another charge. Creem may also refund within sixty days at their own discretion.
- **Can I try it without a card?** Yes. Three months, and there is no card field anywhere in the process.

## Articles

${posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}) (${p.date}): ${p.description}`).join('\n')}

Each article also has a Markdown copy at \`${SITE}/ai/pages/<slug>.md\`, and \`${SITE}/ai-index.json\` lists them all with their dates, sections and keywords.

## If the company ever stops

Ninety days' notice to every account. Everything stays exportable with no fee and no waiting period. No slot is ever converted into a charge. Remaining terms are refunded automatically. Every message already prepared and addressed is delivered before the service closes.
`

writeFileSync(join(DIST, 'llms.txt'), llms, 'utf8')

// ---------------------------------------------------------------------------
// Machine-readable copies. Generated from the same source the pages are, so an
// answer engine lifts the words a person actually reads instead of a second,
// hand-maintained copy that drifts.
// ---------------------------------------------------------------------------

const aiDirPages = join(DIST, 'ai', 'pages')
if (!existsSync(aiDirPages)) mkdirSync(aiDirPages, { recursive: true })
for (const p of posts) {
  const md = `# ${p.title}\n\n> ${p.description}\n\nPublished ${p.date} · ${p.section} · ${SITE}/blog/${p.slug}\n\n---\n\n${p.body.trim()}\n`
  writeFileSync(join(aiDirPages, `${p.slug}.md`), md, 'utf8')
}
writeFileSync(
  join(DIST, 'ai-index.json'),
  `${JSON.stringify({
    site: SITE,
    generated: today,
    pages: posts.map((p) => ({
      title: p.title,
      url: `${SITE}/blog/${p.slug}`,
      markdown: `${SITE}/ai/pages/${p.slug}.md`,
      description: p.description,
      date: p.date,
      section: p.section,
      keywords: p.keywords,
      words: p.words,
    })),
  }, null, 2)}\n`,
  'utf8',
)
const aiDir = join(DIST, '.well-known')
if (!existsSync(aiDir)) mkdirSync(aiDir, { recursive: true })
writeFileSync(join(aiDir, 'ai.txt'), llms, 'utf8')

// Cloudflare Pages gives every directory-index page a trailing slash by default
// (/blog -> 308 -> /blog/). The canonical, sitemap and every internal link use
// the clean URL, so serve it directly with a 200 rewrite instead of a redirect.
const rewrites = PAGES.filter((p) => p.path !== '/')
  .map((p) => `${p.path} ${p.path}/ 200`)
  .join('\n')
writeFileSync(join(DIST, '_redirects'), `# Generated by scripts/prerender.mjs. Clean URLs are rewrites, not redirects.\n${rewrites}\n`, 'utf8')

// Cloudflare Pages answers an unmatched path with /404.html when it exists.
// Our noindex 404 page is rendered at /404/, so give Pages the copy it looks for
// instead of its unbranded default.
if (existsSync(join(DIST, '404', 'index.html'))) {
  writeFileSync(join(DIST, '404.html'), readFileSync(join(DIST, '404', 'index.html'), 'utf8'))
}

// ---------------------------------------------------------------------------
// feed.xml — the one discovery surface a blog still needs that a sitemap does
// not give. Generated from the same posts array as every page above.
// ---------------------------------------------------------------------------

const rssItem = (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE}/blog/${p.slug}</link>
      <guid isPermaLink="true">${SITE}/blog/${p.slug}</guid>
      <pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate>
      <category>${esc(p.section)}</category>
      <description>${esc(p.description)}</description>
    </item>`

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>CoffinMail — Writing</title>
    <link>${SITE}/blog</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Notes on letters, loss and digital legacy.</description>
    <language>en-GB</language>
${posts[0] ? `    <lastBuildDate>${new Date(`${posts[0].date}T00:00:00Z`).toUTCString()}</lastBuildDate>\n` : ''}${posts.map(rssItem).join('\n')}
  </channel>
</rss>
`
writeFileSync(join(DIST, 'feed.xml'), rss, 'utf8')

await server.close()

console.log(`prerender: ${built} page(s) written to dist/`)
console.log(`prerender: sitemap.xml (${ROUTES.length + posts.length} urls), feed.xml (${posts.length} items), llms.txt, .well-known/ai.txt`)
