import { Link } from 'react-router-dom'
import VideoScene from '../VideoScene.jsx'
import { useSeo, HOME_FAQ, LADDER_STEPS } from '../Seo.jsx'

// The FAQ renders from the same array the FAQPage schema is built from, so the
// markup can never describe questions the page does not show.
const FAQ = HOME_FAQ

const APP_URL = 'https://app.coffinmail.com'

// The price schedule, from the same formula the database prices with
// (`public.price_cents`). Three anchors is enough to show the shape; the full
// grid is one link away. Nothing here invents a number.
const priceCents = (messages, years) =>
  Math.min(2000 + 500 * (messages - 1) + 500 * (years - 1) * messages, 50000)
const usd = (cents) => '$' + (cents / 100).toLocaleString('en-US')

const PRICE_ANCHORS = [
  { years: 1, label: '1 year', note: 'One year of not thinking about it' },
  { years: 10, label: '10 years', note: 'A decade of putting it down' },
  { years: 50, label: 'Forever', note: 'The longest term there is' },
]
const MESSAGE_COLS = [1, 3, 5]

// 1.6px monoline, currentColor, no fills. Anything emoji-shaped reads as clip
// art on a page that is trying to be a letter.
const I = {
  letter:
    'M4 5h16v14H4zM4 6l8 7 8-7',
  photo:
    'M3 6h18v12H3zM3 15l5-4 4 3 3-3 6 5',
  voice: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11v1a7 7 0 0 0 14 0v-1M12 19v2',
  paper: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  key: 'M10.5 10.5m-3.25 0a3.25 3.25 0 1 0 6.5 0 3.25 3.25 0 1 0-6.5 0M8.2 12.8L3 18v3h3v-2h2v-2h1.6z',
  place: 'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  howto: 'M10 6h11M10 12h11M10 18h7M4 6h.01M4 12h.01M4 18h.01',
}

const CAN_SEND = [
  {
    icon: I.letter,
    tag: 'Letters',
    title: 'A letter, in your own words',
    body: 'The thing they read first. Start from one of five written beginnings or from a blank page, and rewrite it whenever you like.',
  },
  {
    icon: I.photo,
    tag: 'Photographs',
    title: 'The pictures nobody else has',
    body: 'The family album, the garden, the dog. As many as you want to add, on any of your letters.',
  },
  {
    icon: I.voice,
    tag: 'Video & audio',
    title: 'Your voice, not your handwriting',
    body: 'Record yourself saying the thing you cannot write. There are some sentences a voice carries better than a page.',
  },
  {
    icon: I.paper,
    tag: 'Documents',
    title: 'Papers worth keeping',
    body: 'Certificates, deeds, letters, the packet you keep meaning to sort out. They travel with the letter.',
  },
  {
    icon: I.key,
    tag: 'Access',
    title: 'Passwords, codes and keys',
    body: 'Sealed on your own device before it leaves, so nobody here — including us — can open them.',
  },
  {
    icon: I.place,
    tag: 'Practicalities',
    title: 'Where things actually are',
    body: 'Which box, which shed, which box at the back. So nobody has to guess on your behalf.',
  },
  {
    icon: I.howto,
    tag: 'Instructions',
    title: 'How to do something',
    body: 'How the dog is fed. How the heating works. Which number to ring at two in the morning.',
  },
  {
    wide: true,
    title: 'As much of it as you want, on as many messages as you like',
    body: 'Nothing is armed until you say so. Change all of it whenever you want, and keep writing for free for as long as you like.',
  },
]

// The offering after the sending: who gets it, and what they end up holding.
// No numbers here — the section is already numbered, and numbering twice reads
// as two sequences where there is only one.
const GETS = [
  {
    title: 'Whoever you name',
    body: 'A partner, a child, a friend, a colleague. As many as you like, each with their own copy and their own address.',
  },
  {
    title: 'One person as a second pair of eyes',
    body: 'Optional. They are told you could not be reached, nothing more — and told plainly that doing nothing costs them nothing.',
  },
  {
    title: 'A grief line, before the letter',
    body: 'Samaritans is printed in the email ahead of anything you wrote, and again on the reading page. You do not have to be in crisis to use it.',
  },
]

// The outcome of going quiet, at the level of outcomes. The day-by-day is on
// /features; the homepage only has to answer "and then what".
//
// Exported from Seo.jsx as LADDER_STEPS so the HowTo schema is built from the
// same strings the page renders — the same reasoning as HOME_FAQ, and
// check-schema.mjs asserts it.
const AFTER = LADDER_STEPS.map((s, i) => ({
  n: String(i + 1).padStart(2, '0'),
  title: s.name,
  body: s.text,
}))

const PROOF = [
  { n: '10', u: 'writes to you', b: 'Across eleven weeks, before anything else happens. One missed check-in does nothing at all.' },
  { n: '2', u: 'addresses, always', b: 'Your main one, plus a spare you add. The spare waits three days, so nobody gets surprise mail.' },
  { n: '80', u: 'days of patience', b: 'Long enough that a hospital stay, a holiday, a bad month or a dead inbox is never mistaken for the end.' },
  { n: '9', u: 'attempts to deliver', b: 'Every working address, every week, until somebody says they have read it. Then it stops for good.' },
]

const PEOPLE = [
  {
    title: 'Arranging while you are well',
    body: 'A parent, a partner, or somebody who runs a small business and has started wondering who would know what.',
    out: 'They are told rather than left to work it out.',
  },
  {
    title: 'Already ill',
    body: 'Somebody who has a rough timescale and does not want to spend what is left on waiting.',
    out: 'A shorter version, so the words arrive while they can still sit with them.',
  },
  {
    title: 'Handing your life to someone',
    body: 'A carer, a family member, or a landlord who is about to have to step in.',
    out: 'They are asked rather than guessed at.',
  },
  {
    title: 'Carrying something hard to say',
    body: 'An apology, a confession, or a goodbye that has never found the right moment.',
    out: 'Said at full strength, once, without an audience.',
  },
]

const SEALED = [
  { t: 'Nobody here can read them', b: 'Not an administrator, not support. The people running this see names and dates — the way a clerk sees an envelope.' },
  { t: 'Sealed before it leaves your device', b: 'Your lists of passwords and keys are encrypted by your own browser first. We hold the sealed file, never the key.' },
  { t: 'Nothing is ever deleted', b: 'Not when a trial ends, not when a term lapses. It goes quiet, and stays. You can take all of it with you in one click.' },
]

const SHUTDOWN = [
  { t: "Ninety days' notice", b: 'By email to every address you have, and on the screen itself.' },
  { t: 'One click, everything out', b: 'Letters as plain text, sealed files as sealed, photographs as originals. No fee, no waiting.' },
  { t: 'Refunds sent, not offered', b: 'Whatever is left on your term goes back automatically. Nobody has to approve it.' },
  { t: 'Everything waiting goes out first', b: 'Every letter already addressed is delivered before the service closes.' },
]

export default function Home() {
  useSeo({
    title: 'CoffinMail — Mails After Death, written before you are',
    description:
      'Write letters, photographs, video and passwords now. Check in monthly; if you stop, we write to you for months first. Three months free, no card.',
    path: '/',
    faq: HOME_FAQ,
    howTo: {
      name: 'What happens if you stop checking in',
      description:
        'From the monthly check-in to delivery. We write to you for weeks first, one person is told, and then your words go out and we keep trying until somebody reads them.',
      steps: LADDER_STEPS,
    },
  })

  return (
    <>
      <section className="hero">
        <VideoScene className="hero__video" position="50% 50%" />
        <div className="hero__in">
          <p className="hero__eyebrow">Mails After Death</p>
          <h1 className="hero__title">
            <span className="hero__title-1">Write your Death Mail.</span>
            <span className="hero__title-2">And we&rsquo;ll make sure it reaches them after you die.</span>
          </h1>
          <p className="hero__lede">
            Three months free, no card. Check in monthly; stop answering and we keep writing to you
            for months before anything moves.
          </p>
          <p className="hero__acts">
            <a className="btn btn--solid" href={APP_URL}>
              Start your three free months
            </a>
            <Link className="btn" to="/features">
              See how it works
            </Link>
          </p>
        </div>
      </section>

      <section className="band band--tight">
        <div className="wrap">
          <p className="lede lede--answer">
            CoffinMail keeps the letters, photographs, recordings and passwords you write now, and
            delivers them to the people you name if you stop being able to say stop. You check in
            once a month. If you go quiet, we write to you for months first — and if somebody has
            read your words, we know.
          </p>
        </div>
      </section>

      {/* 01 — the offering. This is what the page is for. */}
      <section className="band">
        <div className="wrap">
          <Head n="01" title="What you can send" />
          <p className="lede">
            Anything you would want somebody to have. Put as much in as you like, and change all of
            it whenever you want.
          </p>
          <div className="gallery">
            {CAN_SEND.map((c) => (
              <article className={c.wide ? 'work work--wide' : 'work'} key={c.title}>
                {c.icon && (
                  <svg className="work__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d={c.icon} />
                  </svg>
                )}
                {c.tag && <p className="work__tag">{c.tag}</p>}
                <h3 className="work__title">{c.title}</h3>
                <p className="work__body">{c.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 02 — who ends up holding it. */}
      <section className="band band--deep">
        <div className="wrap">
          <Head n="02" title="Who it goes to" />
          <div className="tiles">
            {GETS.map((g) => (
              <article className="tile" key={g.title}>
                <h3 className="tile__title">{g.title}</h3>
                <p className="tile__body">{g.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 03 — the outcome, not the mechanism. */}
      <section className="band">
        <div className="wrap">
          <Head n="03" title="What happens if you stop" />
          <p className="lede">
            Nothing happens at all if you keep tapping. This is only the other path.
          </p>
          <ol className="steps">
            {AFTER.map((s) => (
              <li className="step" key={s.n}>
                <p className="step__n">{s.n}</p>
                <h3 className="step__title">{s.title}</h3>
                <p className="step__body">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="fine">
            If you would rather it moved sooner, there is a shorter version of the same thing. And
            if you have named nobody, it still goes — after all that writing to you.{' '}
            <Link className="more" to="/features">
              The full sequence
            </Link>
          </p>
        </div>
      </section>

      {/* 04 — reassurance as numbers rather than prose. */}
      <section className="band band--deep">
        <div className="wrap">
          <Head n="04" title="And we make sure it arrives" />
          <p className="lede">
            A message nobody reads is no use to anybody. So we keep writing to you long before
            anything moves, and we keep trying afterwards.
          </p>
          <div className="figures">
            {PROOF.map((p) => (
              <div className="figure" key={p.u}>
                <p className="figure__n">{p.n}</p>
                <p className="figure__u">{p.u}</p>
                <p className="figure__b">{p.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 — use cases. */}
      <section className="band">
        <div className="wrap">
          <Head n="05" title="Who this is for" />
          <div className="tiles tiles--four">
            {PEOPLE.map((p) => (
              <article className="tile" key={p.title}>
                <h3 className="tile__title">{p.title}</h3>
                <p className="tile__body">{p.body}</p>
                <p className="tile__out">{p.out}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 06 — privacy, kept short on purpose. The detail is on /privacy. */}
      <section className="band band--deep">
        <div className="wrap">
          <Head n="06" title="Nobody reads them" />
          <div className="seals3">
            {SEALED.map((s) => (
              <article className="seal3" key={s.t}>
                <h3 className="seal3__title">{s.t}</h3>
                <p className="seal3__body">{s.b}</p>
              </article>
            ))}
          </div>
          <p className="acts">
            <Link className="more" to="/privacy">
              How your words are handled
            </Link>
          </p>
        </div>
      </section>

      {/* 07 — price. */}
      <section className="band">
        <div className="wrap">
          <Head n="07" title="What it costs" />
          <p className="lede">One payment for the whole term. Nothing renews and nothing recurs.</p>
          <div className="price-scroll">
            <table className="price price--home">
              <caption>
                Three anchors, so you can see the shape of it. Every combination sits between these
                numbers and the ceiling.
              </caption>
              <thead>
                <tr>
                  <th scope="col">How long we keep checking</th>
                  {MESSAGE_COLS.map((m) => (
                    <th scope="col" key={m}>
                      {m} {m === 1 ? 'message' : 'messages'}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PRICE_ANCHORS.map((r) => (
                  <tr key={r.years}>
                    <th scope="row">
                      {r.label}
                      <span className="price__note">{r.note}</span>
                    </th>
                    {MESSAGE_COLS.map((m) => (
                      <td key={m}>{usd(priceCents(m, r.years))}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fine">
            Each further message is {usd(500)}, each further year {usd(500)} per message &mdash; and
            then it stops, because <strong>nothing ever costs more than $500</strong>. One payment.
            We email you once a month before a term ends, and if it lapses the letter goes quiet
            rather than being delivered. Three months free to begin with, and no card, ever.
          </p>
          <p className="acts">
            <a className="btn btn--solid" href={APP_URL}>
              Start your three free months
            </a>
            <Link className="more" to="/pricing">
              See the full price schedule
            </Link>
          </p>
        </div>
      </section>

      {/* 08 — the failure case, written down. */}
      <section className="band band--deep">
        <div className="wrap">
          <Head n="08" title="If CoffinMail ever stops" />
          <p className="lede">
            You would be handing the last words of your life to a small company, and small companies
            fail. So this is written down rather than implied.
          </p>
          <div className="seals3">
            {SHUTDOWN.map((s) => (
              <article className="seal3" key={s.t}>
                <h3 className="seal3__title">{s.t}</h3>
                <p className="seal3__body">{s.b}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <Head n="09" title="Questions people actually ask" />
          <dl className="qa">
            {FAQ.map(({ question: q, answer: a }) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="band band--tight band--deep cta-end">
        <div className="wrap">
          <h2 className="h2">Write it while you can</h2>
          <p className="lede">
            Three months free, no card, and writing stays free whatever you decide later. Nothing is
            armed until you say so, and you can rewrite all of it any time before then.
          </p>
          <p className="acts">
            <a className="btn btn--solid" href={APP_URL}>
              Start your three free months
            </a>
            <Link className="btn" to="/features">
              See what is included
            </Link>
          </p>
        </div>
      </section>
    </>
  )
}

/* The section marker. The number is the marker — no eyebrow, no rule, no bar.
   Kami's §4 pattern, and it is the cheapest way to make a long page feel
   like a sequence rather than a wall. */
function Head({ n, title }) {
  return (
    <div className="head">
      <p className="head__n">{n}</p>
      <h2 className="h2">{title}</h2>
    </div>
  )
}
