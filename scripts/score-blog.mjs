/**
 * Score every post on the 100-point blog rubric and gate the build.
 *
 *   node scripts/score-blog.mjs
 *   node scripts/score-blog.mjs --json
 *
 * The rubric is the one MangoMind's blog_audit.cjs measured and the Premedice
 * audit gated on (minimum 90): Content 30, SEO 25, E-E-A-T 15, Technical 15,
 * AI-citation 15. Rules: content/BLOG_RULES.md.
 *
 * Two differences, both because CoffinMail generates these rather than trusting
 * the Markdown: schema, OG images and lazy loading are read from the built
 * HTML in dist/ (or from the generated files) instead of looked for in the
 * source, where they would never appear.
 *
 * Scope: every post dated on or after STANDARD_FROM must score >= 90. Earlier
 * posts are grandfathered for the score but still bound by the image rule:
 * every post has at least one image and no image is used by two posts.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadPosts } from './content.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const DIST = join(ROOT, 'dist')
const PUBLIC = join(ROOT, 'public')
const STANDARD_FROM = '2026-12-16'
const GATE = 90

const AI_PHRASES = [
  "it's important to note", "in today's digital landscape", 'delve into',
  'navigating the complexities', "let's explore", 'furthermore',
  'in conclusion', 'it is worth mentioning', 'embark on', 'cutting-edge',
  'leverage', 'game-changer', 'revolutionize', 'streamline',
  'harness the power', 'dive deep', 'unlock the potential',
]

const posts = loadPosts()
const problems = []

// Image uniqueness across the whole blog: one image, one post.
const imageOwner = new Map()
for (const p of posts) {
  const imgs = [...p.body.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)]
  if (!imgs.length) problems.push(`${p.slug}: no image`)
  for (const [, alt, src] of imgs) {
    if (imageOwner.has(src) && imageOwner.get(src) !== p.slug) {
      problems.push(`${p.slug}: image ${src} is also used by ${imageOwner.get(src)}`)
    }
    imageOwner.set(src, p.slug)
    if (!/^https?:/.test(src) && !existsSync(join(PUBLIC, src.replace(/^\/+/, '')))) problems.push(`${p.slug}: missing public${src}`)
    if (!alt.trim()) problems.push(`${p.slug}: image ${src} has no alt text`)
  }
}

const plain = (body) =>
  body.replace(/!\[.*?\]\(.*?\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '').replace(/#+\s/g, '')
    .replace(/[*_~]/g, '').replace(/\|[^\n]*/g, '').replace(/-{3,}/g, '').trim()

function scorePost(p) {
  const body = p.body
  const html = existsSync(join(DIST, 'blog', p.slug, 'index.html'))
    ? readFileSync(join(DIST, 'blog', p.slug, 'index.html'), 'utf8')
    : ''
  const issues = []
  const push = (pts, max, why) => { if (pts < max) issues.push(`${max - pts} lost: ${why}`) }

  // ---------------- header
  const text = plain(body)
  const words = text.split(/\s+/).filter(Boolean)
  const wordCount = words.length
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 5)
  const sentencesLen = sentences.map((s) => s.trim().split(/\s+/).length)
  const paragraphs = text.split(/\n\n+/).filter((x) => x.trim().length > 10)
  const h1s = body.match(/^# [^\n]+/gm) || []
  const h2s = body.match(/^## [^\n]+/gm) || []
  const h3s = body.match(/^### [^\n]+/gm) || []
  const questionH2s = h2s.filter((h) => /\?/.test(h))
  const internalLinks = body.match(/\]\(\//g) || []
  const externalLinks = body.match(/\]\(https?:\/\//g) || []
  const images = body.match(/!\[([^\]]*)\]\(([^)]+)\)/g) || []
  const imagesWithAlt = images.filter((img) => {
    const m = img.match(/!\[([^\]]*)\]/)
    return m && m[1].trim().length > 0
  })
  const stats = body.match(/\d+[\d,.]*\s*(%|percent|million|billion|thousand|users|models)/gi) || []
  const sourcedStats = body.match(/\(source[:\s]|according to|per [A-Z]|research by|study by|data from/gi) || []
  const hasTLDR = /TL;DR|Key Takeaways|The Bottom Line|What You'll Learn|At a Glance|In Brief/i.test(body)
  const hasCallouts = />\s*\*\*|>\s*Note:|>\s*Tip:|>\s*Warning:/i.test(body)
  const hasTables = /\|[^\n]*\|[^\n]*\|/.test(body)
  const hasLists = /^[\s]*[-*+]\s/m.test(body)
  const hasCodeBlocks = /```/.test(body)
  const hasFAQ = /##.*FAQ|##.*frequently asked|##.*common questions/i.test(body)

  // ---------------- 1. CONTENT (30)
  let content = 0
  if (wordCount >= 1500) content += 7
  else if (wordCount >= 1000) content += 5
  else if (wordCount >= 500) content += 3
  else content += 1
  push(wordCount >= 1500 ? 7 : wordCount >= 1000 ? 5 : wordCount >= 500 ? 3 : 1, 7, `word count ${wordCount} (target 1500+)`)

  const avgSentence = sentencesLen.length ? sentencesLen.reduce((a, b) => a + b, 0) / sentencesLen.length : 0
  const readPts = avgSentence >= 12 && avgSentence <= 22 ? 7 : avgSentence >= 8 && avgSentence <= 28 ? 4 : 2
  content += readPts
  push(readPts, 7, `avg sentence ${avgSentence.toFixed(1)} words (target 12-22)`)

  const hasOriginalData = /when we tested|our data|we found|our analysis|we measured|first-hand|our experience/i.test(body)
  const origPts = hasOriginalData ? 5 : stats.length >= 3 ? 3 : 1
  content += origPts
  push(origPts, 5, 'no originality signal (first-hand) and fewer than 3 stats')

  const longParagraphs = paragraphs.filter((x) => x.split(/\s+/).length > 150).length
  const paraPts = longParagraphs === 0 && h2s.length >= 3 ? 4 : longParagraphs <= 2 ? 2 : 1
  content += paraPts
  push(paraPts, 4, `${longParagraphs} paragraphs over 150 words / too few H2s`)

  const engagement = [hasTLDR, hasCallouts, hasTables, hasLists].filter(Boolean).length
  content += engagement
  push(engagement, 4, `engagement elements: TL;DR=${hasTLDR} callout=${hasCallouts} table=${hasTables} list=${hasLists}`)

  const aiCount = AI_PHRASES.reduce((n, phrase) => n + (body.match(new RegExp(phrase, 'gi')) || []).length, 0)
  const emDashCount = (body.match(/—/g) || []).length
  const gramPts = aiCount <= 2 && emDashCount <= 5 ? 3 : aiCount <= 5 ? 2 : 1
  content += gramPts
  push(gramPts, 3, `AI phrases=${aiCount} em-dashes=${emDashCount} (<=2 and <=5)`)

  // ---------------- 2. SEO (25)
  let seo = 0
  const h2Pts = h2s.length >= 4 && h2s.length <= 10 ? 3 : h2s.length >= 2 ? 2 : 0
  seo += h2Pts
  push(h2Pts, 3, `${h2s.length} H2 headings (target 4-10)`)
  seo += h3s.length >= 1 ? 2 : 0
  push(h3s.length >= 1 ? 2 : 0, 2, 'no H3 headings')

  const tLen = p.title.length
  const tPts = tLen >= 40 && tLen <= 65 ? 4 : tLen >= 20 && tLen <= 80 ? 2 : 0
  seo += tPts
  push(tPts, 4, `title ${tLen} chars (target 40-65)`)
  const dLen = p.description.length
  const dPts = dLen >= 140 && dLen <= 165 ? 3 : dLen >= 80 && dLen <= 200 ? 2 : dLen ? 1 : 0
  seo += dPts
  push(dPts, 3, `description ${dLen} chars (target 140-165)`)

  const internalCount = internalLinks.length
  const inPts = internalCount >= 3 && internalCount <= 10 ? 4 : internalCount >= 1 ? 2 : 0
  seo += inPts
  push(inPts, 4, `${internalCount} internal links (target 3-10)`)
  const extCount = externalLinks.length
  const exPts = extCount >= 3 ? 2 : extCount >= 1 ? 1 : 0
  seo += exPts
  push(exPts, 2, `${extCount} external links (target 3+)`)

  const slugKeywords = p.slug.split('-').filter((w) => w.length > 3)
  const kwH2 = h2s.filter((h) => slugKeywords.some((kw) => h.toLowerCase().includes(kw))).length
  const kwPts = kwH2 >= 2 ? 4 : kwH2 >= 1 ? 2 : 1
  seo += kwPts
  push(kwPts, 4, `keyword in ${kwH2} H2s (target 2+)`)

  const slug = p.slug
  const urlPts = slug.length <= 60 && slug === slug.toLowerCase() && !/(the|and|of|for|a)-/g.test(slug) ? 3 : 2
  seo += urlPts
  push(urlPts, 3, `slug "${slug}" (<=60, no the-/and-/of-/for-/a-)`)

  // ---------------- 3. E-E-A-T (15)
  let eeat = 0
  const author = p.author || ''
  const authorPts = author.length > 2 && !/admin|author/i.test(author) ? 4 : author ? 2 : 0
  eeat += authorPts
  push(authorPts, 4, `author "${author}" missing or generic`)
  const srcPts = sourcedStats.length >= 5 ? 4 : sourcedStats.length >= 2 ? 2 : sourcedStats.length >= 1 ? 1 : 0
  eeat += srcPts
  push(srcPts, 4, `${sourcedStats.length} sourced attributions (target 5+)`)
  const trust = /about|contact|editorial|privacy|terms/i.test(body)
  eeat += trust ? 4 : 1
  push(trust ? 4 : 1, 4, 'no trust link/text (contact, privacy, terms, about)')
  eeat += hasOriginalData ? 3 : 0
  push(hasOriginalData ? 3 : 0, 3, 'no first-hand experience signal')

  // ---------------- 4. TECHNICAL (15) - generated artefacts checked on disk
  let tech = 0
  tech += html.includes('application/ld+json') ? 4 : 0
  push(html.includes('application/ld+json') ? 4 : 0, 4, 'no JSON-LD in the built page')
  const imgPts = images.length >= 2 && imagesWithAlt.length === images.length ? 3 : images.length >= 1 ? 1 : 0
  tech += imgPts
  push(imgPts, 3, `${images.length} image(s), ${imagesWithAlt.length} with alt (2+ with alt = 3)`)
  tech += hasTables || hasCodeBlocks ? 2 : 0
  push(hasTables || hasCodeBlocks ? 2 : 0, 2, 'no table or code block')
  const ogFile = join(ROOT, 'public', 'og', `${p.slug}.png`)
  const hasOG = html.includes('property="og:image"') && existsSync(ogFile)
  tech += hasOG ? 2 : 0
  push(hasOG ? 2 : 0, 2, 'og:image missing from page or public/og card missing')
  const modern = /\.webp|\.avif/i.test(body)
  tech += modern ? 2 : 1
  push(modern ? 2 : 1, 2, 'no WebP/AVIF image in the post')
  const lazy = /loading="lazy"/.test(html)
  tech += lazy ? 2 : 1
  push(lazy ? 2 : 1, 2, 'no loading="lazy" in built HTML')

  // ---------------- 5. AI CITATION (15)
  let ai = 0
  const citable = paragraphs.filter((x) => {
    const wc = x.split(/\s+/).length
    return wc >= 80 && wc <= 200
  }).length
  const citePts = citable >= 3 ? 4 : citable >= 1 ? 2 : 1
  ai += citePts
  push(citePts, 4, `${citable} citable paragraphs of 80-200 words (target 3+)`)
  const qRatio = h2s.length ? questionH2s.length / h2s.length : 0
  const qPts = qRatio >= 0.5 ? 3 : qRatio >= 0.2 || hasFAQ ? 2 : 0
  ai += qPts
  push(qPts, 3, `${questionH2s.length}/${h2s.length} question H2s (target 50%)`)
  const titleWords = p.title.toLowerCase().split(/\s+/)
  const bodyLower = body.toLowerCase()
  const entity = titleWords.filter((w) => w.length > 4 && bodyLower.split(w).length > 3).length
  const entPts = entity >= 2 ? 3 : 1
  ai += entPts
  push(entPts, 3, 'title entities repeated too rarely in the body')
  const structPts = hasTLDR ? 3 : 2
  ai += structPts
  push(structPts, 3, 'no TL;DR / Key Takeaways block')
  ai += 2

  const total = content + seo + eeat + tech + ai
  return { slug: p.slug, date: p.date, words: wordCount, content, seo, eeat, tech, ai, total, issues, standard: !p.legacy }
}

const rows = posts.map(scorePost)

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(rows, null, 2))
} else {
  const pad = (s, n) => String(s).padEnd(n)
  console.log(`${pad('post', 48)} ${pad('date', 10)} words  C/30 S/25 E/15 T/15 A/15  TOTAL`)
  for (const r of rows) {
    const flag = r.standard ? '' : '  (grandfathered)'
    console.log(`${pad(r.slug.slice(0, 47), 48)} ${pad(r.date, 10)} ${String(r.words).padStart(5)}  ${String(r.content).padStart(4)} ${String(r.seo).padStart(4)} ${String(r.eeat).padStart(4)} ${String(r.tech).padStart(4)} ${String(r.ai).padStart(4)}  ${String(r.total).padStart(5)}${r.total >= GATE ? ' PASS' : ' below'}${flag}`)
    if ((r.standard && r.total < GATE) || (process.argv.includes('--issues') && r.total < 97)) for (const i of r.issues) console.log(`    - ${i}`)
  }
}

const standard = rows.filter((r) => r.standard)
const failing = standard.filter((r) => r.total < GATE)
const under = standard.filter((r) => r.total < GATE).length
const imageProblems = problems.filter((p) => p.includes('image') || p.includes('no image'))

if (failing.length || imageProblems.length) {
  console.error(`\nscore-blog: ${failing.length} post(s) under ${GATE}, ${imageProblems.length} image rule problem(s)`)
  for (const p of imageProblems) console.error(`  ! ${p}`)
  process.exit(1)
}
console.log(`\nscore-blog: ${standard.length} post(s) under the standard, all >= ${GATE}; ${rows.length - standard.length} grandfathered; every image unique`)
