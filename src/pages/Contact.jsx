import { Link } from 'react-router-dom'
import { useSeo } from '../Seo.jsx'

const SUPPORT_EMAIL = 'support@coffinmail.com'
const APP_URL = 'https://app.coffinmail.com'

const KINDS = [
  {
    n: '01',
    title: 'About a letter',
    body:
      'Anything to do with the words, the recipients, the attachments or a sealed list. Whether a message will go to one person or several, how the sequence will run for you, what a sealed list does to your named person, or whether you can move cover from one message to another.',
    out: 'Useful to include: the email address on the account, and the name of the message.',
  },
  {
    n: '02',
    title: 'About a payment',
    body:
      'A charge you did not expect, a receipt, a tax line you want explained, a refund, or a term that ended earlier than you expected. Payments are processed by Creem as merchant of record, so anything about a specific charge is quickest with its id.',
    out: 'Useful to include: the checkout id from the receipt, and the date of the charge.',
  },
  {
    n: '03',
    title: 'About deleting your data',
    body:
      'A request to take everything back, or to remove one letter, or to close an account for good. We will do it, we do not ask you to justify it, and we will confirm in writing when it has happened.',
    out: 'Useful to include: the email address on the account. Nothing else is needed.',
  },
]

export default function Contact() {
  useSeo({
    title: 'Contact — a person, and when they answer',
    description:
      'One address, read by a person, answered within three working days. What to put in a message about a letter, a payment, or deleting your data.',
    path: '/contact',
  })

  return (
    <>
      <section className="band band--head">
        <div className="wrap">
          <p className="kicker">Contact</p>
          <h1 className="h1">One address, read by a person</h1>
          <p className="lede lede--answer">
            Write to{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and a person will read it and answer it. There is
            no chatbot in front of it and no ticket number. Messages are answered within three working days, and if it
            is going to take longer than that you will hear from us first.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap prose">
          <h2>Why three working days matters</h2>
          <p>
            Because of what people write to us about. A message on this service is frequently being written by somebody
            who has just been told a relative died, or who is arranging their own affairs and is frightened, or who has
            discovered they cannot get into an account their family will need. Those are not questions to be answered by
            an acknowledgement that says a reference number has been raised.
          </p>
          <p>
            Three working days is our commitment and also our honest limit. We are small, we do not run a support desk
            of people working in shifts, and a promise of two hours from a company of this size would be a promise
            somebody would break in March. Three days is a figure we can hold without anyone having to chase us for a
            status update.
          </p>
          <p>
            If your message is about something genuinely urgent, say so in the first line. If it is about a letter that
            is due to go out, tell us the date the sequence would have reached, because that is the one case where we
            will act on the same day.
          </p>
        </div>
      </section>

      <section className="band band--deep">
        <div className="wrap">
          <div className="head">
            <p className="head__n">01</p>
            <h2 className="h2">What to put in a message</h2>
          </div>
          <p className="lede">
            There is no form and no ticket system. A short email from the address on your account is enough, and these
            are the three kinds of thing we get asked about.
          </p>
          <div className="tiles">
            {KINDS.map((k) => (
              <article className="tile" key={k.n}>
                <p className="tile__n">{k.n}</p>
                <h3 className="tile__title">{k.title}</h3>
                <p className="tile__body">{k.body}</p>
                <p className="tile__out">{k.out}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap prose">
          <h2>There is no phone line, and no live chat</h2>
          <p>
            Worth saying directly rather than letting you discover it. There is no number to ring, nobody on a chat
            window, and no ticket queue with a position in it. A short email is the whole of it.
          </p>
          <p>
            That is a consequence of being a very small company rather than a policy about caring less. We would rather
            you knew that in advance than spent an afternoon looking for a button. An email gets written down, it can be
            answered by whoever is best placed to answer it, and it does not disappear at five o&rsquo;clock because
            somebody went home.
          </p>
          <p>
            It also means nothing you send us is ever read out over a call, and there is no recording of anything. What
            you write goes into an inbox and gets answered by a person.
          </p>
          <h2>What we can and cannot see</h2>
          <p>
            We can see your account, your letters&rsquo; names and addresses, the dates, the state each stage is in, and
            which slot is paid for. We cannot see the text of your letters, because there is no interface in this
            product that displays one and no role that can query one. So we cannot help with the words, and we would
            rather say that than let you send them.
          </p>
          <p>
            If you need the words themselves handled rather than the mechanism around them, we are the wrong people and
            we will tell you so.
          </p>
          <h2>Where to go instead</h2>
          <p>
            Anything about your data, your rights over it, or a request to take it all back is covered in full on the{' '}
            <Link to="/privacy">privacy page</Link>. Anything contractual, including what a slot legally is and what
            happens if we stop, is in the <Link to="/terms">terms</Link>. Both are written to be read rather than skimmed
            for the sentence that helps you.
          </p>
          <p>
            If you are in crisis and want to talk to somebody, Samaritans is on 116 123, free, 24 hours, and you can text
            HOME to 741741.
          </p>
          <p className="acts">
            <a className="btn btn--solid" href={`mailto:${SUPPORT_EMAIL}`}>
              Email {SUPPORT_EMAIL}
            </a>
            <a className="btn" href={APP_URL}>
              Go to your account
            </a>
          </p>
        </div>
      </section>
    </>
  )
}