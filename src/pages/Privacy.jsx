import { Link } from 'react-router-dom'
import { useSeo } from '../Seo.jsx'

/**
 * Privacy Policy. Long on purpose: it is the page an answer engine and a
 * regulator both read, and it is one of only two pages Creem requires before
 * approving a store. It names Creem as merchant of record, because that is
 * where card data actually goes.
 */

const INK = 'https://creem.io'

export default function Privacy() {
  useSeo({
    title: 'Privacy — who can read your letters',
    description:
      'What we hold, who can see it, where it is kept, how long we keep it, and how to take every word of it back in one click. Payments are handled by Creem.',
    path: '/privacy',
  })

  return (
    <>
      <section className="band band--head">
        <div className="wrap">
          <p className="kicker">Privacy</p>
          <h1 className="h1">Who can read your words</h1>
          <p className="lede">
            Nobody. Not us, not an administrator, not support. Your letters stay sealed until they
            are delivered to the person you wrote them to, and the page you are on right now is the
            full account of what we hold and who touches it.
          </p>
        </div>
      </section>

      <div className="wrap prose">
        <h2>The short version</h2>
        <p>
          Your letters, photographs, recordings and any sealed passwords are yours. They are held by
          us, unreadable by any human at our end, and released only when the sequence you set in
          motion reaches the end. The only people who ever see your words are the recipients you
          named. Everything below is the detail.
        </p>

        <h2>Who we are</h2>
        <p>
          CoffinMail is a dead man's switch for the words you would want said. This policy covers
          this website, the application at <code>app.coffinmail.com</code>, and the emails we send
          on your behalf or about your account. It is written to be read by a person, not a lawyer,
          and where it uses a legal word it means the ordinary thing.
        </p>
        <p>
          We are a small company and we intend to be around. But we will not pretend we cannot
          fail: the failure case is written down in our{' '}
          <Link to="/terms">terms</Link> and on this site, and it is the reason the export button
          exists.
        </p>

        <h2>What we hold for you</h2>
        <ul className="plain">
          <li>
            <strong>Your account.</strong> Your name, your email address, and a second address you
            may add as a backup. We also ask for a phone number, because if your email stops
            working the phone is the only way to reach you before anything is sent.
          </li>
          <li>
            <strong>Your words.</strong> The letters you write, as plain text. This is the material
            the whole service exists to hold.
          </li>
          <li>
            <strong>Sealed items.</strong> Any list of accounts, passwords, codes or keys. These
            are encrypted on your own device before they are uploaded, so what reaches our servers
            is already sealed and we do not hold the key that opens it.
          </li>
          <li>
            <strong>Files you attach.</strong> Photographs, recordings and papers, on whichever of
            your letters you put them.
          </li>
          <li>
            <strong>The record of what we did.</strong> When we emailed you, when a recipient
            opened a letter, when somebody said they had read it. This is kept so you can see the
            state of your own messages, and so we can answer a question about them.
          </li>
        </ul>

        <h2>Who can see it</h2>
        <ul className="plain">
          <li>
            <strong>You.</strong> Everything, from the app, in one click, whenever you want it.
          </li>
          <li>
            <strong>The person a letter is for.</strong> Only once the letter is delivered to them.
            The reading link works once and then expires; if they open it they get a private
            session for ninety days, which is long enough to read a letter and not long enough to
            be a permanent key to anything.
          </li>
          <li>
            <strong>The person you nominated.</strong> Only if you nominated somebody, and only that
            they could not reach you. They are told you could not be reached. They are not shown
            your letters, your files, or your passwords, and they are never asked to prove anything.
          </li>
          <li>
            <strong>Us.</strong> Names, addresses, dates and states — the way a clerk sees an
            envelope. Not the words inside it. There is no screen, tool, or process by which anyone
            at CoffinMail reads the content of your letters.
          </li>
        </ul>

        <h2>Where it is kept</h2>
        <p>
          Your data is stored with a managed database and file host. We do not run our own
          servers in our own building, because a small company doing that would be a worse custodian
          than a company whose entire job is uptime and backups. The database enforces a rule for
          every single row: a request only ever returns data belonging to the person making it, and
          nothing in the public database is readable by anyone who is not signed in as you.
        </p>
        <p>
          Payments are handled by Creem, who act as the merchant of record. That means when you buy
          something, Creem — not CoffinMail — is the legal seller on the transaction: they process
          the card, issue the invoice, and calculate and remit any VAT or sales tax. Your card
          details never reach our systems at all. We learn only that a payment succeeded, for what,
          and to which email address. You can read more about this in our{' '}
          <Link to="/terms">terms</Link>.
        </p>
        <p>
          We do not run advertising trackers, and we do not sell or share your data with anyone for
          marketing. We do load Google Fonts to set this page in its typeface, which means your
          browser makes a request to Google when you arrive. If you would rather it did not, that is
          a reasonable preference and this page still works without it.
        </p>

        <h2>How long we keep it</h2>
        <p>
          For as long as your account is open, and after that until you delete it. If you close an
          account we hold your data for thirty days and then remove it, after which it is gone from
          our live systems and from our backups on the ordinary backup cycle.
        </p>
        <p>
          If a paid term ends and you do nothing, the checking stops and your letters go quiet — but
          nothing is deleted, ever, by a payment lapsing. A lapsed term is not a deletion. You can
          start watching a message again whenever you like.
        </p>

        <h2>Your choices</h2>
        <p>
          You can download everything, at any time, in one click from the app: your letters as plain
          writing, your sealed files as the sealed files, and your photographs as the original
          files. You do not have to ask us and we do not charge you for it.
        </p>
        <p>
          You can ask us to delete your account and everything in it by writing to{' '}
          <a href="mailto:support@coffinmail.com">support@coffinmail.com</a>. We will do it and
          confirm to you. If you would rather keep your letters and stop the watching, that is a
          different request and it is easy: you simply let the terms run out, and nothing is sent and
          nothing is deleted.
        </p>

        <h2>Cookies</h2>
        <p>
          This website sets no cookies. The application stores a small amount of information in your
          own browser so it can keep you signed in and remember your settings. That stays on your
          device. We do not run analytics on the marketing site, and the app does not use a
          third-party tracker.
        </p>

        <h2>Children</h2>
        <p>
          This is not a service for children, and it is not a place to keep the personal information
          of anyone who has not reached the age at which they can hold an account of their own. If
          you believe a child has an account here, write to us and we will close it.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          If we change anything material here, we will say so on this page and, if the change
          affects you materially, email you before it takes effect. We will not quietly widen what
          we hold or who can see it.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy, or about your data, go to{' '}
          <a href="mailto:support@coffinmail.com">support@coffinmail.com</a>. A person reads that
          address. See <Link to="/contact">contact</Link> for what to expect.
        </p>
      </div>
    </>
  )
}
