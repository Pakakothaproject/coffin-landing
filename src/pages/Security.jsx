import { Link } from 'react-router-dom'
import { useSeo } from '../Seo.jsx'

const APP_URL = 'https://app.coffinmail.com'

const PARTS = [
  {
    title: 'Sealed on your own device, before upload',
    body:
      'A sealed list is a password file that is closed in your browser, on your machine, before anything is sent to us. Your password is used as the key there and then, and it is never transmitted. What reaches our storage is a file that is already closed and cannot be read without that key. There is no endpoint on our side that accepts a sealing key, because there would be nothing useful for us to do with one.',
  },
  {
    title: '128-bit one-use tokens, stored hashed',
    body:
      'Every link that can open a letter contains 128 bits of random material, which cannot be guessed by trying, and is generated the same way for every reader. What we store is not that value. What we store is a hash of it, so somebody who ever obtained our database would find hashes rather than links. The links that were never used stop working the moment they are used.',
  },
  {
    title: 'Claimed atomically, so two readers cannot share one link',
    body:
      'Redeeming a token takes it out of circulation in a single database operation. If two people open the same link at the same moment, exactly one of them gets in and the other is told the link has already been used. There is no window in which a link is valid twice, which is the failure mode that makes this sort of thing quietly unreliable.',
  },
  {
    title: 'A ninety-day reader session',
    body:
      'Getting in is one step and staying in is another. Opening the link mints a session that lasts ninety days, which is the window in which somebody can read the letter and download whatever they want to keep. Long enough that a slow or careful reader is not locked out of somebody they have just lost, short enough that it does not sit open on a device indefinitely afterwards. Attachment access is narrower still, at one hour per file.',
  },
  {
    title: 'Row-level security on every table',
    body:
      'Every table carrying your words has a policy attached that makes the database itself enforce ownership. A query that did not include your account id returns nothing rather than returning everything, and this happens below the application, where a bug in the code above cannot get around it. The same applies to the people who run the service: an administrative view shows names, dates and states, which is what a clerk sees on an envelope.',
  },
  {
    title: 'Two addresses, because one inbox fails quietly',
    body:
      'You give us two email addresses and we write to the first on its own until you have been missed for three days, then bring the second in for the rest of the sequence. An address can stop accepting mail with no error and no warning, and that is the quietest way this could go wrong. Two addresses means one dead inbox cannot start the ladder on its own, and it costs nothing to have.',
  },
  {
    title: 'Held rather than delivered into a dead inbox',
    body:
      'If every address you have ever given us hard-bounces, the letter is not delivered. It is held, and you are told what happened, so you can give us a working address. A letter arriving in a mailbox its recipient cannot open is worse than a letter arriving late, because it looks like it worked.',
  },
]

const DOES_NOT = [
  [
    'This is a switch, not a lock',
    'The mechanism has exactly one job: notice when you stop tapping. It protects the letters from being sent early, which is the failure that matters most, because it is the one where somebody receives your last words while you are still alive and furious about it.',
  ],
  [
    'Somebody who can watch you can stop you tapping',
    'We are going to state the uncomfortable version, because nobody else in this space does. If somebody has access to your inbox and reads enough to know when the check-in is due, they can delete it. Not by breaking anything, and not by doing anything clever. By simply taking one email out of an inbox before you see it.',
    'No amount of encryption changes that. The switch is not defeated by attacking the lock, it is defeated by removing the reason to press it. If the whole scheme depended on one untouchable inbox, then anyone who could suppress that one email would suppress the entire service.',
  ],
  [
    'The two addresses help, and help a lot',
    'Suppressing one inbox is a mistake that has to be made twice, by two different people, or by one person who has to know about both of them. That is a real and meaningful increase in the odds, and it is why the second address exists at all. It is not a guarantee, and we will not describe it as one.',
  ],
  [
    'Your device is your device',
    'Sealing happens in your browser, so the security of the sealed file is the security of your machine and your browser on the day you sealed it. A compromised device can capture a password before it is ever used as a key, and nothing on our side would know. Keep the machine you write on in the state you would keep a bank on.',
  ],
  [
    'We are a small target holding something private',
    'The honest risk here is a breach of our systems rather than a defeat of our design. We are not able to promise that will never happen, and a company that says otherwise is either lying or has not thought about it. What we can do is keep the database where reading a row is a permissions problem rather than an oversight, and say plainly what happens to you if it ever goes wrong.',
  ],
  [
    'Delivery is only as private as email',
    'Your letters travel by email. That is a channel that was designed to route mail, not to keep it private, and anybody with access to the accounts along the way is a party to it. The links are one-use and time-limited, which limits what a forwarded email can reach, but the channel underneath is ordinary email.',
  ],
  [
    'Nobody at all can read a letter',
    'Including us, including an administrator, including a support agent writing to you about a problem. This is a structural property rather than a policy, because there is no view anywhere in the product that renders the text of a letter and no role that is granted permission to query one. It is worth knowing that this cuts both ways: it also means we cannot help you recover a lost password or reopen a sealed file, because we genuinely cannot.',
  ],
]

export default function Security() {
  useSeo({
    title: 'Security — how your letters are actually protected',
    description:
      'Client-side sealing, 128-bit one-use tokens stored hashed and claimed once, a ninety-day reader session and row-level security. Also the honest limits.',
    path: '/security',
  })

  return (
    <>
      <section className="band band--head">
        <div className="wrap">
          <p className="kicker">Security</p>
          <h1 className="h1">How your letters are actually protected</h1>
          <p className="lede lede--answer">
            Nobody can read a letter, including the people who run this. Sealed lists are closed on your own device
            before they are sent. Links carry 128 random bits, are stored hashed, and work exactly once. Every table
            enforces ownership at the database level. And here is the part most companies leave out, which is what none
            of this protects you against.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="prose">
          <h2>Why the architecture matters more than the promises</h2>
          <p>
            A privacy policy is a promise. An architecture is a fact, and facts are harder to argue with. So rather than
            describe what we do not do, this page describes the seven things the system actually does, in enough
            detail that you could check them.
          </p>
          <p>
            The short version of the design is that there is no place in the system where a letter becomes readable to
            somebody it was not addressed to. It cannot be read by us, it cannot be read by a well-meaning administrator
            trying to help, and it cannot be read by the person you named until it is actually delivered to them. The
            mechanisms below are how that is enforced rather than merely intended.
          </p>
        </div>
      </section>

      <section className="band band--deep">
        <div className="wrap">
          <div className="head">
            <p className="head__n">01</p>
            <h2 className="h2">Seven things the system does</h2>
          </div>
          <p className="lede">
            None of these are unusual individually. Together they are the difference between a service that respects a
            letter and one that means well by it.
          </p>
          <div className="seals3">
            {PARTS.map((p) => (
              <article className="seal3" key={p.title}>
                <h3 className="seal3__title">{p.title}</h3>
                <p className="seal3__body">{p.body}</p>
              </article>
            ))}
            <article className="seal3">
              <h3 className="seal3__title">Nobody, at all</h3>
              <p className="seal3__body">
                This one is not a mechanism but a consequence of all of them, and it is the one that matters most. There
                is no interface for reading a letter, no administrative permission that grants one, and no way for us to
                produce a letter on request, even for the person who wrote it. If we cannot read your words, then
                nobody behind this service can, and an attacker would have to find the same wall we would.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="prose">
          <h2>Why sealing happens on your machine</h2>
          <p>
            It would be far more convenient for us to accept a list of passwords over a form and store it encrypted at
            rest. That is what most services do, and it is exactly the arrangement we are trying not to have, because
            in that arrangement the key and the thing the key protects are both on the same side of the wall.
          </p>
          <p>
            Sealing on your own device moves the key to a different side of that wall. The key exists in your browser,
            for as long as it takes to close the file, and it is never sent anywhere. We hold a sealed file. There is
            nothing for us to decrypt, and therefore nothing for us to leak, misconfigure, subpoena, or hand over by
            mistake.
          </p>
          <p>
            The cost to you is that we cannot recover a sealed list you have forgotten the password for. That is not a
            gap in the design. It is the design, and you should write the password down somewhere separate, which is
            rather the point of the exercise.
          </p>
          <h2>Why links are hashed</h2>
          <p>
            A one-use link is a small problem if you think of it as a password. It is not much of a problem if you think
            of it as a piece of text sitting in a database, because then the database is a list of keys to every
            letter we hold.
          </p>
          <p>
            So the stored value is a hash. Opening a link sends the token, the server hashes what it receives and looks
            for a match, and the plaintext token exists only in transit and in the recipient&rsquo;s email. Take the
            database, including a complete copy of it, and you have a set of hashes rather than a set of live links.
            Cracking one would mean inverting a 128-bit random value rather than reading a column.
          </p>
          <p>
            The atomic claim matters for a different reason. Between looking up a token and marking it used there is
            normally a gap, and in that gap two people can both be told yes. Ours is a single operation that either
            hands out the session or does not, so the answer is never yes twice.
          </p>
        </div>
      </section>

      <section className="band band--deep">
        <div className="wrap">
          <div className="head">
            <p className="head__n">02</p>
            <h2 className="h2">What this does not protect against</h2>
          </div>
          <p className="lede">
            Every honest security page has a section like this one, and most do not. Everything below is true, and
            none of it is a reason not to use the service. It is a reason to understand what you have bought.
          </p>
          <dl className="kinds">
            {DOES_NOT.map(([label, blurb, extra]) => (
              <div className="kinds__row" key={label}>
                <dt>{label}</dt>
                <dd>
                  {blurb}
                  {extra ? <span> {extra}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
          <div className="prose">
            <h2>The one worth sitting with</h2>
            <p>
              If somebody can watch you and knows roughly when the check-in arrives, they can remove it, and the whole
              sequence can be stopped by somebody who never breaks into anything.
            </p>
            <p>
              That is not a flaw in the encryption. It is a fact about what a dead man&rsquo;s switch is. A switch works
              by noticing a change, so anything that hides the change from the switch defeats it, and no amount of
              cryptographic strength in the letters themselves changes that. We could seal every letter, hash every
              token and lock down every table, and a single deleted email would still be enough.
            </p>
            <p>
              The honest answer is the two-address rule, which is why it exists and why it is not optional. Stopping this
              means being wrong twice, about two mailboxes, belonging to two people, or being wrong once by somebody who
              knows both of them. That does not make it impossible. It makes it a deliberate act rather than an
              accident, which is the same standard any hand-delivered letter has to meet.
            </p>
            <p>
              And the failure is not catastrophic if it happens. The worst outcome is that your letters do not arrive
              when you intended. Nobody is harmed by a letter that never went, which is the opposite of the worst outcome
              for this kind of service.
            </p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="prose">
          <h2>Who can read what, in one list</h2>
          <p>
            You can read your letters, at any time, because you wrote them. Your named recipients can read them, after
            delivery, and only for as long as the session allows. We cannot read them. Nobody can read them except those
            two groups, and there is no account in this system, at any privilege level, that can.
          </p>
          <p>
            The longer account of what we hold, who can see it, where it is kept and how to take every word of it back
            in one click is on the{' '}
            <Link to="/privacy">privacy page</Link>, and the contractual version is in the{' '}
            <Link to="/terms">terms</Link>.
          </p>
          <p className="acts">
            <a className="btn btn--solid" href={APP_URL}>
              Start writing
            </a>
            <Link className="btn" to="/features">
              How the sequence runs
            </Link>
          </p>
        </div>
      </section>
    </>
  )
}