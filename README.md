# Vladyslav Prytula, product engineer

[deuxego.github.io](https://deuxego.github.io/)

One cloud of up to 210,000 grains is the whole page. As you scroll it becomes the Sendy home screen, 72 hours of real energy prices, and ten test results for AI agents.

- Every grain holds a place in each shape at once. A vertex shader in [`src/grain.vert`](src/grain.vert) moves it between them, and the scroll position decides how far.
- The phone is drawn from a screenshot. Darker pixels attract more grains. See [`src/forms.ts`](src/forms.ts).
- The prices are 72 hourly quotes from [tronergy-energy-price](https://github.com/deuxego/tronergy-energy-price), CC BY 4.0.
- Under each scene there is a plain page with the details. The scene scrolls away with the page and the next one forms behind it.
- The Sendy pictures are cut from its public App Store screenshots.
- The words are plain HTML. The page still reads without JavaScript or WebGL, and holds still if you prefer reduced motion.

Built with TypeScript, WebGL and Vite, with no runtime libraries. The code and styles are inlined, so the first form draws without waiting for a second request. AI agents wrote most of the code under my direction.

## Run it

```sh
pnpm install
pnpm dev
```

The previous version of the site is kept under the tag `portfolio-2026-12`.
