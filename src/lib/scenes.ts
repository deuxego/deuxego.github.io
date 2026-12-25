import { along, box, during, ease, part, through, type Scene } from './draw';

/** Sendy: one choice, three different networks, the same end. */
function networks(): Scene {
  const ways = [
    through([[24, 31], [35, 16], [50, 10], [65, 16], [76, 31]]),
    through([[24, 31], [34, 28], [45, 34.5], [55, 27.5], [66, 34], [76, 31]]),
    through([[24, 31], [35, 47], [50, 53], [65, 47], [76, 31]]),
  ];
  const step = 2.9;
  return {
    loop: step * 3,
    lines: [
      ...ways.map((path, k) => ({ path, grains: 1500, show: (t: number) => 0.42 + 0.58 * during(t, k * step, (k + 1) * step, 0.5) })),
      { path: box(22, 29, 4, 4, 2), grains: 420 }, { path: box(74, 29, 4, 4, 2), grains: 420 },
    ],
    dots: ways.map((path, k) => ({ at: along(path, k * step + 0.35, (k + 1) * step - 0.5), show: (t: number) => during(t, k * step + 0.1, (k + 1) * step - 0.1, 0.25) })),
    labels: Object.fromEntries(['ethereum', 'solana', 'tron'].map((name, k) => [name, (t: number) => 0.5 + 0.5 * during(t, k * step, (k + 1) * step, 0.4)])),
  };
}

const phone = box(5, 4, 17, 33, 3);

/** The payment leaves, and the answer never arrives. */
function lost(): Scene {
  const out = through([[23, 14], [48, 11], [75, 14]]);
  const back = through([[75, 27], [48, 30], [23, 27]]);
  return {
    loop: 8,
    lines: [
      { path: phone, grains: 2100 },
      { path: box(76, 11, 22, 19, 3), grains: 1700 },
      { path: out, grains: 1100 },
      { path: back, grains: 1500, from: 0.36, melt: (t) => ease(t, 3, 4.4) * (1 - ease(t, 7.3, 7.9)) },
    ],
    dots: [{ at: along(out, 0.8, 2.3), show: (t) => during(t, 0.5, 2.8) }],
    labels: { sum: (t) => 1 - ease(t, 3.4, 4) + ease(t, 7.3, 7.9), ask: (t) => during(t, 3.8, 7.6) },
  };
}

/** The server looks before it allows another try. Each round ends in a different way. */
function checks(): Scene {
  const out = through([[23, 13], [42, 10], [61, 13]]);
  const back = through([[61, 23], [42, 26], [23, 23]]);
  const ends = [
    through([[66, 30], [58, 41], [38, 45], [20, 43], [13.5, 38]]),
    through([[75, 30], [70, 40], [58, 48]]),
    through([[85, 30], [88, 39], [88, 48]]),
  ];
  const step = 5;
  const round = (t: number) => t % step;
  const on = (k: number) => (t: number) => (Math.floor(t / step) === k ? during(round(t), 2.6, 4.9) : 0);
  return {
    loop: step * 3,
    lines: [
      { path: phone, grains: 2100 },
      { path: box(62, 6, 32, 23, 3), grains: 2000, show: (t) => 0.62 + 0.38 * during(round(t), 1.5, 4.8) },
      { path: out, grains: 800 },
      { path: back, grains: 1000, from: 0.3, melt: (t) => 0.35 + 0.65 * during(round(t), 1.3, 4.8, 0.7) },
      ...ends.map((path, k) => ({ path, grains: 900, show: (t: number) => 0.4 + 0.6 * on(k)(t) })),
    ],
    dots: [
      { at: (t) => along(out, 0.3, 1.4)(round(t)), show: (t) => during(round(t), 0.1, 1.7, 0.2) },
      ...ends.map((path, k) => ({
        at: (t: number) => along(path, 2.7, 3.8)(round(t)),
        show: (t: number) => (Math.floor(t / step) === k ? during(round(t), 2.55, 4.9, 0.2) * (k === 1 ? 0.65 + 0.35 * Math.cos(round(t) * 7) : 1) : 0),
      })),
    ],
    labels: { again: (t) => 0.55 + 0.45 * on(0)(t), wait: (t) => 0.55 + 0.45 * on(1)(t), done: (t) => 0.55 + 0.45 * on(2)(t) },
  };
}

/** Orders that arrive together. The gate lets through what fits. */
function limit(): Scene {
  const passes = [0, 2, 3, 5];
  const rows = Array.from({ length: 8 }, (_, k) => 9 + k * 5.4);
  const lines = rows.map((y) => through([[4, y], [24, y], [46, 28 + (y - 28) * 0.42], [56, 28 + (y - 28) * 0.3]]));
  const out = through([[58, 28], [76, 28], [95, 28]]);
  return {
    loop: 8,
    lines: [
      ...lines.map((path) => ({ path, grains: 520, show: () => 0.7 })),
      { path: through([[57, 5], [57, 12], [57, 19]]), grains: 900, soft: 0.3 }, { path: through([[57, 37], [57, 44], [57, 51]]), grains: 900, soft: 0.3 },
      { path: through([[57, 20], [57, 28], [57, 36]]), grains: 800, soft: 0.3, show: (t) => during(t, 3.4, 7.7) },
      { path: out, grains: 900 },
    ],
    dots: rows.map((_, k) => {
      const turn = passes.indexOf(k);
      const start = 0.4 + (k % 3) * 0.12;
      return {
        size: 1.35,
        at: (t: number) => {
          if (turn < 0) return along(through([[4, rows[k]], [24, rows[k]], [47, 28 + (rows[k] - 28) * 0.4]]), start, 3.4)(t);
          const reach = 2 + turn * 0.35;
          return t < reach ? along(lines[k], start, reach)(t) : along(out, reach, reach + 1.6 - turn * 0.1)(t);
        },
        show: (t: number) => (turn < 0 ? during(t, 0.2, 7.7) : during(t, 0.2, 2 + turn * 0.35 + 1.9)),
      };
    }),
    labels: { refused: (t) => 0.35 + 0.65 * during(t, 3.4, 7.7) },
  };
}

/** A change with both parts is refused. Two separate changes each get their own review. */
function rule(): Scene {
  const first = through([[45, 14], [54, 14], [62, 14]]);
  const [a, b] = [through([[38, 42], [50, 42], [66, 44], [78, 48]]), through([[38, 57], [50, 57], [66, 55], [78, 51]])];
  return {
    loop: 9,
    lines: [
      { path: box(2, 5, 42, 18, 2.5), grains: 2300 },
      { path: first, grains: 500 },
      { path: through([[64, 5], [64, 14], [64, 23]]), grains: 1000, soft: 0.3 },
      { path: box(2, 36, 35, 11.5, 2.5), grains: 1700 }, { path: box(2, 51, 35, 11.5, 2.5), grains: 1700 },
      { path: a, grains: 900 }, { path: b, grains: 900 },
      { path: box(79, 42.5, 19, 15, 2.5), grains: 1500 },
    ],
    dots: [
      { at: along(first, 0.6, 1.8), show: (t) => during(t, 0.3, 3.6) },
      { at: (t) => (t < 5.2 ? part(a, 0, 0.42, 3.4, 4.6)(t) : part(a, 0.42, 1, 5.4, 6.8)(t)), show: (t) => during(t, 3.2, 7.4) },
      { at: (t) => (t < 6 ? part(b, 0, 0.42, 4.2, 5.4)(t) : part(b, 0.42, 1, 6.2, 7.6)(t)), show: (t) => during(t, 4, 8.2) },
    ],
    labels: { refused: (t) => 0.45 + 0.55 * during(t, 1.7, 4) },
  };
}

/** Several ways between two networks become one. */
function routes(): Scene {
  const way = (o: number) => through([[10, 30], [27, 30 + o * 0.8], [50, 30 + o + Math.sin(o) * 1.5], [73, 30 + o * 0.8], [90, 30]]);
  const main = way(0);
  return {
    loop: 12,
    lines: [
      { path: main, grains: 1500 },
      ...[-24, -16, -8, 8, 16, 24].map((o, k) => ({ path: way(o), grains: 1100, into: main, melt: (t: number) => ease(t, 1.8 + k * 0.28, 3.8 + k * 0.28) * (1 - ease(t, 9.8, 11.6)) })),
      { path: box(8, 28, 4, 4, 2), grains: 420 }, { path: box(88, 28, 4, 4, 2), grains: 420 },
    ],
    dots: [{ at: along(main, 6, 8.6), show: (t) => during(t, 5.8, 9.2), size: 1.9 }],
  };
}

/** A wallet inside another company's page. The two sites send each other messages. */
function embed(): Scene {
  const row = (x: number, y: number, w: number) => ({ path: through([[x, y], [x + w / 2, y], [x + w, y]]), grains: Math.round(w * 34), soft: 0.5, show: () => 0.42 });
  const [ask, answer] = [through([[42, 27], [50, 25], [58, 27]]), through([[58, 36], [50, 38], [42, 36]])];
  return {
    loop: 5,
    lines: [
      { path: box(3, 4, 94, 56, 3), grains: 4200 },
      { path: through([[3.5, 13], [50, 13], [96.5, 13]]), grains: 1700 },
      row(9, 30, 22), row(9, 35, 27), row(9, 40, 18), row(9, 48, 25), row(9, 53, 14),
      { path: box(60, 18, 30, 37, 3), grains: 3400, soft: 0.5 },
      row(65, 41, 20), row(65, 46, 14),
      { path: ask, grains: 420 }, { path: answer, grains: 420 },
    ],
    dots: [
      { at: along(ask, 0.5, 1.7), show: (t) => during(t, 0.3, 2.1), size: 1.3 },
      { at: along(answer, 2.7, 3.9), show: (t) => during(t, 2.5, 4.3), size: 1.3 },
    ],
  };
}

/** Figures leave a page row by row and land in a table, with nobody carrying them. */
function copy(): Scene {
  const row = (x: number, y: number, w: number, show: (t: number) => number) => ({ path: through([[x, y], [x + w / 2, y], [x + w, y]]), grains: Math.round(w * 40), soft: 0.5, show });
  const rows = [16, 25, 34, 43];
  const step = 1.7;
  const loop = step * rows.length + 2.4;
  const paths = rows.map((y) => through([[37, y], [50, y - 3], [63, y]]));
  const landed = (k: number) => (t: number) => 0.14 + 0.72 * ease(t, k * step + 1.4, k * step + 1.9) * (1 - ease(t, loop - 0.7, loop - 0.1));
  return {
    loop,
    lines: [
      { path: box(4, 4, 33, 49, 3), grains: 2900 }, { path: box(63, 4, 33, 49, 3), grains: 2900 },
      ...rows.map((y, k) => row(9, y, [22, 17, 23, 15][k], () => 0.7)),
      ...rows.map((y, k) => row(68, y, 9, landed(k))), ...rows.map((y, k) => row(82, y, 9, landed(k))),
      ...paths.map((path) => ({ path, grains: 260, show: () => 0.4 })),
    ],
    dots: paths.map((path, k) => ({ at: along(path, k * step + 0.3, k * step + 1.5), show: (t: number) => during(t, k * step + 0.15, k * step + 1.8, 0.25), size: 1.3 })),
  };
}

/** The same click on two pages. The first page loses everything, the second keeps it. */
function reset(): Scene {
  const loop = 6;
  const rows: [number, number, number][] = [[9, 19, 25], [9, 26, 30], [9, 33, 20]];
  const row = ([x, y, w]: [number, number, number], shift: number, show: (t: number) => number) => ({ path: through([[x + shift, y], [x + shift + w / 2, y], [x + shift + w, y]]), grains: Math.round(w * 40), soft: 0.5, show });
  const gone = (t: number) => 0.06 + 0.7 * (1 - ease(t, 1.5, 1.9) + ease(t, 5.3, 5.9));
  const click = (shift: number) => ({ at: along(through([[30 + shift, 50], [24 + shift, 46], [16 + shift, 44.5]]), 0.3, 1.3), show: (t: number) => during(t, 0.2, 2.6, 0.25), size: 1.4 });
  return {
    loop,
    lines: [0, 52].flatMap((shift) => [
      { path: box(3 + shift, 3, 42, 51, 3), grains: 3300 },
      { path: box(9 + shift, 41, 14, 7, 2), grains: 800 },
      ...rows.map((r) => row(r, shift, shift ? () => 0.76 : gone)),
    ]),
    dots: [click(0), click(52)],
  };
}

export const scenes = { reset: reset(), copy: copy(), embed: embed(), networks: networks(), lost: lost(), checks: checks(), limit: limit(), rule: rule(), routes: routes() };
