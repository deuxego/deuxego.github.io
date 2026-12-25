# Vladyslav Prytula, product engineer

[vladyslav-prytula.github.io](https://vladyslav-prytula.github.io/)

My site: three live payment products, how I built them, and how I check the work of AI agents.

It's a static [Astro](https://astro.build/) site without a UI framework. The figures and drawings are made of small grains.

- Each figure is an ordinary box in the page, so the browser scrolls it together with the words. Nothing reads the scroll position. A jump from the menu lands on a finished picture. See [`src/lib/grain.ts`](src/lib/grain.ts).
- One hidden WebGL canvas draws all the big figures and copies each one into its own place. The shapes are counted in a worker, so they don't hold up scrolling.
- The explaining drawings are lines, boxes and dots with real text on top. See [`src/lib/draw.ts`](src/lib/draw.ts) and [`src/lib/scenes.ts`](src/lib/scenes.ts).
- The words and product pictures are plain HTML, so the page still reads without JavaScript or WebGL.

Names and amounts in the Sendy pictures are examples. The Tronergy pictures come from a test account, and private details in the Gasless Wallet film are hidden.

AI agents wrote most of the code under my direction.

## Run it

```sh
pnpm install
pnpm dev
```

The two earlier versions are kept under the tags `portfolio-2026-12` and `portfolio-2026-12-25`.
