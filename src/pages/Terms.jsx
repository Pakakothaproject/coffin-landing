import { Link } from 'react-router-dom'
import { useSeo } from '../Seo.jsx'

/**
 * Terms. One of the two pages Creem requires, and the one that carries the two
 * obligations that are not phrased as page requirements: the merchant-of-record
 * disclosure (so a buyer is told, before paying, that Creem is the seller), and
 * the consent that starts digital delivery immediately on purchase. Both are
 * here on purpose. The `INK` import below is used to link Creem's own terms.
 */

const CREEM_TERMS = 'https://www.creem.io/buyer-terms'
const CREEM_DPA = 'https://www.creem.io/dpa'

export default function Terms() {
  useSeo({
    title: 'Terms — the terms, in plain words',
    description:
      'What a slot is and is not, that this never determines whether you have died, and that payments are processed by Creem as merchant of record.',
    path: '/terms',
  })

  return (
    <>
      <section className="band band--head">
        <div className="wrap">
          <p className="kicker">Terms</p>
          <h1 className="h1">The terms, in plain words</h1>
          <p className="lede">
            These are the whole of it. If a sentence here is doing something you did not expect,
            that is worth knowing before you write a letter, so read clause 1, clause 4 and the payments section. The rest can wait until you have decided.
          </p>
        </div>
      </section>

      <div className="wrap prose">
        <h2>1. What the service does</h2>
        <p>
          CoffinMail is software for holding a message you write now and releasing it to people you
          name if you stop being able to tell us to stop. You write the words. You name the
          recipients. You check in on a cadence you choose. If you miss, we run a written sequence
          and, if it completes, your letters are delivered to the people you named.
        </p>
        <p>
          That is the service. It is not a messaging product, a social network, a document vault, or
          an estate service, and it does not give you or anyone else any legal standing.
        </p>

        <h2>2. This is not a determination of death</h2>
        <p>
          This service never decides whether you have died. It cannot, and it does not try. Nobody
          is ever asked to confirm a death, nobody is ever asked to produce a certificate, and
          there is no verification step of any kind. What it detects is silence — your silence, or
          the silence of the email addresses we can reach — and silence is not proof of anything.
        </p>
        <p>
          It is not a death certificate, not a probate step, not a will, and not a determination of
          anything by anybody. It is a message you set in advance, kept by us, and delivered when you
          can no longer tell us to stop. If you have an estate, a business, property in another
          country, or children who need a guardian, you need a solicitor as well as this.
        </p>

        <h2>3. Silence is never enough on its own</h2>
        <p>
          Before anything is sent, we write to you repeatedly, at every email address we hold, over
          many weeks. We ask a person you nominated — if you nominated one — and we tell them they
          do not have to do anything, and we do not ask them to prove a thing. If they tell us you
          are alive, everything resets and it starts again from the beginning. The whole design of
          this service is built so that the most likely explanation for your silence — a dead inbox,
          a holiday, a hospital stay — is caught long before anything irreversible happens.
        </p>
        <p>
          You can stop the sequence at any point, right up to the moment anything is sent, by using
          the link we email you. That link keeps working to the very last moment by design.
        </p>

        <h2>4. A slot, and what it is not</h2>
        <p>
          When you pay, you are buying a <strong>slot</strong>: our promise to keep checking on one
          of your messages, for the term you bought. That is the entire thing you are buying.
        </p>
        <p>
          A slot is <strong>not a subscription</strong>. It does not renew, it does not recur, and
          it is never converted into another charge. We email you once a month before a term ends.
          If you do nothing, the checking stops and the message goes quiet — it is not deleted, and
          nothing is ever sent because a payment lapsed.
        </p>
        <p>
          Prices are set out in full on the <Link to="/pricing">pricing page</Link> and charged as
          a single payment. The amount never exceeds the stated ceiling.
        </p>

        <h2>5. Payments, and who takes them</h2>
        <p>
          <strong>Payments are processed by Creem, who act as the merchant of record.</strong> That
          means Creem is the legal seller on every transaction you make with us: they process the
          payment, issue the invoice, and calculate, collect and remit any VAT or other indirect tax
          due. Your card details are entered on Creem's checkout and never reach CoffinMail. We
          never issue an invoice or receipt to you, never make a separate demand for payment, and
          never charge you for tax ourselves.
        </p>
        <p>
          This is not a formality — it changes who your counterparty is. Your purchase is with
          Creem, on Creem's buyer terms, alongside these product-specific terms. Where the two
          conflict, Creem's buyer terms govern the transaction and these terms govern the product.
          You can read Creem's buyer terms at{' '}
          <a href={CREEM_TERMS} rel="noopener">
            creem.io/buyer-terms
          </a>
          , and their data processing terms at{' '}
          <a href={CREEM_DPA} rel="noopener">
            creem.io/dpa
          </a>
          .
        </p>
        <p>
          <strong>Digital delivery and the right of withdrawal.</strong> By completing a purchase
          you give your express consent that delivery of this product — which is digital content
          made available to you immediately, not on a physical medium — begins at once, and you
          acknowledge that your statutory right of withdrawal does not apply to it. This is what
          lets us turn a slot on the moment you pay.
        </p>
        <p>
          Creem is <strong>Armitage Labs OÜ</strong> (Estonian registry code 16977866, Rotermanni
          14, Tallinn 10111). They are the party named on your invoice and on your card statement.
          If Creem's buyer terms and these product-specific terms conflict,{' '}
          <strong>Creem's terms prevail</strong> and you may not rely on anything here that they
          contradict. Where they are silent, these terms apply.
        </p>

        <h2>6. Refunds</h2>
      <p>
        This section sets the refund eligibility criteria that apply to your purchase. It matters
        that these criteria are written down here: refunds on a transaction processed by Creem are
        handled exclusively by Creem, and they are determined against the criteria stated in these
        product-specific terms.
      </p>
      <ul className="plain">
        <li>
          <strong>Thirty days, no questions.</strong> If you ask within thirty days of buying, we
          refund the remainder of your term, pro rata, without you needing to give a reason and
          without having to ask twice. It is sent, not offered.
        </li>
        <li>
          <strong>A slot is never converted into a charge.</strong> It is a payment for a term of
          watching, not a subscription. Nothing renews and it is never turned into another charge.
        </li>
        <li>
          <strong>Your words are never deleted because of a refund or a lapse.</strong> Your letters
          go quiet and stay. You keep everything and can take all of it with you in one click.
        </li>
        <li>
          <strong>If we stop, everything left is refunded.</strong> Automatically, pro rata, with
          the ninety days' notice in clause 9.
        </li>
      </ul>
      <p>
        <strong>Two things we cannot promise, because they are not ours to promise.</strong> Creem
        may issue a refund within sixty days of a purchase at their own discretion, including where
        consumer protection law, a card scheme or a regulator requires it. In that case the refunded
        amount is deducted from money owed to us. Separately, if you dispute a payment with your card
        provider, Creem manages that dispute but the card scheme decides the outcome, and where a
        chargeback is upheld the original amount, any dispute fee, and the processing fee for that
        transaction are borne by us rather than by Creem. We would rather tell you this than have you
        discover it. What it means practically is that a{' '}
        <strong>non-refundable clause would protect nobody</strong> — not you and not us — so we do
        not pretend to offer one.
      </p>
      <p>
        To ask for a refund, write to{' '}
        <a href="mailto:support@coffinmail.com">support@coffinmail.com</a> from the address you
        bought with, quoting the checkout reference from your receipt. We answer within three
        working days. We do not issue invoices or receipts for a purchase; Creem does, and yours
        arrives automatically. See <Link to="/refunds">refunds</Link> for the same thing in
        plainer words.
      </p>

        <h2>7. Your words remain yours</h2>
        <p>
          Your letters, files and sealed items are yours. They are yours while you can access them
          and they are yours if we ever stop. You can take all of it, in one click, whenever you
          want — plain writing, sealed files, original photographs — with no fee and no waiting
          period. Nothing you have written is deleted because a payment lapsed; only deleting your
          account removes it. See the <Link to="/privacy">privacy policy</Link> for who can see what.
        </p>

        <h2>8. Using the service properly</h2>
        <p>
          Do not use CoffinMail to send unlawful material, to harass anyone, or to break the law
          where you are. You are responsible for what you write and who you send it to. Do not use
          it to send malware. These are the ordinary rules and they are here to be read, not to be
          sprung.
        </p>

        <h2>9. Availability</h2>
        <p>
          We aim to be always on, because the whole value of this is that it is there when you can
          no longer reach it. But we do not promise a specific uptime figure we have not written
          down and tested, because a promise like that is worth nothing. What we do promise is the
          failure case, which is clause 9.
        </p>

        <h2>10. If we ever stop</h2>
        <p>
          If we ever close this service, we will give ninety days' notice by email to every address
          on the account and in the app itself. Everything stays exportable, in one click, with no
          fee and no waiting. No slot is ever converted into a charge. Whatever time is left on your
          term is refunded automatically, without you having to ask. And every message already
          prepared and addressed is delivered before the service closes — you paid for those words,
          so they leave before we do.
        </p>

        <h2>11. Liability</h2>
        <p>
          The service is provided as it is. To the fullest extent the law allows, we are not liable
          for indirect or consequential loss, or for anything that happens because you relied on a
          letter reaching somebody on a particular day. Nothing in these terms limits liability that
          cannot lawfully be limited. Where you are a consumer, this does not affect your statutory
          rights.
        </p>

        <h2>12. Changes</h2>
        <p>
          If we change these terms in a way that materially affects you, we will tell you before the
          change takes effect. We will not make a change that converts a slot you already paid for
          into something other than what it was.
        </p>

        <h2>13. Who runs this, and how to reach us</h2>
        <p>
          Anything in here you want to query, write to{' '}
          <a href="mailto:support@coffinmail.com">support@coffinmail.com</a>. A person reads that
          address, and we answer within three working days. See <Link to="/contact">contact</Link>{' '}
          for what to expect and what to put in a message.
        </p>
        <p>
          CoffinMail is operated as a sole trader in England and Wales. Our trading name is
          CoffinMail, our registered name and address, and the governing law, are published at the
          foot of this page. We are not a company registered in England and Wales, and we do not
          pretend to be.
        </p>
        <p>
          <strong>If you are elsewhere.</strong> These terms are governed by the law of England and
          Wales, and the courts of England and Wales have jurisdiction over a dispute arising from
          them. That does not take away any right you have under the mandatory consumer law of the
          country you live in, nor any right to bring proceedings in your own country.
        </p>
        <p className="fine">
          Registered name and address: to be published here before we take a payment from anybody.
          Trading name: CoffinMail. Support: support@coffinmail.com. Merchant of record for every
          payment: Creem (Armitage Labs OÜ, Rotermanni 14, Tallinn 10111, Estonia).
        </p>
      </div>
    </>
  )
}
