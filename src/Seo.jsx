import { useEffect } from 'react'
import { SITE } from './routes.js'

/**
 * Every head tag a page needs, built by one pure function.
 *
 * The shape of this file changed for a reason. Before, `useSeo` wrote tags in a
 * `useEffect`, which only runs in the browser — so the pre-rendered HTML for a
 * crawlable page shipped with an empty head and a JS requirement. That is fine
 * for a search engine that executes JS and fatal for an answer engine that
 * fetches raw HTML and lifts text. `buildHead()` is now pure and serialisable:
 * the prerenderer injects its output into each HTML file, and the browser
 * applies the exact same output on client-side navigation. They cannot drift,
 * because there is only one function.
 */

const IMAGE = `${SITE}/og.png`
const IMAGE_W = 1200
const IMAGE_H = 630
const NAME = 'CoffinMail'

const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: NAME,
  url: SITE,
  logo: { '@type': 'ImageObject', url: `${SITE}/logo.png`, width: 512, height: 512 },
  image: IMAGE,
  slogan: 'Mails After Death',
  description:
    'A dead man’s switch for the words you would want said. Write now, check in monthly, and the letters are only ever delivered after months of writing to you first.',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'support@coffinmail.com',
    url: `${SITE}/contact`,
    availableLanguage: 'en',
  },
  knowsAbout: [
    'Digital legacy',
    'Last letters',
    'End-of-life planning',
    'Conditional message delivery',
    'Estate planning',
  ],
}

const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: SITE,
  name: NAME,
  description: 'Mails After Death. Write your Death Mail; we make sure it reaches them.',
  publisher: { '@id': `${SITE}/#organization` },
  inLanguage: 'en',
}

/** Escape the five characters that can close a tag or break out of an attribute. */
const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const attrs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${k}="${esc(v)}"`)
    .join(' ')

/**
 * Build the complete head for one page. Pure — no DOM, no document, no window.
 * Returns serialisable primitives the prerenderer and the browser both render.
 */
export function buildHead({
  title,
  description,
  path,
  ogTitle,
  noindex,
  faq,
  howTo,
  type = 'website',
  article,
  breadcrumb,
}) {
  const url = `${SITE}${path}`
  const image = article?.image || IMAGE

  const meta = [
    { name: 'description', content: description },
    {
      name: 'robots',
      content: noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    },
    { property: 'og:type', content: type },
    { property: 'og:site_name', content: NAME },
    { property: 'og:title', content: ogTitle || title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: String(IMAGE_W) },
    { property: 'og:image:height', content: String(IMAGE_H) },
    { property: 'og:image:alt', content: `${NAME} — Mails After Death` },
    { property: 'og:locale', content: 'en_GB' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: ogTitle || title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
  ]

  const link = [
    { rel: 'canonical', href: url },
    { rel: 'alternate', type: 'application/rss+xml', title: 'CoffinMail — Writing', href: `${SITE}/feed.xml` },
  ]

  // Article dates and author only exist on a blog post; on everything else the
  // property is simply absent rather than set to an empty string.
  if (article) {
    meta.push({ property: 'article:published_time', content: article.published })
    meta.push({ property: 'article:modified_time', content: article.modified || article.published })
    meta.push({ property: 'article:author', content: `${SITE}/#organization` })
    meta.push({ property: 'article:section', content: article.section })
  }

  // ---- structured data -------------------------------------------------
  const graph = [{ ...ORGANIZATION }, { ...WEBSITE }]
  graph.push({
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    isPartOf: { '@id': `${SITE}/#website` },
    about: { '@id': `${SITE}/#organization` },
    inLanguage: 'en-GB',
    primaryImageOfPage: { '@id': `${url}#primaryimage` },
  })
  graph.push({
    '@type': 'ImageObject',
    '@id': `${url}#primaryimage`,
    url: image,
    contentUrl: image,
    width: IMAGE_W,
    height: IMAGE_H,
    caption: `${NAME} — Mails After Death`,
  })

  // Breadcrumbs. The label is passed in rather than derived from document.title:
  // reading the DOM inside the graph builder threw under renderToString, and it
  // silently coupled every crumb to an em-dash in the title.
  const trail = breadcrumb || [{ name: NAME, url: SITE }]
  graph.push({
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: trail.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  })

  if (article) {
    graph.push({
      '@type': article.type || 'BlogPosting',
      '@id': `${url}#article`,
      headline: article.headline,
      description,
      image: { '@id': `${url}#primaryimage` },
      author: article.author
        ? { '@type': 'Person', name: article.author }
        : { '@id': `${SITE}/#organization` },
      publisher: { '@id': `${SITE}/#organization` },
      datePublished: article.published,
      dateModified: article.modified || article.published,
      mainEntityOfPage: { '@id': `${url}#webpage` },
      inLanguage: 'en-GB',
      isPartOf: { '@id': `${SITE}/#website` },
      articleSection: article.section,
      wordCount: article.words,
      keywords: (article.keywords || []).join(', '),
    })
  }

  // A blog index is a real list of things; an answer engine reads it better as
  // one than as five disconnected WebPages. The slug is on the post, not a url
  // — deriving it here is what keeps the @id resolvable.
  if (article?.list?.length) {
    graph.push({
      '@type': 'Blog',
      '@id': `${url}#blog`,
      name: title,
      url,
      blogPost: article.list.map((p) => ({
        '@type': 'BlogPosting',
        '@id': `${SITE}/blog/${p.slug}#article`,
        headline: p.title,
        url: `${SITE}/blog/${p.slug}`,
        datePublished: p.date,
      })),
    })
  }

  if (faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faq.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    })
  }

  if (howTo?.steps?.length) {
    graph.push({
      '@type': 'HowTo',
      '@id': `${url}#howto`,
      name: howTo.name,
      description: howTo.description || description,
      totalTime: howTo.totalTime || undefined,
      step: howTo.steps.map((s, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name: s.name,
        text: s.text,
      })),
    })
  }

  return { title, meta, link, jsonLd: graph }
}

/** Serialise one page's head into HTML strings for the prerenderer. */
export function renderHeadTags(head) {
  const metas = head.meta.map((m) => `<meta ${attrs(m)}>`).join('\n    ')
  const links = head.link.map((l) => `<link ${attrs(l)}>`).join('\n    ')
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': head.jsonLd })
  return {
    metas,
    links,
    // </script> inside a JSON string would close the tag early.
    jsonLd: ld.replace(/</g, '\\u003c'),
  }
}

/**
 * Apply a head to the live document. Runs only in the browser, only after
 * first paint, and is idempotent — the prerenderer has already written the same
 * tags into the HTML, so this overwrites them with identical values rather than
 * appending duplicates.
 *
 * During a server render there is no effect and no document, so the spec is
 * stashed for the prerenderer to collect. Same input, two destinations, one
 * function.
 */
const ssr = { on: false, spec: null }

export const beginHeadCapture = () => {
  ssr.on = true
  ssr.spec = null
}

export const endHeadCapture = () => {
  ssr.on = false
  return ssr.spec
}

export function useSeo(spec) {
  if (ssr.on) ssr.spec = spec

  useEffect(() => {
    const head = buildHead(spec)

    document.title = head.title

    for (const m of head.meta) {
      const attr = m.name ? 'name' : 'property'
      const key = m.name || m.property
      let el = document.head.querySelector(`meta[${attr}="${key}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.setAttribute('content', m.content)
    }

    for (const l of head.link) {
      let el = document.head.querySelector(`link[rel="${l.rel}"]`)
      if (!el) {
        el = document.createElement('link')
        el.setAttribute('rel', l.rel)
        document.head.appendChild(el)
      }
      el.setAttribute('href', l.href)
    }

    const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': head.jsonLd })
    let el = document.getElementById('ld-json')
    if (!el) {
      el = document.createElement('script')
      el.type = 'application/ld+json'
      el.id = 'ld-json'
      document.head.appendChild(el)
    }
    el.textContent = ld
  }, [spec.title, spec.description, spec.path, spec.type, spec.noindex])
}

export const SITE_NAME = NAME

// ---------------------------------------------------------------------------
// Shared content. The schema is generated from the same arrays the page
// renders, so markup can never describe something the page does not show —
// check-schema.mjs asserts every FAQ question appears verbatim in the body.
// ---------------------------------------------------------------------------

export const HOME_FAQ = [
  {
    question: 'How much does it cost to try?',
    answer:
      'Nothing, for three months, and we never ask for a card — not to begin and not when the trial ends. Everything runs exactly as it would afterwards: the same letters, the same checking. We email you once before it runs out, and if you do nothing the checking stops and your letters go quiet. Nothing is deleted and nothing is ever sent because a trial lapsed.',
  },
  {
    question: 'How long before anything could be sent?',
    answer:
      'About five months from your last check-in. Roughly eleven weeks of that is spent writing to you, at two addresses, before anything else happens. If you would rather it moved sooner, there is a shorter version: the same sequence in the same order, about three months from your last check-in.',
  },
  {
    question: 'What if I just forget, and it goes out while I am sitting here?',
    answer:
      'One missed check-in does nothing at all. Ten reminders over eighty days come first, and from day three they go to a second address as well. And a single tap, from a link we email you twice in that final stretch, stops all of it — right up to the moment it goes.',
  },
  {
    question: 'Does anyone else get contacted?',
    answer:
      'Only if you ask us to. Naming somebody is optional, it is one tap to add, and it is a single email with two buttons — not a question, not a document, and no proof of anything. They are told that doing nothing costs them nothing, and if they reply we never ask them again.',
  },
  {
    question: 'Why do you need two email addresses?',
    answer:
      'Because an address can quietly stop accepting mail without anybody noticing, and that is the quietest way this could go wrong. We ask the first one on its own, and only bring the second in once you have missed three days — so the people who happen to know your address never get surprise mail.',
  },
  {
    question: 'Can anyone at your end read my letters?',
    answer:
      'No. Not an administrator, not a support agent. The people running the service see names, dates and states — the way a clerk sees an envelope. The words themselves only move when they are delivered.',
  },
  {
    question: 'Is this legal proof of anything?',
    answer:
      'No, and we are careful never to pretend it is. It is not a death certificate, not a probate step, and not a determination of anything. This service never decides whether you have died. It is a message you set in advance, kept by us, and delivered when you can no longer tell us to stop. If you have an estate, a business, or children who need a guardian, you need a solicitor as well as this.',
  },
  {
    question: 'Will my letters go out if I go into hospital?',
    answer:
      'That is the question this whole thing is built around, and the answer is no, not unless you go quiet. A hospital stay does not stop your check-in emails arriving, and one tap in any of them stops everything for another month. If you cannot tap, the ten reminders run to both your addresses, and if you named somebody they are told you could not be reached. The letters only go out after all of that, and the link that stops them keeps working until the moment they are sent. One further thing: if every address you have ever given us has stopped working, we hold the letters and tell you why, rather than sending them into an empty inbox.',
  },
  {
    question: 'What happens if I stop paying?',
    answer:
      'Nothing irreversible. A slot is a payment for our promise to keep checking on one message for the term you bought. It is not a subscription, it does not renew, and it is never turned into another charge. We email you once a month before a term ends. If you do nothing, the checking stops and that letter goes quiet. It is not deleted, and nothing is ever delivered because a payment lapsed. You can start it again whenever you like.',
  },
]

export const FAQ_FAQ = [
  ...HOME_FAQ,
  {
    question: 'Who takes the payment?',
    answer:
      'Creem. They are the merchant of record for every purchase: the legal seller on the transaction, the issuer of the invoice, and the party that calculates and remits any VAT or sales tax. We never see or handle your card details, and we never issue an invoice or ask you for payment a second time. Our terms explain what this means in full.',
  },
  {
    question: 'Can I get my money back?',
    answer:
      'Yes, pro rata, and you do not have to ask. If we stop, or you ask in the first thirty days, we send the remainder back without a request. A slot is a payment for a term of watching, never converted into another charge, and nothing you have written is ever deleted because a payment lapsed. Creem may also issue a refund within sixty days at their own discretion.',
  },
  {
    question: 'Can I try it without a card?',
    answer:
      'Yes, and there is no card field anywhere in the process. Three months of the whole thing, with nothing charged at the start and nothing asked for at the end. We email you once, a month beforehand, saying what it costs to keep going.',
  },
]

export const LADDER_STEPS = [
  { name: 'You tap once a month', text: 'One tap in an email and it is done until the next time. No app, no streak, nothing to keep up.' },
  { name: 'Miss it, and we notice', text: 'We write to you again and again over the following weeks, to two addresses, so one dead inbox cannot start any of this.' },
  { name: 'One person is told', text: 'They get a single note with two buttons. No question to answer, no proof to produce, and a clear answer that stops everything.' },
  { name: 'Your words go out', text: 'To everyone you named, from an address they will recognise, with everything attached.' },
  { name: 'And we check they read it', text: 'If nobody opens it we try again, week by week, until somebody says they have read it. One button on their side ends it.' },
]

export const FEATURES_STEPS = [
  { name: 'We ask if you are there', text: 'Day 0. One tap in an email and the clock starts again. This is the only email sent without being asked.' },
  { name: 'Ten reminders, and a second address joins on day 3', text: 'Days 1 to 78. Ten emails on days 1, 4, 9, 16, 23, 32, 42, 53, 65 and 78. From day 3 your second address is included as well.' },
  { name: 'Optional: someone you trust is asked', text: 'Day 80, and only if you nominated somebody. One email, two buttons, no proof required, and doing nothing is a complete answer.' },
  { name: 'Once more, then five days', text: 'Day 87. The link that stops everything is still live and keeps working until the moment anything is sent.' },
  { name: 'Your messages are delivered', text: 'Day 92, to the people you named, from an address they will recognise. Without somebody named, they go on day 80.' },
]
