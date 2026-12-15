import { Route, Routes } from 'react-router-dom'
import Layout from './Layout.jsx'
import Home from './pages/Home.jsx'
import Features from './pages/Features.jsx'
import Pricing from './pages/Pricing.jsx'
import Security from './pages/Security.jsx'
import Refunds from './pages/Refunds.jsx'
import Faq from './pages/Faq.jsx'
import Contact from './pages/Contact.jsx'
import Blog from './pages/Blog.jsx'
import Post from './pages/Post.jsx'
import Privacy from './pages/Privacy.jsx'
import Terms from './pages/Terms.jsx'
import NotFound from './pages/NotFound.jsx'
import { posts } from './content.js'

/**
 * The whole app as one tree, with no router of its own.
 *
 * This exists so the prerenderer and the browser mount exactly the same thing.
 * Before, the route table lived inside `createRoot(...).render(...)`, which
 * cannot run outside a browser, so every route had to be hand-prerendered or
 * not prerendered at all. One tree, two mount points: `main.jsx` gives it a
 * BrowserRouter, `scripts/prerender.mjs` gives it a StaticRouter.
 */
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={<Features />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/security" element={<Security />} />
        <Route path="/refunds" element={<Refunds />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/blog" element={<Blog />} />
        {posts.map((p) => (
          <Route key={p.slug} path={`/blog/${p.slug}`} element={<Post slug={p.slug} />} />
        ))}
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
