# CoffinMail — the marketing site

www.coffinmail.com. A Vite + React site with **prerendered HTML**: every page,
and every blog post, exists as a real file with its title, description, canonical
and JSON-LD in the head, and its words in the body. A crawler that does not run
JavaScript still sees the site.

The application lives in a separate repository and is served from
`app.coffinmail.com`. This one is only the site people arrive on.

```bash
npm install
npm run dev        # http://localhost:5174, regenerates posts first
npm run build      # posts -> vite build -> prerender -> blog checks -> dist
npm run preview    # serve dist the way Cloudflare Pages does
npm run check      # price, schema, trial, Creem, blog, SEO
```

## Writing

Posts are Markdown files in `content/posts/`. Frontmatter is validated at build
time (`title`, `description`, `slug`, `date`, `section`, `keywords`); a missing
or duplicated field fails the build rather than publishing a broken page.

`npm run build` also emits:

- `dist/blog/<slug>/index.html` — the prerendered post
- `dist/feed.xml` — RSS 2.0, all posts, newest first
- `dist/sitemap.xml` — every route and every post
- `dist/llms.txt` and `.well-known/ai.txt` — the plain-text brief for answer engines

`scripts/check-blog.mjs` is the gate: it parses every JSON-LD block, checks the
title and description lengths, the word count, mojibake, and that the sitemap and
feed agree with the posts in both directions.

## Layout

```
content/posts/      the articles, as Markdown
scripts/            content loader, generator, prerenderer, blog checks
src/routes.js       the one route registry (pages, sitemap, checks read it)
src/pages/          one component per page; Blog + Post are the writing
public/             icons, og image, robots.txt, video
dist/               built output, including prerendered pages
```
