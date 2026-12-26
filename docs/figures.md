# How the grain figures work

The large pictures on the inner pages are made of many small grains that come together when you scroll to them. The lines on the home page and at the end of each page are simpler. They have their own file, [`src/lib/strands.ts`](../src/lib/strands.ts), and need no WebGL. This page is for people who read the code.

## The parts

| Part | File | What it does |
| --- | --- | --- |
| Box in the page | [`src/components/Grain.astro`](../src/components/Grain.astro) | Holds the place for the figure, its text for screen readers and, if there is one, the sharp picture |
| Drawing | [`src/lib/grain.ts`](../src/lib/grain.ts) | Decides when a figure loads, gathers and stops, and draws it with WebGL |
| Movement of one grain | [`src/lib/grain.vert`](../src/lib/grain.vert) | Runs on the graphics chip for every grain |
| Shapes | [`src/lib/forms.ts`](../src/lib/forms.ts) | Counts where the grains of each shape belong |
| Counting apart | [`src/lib/shapes.worker.ts`](../src/lib/shapes.worker.ts) | Runs the counting in its own thread, so scrolling stays smooth |

## From the page to the picture

1. A figure is still far below the window. An `IntersectionObserver` notices that it comes closer, and the worker starts to count its shape.
2. The figure enters the window. The grains gather by the clock, in about a second. Nothing reads the scroll position, so a jump from the menu never leaves a half-made picture.
3. One hidden canvas draws every figure and copies the result into the box of each. A browser allows only a few WebGL canvases, so one for all is safer.
4. If the figure turns into a real picture, the sharp picture fades in and the grains leave.
5. The figure leaves the window, and drawing stops.

## When something is missing

- **No WebGL:** the sharp pictures show at once.
- **No JavaScript:** the words and product pictures are plain HTML and stay readable.
- **A phone:** it gets fewer grains than a computer.
- **A shape that can't be loaded:** the console says so, and the sharp picture shows.

## Use a figure

```astro
<Grain form="hundred" span={5} label="A single point connects to a hundred others." />
```

| Property | Meaning |
| --- | --- |
| `form` | Name of the shape |
| `span` | How much space the box shows from top to bottom. The usual value is 5. A larger number makes the figure smaller |
| `label` | What the figure shows, for people who don't see it. Leave it out for decoration |

## Add a shape

1. Write a function in `src/lib/forms.ts` that takes the number of grains and returns their places as a `Float32Array`.
2. Add its name to `made` in `src/lib/shapes.worker.ts`.
3. Use the name as `form` in a page.
4. Run `pnpm check` and look at the page in day and night colours, on a phone and with less motion switched on.
