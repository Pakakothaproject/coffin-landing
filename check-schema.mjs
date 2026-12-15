/**
 * Is the JSON-LD valid, complete, and actually in the HTML?
 *
 * This reads the pre-rendered files on disk rather than driving a browser. Two
 * reasons, and the second is the important one:
 *
 *  1. Speed. A malformed graph is silently ignored by every consumer, so a
 *     syntax error looks exactly like a page with no structured data.
 *  2. It checks the thing that is actually shipped. Before pre-rendering, the
 *     graph only existed after JavaScript ran — so a crawler that fetches raw
 *     HTML got nothing, and this script would have passed. Now the JSON-LD is
 *     in the file, and asserting it is here means a build that stopped
 *     pre-rendering fails this check rather than shipping an empty page.
 *
 *   node check-schema.mjs
 */
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROUTES, NOINDEX_ROUTES, SITE } from './src/routes.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const DIST = join(HERE, 'dist')

let problems = 0
const note = (m) => {
  console.log(`  ! ${m}`)
  problems++
}

/** Strip tags so a question's text can be found in the rendered body. */
const text = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&rsquo;/g, '’')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')

if (!existsSync(DIST)) {
  console.error('check-schema: no dist/ — run `npm run build` first.')
  process.exit(1)
}

// `content.generated.js` is `export const posts = [ … ]`, so stripping the
// declaration leaves the array literal itself — not an object.
const posts = JSON.parse(
  readFileSync(join(HERE, 'src', 'content.generated.js'), 'utf8')
    .replace(/^[\s\S]*?export const posts = /, '')
    .replace(/\s*$/, ''),
)

const PAGES = [
  ...ROUTES.map((r) => ({ ...r, expectFaq: r.path === '/', expectHowTo: r.path === '/' })),
  ...NOINDEX_ROUTES,
  ...posts.map((p) => ({
    path: `/blog/${p.slug}`,
    file: `blog/${p.slug}/index.html`,
    expectFaq: false,
    expectHowTo: false,
    article: p,
  })),
]

for (const page of PAGES) {
  console.log(`\n${page.path}`)
  const file = join(DIST, page.file)

  if (!existsSync(file)) {
    note(`no pre-rendered file at dist/${page.file}`)
    continue
  }

  const html = readFileSync(file, 'utf8')

  // The whole reason this file exists.
  if (!/<div id="root">\s*\S/.test(html)) {
    note('the page has no server-rendered body — pre-rendering did not run')
    continue
  }

  const m = /<script type="application\/ld\+json" id="ld-json">([\s\S]*?)<\/script>/.exec(html)
  if (!m) {
    note('no JSON-LD in the served HTML')
    continue
  }

  let graph
  try {
    graph = JSON.parse(m[1])
  } catch (e) {
    note(`JSON-LD does not parse: ${e.message}`)
    continue
  }

  const nodes = graph['@graph'] || []
  const types = nodes.map((n) => n['@type'])
  console.log(`  types: ${types.join(', ')}`)

  for (const required of ['Organization', 'WebSite', 'WebPage']) {
    if (!types.includes(required)) note(`missing ${required}`)
  }

  // Every referenced @id must resolve. Two ways it can: the node is in this
  // graph, or it is a node that legitimately lives on another page of the same
  // site. A blog index's `BlogPosting` refs are the second case — schema.org
  // expects them to point at the post's own URL, not be duplicated inline.
  // Accepting only "present in this graph" would have flagged those as dangling
  // when they are correct, so the valid set is built from both sources. A typo
  // or a missing node still fails.
  const ids = new Set(nodes.map((n) => n['@id']).filter(Boolean))
  for (const r of ROUTES) ids.add(`${SITE}${r.path}#webpage`)
  for (const p of posts) {
    ids.add(`${SITE}/blog/${p.slug}#article`)
    ids.add(`${SITE}/blog/${p.slug}#webpage`)
  }

  const dangling = []
  const walk = (node, path) => {
    for (const [k, v] of Object.entries(node || {})) {
      if (k === '@id') continue
      if (v && typeof v === 'object') {
        if (typeof v['@id'] === 'string' && !ids.has(v['@id'])) dangling.push(`${path}.${k} -> ${v['@id']}`)
        else walk(v, `${path}.${k}`)
      }
    }
  }
  walk(nodes, 'graph')
  for (const d of dangling) note(`dangling reference ${d}`)

  // Canonical and title must be in the file, not written by JavaScript.
  if (!html.includes(`<link rel="canonical" href="${SITE}${page.path}"`)) {
    note(`canonical is missing or wrong for ${page.path}`)
  }

  // A noindex page is not competing for anything, so its title and description
  // are not held to the search-result lengths. It does still have to exist and
  // say something useful to a human who lands on a dead link.
  if (page.path === '/404') {
    if (!/noindex/.test(html)) note('the 404 page must be noindex')
    const words = text(html).trim().split(/\s+/).filter(Boolean).length
    console.log(`  noindex  ·  ${words} words of body copy`)
    if (words < 40) note('the 404 page has almost no body copy for a human who landed on it')
    continue
  }

  const title = /<title>([\s\S]*?)<\/title>/.exec(html)
  const t = title ? title[1].length : 0
  console.log(`  title ${t}ch  ·  ${(html.length / 1024).toFixed(1)} kB`)
  if (t < 30 || t > 60) note(`title is ${t}ch, want 30–60`)

  const desc = /<meta name="description" content="([^"]*)"/.exec(html)
  if (!desc) note('no meta description in the served HTML')
  else {
    const d = desc[1].length
    console.log(`  description ${d}ch`)
    if (d < 70 || d > 160) note(`description is ${d}ch, want 70–160`)
  }

  const faq = nodes.find((n) => n['@type'] === 'FAQPage')
  if (page.expectFaq && !faq) note('the homepage has FAQ copy on it but no FAQPage schema')
  if (faq) {
    const q = faq.mainEntity || []
    console.log(`  FAQPage: ${q.length} question(s)`)
    if (q.length < 3) note('FAQPage with fewer than 3 questions is not eligible for a rich result')
    // Google requires the question to be visible in the body. This is the
    // assertion that keeps the schema and the page from drifting apart.
    const body = text(html)
    for (const item of q) {
      const probe = item.name.slice(0, 40).replace(/[’]/g, '’')
      if (!body.includes(probe)) {
        note(`FAQ question is in the schema but not in the body: "${item.name.slice(0, 50)}"`)
      }
    }
  }

  const howTo = nodes.find((n) => n['@type'] === 'HowTo')
  if (page.expectHowTo && !howTo) note('the homepage describes a sequence but has no HowTo schema')
  if (howTo) console.log(`  HowTo: ${howTo.step?.length || 0} step(s)`)

  const article = nodes.find((n) => n['@type'] === 'BlogPosting')
  if (page.article) {
    if (!article) note('a blog post with no BlogPosting node')
    else if (article.datePublished !== page.article.date) {
      note(`BlogPosting datePublished is ${article.datePublished}, post says ${page.article.date}`)
    }
  }
}

// The sitemap must be generated, and must contain every indexable route. This
// used to be a hand-maintained file with five URLs in it while the site had
// five pages — which is exactly how a sitemap rots.
console.log('\n/sitemap.xml')
const sm = join(DIST, 'sitemap.xml')
if (!existsSync(sm)) {
  note('no sitemap.xml in dist — prerendering did not generate it')
} else {
  const xml = readFileSync(sm, 'utf8')
  for (const r of ROUTES) {
    if (!xml.includes(`<loc>${SITE}${r.path}</loc>`)) note(`sitemap is missing ${r.path}`)
  }
  for (const p of posts) {
    if (!xml.includes(`<loc>${SITE}/blog/${p.slug}</loc>`)) note(`sitemap is missing the post ${p.slug}`)
  }
  const n = (xml.match(/<url>/g) || []).length
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])

  // A duplicate URL is not a harmless redundancy: search engines treat a sitemap
  // with duplicates as lower quality and it silently wastes crawl budget. This
  // was a real bug here once, when /blog was both in ROUTES and emitted again
  // for the posts, so it is asserted rather than eyeballed.
  const seen = new Set()
  for (const l of locs) {
    if (seen.has(l)) note(`sitemap contains a duplicate url: ${l}`)
    seen.add(l)
  }

  const expected = ROUTES.length + posts.length
  console.log(`  ${n} urls for ${expected} indexable pages`)
  if (n !== expected) note(`sitemap has ${n} urls but there are ${expected} indexable pages`)
}

console.log(problems ? `\n${problems} problem(s)` : '\nthe structured data is valid and complete')
process.exit(problems ? 1 : 0)
