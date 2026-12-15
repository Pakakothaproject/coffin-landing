import { readFileSync, writeFileSync } from 'node:fs'

/**
 * Repair mojibake in a source file.
 *
 * The damage is UTF-8 bytes that were decoded as Latin-1 and written back out.
 * `—` (U+2014, UTF-8 E2 80 94) became `â€”`, `Ü` became `Ãœ`, `’` became `â€™`.
 * Reversing it is therefore a straight Latin-1 → UTF-8 round trip, but ONLY for
 * characters in the mojibake range — everything else must be left byte-exact,
 * or the file gets worse.
 *
 *   node scripts/fix-mojibake.mjs src/pages/Terms.jsx
 */

const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/fix-mojibake.mjs <file>')
  process.exit(1)
}

const before = readFileSync(file, 'utf8')

// The signature sequences. If none are present, touching the file would be
// pure risk, so bail out rather than rewriting it.
const SIG = /â€|Ã.|Â/
if (!SIG.test(before)) {
  console.log(`fix-mojibake: ${file} is clean, left alone`)
  process.exit(0)
}

const fixed = Buffer.from(before, 'latin1').toString('utf8')

// Verify: the signatures must be gone AND the round trip must not have
// replaced correct characters with replacement glyphs.
const stillBroken = SIG.test(fixed)
const replacement = fixed.includes('�')

if (stillBroken || replacement) {
  console.error(`fix-mojibake: ${file} did not round-trip cleanly, NOT written`)
  process.exit(1)
}

writeFileSync(file, fixed, 'utf8')

const n = (before.match(/â€|Ã.|Â/g) || []).length
console.log(`fix-mojibake: ${file} — ${n} sequence(s) repaired`)