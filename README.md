# Vladyslav Prytula, product engineer

[![Deploy](https://github.com/vladyslav-prytula/vladyslav-prytula.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/vladyslav-prytula/vladyslav-prytula.github.io/actions/workflows/deploy.yml) [![Check](https://github.com/vladyslav-prytula/vladyslav-prytula.github.io/actions/workflows/check.yml/badge.svg)](https://github.com/vladyslav-prytula/vladyslav-prytula.github.io/actions/workflows/check.yml) [![Code: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)

[![I build whole products with AI agents. My latest is on the App Store.](public/share/home.png)](https://vladyslav-prytula.github.io/)

[vladyslav-prytula.github.io](https://vladyslav-prytula.github.io/)

Available from January 2027 for a job or a freelance project, in Bratislava or remote: [book a 15-minute call](https://cal.com/vladyslav-sfnxbc/15min).

My site: three live payment products, how I built them, and how I check the work of AI agents.

**Status:** in use, updated in December 2026.

## How it is made

It's a static [Astro](https://astro.build/) site without a UI framework. The figures and drawings are made of small grains.

- Each figure is an ordinary box in the page, so the browser scrolls it together with the words. Nothing reads the scroll position. A jump from the menu lands on a finished picture. See [`src/lib/grain.ts`](src/lib/grain.ts).
- One hidden WebGL canvas draws all the big figures and copies each one into its own place. The shapes are counted in a worker, so they don't hold up scrolling. The worker also finds out if the computer has a graphics chip. Drawing ends when a figure has come to rest. A slow computer, or a visitor who asked for less motion, gets the finished pictures at once.
- The explaining drawings are lines, boxes and dots with real text on top. See [`src/lib/draw.ts`](src/lib/draw.ts) and [`src/lib/scenes.ts`](src/lib/scenes.ts).
- The words and product pictures are plain HTML, so the page still reads without JavaScript or WebGL.
- The page allows only its own files (Content Security Policy with Trusted Types).
- Every page also exists as Markdown, for example [`/hiring.md`](https://vladyslav-prytula.github.io/hiring.md), and [`/llms-full.txt`](https://vladyslav-prytula.github.io/llms-full.txt) holds all of them.

Names and amounts in the Sendy pictures are examples. The Tronergy pictures come from a test account, and private details in the Gasless Wallet film are hidden.

AI agents wrote most of the code under my direction.

## Run it

You need Node.js 22.23.4 or later and pnpm.

```sh
git clone https://github.com/vladyslav-prytula/vladyslav-prytula.github.io.git
cd vladyslav-prytula.github.io
pnpm install
pnpm dev      # opens the site at http://localhost:4321
pnpm check    # types, build and the tests of the finished pages
```

## Usage

A grain figure is one line in a page. `form` names the shape and `span` says how much space around it is visible, so a larger number makes the figure smaller:

```astro
---
import Grain from '../components/Grain.astro';
---
<Grain form="body" span={5} />
```

[docs/figures.md](docs/figures.md) explains how the figures work and how to add one. The tests in [`tests/`](tests/pages.test.mjs) read the finished pages: titles, descriptions, inner links, facts for search engines and private data.

What changed and when is in [CHANGELOG.md](CHANGELOG.md). The first version of the site is kept under the tag `portfolio-2026-12-25`.

## Contributing

Fixes for bugs, dead links, accessibility and speed are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The code is under the [MIT license](LICENSE). The texts, my name, the CV, and the pictures and films of Sendy, Gasless Wallet and Tronergy are not included. Please don't reuse them. The font is [Albert Sans](https://github.com/usted/Albert-Sans), cut to the signs this site uses. It has the SIL Open Font License, see [`public/albert-license.txt`](public/albert-license.txt).
