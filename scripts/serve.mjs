import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { join, extname, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Serve `dist/` the way Cloudflare Pages does, so what you check locally is what
 * ships.
 *
 * `vite preview` cannot be used for this. It runs with `appType: 'spa'`, which
 * means its middleware answers *every* path with `dist/index.html` — so a
 * pre-rendered `dist/blog/my-post/index.html` is never actually served, and
 * checking against it silently tests the homepage instead. That is a
 * genuinely misleading failure: the pages look fine and every byte of
 * pre-rendering appears to have done nothing.
 *
 * This resolves `/a/b` → `/a/b/index.html`, then falls back to the 404 page,
 * which is what Pages does for a static site with a `_redirects` fallback.
 */

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..', 'dist')
const PORT = Number(process.argv[2] || 4174)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.mp4': 'video/mp4',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}

const send = (res, status, body, type = 'text/html; charset=utf-8', extra = {}) => {
  res.writeHead(status, {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    ...extra,
  })
  res.end(body)
}

async function tryFile(path) {
  try {
    const s = await stat(path)
    if (s.isFile()) return await readFile(path)
  } catch {
    /* not a file */
  }
  return null
}

createServer(async (req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0])
  const safe = url.replace(/\.\./g, '')
  const base = join(ROOT, safe)

  // Immutable for hashed asset bundles, no-cache for HTML — mirrors _headers.
  const immutable = /\.[0-9a-zA-Z_-]{8,}\.(js|css)$/.test(safe)
  const cache = immutable
    ? { 'Cache-Control': 'public, max-age=31536000, immutable' }
    : { 'Cache-Control': 'public, max-age=0, must-revalidate' }

  // 1. exact file  2. directory index  3. the 404 page, with a real 404 status
  const direct = await tryFile(base)
  const indexed = direct ? null : (await tryFile(join(base, 'index.html')))
  const body = direct || indexed

  if (body) {
    // A pretty URL has no extension, so the type has to come from what we
    // actually opened rather than from the request path — otherwise every
    // /blog/my-post is served as application/octet-stream and downloads.
    const path = direct ? base : join(base, 'index.html')
    return send(res, 200, body, TYPES[extname(path)] || 'application/octet-stream', cache)
  }

  const notFound = await tryFile(join(ROOT, '404', 'index.html'))
  return send(res, 404, notFound || 'Not found', 'text/html; charset=utf-8')
}).listen(PORT, () => {
  console.log(`serving dist/ at http://localhost:${PORT} (directory-index resolution, like Pages)`)
})