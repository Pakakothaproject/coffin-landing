import { Link } from 'react-router-dom'
import { useSeo } from '../Seo.jsx'

const APP_URL = 'https://app.coffinmail.com'
const SUPPORT_EMAIL = 'support@coffinmail.com'

const RULES = [
  [
    'Refunds are pro rata, and they are automatic',
    'If we stop, or you ask in the first thirty days, whatever is left of the term you bought is sent back to you. You do not have to write in and request it, and you do not have to wait for anybody to decide. This is a small company with one checkout button, so a refund is a thing we can simply do rather than a case somebody has to open.',
  ],
  [
    'A slot is never turned into another charge',
    'This is the one people ask about most, so it is worth being exact. A slot is a payment for our promise to keep checking one message for the length of the term you bought. That payment is never recurred, never rolled over into a different product, and never converted into a second charge. There is no auto-renew, because there is no auto anything.',
  ],
  [
    'Nothing you wrote is ever deleted because a payment lapses',
    'If a term ends and you do nothing, the checking stops and that letter goes quiet. Quiet is the right word: the letters, the attachments and the sealed lists are still there, in the state you left them. You can start paying again and pick up exactly where you were. You can also export everything first.',
  ],
  [
    'Nothing is ever delivered because a payment lapsed',
    'A letter that is not being watched is not a letter that gets sent. Letting a term lapse silences the sequence rather than completing it, which is the only behaviour that makes any sense, and it means the worst outcome of not paying is that nothing happens.',
  ],
  [
    'Thirty days to change your mind',
    'Ask within thirty days of paying and the remainder comes back, no reason required. We do not ask what went wrong and we do not make you justify it. Thirty days is long enough to have actually used the thing and formed a view about it.',
  ],
  [
    'A month of warning before a term ends',
    'One email, once, a month before your cover runs out, saying what it costs to continue and what will happen if you do nothing. Not a countdown on a website, and not a final notice after the fact. An email to the address, a month in advance.',
  ],
]

export default function Refunds() {
  useSeo({
    title: 'Refunds — what you get back, and when',
    description:
      'Pro-rata refunds sent automatically, never converted into another charge, nothing deleted if a term lapses, and what Creem does as merchant of record.',
    path: '/refunds',
  })

  return (
    <>
      <section className="band band--head">
        <div className="wrap">
          <p className="kicker">Refunds</p>
          <h1 className="h1">If you want your money back, you will get it</h1>
          <p className="lede lede--answer">
            Whatever is left of the term you paid for is refunded, pro rata, without anybody having to ask twice. A
            slot is never converted into another charge. Nothing you have written is ever deleted because a payment
            lapsed, and nothing is ever delivered because one did.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="head__n">01</p>
            <h2 className="h2">How the money works here</h2>
          </div>
          <p className="lede">
            One payment buys one term of watching. There is no renewal mechanism anywhere in this product, because
            renewal is the thing people are actually afraid of, and building it in and then promising to behave well
            about it would be a strange way to spend your trust.
          </p>
          <dl className="kinds">
            {RULES.map(([label, blurb]) => (
              <div className="kinds__row" key={label}>
                <dt>{label}</dt>
                <dd>{blurb}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="band band--deep">
        <div className="prose">
          <h2>Creem is the merchant of record, and what that means</h2>
          <p>
            Every payment is processed by Creem. They are the merchant of record for the transaction, which means they
            are the legal seller. They issue the invoice. They calculate and remit any tax. We never see your card
            details at all, and there is no second payment page anywhere.
          </p>
          <p>
            That arrangement has a consequence worth stating plainly, because it is the reason this page exists rather
            than a shorter one. Creem may issue a refund within sixty days at their own discretion, and if a chargeback
            is filed and upheld, they may charge us back a fee for handling it.
          </p>
          <p>
            It would therefore be a lie to write that refunds are never possible or never delayed, because a page we
            publish cannot bind the payment processor. What we can do is make sure the common cases do not involve them
            at all: if you ask us directly, we refund your side, and if the charge is one you would like us to take back
            then the answer is yes.
          </p>
          <p>
            A company promising you no refunds ever, when its own payment processor can issue one anyway, is telling you
            something false in order to feel reassuring. We would rather explain the arrangement.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="head__n">02</p>
            <h2 className="h2">How to ask, and what happens to your letters</h2>
          </div>
          <div className="prose">
            <p>
              Write to{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with the email address on the account. If you
              have a receipt, the checkout id on it makes the whole thing quicker, because we can find the payment
              without guessing which one you mean.
            </p>
            <p>
              While you are waiting for the reply, your letters keep going. We do not switch anything off while a refund
              is being processed, because a refund should not cost you the thing you were paying for in the meantime.
            </p>
            <h2>What happens to your letters</h2>
            <p>
              A refund is for the money. It is not a deletion, and asking for one does not touch your letters. They stay
              exactly where they are, in the state you left them, and nothing is delivered, nothing is deleted, and the
              sequence simply stops being watched.
            </p>
            <p>
              If what you actually want is for the letters to stop existing entirely, say so in the same message. It
              is a separate request and it is honoured separately, and there is no way for us to do it for you quietly,
              because a service that could delete on request could also be persuaded to. Your{' '}
              <Link to="/privacy">privacy page</Link> sets out exactly how a deletion request is handled.
            </p>
            <h2>What happens to the monitoring</h2>
            <p>
              When a term ends and you do nothing, the checking stops. That letter stops being watched, so the sequence
              cannot start and cannot finish. The letters are not deleted, and nothing is sent. When you are ready,
              paying again resumes everything from where it stopped rather than from the beginning.
            </p>
            <p>
              That is the whole design: the money and the letters are not connected. You can stop paying without losing
              what you wrote, and you can leave entirely without being charged again.
            </p>
          </div>
          <p className="acts">
            <a className="btn btn--solid" href={APP_URL}>
              Start writing
            </a>
            <a className="btn" href={`mailto:${SUPPORT_EMAIL}`}>
              Ask for a refund
            </a>
          </p>
          <p className="more">
            Payments are handled by Creem. Anything about the mechanics is in the <Link to="/terms">terms</Link>.
          </p>
        </div>
      </section>
    </>
  )
}