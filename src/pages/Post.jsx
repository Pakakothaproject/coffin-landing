import { Link } from 'react-router-dom'
import { useSeo } from '../Seo.jsx'
import { posts } from '../content.js'
import { SITE, APP_URL, postTitle } from '../routes.js'

const fmt = (d) =>
  new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

/**
 * One blog post. The body is markdown rendered to HTML at build time by
 * scripts/content.mjs — which means the text an answer engine fetches is the
 * same text a person reads, with no client-side script in between.
 */
export default function Post({ slug }) {
  const post = posts.find((p) => p.slug === slug)
  const url = `/blog/${slug}`
  const i = posts.findIndex((p) => p.slug === slug)
  const next = posts[i + 1]

  useSeo({
    title: post ? postTitle(post.title) : 'CoffinMail',
    description: post?.description || '',
    path: url,
    type: 'article',
    article: post && {
      headline: post.title,
      published: post.date,
      section: post.section,
      keywords: post.keywords,
      words: post.words,
      author: post.author,
      image: `${SITE}/og/${post.slug}.png`,
    },
    breadcrumb: [
      { name: 'CoffinMail', url: SITE },
      { name: 'Writing', url: `${SITE}/blog` },
      { name: post?.title || 'Post', url: `${SITE}${url}` },
    ],
  })

  if (!post) {
    return (
      <section className="band band--head">
        <div className="wrap">
          <p className="kicker">404</p>
          <h1 className="h1">Nothing at this address</h1>
          <p className="acts">
            <Link className="btn btn--solid" to="/blog">
              All writing
            </Link>
          </p>
        </div>
      </section>
    )
  }

  // Related by section and shared keywords, scored from the index only. It costs
  // no extra payload and needs no maintenance when a post is added.
  const related = posts
    .filter((p) => p.slug !== slug)
    .map((p) => ({
      p,
      score: (p.section === post.section ? 3 : 0) + p.keywords.filter((k) => post.keywords.includes(k)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.p)

  return (
    <article className="band">
      <div className="wrap">
        <p className="post__meta post__meta--top">
          <Link className="post__back" to="/blog">
            Writing
          </Link>
          <span className="post__section">{post.section}</span>
          {post.author && <span className="post__byline">{post.author}</span>}
          <time dateTime={post.date}>{fmt(post.date)}</time>
          <span className="post__read">{post.readTime} min read</span>
        </p>

        <h1 className="h1 post__h1">{post.title}</h1>
        <p className="lede post__lede">{post.description}</p>

        {post.toc?.length > 1 && (
          <nav className="post__toc" aria-label="On this page">
            <p className="post__toc-title">On this page</p>
            <ol>
              {post.toc.map((h) => (
                <li key={h.id} className={h.level === 3 ? 'post__toc-sub' : ''}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div
          className="prose prose--post"
          // Markdown → HTML, produced by our own renderer at build time from a
          // file in the repository. No user input reaches this string.
          dangerouslySetInnerHTML={{ __html: post.html }}
        />

        <aside className="callout">
          <h2 className="callout__title">If that was the nudge</h2>
          <p className="callout__body">
            Three months free, no card. Write it badly, change it next year, and have it watched so
            it actually arrives. <Link to="/features">See what is included</Link>.
          </p>
          <p className="acts">
            <a className="btn btn--solid" href={APP_URL}>
              Start your three free months
            </a>
          </p>
        </aside>

        {next && (
          <p className="post__next">
            <span className="post__next-key">Next</span>
            <Link className="post__next-link" to={`/blog/${next.slug}`}>
              {next.title}
            </Link>
          </p>
        )}

        {related.length > 0 && (
          <aside className="post__related">
            <p className="post__next-key">Related</p>
            <ul>
              {related.map((r) => (
                <li key={r.slug}>
                  <Link to={`/blog/${r.slug}`}>{r.title}</Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </article>
  )
}
