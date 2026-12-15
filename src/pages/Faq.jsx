import { Link } from 'react-router-dom'
import { useSeo, FAQ_FAQ } from '../Seo.jsx'

const APP_URL = 'https://app.coffinmail.com'

/**
 * The long-tail question page. Carries the FAQPage schema, which is generated
 * from the same array the page renders — the invariant check-schema.mjs asserts,
 * and the reason the questions cannot drift from what is on screen.
 *
 * It also carries the merchant-of-record disclosure a second time, deliberately:
 * Creem's terms name the FAQ as one of the valid places for that notice to live,
 * and a buyer reads a question page far more often than they read clause 5.
 */
export default function Faq() {
  useSeo({
    title: 'Questions — how a dead man’s switch actually works',
    description:
      'Every question people ask about sending mail after death: how long it takes, who gets contacted, whether anyone can read it, and whether it is legal.',
    path: '/faq',
    faq: FAQ_FAQ,
    breadcrumb: [
      { name: 'CoffinMail', url: 'https://www.coffinmail.com' },
      { name: 'Questions', url: 'https://www.coffinmail.com/faq' },
    ],
  })

  return (
    <>
      <section className="band band--head">
        <div className="wrap">
          <p className="kicker">Questions</p>
          <h1 className="h1">Questions people actually ask</h1>
          <p className="lede">
            Answered without hedging. If the honest answer is uncomfortable, it is still the
            answer — a page that hides the awkward parts is worse than no page.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <dl className="qa qa--wide">
            {FAQ_FAQ.map(({ question: q, answer: a }) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>

          <aside className="callout callout--ink">
            <h2 className="callout__title">One more thing about payments</h2>
            <p className="callout__body">
              Purchases are processed by{' '}
              <a href="https://creem.io" rel="noopener">
                Creem
              </a>{' '}
              as the merchant of record. Creem is the legal seller on the transaction, issues the
              invoice, and handles any VAT or sales tax — so your card details never touch us, and
              the receipt says Creem because Creem is who you bought from. Our{' '}
              <Link to="/terms">terms</Link> set out exactly what that means.
            </p>
          </aside>

          <p className="acts">
            <a className="btn btn--solid" href={APP_URL}>
              Start your three free months
            </a>
            <Link className="btn" to="/features">
              See how it works
            </Link>
          </p>
        </div>
      </section>
    </>
  )
}
