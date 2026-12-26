# Changelog

## 3.0.1 (December 2026)

- Hiring: the numbers from the test of the library say what they mean, and what happened to the other 24

## 3.0.0 (December 2026)

- New home page for people who want a product built: my photo and the offer, the three products side by side, how a project goes, and answers to four doubts
- A line that turns into the app as you scroll, an example of an order through Claude with a limit you can move, and a short play about how AI code gets checked
- Every page has the same header and footer, the same line about me, and the same end with one button
- New texts for unfinished apps, iPhone apps, my work with AI agents, and jobs. About answers three short questions
- `/new-product/` is part of the home page now, and its address leads there
- The button for dark mode opens the new colours in a circle. Pages without grain figures don't load their script

## 2.1.0 (December 2026)

- The home page is shorter. It says in one line who the site is for, and each product's story stands once: problem, what I built, result
- My photo on the home page and on About. The h-card and the data for search engines name it too
- Hiring: four steps to a first day, and a table that programs can read without gluing its cells together
- The sitemap is one file, `sitemap-0.xml`, and holds the page of the AI test too. The address of the old index still works
- Rules that only the inner pages need stand in `src/styles/cases.css`, so the home page is smaller
- A worker checks for a graphics chip, so this check no longer holds up the page
- Pictures come in more widths between 320 and 520 pixels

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
