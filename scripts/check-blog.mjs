/**
 * The blog's own gate. Runs after `prerender`, and a failure fails the build.
 *
 * The patterns here are taken from the two other projects: MangoMind's
 * JSON-LD/sitemap assertions and Premedice's "schema must match the visible
 * copy" check. Every assertion is about a page that is already written, so a
 * broken post cannot be published by forgetting to look at it.
 *
 *   node scripts/check-blog.mjs
 */
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { posts } from '../src/content.generated.js'
import { ROUTES, postTitle } from '../src/routes.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const DIST = join(ROOT, 'dist')

const problems = []
const bad = (m) => problems.push(m)

if (!posts.length) bad('no posts found')

for (const p of posts) {
  const file = join(DIST, 'blog', p.slug, 'index.html')
  if (!existsSync(file)) {
    bad(`${p.slug}: no prerendered page at blog/${p.slug}/index.html`)
    continue
  }
  const html = readFileSync(file, 'utf8')

  // Every JSON-LD block must parse. A stray </script> or an unescaped quote
  // breaks rich results silently, so this is checked rather than hoped for.
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  if (!blocks.length) bad(`${p.slug}: no JSON-LD`)
  for (const [i, m] of blocks.entries()) {
    try {
      JSON.parse(m[1])
    } catch (e) {
      bad(`${p.slug}: JSON-LD block ${i + 1} does not parse (${e.message})`)
    }
  }
  const schema = blocks.map((m) => m[1]).join('\n')
  if (!schema.includes('BlogPosting')) bad(`${p.slug}: no BlogPosting schema`)
  if (!schema.includes(JSON.stringify(p.title))) bad(`${p.slug}: BlogPosting headline does not match the post title`)

  // The visible page must contain the answer, not just the schema.
  if (!html.includes(p.title.replace(/&/g, '&amp;'))) bad(`${p.slug}: title missing from the rendered page`)

  const title = postTitle(p.title)
  if (title.length > 60) bad(`${p.slug}: title is ${title.length} chars (max 60)`)
  if (p.description.length < 70) bad(`${p.slug}: description is ${p.description.length} chars (min 70)`)
  if (p.description.length > 160) bad(`${p.slug}: description is ${p.description.length} chars (max 160)`)
  if (p.words < 500) bad(`${p.slug}: only ${p.words} words`)

  // Mojibake: the other projects both shipped — and then had to repair — broken
  // encoding. A replacement character in a post is a build failure here.
  const source = readFileSync(join(ROOT, 'content', 'posts', p.file), 'utf8')
  if (source.includes('\uFFFD')) bad(`${p.slug}: replacement character (U+FFFD) in the markdown`)
}

// Sitemap and feed must agree with the posts, in both directions.
const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : ''
if (!sitemap) bad('sitemap.xml missing')
const feed = existsSync(join(DIST, 'feed.xml')) ? readFileSync(join(DIST, 'feed.xml'), 'utf8') : ''
if (!feed) bad('feed.xml missing')

const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const dupes = locs.filter((u, i) => locs.indexOf(u) !== i)
if (dupes.length) bad(`sitemap has duplicate URLs: ${[...new Set(dupes)].join(', ')}`)

for (const p of posts) {
  const url = `https://www.coffinmail.com/blog/${p.slug}`
  if (!locs.includes(url)) bad(`${p.slug}: missing from sitemap.xml`)
  if (!feed.includes(url)) bad(`${p.slug}: missing from feed.xml`)
  if (!existsSync(join(DIST, 'ai', 'pages', `${p.slug}.md`))) bad(`${p.slug}: missing ai/pages/${p.slug}.md`)
}
for (const r of ROUTES) {
  const url = `https://www.coffinmail.com${r.path}`
  if (!locs.includes(url)) bad(`${r.path}: missing from sitemap.xml`)
}

// The machine-readable index must list every post, and no image may ship
// without alt text.
const aiIndexFile = join(DIST, 'ai-index.json')
if (!existsSync(aiIndexFile)) bad('ai-index.json missing')
else {
  const index = JSON.parse(readFileSync(aiIndexFile, 'utf8'))
  for (const p of posts) {
    if (!index.pages?.some((e) => e.url.endsWith(`/blog/${p.slug}`))) bad(`${p.slug}: missing from ai-index.json`)
  }
}
for (const p of posts) {
  const html = readFileSync(join(DIST, 'blog', p.slug, 'index.html'), 'utf8')
  if (/<img(?![^>]*\balt=)/.test(html)) bad(`${p.slug}: an <img> without alt text`)
  if (!html.includes(`/og/${p.slug}.png`)) bad(`${p.slug}: share card not declared on the page`)
  const card = join(ROOT, 'public', 'og', `${p.slug}.png`)
  if (!existsSync(card)) bad(`${p.slug}: public/og/${p.slug}.png missing (run make-post-og.mjs)`)
  else {
    const buf = readFileSync(card)
    if (buf.readUInt32BE(16) !== 1200 || buf.readUInt32BE(20) !== 630) bad(`${p.slug}: share card is not 1200x630`)
  }
}

if (problems.length) {
  console.error(`\ncheck-blog: ${problems.length} problem(s)\n`)
  for (const p of problems) console.error(`  ! ${p}`)
  process.exit(1)
}
console.log(`check-blog: ${posts.length} post(s), ${locs.length} sitemap URLs, feed items and JSON-LD all valid`)
