# nhanaz.io.vn

Personal wiki, docs, blog, and portfolio. Built with Next.js, React, Tailwind CSS, and shadcn/ui, validated with GitHub Actions, and deployed through Vercel's Git integration. New collection pages are authored in Markdown and generated at build time. Existing HTML pages remain available.

## Public machine-readable resources

- Live site: https://nhanaz.io.vn/
- Agent guidance: https://nhanaz.io.vn/agent.md
- Short and full context: https://nhanaz.io.vn/llms.txt and https://nhanaz.io.vn/llms-full.txt
- Resource schema and counter endpoint: https://nhanaz.io.vn/openapi.json
- Developer notes: https://nhanaz.io.vn/developers/
- Agent discovery: https://nhanaz.io.vn/.well-known/ai-catalog.json and https://nhanaz.io.vn/.well-known/agent-skills/index.json

The site has no account, authentication flow, or endpoint for changing content. It also exposes read-only MCP at `/mcp`, A2A at `/a2a`, A2UI at `/a2ui`, and NLWeb-compatible archive search at `/ask`. The OpenAPI document describes those surfaces, static GET resources, and the small public page-view counter at `/api/views`.

## Preview locally

From the repository root, start the Next.js development server:

```powershell
npm run dev
```

Then open `http://localhost:3000`.

## Add a Markdown page

Place a file in `content/wiki/vi/`, `content/docs/vi/`, or `content/blog/vi/`. Use nested folders for the navigation tree and `index.md` for a folder landing page. Add the English file under the corresponding `en` directory with the same `translationKey`.

```yaml
---
title: Tên trang
description: Một câu mô tả trang.
translationKey: ten-trang
category: technology
topics: [web]
order: 20
---
```

The optional `path` field preserves an existing URL when migrating a page. The optional `date` field records a blog publication date. Markdown supports tables, fenced code, and ordinary HTML from trusted repository authors.

Use category and topic IDs from `lib/taxonomy.js` in both languages. The search index is generated from Markdown and the legacy blog archive. Add legacy HTML post classifications to `blogTaxonomy` in `lib/content-catalog.js`. Search supports Vietnamese without accents, topic aliases, minor typos, and article text.

Run the development server to preview changes. Restart it after adding a page to refresh the generated search index. Add new public URLs and their language alternates to `sitemap.xml`, and update `llms.txt` and `llms-full.txt` when the collection changes. Run the SEO check and production build before deployment.

## Add a legacy HTML post

1. Create the Vietnamese page in `posts/<slug>/index.html` and its manually edited English pair in `en/posts/<english-slug>/index.html`.
2. Update the title, description, canonical URL, dates, category, article body, and reciprocal `hreflang` links on both pages.
3. Add the post to the relevant home and blog indexes, then add its classification to `blogTaxonomy` in `lib/content-catalog.js`.
4. Update `sitemap.xml`, `llms.txt`, `llms-full.txt`, and `entity.json` when the new content changes those sources.
5. Run the validation commands below before deployment.

## Update personal information

- Homepage copy: `index.html`
- Biography and contact: `about/index.html`
- Project case studies: `projects/index.html`
- Existing article and page styling: `assets/css/site.css`
- Shared React components: `components/`
- Tailwind design tokens and utilities: `styles/tailwind.css`
- Space Grotesk files: `assets/fonts/`

## Deploy

Push to `main` when authorized. `.github/workflows/static.yml` validates the source pages and runs the Next.js production build. Vercel's Git integration builds the Next.js project and deploys its serverless API routes.

Before pushing, run:

```powershell
node --check assets/js/site.js
node --check assets/js/theme.js
node --check scripts/build-english.mjs
node --check scripts/check-seo.mjs
node --check scripts/prepare-next-public.mjs
node --check proxy.js
node scripts/build-english.mjs
node scripts/check-seo.mjs
npm run build
git diff --check
```

Older versions of the site are preserved on the `archive/legacy-notebook` and `archive/legacy-sunflower` branches.

Security issues should be reported privately as described in [SECURITY.md](SECURITY.md).

## License

The site code is available under the [MIT License](LICENSE). The bundled Space Grotesk font files remain under the [SIL Open Font License 1.1](assets/fonts/OFL.txt). Personal writing and images are not relicensed by the MIT file unless a page says otherwise.
