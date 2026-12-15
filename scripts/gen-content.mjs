import { writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadPosts } from './content.mjs'

/**
 * Markdown in `content/posts/*.md` → one plain JS module the browser can
 * import. Run before dev and before build, so there is exactly one source of
 * truth for post content and no filesystem access in any component.
 *
 * The alternative — reading the posts inside a component — would mean `node:fs`
 * in a browser bundle, or a build-time loader hook in three places. This is one
 * script and one generated file.
 */

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content.generated.js')

const posts = loadPosts()

const banner = `/**
 * GENERATED — do not edit. Source of truth is \`content/posts/*.md\`.
 * Regenerate with \`npm run gen:content\` (or just \`npm run dev\` / \`npm run build\`).
 *
 * Written by scripts/gen-content.mjs. ${posts.length} post(s).
 */
`

writeFileSync(OUT, `${banner}export const posts = ${JSON.stringify(posts, null, 2)}\n`, 'utf8')

if (!existsSync(OUT)) process.exit(1)

console.log(`gen-content: ${posts.length} post(s) → src/content.generated.js`)
for (const p of posts) console.log(`  ${p.date}  ${p.words.toString().padStart(5)}w  ${p.slug}`)
