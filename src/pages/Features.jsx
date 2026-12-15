import { Link } from 'react-router-dom'
import { useSeo } from '../Seo.jsx'

const APP_URL = 'https://app.coffinmail.com'

/* Monoline marks for the 01 gallery. One path each, no fills — the page is
   trying to look like a letter and clip art would stop it being one. */
const ICON = {
  someone: 'M4 20c0-3.3 2.7-5 5-5s5 1.7 5 5M12 12a3.5 3.5 0 100-7 3.5 3.5 0 000 7M19 8h3M20.5 6.5v3',
  wishes: 'M5 4h9l5 5v11H5zM14 4v5h5M8 13h8M8 16h5',
  accounts: 'M3 7h18v11H3zM3 11h18M7 15h4M16 8.5h.01M16 14.5h.01',
  where: 'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11M12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5',
  howto: 'M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3',
  blank: 'M6 3h9l5 5v13H6zM15 3v5h5',
  photo: 'M4 5h16v14H4zM4 15l4.5-4 4 3.5 3-2.5L20 16M9.5 9.5h.01',
  seal: 'M12 3l2.4 1.7 3-.3 1 2.9 2.6 1.5-1 2.9 1 2.9-2.6 1.5-1 2.9-3-.3L12 21l-2.4-1.7-3 .3-1-2.9L3 15.2l1-2.9-1-2.9L5.6 8l1-2.9 3 .3zM9.5 12l1.8 1.8 3.4-3.6',
}

const Icon = ({ d, title }) => (
  <svg className="work__icon" viewBox="0 0 24 24" role="img" aria-label={title}>
    <path d={d} />
  </svg>
)

const WRITING = [
  {
    icon: 'someone',
    tag: 'Kind 01',
    title: 'To someone',
    body:
      'The one everybody eventually wants but few people write. A partner, a child, a sibling, a friend you have known for thirty years. This is the message most people arrive wanting to write, and the one most of them never send while they are able.',
  },
  {
    icon: 'wishes',
    tag: 'Kind 02',
    title: 'Arrangements and wishes',
    body:
      'What you want done, and what you would rather nobody did. Burial or cremation. Which music, or none. Who should be told, and who should be kept out of the room. Written plainly, because the people who end up carrying this out are usually people you did not choose.',
  },
  {
    icon: 'accounts',
    tag: 'Kind 03',
    title: 'Access and accounts',
    body:
      'Which accounts exist, who should have access, and what to do with each. An email address, a bank, a photograph archive, a domain name. Useful on its own, and much more useful next to a sealed list holding the details needed to get in.',
  },
  {
    icon: 'where',
    tag: 'Kind 04',
    title: 'Where things are',
    body:
      'The safe deposit box and the code. The spare keys and the shed they are in. The cat, who eats with which tablet. The physical, unsearchable part of your life that exists nowhere online and is lost entirely when you go.',
  },
  {
    icon: 'howto',
    tag: 'Kind 05',
    title: 'How to do something',
    body:
      'Instructions for people who will not know where to start. How to reset the router. How to change the locks. How to run the thing you built. Written as though the reader has never seen it, because in a few years they will not have.',
  },
  {
    icon: 'blank',
    tag: 'Or blank',
    title: 'Nothing but a page',
    body:
      'Sometimes the template is a cage. Every message can also be an empty page with nothing on it but what you type, and you can write as many of those as you like. Writing is free and unlimited, on the free trial and afterwards.',
  },
  {
    icon: 'photo',
    tag: 'Attachment',
    title: 'Photographs, recordings and papers',
    body:
      'Attach whatever should travel with the words. Photographs, video and audio you recorded yourself, letters, certificates, paperwork. Files go out with the message to the one person you chose, each behind a link that stays closed for an hour, so there is time to save whatever is worth keeping. After an hour the link stops working and the attachment has to be requested again, which is deliberate: a link that lived forever in an inbox would outlive the person it was meant for.',
    wide: true,
  },
]

const STARTS = [
  {
    n: '01',
    title: 'A blank page and a name',
    body:
      'You decide who the message is for, then write to them as if they will read it on an ordinary Tuesday. It does not have to be a last testament in tone. Most people find that the ordinary version is the one that actually says something.',
    out: 'Use this when the words are for a person and nothing else needs covering.',
  },
  {
    n: '02',
    title: 'What I would like done',
    body:
      'Start from the arrangements template and fill in the parts you have thought about. You can leave anything you have no opinion on empty, and change it later. Nothing is final until delivery, and nothing is final now either.',
    out: 'Use this when you want to remove the guessing from somebody else’s worst week.',
  },
  {
    n: '03',
    title: 'The accounts and the logins',
    body:
      'List what exists. Then attach a sealed list of the credentials, sealed on your own device before it ever reaches us. Your named person can be handed a readable copy that goes out with the letter, or the sealed file itself to open themselves.',
    out: 'Use this when the real problem is an inbox nobody in the family can get into.',
  },
  {
    n: '04',
    title: 'Where things are',
    body:
      'The practical map. The box, the safe, the spare keys, the folder of paper in the top drawer, the person who looks after the dog. It is unglamorous and it is the kind of message that gets used most often.',
    out: 'Use this when there is a locked drawer that only you know the combination to.',
  },
  {
    n: '05',
    title: 'How to do something',
    body:
      'Pick one job somebody will have to do after you, and write it down properly. The full sequence, not the shorthand you are used to. Whoever ends up doing it will be doing it without you in the room to ask.',
    out: 'Use this when there is a task that breaks the moment nobody knows how.',
  },
]

/*
 * The long sequence. These are the numbers the whole product is built on and
 * they are stated here in one place so they can be checked against the app.
 */
const SEQUENCE = [
  {
    at: 'Day 0',
    title: 'You tap once',
    body:
      'One tap in an email and the counting starts again from zero. No app to open, no streak to keep, no password to remember. This is the only email in the whole sequence that is ever sent because we chose to send it.',
  },
  {
    at: 'Days 1 to 78',
    title: 'Ten reminders, to two addresses',
    body:
      'Ten emails go out over the following weeks. They go to your first address on its own, and from day 3 your second address is brought in as well. One tap in any one of them stops everything and starts again. The reminders get firmer in tone as they go, but not alarmed, and never anything you would be ashamed to have your family see.',
  },
  {
    at: 'Day 80',
    title: 'One person is told, if you named one',
    body:
      'Optional, and most people skip it. If you nominated somebody, they get a single email with two buttons. They are not asked to confirm anything, not asked for proof, not asked a question. They are told one button says you are fine and the other says you have not been in touch, and that doing nothing is a complete answer. If they tap the first button, the whole sequence resets.',
  },
  {
    at: 'Day 87',
    title: 'The same email once more',
    body:
      'One more ask, seven days later, to the same person if you named one. The link that stops everything is still live and keeps working right up to the moment anything is sent. Nobody has to hurry.',
  },
  {
    at: 'Day 92',
    title: 'Your messages are delivered',
    body:
      'To the people you named, in the order you set, with everything attached. The delivery email opens with the Samaritans helpline, 116 123, and the option to text HOME to 741741, printed before your letter rather than after it. We do not know who is reading and we would rather the number were in front of them.',
  },
]

const REMINDERS = [
  { day: 1, to: 'First address only', note: 'A quiet note asking whether you are there.' },
  { day: 3, to: 'Both addresses', note: 'Your second address joins from here on. It stays on for the rest of the sequence.' },
  { day: 4, to: 'Both addresses', note: 'Still nothing unusual in the tone.' },
  { day: 9, to: 'Both addresses', note: 'Weeks are not the same as days, so we stop guessing at how long this has been.' },
  { day: 16, to: 'Both addresses', note: 'We say plainly what happens if nobody answers.' },
  { day: 23, to: 'Both addresses', note: 'Still cancellable with one tap.' },
  { day: 32, to: 'Both addresses', note: 'A month gone. The wording gets plainer, not louder.' },
  { day: 42, to: 'Both addresses', note: 'Any of these links still stops the whole thing.' },
  { day: 53, to: 'Both addresses', note: 'Ten days to the first ask.' },
  { day: 65, to: 'Both addresses', note: 'We mention the named person at this point, if there is one.' },
  { day: 78, to: 'Both addresses', note: 'The last reminder before anything else happens.' },
]

const SHORT = [
  {
    at: 'Day 0',
    title: 'You tap once',
    body: 'Exactly as before. One tap in an email, and the clock starts again from zero.',
  },
  {
    at: 'Days 1 to 23',
    title: 'Reminders, to two addresses',
    body:
      'The same reminders, running tighter. Your second address joins from day 3 as it always does. They are the same emails and the same tap.',
  },
  {
    at: 'Day 24',
    title: 'One person is told',
    body:
      'The ask lands on day 24 rather than day 80. Same single email, same two buttons, same rule that nobody is ever asked to confirm a death.',
  },
  {
    at: 'Day 34',
    title: 'Your messages are delivered',
    body:
      'Ten days after the ask. The delivery email still opens with the Samaritans helpline, because that does not change with the length of the sequence.',
  },
]

const DELIVERY = [
  {
    title: 'Up to nine emails over about two months',
    body:
      'A letter is not thrown into an inbox and hoped for. After delivery we work out whether it was read, and if nobody opens it we try again, week by week, until somebody does. One button on their side ends it. Two months is the longest we go.',
  },
  {
    title: 'One-use links, a fresh one every time',
    body:
      'Every email contains a link that works once. Opening it mints a new one for the next attempt, so a link sitting unread in a mailbox cannot be replayed weeks later by someone who finds it. Each attempt carries a session of ninety days: long enough that a slow or careful reader is never locked out, short enough that it does not outlive its usefulness.',
  },
  {
    title: 'Attachments stay locked for an hour',
    body:
      'Photographs, recordings and papers are not in the body of the email. They are behind a link that opens for one hour. An hour is enough for an hour. It is also the point: a file that stays open forever in somebody else’s inbox is a file that stays readable forever, which is not what a private letter should be.',
  },
  {
    title: 'If every address is dead, the letter is held',
    body:
      'Addresses stop working quietly. A domain lapses, an inbox fills up, a provider closes an account. If every address you have ever given us hard-bounces, the letter is held rather than delivered into a mailbox nobody will ever read, and you are told what happened. We would rather the message waited than arrive where it cannot be found.',
  },
]

const NOT_A = [
  [
    'Not a will, and not probate',
    'Nothing here says anything to a court and nothing here decides anything about an estate. A letter we hold is a message you set in advance and we deliver under one condition. If you have a business, children who might need a guardian, property in more than one country, or anyone who will have to prove anything at all, you need a solicitor as well as this. The two do not overlap.',
  ],
  [
    'Not a death certificate',
    'This service never decides whether you have died. It never checks, never verifies and never asks anybody to confirm anything. All it knows is that you have stopped tapping. A hospital stay does not stop the emails arriving, and if you cannot tap for two months running then that is what has happened, and the sequence was designed to take that possibility seriously.',
  ],
  [
    'Not legally valid, and we will never say it is',
    'There is no legal status attached to a letter delivered by this service. No jurisdiction, no signature, no witness. What it has is a timestamp and a set of instructions from you, which is often worth considerably more than a legal status nobody asked for.',
  ],
  [
    'Not read by anyone',
    'Not by the people who run it. Not by an administrator who could open any table they liked. Not by support. Not by the person you name, until the moment it is delivered to them. The words move only when the sequence says they move.',
  ],
  [
    'Not a subscription',
    'One payment buys one term of watching. Nothing renews, nothing recurs, and a slot is never converted into a different charge or a different product. We email once a month before a term ends. If you do nothing, the checking stops and that letter goes quiet. It is not deleted, and nothing is ever delivered because a payment lapsed.',
  ],
  [
    'Not a countdown',
    'Nothing here is watching you, which is the thing people assume and the thing this does not do. Every clock in the system runs one way only. Its whole job is to make sure nothing is sent too early.',
  ],
  [
    'Not a promise to outlive us',
    'This is a small company and it may not exist in twenty years. That is the largest risk in the whole idea, and it is the reason the shutdown terms are written down rather than left implied.',
  ],
]

const PROMISES = [
  {
    title: 'Ninety days notice',
    body:
      'Before anything stops, every account gets ninety days of warning by email. Not a countdown on a website. Email, to the address, enough time to export and to say goodbye.',
  },
  {
    title: 'One click, everything',
    body:
      'Every letter, every attachment, every sealed list and every record, as files, downloadable in one action whenever you like. Not a support request and not a retention window. You can do it today, for any reason, including none.',
  },
  {
    title: 'No slot becomes a bill',
    body:
      'If we stop, or you ask in the first thirty days, whatever is left of your term is sent back to you automatically. Nobody is offered a credit in place of money they already paid for.',
  },
  {
    title: 'Refunds sent, not offered',
    body:
      'The money goes back. You do not have to write to ask for it and you do not have to wait for a decision. This is a small enough company that a refund is a thing we can simply do.',
  },
  {
    title: 'Everything waiting goes out first',
    body:
      'Every message still held gets delivered to the people you named before the service stops, on the normal terms, including the one-use links and the held-letter rule. Closing down does not become a reason to keep your letters.',
  },
]

export default function Features() {
  useSeo({
    title: 'How it works — CoffinMail, the full sequence',
    description:
      'The whole mechanism in plain terms: what you can write, the five ways to start, every day of the ninety-two day sequence, and what this is not.',
    path: '/features',
  })

  return (
    <>
      <section className="band band--head">
        <div className="wrap">
          <p className="kicker">How it works</p>
          <h1 className="h1">Every step, every day, nothing held back</h1>
          <p className="lede lede--answer">
            A dead man&rsquo;s switch is a service that sends a message only when you stop answering. You write now, you tap
            once a month, and if you stop tapping then we write to you for weeks first. Only after all of that does
            anything reach the people you named.
          </p>
          <p className="lede">
            This page is the mechanism in full. The numbers matter, so they are all here, including the ones that would
            usually be left out.
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------------- 01 ------- */}
      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="head__n">01</p>
            <h2 className="h2">What you can write</h2>
          </div>
          <p className="lede">
            There are five kinds of message, and you can write as many of each as you want. Writing is free and
            unlimited, it is saved as you type, and every word stays editable right up until the moment it is delivered.
            These are starting points, not a form you have to fill in.
          </p>
          <div className="gallery">
            {WRITING.map((w) => (
              <article className={w.wide ? 'work work--wide' : 'work'} key={w.title}>
                <Icon d={ICON[w.icon]} title={w.title} />
                <p className="work__tag">{w.tag}</p>
                <h3 className="work__title">{w.title}</h3>
                <p className="work__body">{w.body}</p>
              </article>
            ))}
          </div>
          <div className="prose">
            <h2>Sealed lists, for the things you should not write in plain text</h2>
            <p>
              Some of what you need to hand over is a password, a passphrase, a key file. Writing those into an email
              body or a document means they are readable by anybody who can reach the message, which at some point
              includes us. So there is a different kind of attachment: a sealed list, saved with the extension{' '}
              <code>.vault</code>, and it is sealed on your own device before it ever reaches us.
            </p>
            <p>
              Your key never leaves your computer. What travels is the sealed file, which is unreadable without the
              password that sealed it. That is the entire difference between a password in a letter and a password in a
              sealed list, and it is the reason the two are not the same feature.
            </p>
            <p>
              Once delivered, you can choose either way. Your named person can be handed a readable copy that goes out
              with the letter, so they are not stuck at the gate on the worst possible afternoon. Or they can be handed
              the sealed file itself and given the password some other way you arrange in advance, which keeps them
              separate from anyone who intercepts the message.
            </p>
            <p>
              Nothing about a sealed list is clever beyond that. It is a standard construction, done in your browser, and
              the file you upload is already closed.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- 02 ------- */}
      <section className="band band--deep">
        <div className="wrap">
          <div className="head">
            <p className="head__n">02</p>
            <h2 className="h2">The five ways to start</h2>
          </div>
          <p className="lede">
            Writing a letter to someone you love is not difficult because of the writing. It is difficult because of
            the blank page. These are five different starting points, and each one is a way of answering a different
            question.
          </p>
          <div className="tiles">
            {STARTS.map((s) => (
              <article className="tile" key={s.n}>
                <p className="tile__n">{s.n}</p>
                <h3 className="tile__title">{s.title}</h3>
                <p className="tile__body">{s.body}</p>
                <p className="tile__out">{s.out}</p>
              </article>
            ))}
          </div>
          <div className="prose">
            <h2>Nobody reads any of it, at any point</h2>
            <p>
              It is worth saying plainly, because it is the thing people find hardest to believe about a service like
              this one. The person who wrote the software cannot open a letter. There is no screen in the product for
              reading one, and there is no administrator account that would show one if it existed.
            </p>
            <p>
              That means you can write the thing you would never say out loud, in the plainest words you have, without
              imagining an audience while you type it. Nobody is going to read it, nobody is going to judge the
              handwriting, and nobody is going to notice that you have written four drafts and deleted three of them.
            </p>
            <p>
              The one thing that can read a letter is the person you named, and only after the sequence has finished
              and the letter has actually been delivered to them.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- 03 ------- */}
      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="head__n">03</p>
            <h2 className="h2">The sequence</h2>
          </div>
          <p className="lede">
            This is the long version, and it runs to ninety-two days from your last tap. Almost all of that is us
            writing to you. The point of a long sequence is not caution for its own sake: it is that a holiday, a
            hospital stay, a broken phone or a hard month should never be enough on its own to send a letter.
          </p>
          <ol className="steps">
            {SEQUENCE.map((s) => (
              <li className="step" key={s.at}>
                <p className="step__n">{s.at}</p>
                <h3 className="step__title">{s.title}</h3>
                <p className="step__body">{s.body}</p>
              </li>
            ))}
          </ol>

          <div className="prose">
            <h2>What the ten reminders actually are</h2>
            <p>
              They are not the same email ten times. They spread out across seventy-eight days so that the gap never
              gets long enough for somebody to stop noticing them, and the second address joins early so that a dead
              first inbox cannot start any of this on its own.
            </p>
          </div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Reminder schedule, scrollable">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col">Who it goes to</th>
                  <th scope="col">What it says</th>
                </tr>
              </thead>
              <tbody>
                {REMINDERS.map((r) => (
                  <tr key={r.day}>
                    <th scope="row">{r.day}</th>
                    <td>{r.to}</td>
                    <td>{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="prose">
            <h2>The question you will actually be asking</h2>
            <p>
              What if I simply forget, and it goes out while I am sitting here reading this page?
            </p>
            <p>
              Then the answer is that forgetting once does nothing at all. You miss one check-in, and the next thing
              that happens is an email asking whether you are there. Ten of those, over nearly eleven weeks, to two
              addresses, before anything else whatsoever happens to anybody.
            </p>
            <p>
              And every one of those emails contains a link that stops the entire thing and starts again. The link keeps
              working right up to the moment anything is actually sent, not up to some point we decided was close
              enough. If you are in a hospital ward with one hand and a phone, the tap is one finger.
            </p>
            <p>
              The only version of this where a letter arrives at somebody who is very much alive takes about five months
              of you never tapping once, across two addresses, plus a named person being told and choosing not to say
              you are fine. At that point the system is behaving correctly and the fault is upstream of it.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- 04 ------- */}
      <section className="band band--deep">
        <div className="wrap">
          <div className="head">
            <p className="head__n">04</p>
            <h2 className="h2">The shorter version</h2>
          </div>
          <p className="lede">
            Some people do not want a three-month fuse. There is a shorter mode, and it is the same sequence in the
            same order, running faster: asked on day 24, delivered on day 34. You switch between the two yourself at any
            time, and nothing about it is inferred for you.
          </p>
          <ol className="steps">
            {SHORT.map((s) => (
              <li className="step" key={s.at}>
                <p className="step__n">{s.at}</p>
                <h3 className="step__title">{s.title}</h3>
                <p className="step__body">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="prose">
            <h2>Who the shorter version is for</h2>
            <p>
              It is for people who have watched somebody they love go quiet for months before anybody noticed, and who
              have already decided they do not want to do that to anybody else. It is for people whose work means they
              are away for long stretches and who would rather the letter arrived while there was still somebody
              awake to receive it.
            </p>
            <p>
              It is not better and it is not worse. It is a shorter wait, and the wait is the only thing that differs.
              The reminders are the same, the tap is the same, the two addresses are the same, the ask is the same
              single email with two buttons, and the helpline is still printed at the top of the delivery email.
            </p>
            <p>
              Before anything is armed you can read the whole sequence as it will run, to whom and on which day. If
              something in it does not suit you, that is a decision you get to make while everything is still perfectly
              reversible.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- 05 ------- */}
      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="head__n">05</p>
            <h2 className="h2">Who it goes to, and what happens when it gets there</h2>
          </div>
          <p className="lede">
            You name the recipients. There is no default list, no address we add because it seemed relevant, and no
            message about a message. Nobody is told anything exists until you decide they should be told, or until it
            is delivered.
          </p>
          <div className="seals3">
            {DELIVERY.map((d) => (
              <article className="seal3" key={d.title}>
                <h3 className="seal3__title">{d.title}</h3>
                <p className="seal3__body">{d.body}</p>
              </article>
            ))}
          </div>
          <div className="figures">
            <div className="figure">
              <p className="figure__n">9</p>
              <p className="figure__u">Emails at most</p>
              <p className="figure__b">We keep trying for about two months until somebody opens it.</p>
            </div>
            <div className="figure">
              <p className="figure__n">1h</p>
              <p className="figure__u">Attachment access</p>
              <p className="figure__b">Every file stays locked for an hour. Then the link stops working.</p>
            </div>
            <div className="figure">
              <p className="figure__n">90</p>
              <p className="figure__u">Day reader session</p>
              <p className="figure__b">How long somebody stays signed in to read what you sent them.</p>
            </div>
            <div className="figure">
              <p className="figure__n">0</p>
              <p className="figure__u">Times reused</p>
              <p className="figure__b">Every link works once. Each send mints a fresh one.</p>
            </div>
          </div>
          <div className="prose">
            <h2>If nobody names anybody</h2>
            <p>
              Naming a person is optional. Most people do not, and some people never will, and that is a complete and
              reasonable answer. If you have not named anybody, day 80 is simply the day the messages are delivered.
              There is no gap in the service and no part of it that does not work.
            </p>
            <h2>The named person, in detail</h2>
            <p>
              If you do name somebody, they get exactly one email, at day 80 and again at day 87. It contains two
              buttons and nothing else to fill in. One says you are alive and resets everything. The other says you have
              not been in touch. There is no third option, no questionnaire, no document, no word from us asking them
              to confirm anything.
            </p>
            <p>
              They are told that doing nothing is a complete answer, and that we will not ask them again if they do
              nothing at all. A person who is grieving is not asked to produce evidence of a grief. That is not a
              kindness we have added on. It is the only design that could work, because the alternative is a service
              that hands a stranger the job of deciding whether you have died.
            </p>
            <p>
              If they tap the button, the clock resets to zero and the sequence starts over, as if you had checked in.
              They never see your letter unless it is delivered, and in the overwhelmingly common case it is not.
            </p>
            <h2>The helpline is printed first</h2>
            <p>
              Every delivery email opens with Samaritans, on 116 123, and the option to text HOME to 741741. It comes
              before your letter, not in a footer under it. Somebody reading a message from beyond the grave of a
              person they love is, in a meaningful fraction of cases, in a bad way, and the number should be the first
              thing their eye lands on rather than something they have to go looking for.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- 06 ------- */}
      <section className="band band--deep">
        <div className="wrap">
          <div className="head">
            <p className="head__n">06</p>
            <h2 className="h2">Check-ins</h2>
          </div>
          <p className="lede">
            The check-in is the whole mechanism, so it had better be something you will actually do. It is one tap in
            an email. No app, no streak, no password, and nothing to keep up with.
          </p>
          <div className="figures">
            {[7, 14, 30, 60, 90].map((d) => (
              <div className="figure" key={d}>
                <p className="figure__n">{d}</p>
                <p className="figure__u">Days between checks</p>
                <p className="figure__b">
                  {d === 7
                    ? 'For someone who wants a frequent one. It is still one tap.'
                    : d === 90
                      ? 'For someone who wants to think about this as little as possible.'
                      : 'A pace somewhere in between, for most people.'}
                </p>
              </div>
            ))}
          </div>
          <div className="prose">
            <h2>Choosing between them</h2>
            <p>
              Most people pick 30, and it is a reasonable default. It means the reminder ladder has begun by the time
              most people have noticed they missed one. Thirty days is long enough to travel and long enough to be in a
              hospital, and short enough that a missed check-in does not sit unnoticed for a season.
            </p>
            <p>
              Ninety days suits people who would rather not be reminded at all, and it carries a real risk that people
              should weigh honestly. If you are the kind of person who stops opening email from anyone, then a longer
              interval is not making it easier, it is making it likelier that something else happens first. Anyone who
              cannot guarantee they will see a check-in should consider the shorter sequence instead.
            </p>
            <h2>What happens when you miss one</h2>
            <p>
              The sequence starts from day 1 and follows exactly the ladder set out in section 03. Ten reminders, two
              addresses from day 3, and a cancellable link in every single one. There is no penalty, no warning that
              sounds like a threat, and no acceleration if you miss twice. Missing a check-in is the normal operation of
              this service, not a failure.
            </p>
            <p>
              The only thing to know is that once a sequence starts it runs to the end unless somebody taps a link. And
              every link that can stop it stays live until the moment the letter actually goes out.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- 07 ------- */}
      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="head__n">07</p>
            <h2 className="h2">What this is not</h2>
          </div>
          <p className="lede">
            This is the part of the page that other companies in this space leave out, and it is the reason we would
            rather lose the sale than win it on a false impression.
          </p>
          <dl className="kinds">
            {NOT_A.map(([label, blurb]) => (
              <div className="kinds__row" key={label}>
                <dt>{label}</dt>
                <dd>{blurb}</dd>
              </div>
            ))}
          </dl>
          <div className="prose">
            <h2>The distinction worth keeping straight</h2>
            <p>
              There are two different services that people describe with almost the same words. One of them decides
              something about a death, and involves a doctor, a registry and a piece of paper. This is the other one.
              It delivers a message to the people you named when you stop answering.
            </p>
            <p>
              Conflating the two is how people get hurt. A dead man&rsquo;s switch is not in probate, does not appear in
              front of a court, does not transfer property, and does not settle an estate. It sends a letter. If your
              affairs need settling, that work still needs doing by somebody qualified, and doing it early is not a
              morbid thing to do, it is an ordinary piece of adult administration.
            </p>
            <p>
              What this does offer is the thing paperwork does not: a letter, in your own words, to the people you
              choose, arriving while there is still somebody awake to read it.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- 08 ------- */}
      <section className="band band--deep">
        <div className="wrap">
          <div className="head">
            <p className="head__n">08</p>
            <h2 className="h2">If we ever stop</h2>
          </div>
          <p className="lede">
            Small companies fail. This one may not exist in twenty years, and it is the largest risk in the entire idea.
            So rather than hope, five things are written down and binding.
          </p>
          <div className="seals3">
            {PROMISES.map((p) => (
              <article className="seal3" key={p.title}>
                <h3 className="seal3__title">{p.title}</h3>
                <p className="seal3__body">{p.body}</p>
              </article>
            ))}
            <article className="seal3">
              <h3 className="seal3__title">Nothing is ever deleted</h3>
              <p className="seal3__body">
                Not when a payment lapses, not when a free trial runs out, and not at any point in between. Letters and
                attachments are kept, not discarded, and a message that is not being watched is a message you can pick
                up again whenever you want.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="band cta-end">
        <div className="wrap">
          <h2 className="h2">Three months, and no card</h2>
          <p className="lede">
            Start with the whole thing running on the house. Write everything, name everybody, and read the sequence as
            it would actually run, before any of it is armed.
          </p>
          <p className="acts">
            <a className="btn btn--solid" href={APP_URL}>
              Start writing
            </a>
            <Link className="btn" to="/pricing">
              What a slot costs
            </Link>
          </p>
          <p className="more">
            Or read <Link to="/security">how your letters are actually protected</Link> first.
          </p>
        </div>
      </section>
    </>
  )
}