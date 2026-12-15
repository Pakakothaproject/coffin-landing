import { Link } from 'react-router-dom'
import { useSeo } from '../Seo.jsx'

export default function NotFound() {
  useSeo({
    title: 'Page not found — CoffinMail is a dead man’s switch',
    description:
      'That address does not lead anywhere. Find how CoffinMail works, what it costs, or start writing your letters now.',
    path: '/404',
    noindex: true,
  })

  return (
    <section className="band band--head">
      <div className="wrap">
        <p className="kicker">404</p>
        <h1 className="h1">Nothing on this rung</h1>
        <p className="lede">
          That address does not lead anywhere. The pages that do are below, and everything else is
          one tap from the <Link to="/blog">writing</Link>.
        </p>
        <p className="acts">
          <Link className="btn btn--solid" to="/">
            Home
          </Link>
          <Link className="btn" to="/features">
            How it works
          </Link>
          <Link className="btn" to="/pricing">
            Pricing
          </Link>
        </p>
      </div>
    </section>
  )
}
