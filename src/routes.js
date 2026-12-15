/**
 * The route registry. One list, read by the router, the prerenderer, the
 * sitemap generator and the SEO checkers — so a page cannot exist in one of
 * them and be missing from another. That was the failure mode before this
 * file: check-seo.mjs and check-schema.mjs each carried their own hardcoded
 * copy of five paths, and every page added since silently went unchecked.
 *
 * Pure data, no imports. The prerenderer runs this in plain Node.
 */

export const SITE = 'https://www.coffinmail.com'
export const APP_URL = 'https://app.coffinmail.com'
export const SUPPORT_EMAIL = 'support@coffinmail.com'

/** Pages that get their own HTML file and a sitemap entry. */
export const ROUTES = [
  {
    path: '/',
    file: 'index.html',
    title: 'CoffinMail — Mails After Death, written before you are',
    description:
      'Write letters, photographs, video and passwords now. Check in monthly; if you stop, we write to you for months first. Three months free, no card.',
    nav: false,
    priority: '1.0',
    changefreq: 'weekly',
  },
  {
    path: '/features',
    file: 'features/index.html',
    title: 'How CoffinMail works — the full sequence',
    description:
      'The whole thing end to end: what you can write, the five ways, the ninety-two day sequence, the shorter version, and exactly what this is not.',
    nav: true,
    label: 'How it works',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/pricing',
    file: 'pricing/index.html',
    title: 'Pricing — from $20, never more than $500',
    description:
      'Three months free with no card. Then $20 covers one message for a year, each further message is $5, and nothing costs over $500. One payment.',
    nav: true,
    label: 'Pricing',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/security',
    file: 'security/index.html',
    title: 'Security — how your letters are actually protected',
    description:
      'Client-side sealing, 128-bit one-use links, two addresses, row-level security, and the honest limits. What protects your words, and what does not.',
    nav: false,
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/refunds',
    file: 'refunds/index.html',
    title: 'Refunds — what you get back, and how fast',
    description:
      'Pro-rata refunds sent automatically, never converted into a charge, and what happens to your words if you stop paying. Thirty-day cooling-off.',
    nav: false,
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/faq',
    file: 'faq/index.html',
    title: 'Questions — how a dead man’s switch actually works',
    description:
      'Every question people ask about sending mail after death: how long it takes, who gets contacted, whether anyone can read it, and whether it is legal.',
    nav: true,
    label: 'Questions',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/blog',
    file: 'blog/index.html',
    title: 'Writing — notes on letters, loss and digital legacy',
    description:
      'On writing the words people do not say out loud: what to include, how to start, who to tell, and what happens to the accounts you cannot hand over.',
    nav: true,
    label: 'Writing',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/privacy',
    file: 'privacy/index.html',
    title: 'Privacy — who can read your letters',
    description:
      'What we hold, who can see it, where it is kept, how long we keep it, and how to take every word of it back in one click. Payments are handled by Creem.',
    nav: false,
    priority: '0.5',
    changefreq: 'yearly',
  },
  {
    path: '/terms',
    file: 'terms/index.html',
    title: 'Terms — the terms, in plain words',
    description:
      'What a slot is and is not, that this never determines whether you have died, what happens if we stop, and that payments are processed by Creem as merchant of record.',
    nav: false,
    priority: '0.5',
    changefreq: 'yearly',
  },
  {
    path: '/contact',
    file: 'contact/index.html',
    title: 'Contact — a person, and when they answer',
    description:
      'One address, read by a person, answered within three working days. What to put in a message about a letter, and what to put in a message about a payment.',
    nav: false,
    priority: '0.5',
    changefreq: 'yearly',
  },
]

/** Never indexed. Served, linked, but absent from the sitemap. */
export const NOINDEX_ROUTES = [{ path: '/404', file: '404/index.html' }]

export const routeFor = (path) => ROUTES.find((r) => r.path === path)

/**
 * The <title> for a post. The brand is appended only when the result still fits
 * a search result (~60 characters); a truncated title loses the words that
 * actually describe the page.
 */
export const postTitle = (title) =>
  title.length + ' — CoffinMail'.length <= 60 ? `${title} — CoffinMail` : title
