import { Link } from 'react-router-dom'
import VideoScene from './VideoScene.jsx'

// Grouped, because a flat dot-separated line of ten links is a wall. Two rows:
// the product, then the things you read before buying.
const LINKS = [
  { to: '/features', label: 'How it works' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/security', label: 'Security' },
  { to: '/refunds', label: 'Refunds' },
  { to: '/blog', label: 'Writing' },
  { to: '/faq', label: 'Questions' },
  { to: '/contact', label: 'Contact' },
]

const LEGAL = [
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
]

export default function Footer() {
  return (
    <footer className="footer">
      <VideoScene className="footer__video" position="50% 35%" />

      <div className="footer__content">
        <img
          className="footer__mark"
          src="/logo.png"
          alt=""
          aria-hidden="true"
          width="512"
          height="512"
          decoding="async"
        />

        <p className="footer__brand">
          <Link to="/" aria-label="CoffinMail home">
            CoffinMail
          </Link>
        </p>

        <p className="footer__tagline">
          Write the words you&rsquo;d want said. We make sure they get there.
        </p>

        <nav className="footer__nav" aria-label="Footer">
          <ul className="footer__row">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <ul className="footer__row footer__row--legal">
            <li>
              <a href="mailto:support@coffinmail.com">support@coffinmail.com</a>
            </li>
            {LEGAL.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
            <li>
              <a href="/feed.xml" type="application/rss+xml">RSS</a>
            </li>
            <li>
              <a href="https://app.coffinmail.com">The app</a>
            </li>
          </ul>
        </nav>

        <p className="footer__pay">
          Payments are processed by{' '}
          <a href="https://creem.io" rel="noopener">
            Creem
          </a>{' '}
          as merchant of record.
        </p>

        <p className="footer__copy">
          &copy; <span id="year">2026</span> CoffinMail
        </p>
      </div>
    </footer>
  )
}