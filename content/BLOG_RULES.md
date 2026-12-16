# CoffinMail blog rules

Every post under the current standard scores **90 or above out of 100** on the
rubric below, and **every post in the blog owns a unique image**. Both rules are
enforced by `node scripts/score-blog.mjs` inside `npm run build`; a failing post
fails the deploy.

The rubric is the one MangoMind's `blog_audit.cjs` measured and the Premedice
blog audit gated on (minimum 90), with two CoffinMail changes: schema, OG cards
and lazy loading are checked on the **built page** in `dist/` (they are generated
by our prerenderer, not written in Markdown), and images are scored as 1 image =
1 point, 2+ with alt = 3.

## The 100-point rubric

| Category | Points | What earns them |
|---|---:|---|
| **Content** | 30 | 1500+ words (7); average sentence 12–22 words (7); first-hand signal such as "we found / we measured" (5); no paragraph over 150 words and 3+ H2s (4); TL;DR + callout blockquote + table + list, 1 each (4); ≤2 AI cliché phrases and ≤5 em dashes (3) |
| **SEO** | 25 | 4–10 H2s (3); at least one H3 (2); title 40–65 chars (4); description 140–165 chars (3); 3–10 internal links (4); 3+ external links (2); a slug keyword in 2+ H2s (4); clean slug ≤60 chars without `the-`, `and-`, `of-`, `for-`, `a-` (3) |
| **E-E-A-T** | 15 | an author in frontmatter, not "admin" (4); five sourced attributions — "according to …", "per Apple", "data from …" (4); a trust word or link — contact, privacy, terms, about, editorial (4); first-hand experience signal (3) |
| **Technical** | 15 | JSON-LD in the built page (4); two images with alt text, or one (1) (3); a table or code block (2); generated OG card and `og:image` on the page (2); a WebP/AVIF image in the body (2); `loading="lazy"` in the built HTML (2) |
| **AI citation** | 15 | three paragraphs of 80–200 words each (4); at least half the H2s are questions (3); title entities repeated more than three times (3); answer-first with a TL;DR (3); readable Markdown pages (2) |

A post dated before this standard (and marked `legacy: true`) is grandfathered
for the score only. The image rule still applies to it.

## Rule: one unique image per post

1. **Every post has at least one image and no image is shared between posts.**
   The filename is the slug, so reuse is impossible by construction:
   `public/images/blog/<slug>-cover.webp`.
2. **How it is generated.** With one of the local image tools:
   **Moss Image**, **Krea** (via Comfy UI), or the **Qwen Share** app. The prompt
   is recorded in the post's frontmatter as `imagePrompt` so the picture can be
   traced and regenerated.
3. **Format.** WebP, 1200×630 or wider (3:2-ish cover). Our prerenderer lazy-loads
   it and `check-blog` checks the file exists.
4. **Alt text is required** in the Markdown: `![what the image shows](/images/blog/<slug>-cover.webp)`.
   A missing alt or a missing file fails the build.
5. **The cover goes at the top of the body**, before the first paragraph.
6. **Share cards are separate**: `node make-post-og.mjs` renders the 1200×630
   title card to `public/og/<slug>.png`; it is not the post image and does not
   satisfy the rule.
7. **No text in generated images.** Models draw broken lettering; the alt text
   and the page carry the words.
8. **Palette:** paper `#ebeee7`, ink `#2b3a30`, muted olive `#6b746c`, forest
   green accents. Quiet editorial still life, natural light.

## Writing checklist

- [ ] frontmatter: `title` 40–65 chars, `description` 140–165, `slug`, `date`,
      `section`, `author: CoffinMail Editorial`, `keywords`, `imagePrompt`
- [ ] cover image generated with a local tool and converted to WebP
- [ ] 1500+ words, 6–9 H2s, at least half of them questions, at least one H3
- [ ] `## Key takeaways` (or `TL;DR`) near the top, plus a `> **Note:**` callout
- [ ] one table and at least one list
- [ ] three prose paragraphs of 80–200 words
- [ ] 3+ internal links (`/blog/...`, `/features`, `/pricing`, `/privacy`,
      `/contact`, `/security`) and 3+ external authoritative links
- [ ] five attributions written as "according to …", "per Apple", "data from …"
- [ ] one true first-hand line ("when we built …", "we found …")
- [ ] no AI cliché phrases from the list in `scripts/score-blog.mjs`; ≤5 em dashes
- [ ] `node make-post-og.mjs`, then `npm run build` (runs gen, prerender,
      check-blog and score-blog)

## Publishing

```bash
# 1. write content/posts/<slug>.md (with imagePrompt)
# 2. render the cover with Krea 2 through the local ComfyUI (or Moss Image / Qwen Share)
# 3. convert to 1200x630 WebP at public/images/blog/<slug>-cover.webp
node make-post-og.mjs
npm run build          # fails if the rubric score is under 90 or an image is missing/duplicated
```

The old attribution in earlier posts' frontmatter (`author: CoffinMail
Editorial`) and their missing images are backfilled; their scores are reported
by `check:score` but not gated.
