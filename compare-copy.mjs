/**
 * Is the copy of the site in coffin-landing identical to the one in this repo?
 *
 * They are the same site in two repositories, and nothing enforces that. When
 * they drift, one is deployed and nobody notices. This is the check that says so
 * before a deploy rather than after.
 *
 *   node compare-copy.mjs [path-to-coffin-landing]
 */
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

const HERE = '.'
const THERE = process.argv[2] || 'C:/Users/pakak/AppData/Local/Temp/opencode/coffin-landing'

const FILES = [
  'index.html',
  'src/Seo.jsx',
  'src/Layout.jsx',
  'src/Footer.jsx',
  'src/VideoScene.jsx',
  'src/styles.css',
  'src/pages/Home.jsx',
  'src/pages/Features.jsx',
  'src/pages/Pricing.jsx',
  'src/pages/Privacy.jsx',
  'src/pages/Terms.jsx',
  'src/pages/NotFound.jsx',
  'public/sitemap.xml',
  'public/llms.txt',
  'public/robots.txt',
  'public/og.png',
  'package.json',
]

let diff = 0

for (const f of FILES) {
  const here = readFileSync(`${HERE}/${f}`, 'utf8')
  let there = null
  try {
    there = execSync(`git -C "${THERE}" show HEAD:${f}`, { encoding: 'utf8', maxBuffer: 40e6 })
  } catch {
    console.log(`  MISSING  ${f}  (not in coffin-landing)`)
    diff++
    continue
  }
  // The two repos differ by design: only coffin-landing has puppeteer-core,
  // which exists so the SEO checks can run standalone. Ignore that one key.
  if (f === 'package.json') {
    const clean = (s) => {
      const p = JSON.parse(s)
      delete p.devDependencies['puppeteer-core']
      return JSON.stringify(p)
    }
    if (clean(here) === clean(there)) {
      console.log(`  same     ${f}  (ignoring puppeteer-core)`)
      continue
    }
  }
  if (here === there) {
    console.log(`  same     ${f}`)
  } else {
    console.log(`  DIFFERENT ${f}  (${here.length} vs ${there.length} bytes)`)
    diff++
  }
}

console.log(diff ? `\n${diff} file(s) differ` : '\nthe two copies are identical')