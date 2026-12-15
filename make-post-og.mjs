/**
 * Per-post link-preview cards.
 *
 *   node make-post-og.mjs
 *
 * The same reasoning as make-og.mjs: a share of an article should not render as
 * the site logo cropped to a smudge. Rendered out of the site's own tokens at
 * 1200x630, and the size is read back off the PNG rather than assumed.
 *
 * Chrome is needed, so this runs on a workstation, not in the Pages build. The
 * build only checks that each post's card exists.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
import { loadPosts } from './scripts/content.mjs'

const W = 1200
const H = 630
const OUT = 'public/og'
mkdirSync(OUT, { recursive: true })

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean)
const executablePath = candidates.find((p) => existsSync(p))
if (!executablePath) throw new Error('no Chrome or Edge found; set CHROME_PATH')

const logo = readFileSync('public/logo.png').toString('base64')
const posts = loadPosts()

const card = (p) => `<!doctype html><html><head><meta charset="utf-8"><style>
  :root { --paper:#ebeee7; --ink:#2b3a30; --muted:#6b746c; --rule:#d3d9cf;
          --serif:"Fraunces",Georgia,serif; --sans:"Inter",system-ui,sans-serif; }
  * { margin:0; box-sizing:border-box }
  body { width:${W}px; height:${H}px; background:var(--paper); color:var(--ink);
         font-family:var(--sans); padding:64px 84px 58px; display:flex; flex-direction:column }
  .mark { width:148px; height:148px; object-fit:contain; margin:-22px 0 10px -22px }
  .meta { font-size:20px; letter-spacing:.2em; text-transform:uppercase; color:var(--muted); margin-bottom:auto }
  h1 { font-family:var(--serif); font-weight:600; font-size:78px; line-height:1.04;
       letter-spacing:-.02em; max-width:19ch }
  .rule { height:2px; background:var(--rule); margin:34px 0 20px }
  .foot { font-size:24px; color:var(--muted); display:flex; justify-content:space-between }
</style></head><body>
  <img class="mark" src="data:image/png;base64,${logo}" alt="">
  <p class="meta">${p.section} &nbsp;·&nbsp; ${p.date}</p>
  <h1 id="t">${p.title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</h1>
  <div class="rule"></div>
  <p class="foot"><span>coffinmail.com/blog</span><span>Mails After Death</span></p>
</body></html>`

const browser = await puppeteer.launch({ executablePath, headless: 'new', args: ['--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 })

for (const p of posts) {
  await page.setContent(card(p), { waitUntil: 'load' })
  await page.evaluateHandle('document.fonts.ready')
  // Shrink the title until it fits the space above the rule. The longest post
  // title wraps to four lines at 78px and clips.
  await page.evaluate(() => {
    const el = document.getElementById('t')
    let size = 78
    while (el.getBoundingClientRect().height > 300 && size > 44) {
      size -= 2
      el.style.fontSize = `${size}px`
    }
  })
  const buf = await page.screenshot({ type: 'png' })
  const file = join(OUT, `${p.slug}.png`)
  writeFileSync(file, buf)
  const w = buf.readUInt32BE(16)
  const h = buf.readUInt32BE(20)
  console.log(`${p.slug}.png ${w}x${h} ${Math.round(buf.length / 1024)}KB`)
}

await browser.close()
