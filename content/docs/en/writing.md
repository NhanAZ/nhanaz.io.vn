---
title: Writing in Markdown
description: Add Wiki, Docs, or Blog pages using Markdown files in the repository.
category: Editing
translationKey: writing
order: 10
---
## Choose a directory

Place a file in `content/wiki/en/`, `content/docs/en/`, or `content/blog/en/`. The filename becomes part of the URL. Use `index.md` for a directory's landing page.

## Add frontmatter

Each file starts with metadata between two lines of `---`.

```yaml
---
title: Page title
description: A sentence describing the page.
translationKey: page-name
category: Topic
order: 20
---
```

## Write and translate

Write the content below the frontmatter. Use `##` and `###` for sections. Put the Vietnamese version in the corresponding `vi` directory and use the same `translationKey` to connect the pages.

## Preview locally

Run `npm run dev` from the project directory. Restart the server if a newly added page does not appear.
