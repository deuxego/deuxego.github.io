# Changelog

## 2.0.0 (December 2026)

The site as it is now: three products with a page for each, a page about my work with AI agents, and a page for each kind of client.

- New pages: About and Privacy. Every page also exists as Markdown
- Smaller pictures, one own font file and no moving layout while the page loads
- The page allows only its own files (Content Security Policy with Trusted Types)
- Tests read the finished pages before each release: titles, descriptions, inner links, facts for search engines and private data
- The code has an MIT license. The texts, product pictures and films are not included
- [How the grain figures work](docs/figures.md)
- Workflows use actions pinned by hash and start with read-only rights. CodeQL looks for security mistakes, and updates are asked for every week
- Two packages behind Astro, `css-what` and `domutils`, are newer than Astro asks for, because the older ones have known security problems

## portfolio-2026-12-25

The first version, kept under this tag.
