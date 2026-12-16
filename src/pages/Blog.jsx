import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSeo } from '../Seo.jsx'
import { posts } from '../content.js'
import { SITE } from '../routes.js'

const fmt = (d) =>
  new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

export default function Blog() {
  useSeo({
    title: 'Writing — notes on letters, loss and digital legacy',
    description:
      'On writing the words people do not say out loud: what to include, how to start, who to tell, and what happens to the accounts you cannot hand over.',
    path: '/blog',
    article: { list: posts },
  })

  const sections = ['All', ...new Set(posts.map((p) => p.section))]
  const [q, setQ] = useState('')
  const [section, setSection] = useState('All')
  const needle = q.trim().toLowerCase()
  const shown = posts.filter((p) => {
    if (section !== 'All' && p.section !== section) return false
    if (!needle) return true
    return `${p.title} ${p.description} ${p.section} ${p.keywords.join(' ')}`.toLowerCase().includes(needle)
  })

  return (
    <>
      <section className="band band--head">
        <div className="wrap">
          <p className="kicker">Writing</p>
          <h1 className="h1">Notes on letters, loss and digital legacy</h1>
          <p className="lede">
            Not a funnel. Just the things worth saying about this, written for people who are
            thinking about it rather than people who have bought something.
          </p>
          <p className="lede lede--answer">
            Most people who need this service never write the thing it exists for, and the reason is
            not indifference — it is that writing it feels like a confession, so it gets deferred
            until there is a reason, and there is never a reason. These notes are about the
            accounts and the paperwork, which are the easy half, and about starting the letter
            badly, which is the hard half. Read them in any order. Nothing here is gated.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          {/* Search and sections are client-side, but the prerendered HTML ships
              every post, so a crawler or a reader without JavaScript still sees
              the whole list. */}
          <div className="post-filter">
            <label className="post-filter__search">
              <span className="label">Search the writing</span>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="A word, a question, a fear"
                aria-controls="post-list"
              />
            </label>
            <div className="post-filter__sections" role="group" aria-label="Filter by section">
              {sections.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`chip${section === s ? ' is-on' : ''}`}
                  aria-pressed={section === s}
                  onClick={() => setSection(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <p className="post-filter__count" role="status">
              {shown.length} of {posts.length}
            </p>
          </div>

          <div className="posts" id="post-list">
            {shown.map((p) => (
              <article className="post" key={p.slug}>
                <Link className="post__thumb" to={`/blog/${p.slug}`} tabIndex={-1} aria-hidden="true">
                  <img
                    src={`/images/blog/${p.slug}-cover.webp`}
                    alt=""
                    width="1200"
                    height="630"
                    loading="lazy"
                    decoding="async"
                  />
                </Link>
                <p className="post__meta">
                  <span className="post__section">{p.section}</span>
                  <time dateTime={p.date}>{fmt(p.date)}</time>
                  <span className="post__read">{p.readTime} min</span>
                </p>
                <h2 className="post__title">
                  <Link to={`/blog/${p.slug}`}>{p.title}</Link>
                </h2>
                <p className="post__desc">{p.description}</p>
                <p className="post__more">
                  <Link className="more" to={`/blog/${p.slug}`}>
                    Read it
                    {p === posts[0] ? ' — start here' : ''}
                  </Link>
                </p>
              </article>
            ))}
          </div>

          {shown.length === 0 && (
            <p className="post__desc" style={{ marginTop: 24 }}>
              Nothing here matches that. <button type="button" className="more" onClick={() => { setQ(''); setSection('All') }}>Clear the filter</button>.
            </p>
          )}

          <aside className="callout">
            <h2 className="callout__title">If reading all that made you want to write one</h2>
            <p className="callout__body">
              Three months free, and no card asked for at any point. Start from a blank page or from
              one of five written beginnings, and rewrite all of it as often as you like.{' '}
              <Link to="/features">See what is included</Link>.
            </p>
          </aside>
        </div>
      </section>
    </>
  )
}
