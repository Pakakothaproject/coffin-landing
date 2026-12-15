import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './styles.css'

/**
 * The client mount. The HTML already contains the rendered markup — the
 * prerenderer put it there — so this hydrates rather than re-renders.
 *
 * `hydrateRoot` over `createRoot` is not a preference. With `createRoot` React
 * throws away the server HTML and rebuilds the DOM, which is correct output and
 * a wasted paint: the reader watches the page blank and rebuild. Hydration
 * reuses what the HTML already has.
 */
const el = document.getElementById('root')
const tree = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
)

if (el.hasChildNodes()) {
  hydrateRoot(el, tree)
} else {
  createRoot(el).render(tree)
}
