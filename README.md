# Vladyslav Prytula, product engineer

[deuxego.github.io](https://deuxego.github.io/)

One cloud of up to 210,000 grains runs through the whole page. It gathers into the Sendy home screen, the Tronergy website, a payment to a hundred people and a gate that every change has to pass. Point at a product in the opening list and the grains show it straight away.

- A vertex shader in [`src/grain.vert`](src/grain.vert) moves each grain from its place in one shape to its place in the next. The scroll position decides how far.
- Pictures become shapes by their brightness. Dark pixels attract more grains by day, and bright ones by night. See [`src/forms.ts`](src/forms.ts).
- Once the grains settle, the sharp picture or recording fades in over them.
- Between the shapes there are plain pages with the details. A shape scrolls away with its page and the next one forms behind it.
- The contact form has no server. It opens Telegram with the message written, and the visitor presses send.
- The words are plain HTML, so the page still reads without JavaScript or WebGL.

Names and amounts in the Sendy pictures are invented. Payment addresses in the Tronergy pictures are hidden.

Built with TypeScript, WebGL and Vite, with no runtime libraries. The code and styles are inlined, so the first shape draws without waiting for a second request. AI agents wrote most of the code under my direction.

## Run it

```sh
pnpm install
pnpm dev
```

The previous version of the site is kept under the tag `portfolio-2026-12`.
