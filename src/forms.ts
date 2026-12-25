/** Every shape is a list of grains: x, y, z, and how bright the grain is at night. */
const TAU = Math.PI * 2;
const { random, sin, cos, sqrt, max, floor } = Math;
/** Grains differ a little in brightness, so a night form never looks flat. */
const vary = () => 0.35 + 1.3 * random() ** 2;

function shape(count: number, place: (i: number) => [number, number, number, number]) {
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) out.set(place(i), i * 4);
  return out;
}

/** An even sphere, which the shader folds into the opening form. */
export function sphere(count: number) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = sqrt(1 - y * y);
    out.set([cos(i * 2.399963) * r, y, sin(i * 2.399963) * r], i * 3);
  }
  return out;
}

/**
 * Scatters grains over a picture that ends up `tall` units high. By day the dark parts attract them, by night the bright ones.
 * `round` is the corner radius as a part of the width. At night a share of the grains draws the outline, which black would hide.
 */
export function picture(count: number, image: HTMLImageElement, tall: number, bright: boolean, round: number) {
  const w = Math.min(900, image.naturalWidth);
  const h = Math.round((w * image.naturalHeight) / image.naturalWidth);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = bright ? '#000' : '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(image, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const sums = new Float32Array(w * h);
  let sum = 0;
  for (let i = 0; i < sums.length; i++) {
    const light = (data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11) / 255;
    sum += bright ? light ** 1.4 : (1 - light) ** 2;
    sums[i] = sum;
  }
  const scale = tall / h;
  const outline = bright && round > 0 ? 0.12 : 0;
  const [W, H, R] = [w * scale, tall, w * scale * round];
  const edge = (): [number, number] => {
    // Straight sides and corners get grains by their length.
    const arc = (Math.PI / 2) * R;
    let at = random() * (2 * (W - 2 * R) + 2 * (H - 2 * R) + 4 * arc);
    const [sideX, sideY] = [random() < 0.5 ? 1 : -1, random() < 0.5 ? 1 : -1];
    if ((at -= 4 * arc) < 0) {
      const angle = random() * (Math.PI / 2);
      return [sideX * (W / 2 - R + cos(angle) * R), sideY * (H / 2 - R + sin(angle) * R)];
    }
    if ((at -= 2 * (W - 2 * R)) < 0) return [(random() - 0.5) * (W - 2 * R), (sideY * H) / 2];
    return [(sideX * W) / 2, (random() - 0.5) * (H - 2 * R)];
  };
  return shape(count, () => {
    if (random() < outline) return [...edge(), 0, 0.3 * vary()];
    const pick = random() * sum;
    let a = 0;
    let b = sums.length - 1;
    while (a < b) {
      const mid = (a + b) >> 1;
      if (sums[mid] < pick) a = mid + 1; else b = mid;
    }
    return [((a % w) + random() - w / 2) * scale, (h / 2 - floor(a / w) - random()) * scale, 0, (outline ? 0.42 : 0.2) * vary()];
  });
}

/** Lit from the upper left, like a moon. */
const moon = (x: number, y: number) => 0.05 + 0.95 * max(0, -0.55 * x + 0.62 * y + 0.56 * sqrt(max(0, 1 - x * x - y * y))) ** 1.5;

/** A point on a ball seen from the front. More grains fall in its shadow, so it looks round by day too. */
function ball(): [number, number] {
  for (;;) {
    const angle = random() * TAU;
    const r = sqrt(random());
    const [x, y] = [cos(angle) * r, sin(angle) * r];
    const lit = max(0, -0.55 * x + 0.62 * y + 0.56 * sqrt(max(0, 1 - r * r)));
    if (random() < 0.1 + 0.9 * (1 - lit) ** 1.7 + r ** 14 * 0.5) return [x, y];
  }
}

/** One payment going out to a hundred people. */
export function hundred(count: number) {
  const people = Array.from({ length: 100 }, (_, k) => {
    const r = 0.2 * sqrt(k + 11);
    return [cos(k * 2.399963) * r, sin(k * 2.399963) * r, 0.045 + 0.034 * ((k * 0.618) % 1)] as const;
  });
  return shape(count, () => {
    const kind = random();
    if (kind < 0.24) { const [x, y] = ball(); return [x * 0.42, y * 0.42, 0, moon(x, y) * 0.55 * vary()]; }
    const [px, py, size] = people[floor(random() * 100)];
    if (kind < 0.62) { const [x, y] = ball(); return [px + x * size, py + y * size, 0, moon(x, y) * 0.8 * vary()]; }
    // The way there, thinner towards the person. A few grains are still looking for it.
    const reach = Math.hypot(px, py);
    const way = 0.42 + (reach - 0.47) * random() ** 1.7;
    const loose = (random() + random() - 1) * (random() < 0.25 ? 0.12 : 0.008);
    return [(px / reach) * way - (py / reach) * loose, (py / reach) * way + (px / reach) * loose, 0, 0.5 * vary()];
  });
}

/** A small thing working inside a bigger one: the wallet in another company's page. */
export function inside(count: number) {
  const edge = (w: number, h: number, soft: number) => {
    const walk = random() * 2 * (w + h);
    const off = (random() + random() - 1) * soft;
    if (walk < w) return [walk - w / 2, h / 2 + off];
    if (walk < 2 * w) return [walk - 1.5 * w, -h / 2 + off];
    if (walk < 2 * w + h) return [-w / 2 + off, walk - 2 * w - h / 2];
    return [w / 2 + off, walk - 2 * w - 1.5 * h];
  };
  return shape(count, () => {
    const kind = random();
    if (kind < 0.16) { const [x, y] = edge(4.3, 3, 0.02); return [x, y, 0, 0.6 * vary()]; }
    if (kind < 0.4) {
      const x = random() - 0.5;
      const y = random() - 0.5;
      return [x * 4.3, y * 3, 0, 0.35 * vary()];
    }
    const x = random() * 2 - 1;
    const y = random() * 2 - 1;
    return [0.95 + x * 0.72, -0.02 + y * 1.12, 0.35, moon(x * 0.7, y * 0.7) * 0.32 * vary()];
  });
}

/** Many lines of work, one gate they all have to pass. */
export function gate(count: number) {
  const lines = 46;
  return shape(count, () => {
    const kind = random();
    if (kind < 0.07) {
      const side = random() < 0.5 ? 1 : -1;
      return [0.55 + (random() - 0.5) * 0.012, side * (0.17 + random() ** 1.8 * 1.8), 0, 0.7 * vary()];
    }
    // Dense where the lines meet, loose where they begin.
    const k = floor(random() * lines);
    const spread = k / (lines - 1) - 0.5;
    const t = 1 - random() ** 1.35;
    const e = t * t * (3 - 2 * t);
    const loose = (random() + random() + random() - 1.5) * (random() < 0.3 ? 0.22 * (1 - t) + 0.01 : 0.006);
    if (kind < 0.72) {
      const wave = (sin(t * 4 + k * 1.7) * 0.13 + sin(t * 9 + k * 4.1) * 0.03) * (1 - e);
      return [-2.7 + t * 3.25, spread * 4 * (1 - e) + spread * 0.26 * e + wave + loose, sin(k * 2.1) * 0.9 * (1 - e), 0.42 * vary()];
    }
    return [0.55 + random() * 2.15, spread * 0.26 + loose * 0.4, 0, 0.34 * vary()];
  });
}

/** Ten cases for an AI agent. Buying is a solid disc, keeping the money is an empty ring. */
export function verdicts(count: number) {
  const buys = [false, true, true, true, false, true, false, false, false, false];
  const pick = (buy: boolean) => buys.flatMap((b, k) => (b === buy ? [k] : []));
  const [discs, rings] = [pick(true), pick(false)];
  return shape(count, () => {
    const solid = random() < 0.72;
    const from = solid ? discs : rings;
    const k = from[floor(random() * from.length)];
    const angle = random() * TAU;
    const r = 1 - random() ** 2.4 * 0.16;
    const [x, y] = solid ? ball() : [cos(angle) * r, sin(angle) * r];
    return [((k % 4) - 1.5) * 1.12 + x * 0.43, (1 - floor(k / 4)) * 1.12 + y * 0.43, 0, (solid ? moon(x, y) * 0.34 : 0.27) * vary()];
  });
}
