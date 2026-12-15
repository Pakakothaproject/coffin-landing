/**
 * The trial bug, pinned.
 *
 * The site's entire offer is "three months free, no card". That is `years = 0`.
 * Two routes coerced it with `Number(x) || 1`, because `0` is falsy — so a trial
 * request was silently upgraded to a paid year. Nobody noticed because
 * `years=0` had been 500-ing for a different reason (an unapplied migration),
 * which masked this one.
 *
 * Three expressions are compared: the original, the naive fix, and the one that
 * is actually in the code. The naive one is kept deliberately — it is wrong in a
 * way that is easy to reintroduce, and `Number('') === 0` means a *missing*
 * parameter would have handed out a free trial.
 */

const original = (raw) => Math.max(0, Math.min(100, Math.floor(Number(raw) || 1)))

// WRONG. Number('') , Number(null) and Number(undefined) are all 0.
const naive = (raw) => {
  const n = Number(raw)
  return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.floor(n))) : 1
}

// RIGHT. The value must be present before a 0 is allowed to survive.
const shipped = (raw) => {
  const given = raw !== null && raw !== undefined && raw !== ''
  const n = Number(raw)
  return given && Number.isFinite(n) ? Math.max(0, Math.min(100, Math.floor(n))) : 1
}

const cases = [
  // [input, expected, why]
  ['0', 0, 'the free trial — the whole point'],
  [0, 0, 'the trial as a number'],
  ['1', 1, ''],
  ['2', 2, ''],
  ['10', 10, ''],
  ['50', 50, ''],
  ['100', 100, ''],
  ['999', 100, 'clamped high'],
  ['-5', 0, 'clamped low'],
  ['', 1, 'missing must buy a year, never a free trial'],
  [null, 1, 'missing must buy a year'],
  [undefined, 1, 'missing must buy a year'],
  ['abc', 1, 'unparseable must buy a year'],
]

let oldBad = 0
let naiveBad = 0
let newBad = 0

const pad = (v) => String(v).padStart(7)
console.log('input        old       naive      new   expected  verdict')
for (const [input, want] of cases) {
  const o = original(input)
  const a = naive(input)
  const n = shipped(input)
  const oOk = o === want
  const aOk = a === want
  const nOk = n === want
  if (!oOk) oldBad++
  if (!aOk) naiveBad++
  if (!nOk) newBad++
  const label = JSON.stringify(input) ?? String(input)
  console.log(
    `${String(label).padEnd(11)}${pad(o)}${pad(a)}${pad(n)}${pad(want)}   old:${oOk ? 'ok ' : 'BAD'}  naive:${aOk ? 'ok ' : 'BAD'}  new:${nOk ? 'ok' : 'BAD'}`,
  )
}

console.log(`\noriginal: ${oldBad} wrong case(s)`)
console.log(`naive:    ${naiveBad} wrong case(s)  <- the trap this file exists to catch`)
console.log(`shipped:  ${newBad} wrong case(s)`)

if (newBad !== 0) {
  console.error('\nFAILED: the shipped expression still mis-handles a case')
  process.exit(1)
}
if (oldBad === 0) {
  console.error('\nFAILED: the original was not broken, so this test proves nothing')
  process.exit(1)
}
if (naiveBad === 0) {
  console.error('\nFAILED: the naive version was not broken either, so it guards nothing')
  process.exit(1)
}

console.log('\nPASSED:')
console.log('  · an explicit 0 starts the free trial')
console.log('  · a missing, empty or unparseable value buys a year — never a free trial')
console.log('  · out-of-range values are clamped at both ends')