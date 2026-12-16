import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const POSTS_DIR = join(HERE, '..', 'content', 'posts')
const PUBLIC_DIR = join(HERE, '..', 'public')

/**
 * A deliberately small frontmatter reader and markdown renderer.
 *
 * The alternative was a markdown dependency for ~60 lines of work, and the
 * grammar a blog post actually needs is: frontmatter, headings, paragraphs,
 * bold, italic, inline code, links, unordered lists, ordered lists, blockquotes,
 * horizontal rules and tables. That is all of it. Anything more exotic in a
 * post is a bug to fix here rather than a feature to configure.
 *
 * The output is HTML. It goes into a prerendered page, so it is also the HTML
 * an answer engine sees — which is the entire point of the exercise.
 */

const split = (text) => {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
  if (!m) return { data: {}, body: text }
  return { data: parseYaml(m[1]), body: text.slice(m[0].length) }
}

/** Flat key: value, plus `- item` lists. Enough for the frontmatter in use. */
function parseYaml(src) {
  const out = {}
  let key = null
  for (const raw of src.split(/\r?\n/)) {
    if (!raw.trim()) continue
    const item = /^\s*-\s+(.*)$/.exec(raw)
    if (item && key) {
      out[key] = out[key] || []
      out[key].push(item[1].trim().replace(/^["']|["']$/g, ''))
      continue
    }
    const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(raw)
    if (pair) {
      key = pair[1]
      const v = pair[2].trim()
      out[key] = v ? v.replace(/^["']|["']$/g, '') : ''
    }
  }
  return out
}

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Inline markdown. Code spans first so their contents are not re-processed. */
function inline(s) {
  const spans = []
  let t = esc(s).replace(/`([^`]+)`/g, (_, c) => {
    spans.push(`<code>${c}</code>`)
    return `\u0000${spans.length - 1}\u0000`
  })
  t = t
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,
      (_, alt, src) => `<img src="${src}" alt="${alt}" loading="lazy" decoding="async" />`)
    .replace(/\[([^\]]+)\]\(((?:https?:[^)\s]+)|(?:mailto:[^)\s]+)|(?:\/[A-Za-z0-9#/?=&._-]*))\)/g,
      (_, txt, href) => `<a href="${href}"${href.startsWith('http') ? ' rel="noopener"' : ''}>${txt}</a>`)
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => spans[Number(i)])
}

const slugify = (s) =>
  s.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 80)

/** Markdown → HTML. Block level; `inline` handles everything inside a block. */
export function renderMarkdown(src) {
  const lines = src.replace(/\r\n/g, '\n').split('\n')
  const html = []
  let i = 0
  let list = null // 'ul' | 'ol'

  const closeList = () => {
    if (list) html.push(`</${list}>`)
    list = null
  }

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      closeList()
      i++
      continue
    }

    // Fenced code
    if (/^```/.test(line)) {
      closeList()
      const buf = []
      i++
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++])
      i++
      html.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`)
      continue
    }

    // Heading
    const h = /^(#{1,4})\s+(.*)$/.exec(line)
    if (h) {
      closeList()
      const level = h[1].length
      const text = h[2].trim()
      const id = slugify(text)
      html.push(
        `<h${level} id="${id}">${inline(text)}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${level}>`,
      )
      i++
      continue
    }

    // Table
    if (line.includes('|') && /^\s*\|?[\s:-]+\|[\s|:-]+$/.test(lines[i + 1] || '')) {
      closeList()
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
      const head = cells(line)
      i += 2
      const rows = []
      while (i < lines.length && lines[i].includes('|')) rows.push(cells(lines[i++]))
      html.push('<div class="table-scroll"><table><thead><tr>')
      head.forEach((c, n) => {
        html.push(n === 0 ? `<th>${inline(c)}</th>` : `<th>${inline(c)}</th>`)
      })
      html.push('</tr></thead><tbody>')
      rows.forEach((r) => {
        html.push('<tr>')
        r.forEach((c) => html.push(`<td>${inline(c)}</td>`))
        html.push('</tr>')
      })
      html.push('</tbody></table></div>')
      continue
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      closeList()
      const buf = []
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''))
      html.push(`<blockquote><p>${inline(buf.join(' '))}</p></blockquote>`)
      continue
    }

    // Rule
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
      closeList()
      html.push('<hr />')
      i++
      continue
    }

    // Lists
    const ul = /^[-*]\s+(.*)$/.exec(line)
    const ol = /^\d+\.\s+(.*)$/.exec(line)
    if (ul || ol) {
      const want = ul ? 'ul' : 'ol'
      if (list !== want) {
        closeList()
        html.push(`<${want}>`)
        list = want
      }
      html.push(`<li>${inline((ul || ol)[1])}</li>`)
      i++
      continue
    }

    // Paragraph
    closeList()
    const buf = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|>|[-*]\s|\d+\.\s|```)/.test(lines[i]) &&
      !lines[i].includes('|')
    ) {
      buf.push(lines[i++])
    }
    if (buf.length) html.push(`<p>${inline(buf.join(' '))}</p>`)
  }

  closeList()
  return html.join('\n')
}

const words = (html) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length

/** Section headings in the rendered HTML, for the table of contents. */
const headings = (html) => {
  const out = []
  const re = /<h([23]) id="([^"]+)">([\s\S]*?)<a class="anchor"/g
  let m
  while ((m = re.exec(html))) {
    const text = m[3].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim()
    if (text) out.push({ level: Number(m[1]), id: m[2], text })
  }
  return out
}

/**
 * Load every post, sorted newest first.
 *
 * Frontmatter is validated here rather than trusted: a missing description is
 * an empty meta tag, a duplicate slug silently overwrites a page, and a bad date
 * becomes "Invalid Date" on the card. Builds should fail on those, not publish
 * them.
 */
export function loadPosts() {
  let files = []
  try {
    files = readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'))
  } catch {
    return []
  }

  const seen = new Set()
  const problems = []

  const posts = files.map((file) => {
    const raw = readFileSync(join(POSTS_DIR, file), 'utf8')
    const { data, body } = split(raw)
    const html = renderMarkdown(body)
    const slug = data.slug || file.replace(/\.md$/, '')
    const post = {
      slug,
      file,
      title: data.title || file,
      description: data.description || '',
      date: data.date || '2026-01-01',
      section: data.section || 'Notes',
      author: data.author || '',
      imagePrompt: data.imagePrompt || '',
      keywords: data.keywords || [],
      // `body` is the source markdown, used to emit the machine-readable copy of
      // each post; `html` is what a person reads.
      body,
      draft: String(data.draft ?? '').toLowerCase() === 'true',
      legacy: String(data.legacy ?? '').toLowerCase() === 'true',
      // Computed, not typed. A hand-written reading time is one more number that
      // drifts from the words it describes.
      readTime: Math.max(1, Math.round(words(html) / 220)),
      words: words(html),
      toc: headings(html),
      html,
    }

    const bad = (why) => problems.push(`${file}: ${why}`)
    if (!data.title) bad('missing title')
    if (!post.description || post.description.length < 40) bad('description missing or under 40 characters')
    if (post.description.length > 200) bad('description over 200 characters')
    if (!/^[a-z0-9-]+$/.test(slug)) bad(`slug "${slug}" must be lowercase letters, digits and dashes`)
    if (seen.has(slug)) bad(`duplicate slug "${slug}"`)
    seen.add(slug)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date) || Number.isNaN(Date.parse(post.date))) bad(`date "${post.date}" is not YYYY-MM-DD`)
    if (!data.section) bad('missing section')
    if (!data.author || data.author.length < 3) bad('missing author')
    if (data.readTime && !(Number(data.readTime) > 0)) bad('readTime must be a number of minutes')

    // Images: alt text is not optional, and a local file must exist. A broken
    // image in a letter about someone's mother is worse than no image.
    for (const m of body.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)) {
      const [, alt, src] = m
      if (!alt.trim()) bad(`image "${src}" has no alt text`)
      if (!/^https?:/.test(src) && !existsSync(join(PUBLIC_DIR, src.replace(/^\/+/, '')))) {
        bad(`image not found: public/${src.replace(/^\/+/, '')}`)
      }
    }

    return post
  })

  if (problems.length) {
    throw new Error(`content: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`)
  }

  const published = posts.filter((p) => !p.draft).sort((a, b) => (a.date < b.date ? 1 : -1))
  const drafts = posts.length - published.length
  if (drafts) console.log(`content: ${drafts} draft(s) held back`)
  return published
}
