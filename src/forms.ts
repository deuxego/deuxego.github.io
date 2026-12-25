import { low, high, prices } from './prices';

/** Which of the ten agent cases end in a purchase, in repository order. */
const buys = [false, true, true, true, false, true, false, false, false, false];

const load = (src: string) => new Promise<HTMLImageElement>((ok, fail) => {
  const image = new Image();
  image.onload = () => ok(image);
  image.onerror = fail;
  image.src = src;
});

/** An even sphere, which the shader folds into the opening form. */
export function sphere(count: number) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = Math.sin(a) * r;
  }
  return out;
}

/** Scatters grains over a phone screenshot, denser where the picture is darker. */
export async function phone(count: number, src: string) {
  const image = await load(src);
  const w = 460;
  const h = Math.round((w * image.height) / image.width);
  const pad = 14;
  const canvas = document.createElement('canvas');
  canvas.width = w + pad * 2;
  canvas.height = h + pad * 2;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 84);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, w, h, 70);
  ctx.clip();
  ctx.drawImage(image, pad, pad, w, h);
  ctx.restore();
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const total = canvas.width * canvas.height;
  const sums = new Float32Array(total);
  let sum = 0;
  for (let i = 0; i < total; i++) {
    const light = (data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11) / 255;
    sum += (1 - light) ** 2.3;
    sums[i] = sum;
  }
  const out = new Float32Array(count * 3);
  const scale = 4.3 / canvas.height;
  for (let i = 0; i < count; i++) {
    const pick = Math.random() * sum;
    let a = 0;
    let b = total - 1;
    while (a < b) {
      const mid = (a + b) >> 1;
      if (sums[mid] < pick) a = mid + 1; else b = mid;
    }
    const x = (a % canvas.width) + Math.random();
    const y = Math.floor(a / canvas.width) + Math.random();
    out[i * 3] = (x - canvas.width / 2) * scale;
    out[i * 3 + 1] = (canvas.height / 2 - y) * scale;
    // The form is flat, so z carries how bright a grain is at night. The black parts of the phone stay dim.
    const u = Math.abs(x / canvas.width - 0.5);
    const v = y / canvas.height;
    const glass = data[a * 4 + 1] < 40;
    const island = u < 0.29 && v > 0.022 && v < 0.09;
    const frame = glass && (u > 0.5 - 20 / canvas.width || v < 20 / canvas.height || v > 1 - 20 / canvas.height || (u > 0.36 && (v < 0.06 || v > 0.94)));
    out[i * 3 + 2] = island ? 0.05 : frame ? 0.16 : 1;
  }
  return out;
}

export const priceX = (i: number) => (i / (prices.length - 1) - 0.5) * 5.4;
export const priceY = (v: number) => ((v - low) / (high - low)) * 2.3 - 0.55;

/** Three days of prices as a drift of grains: a crisp edge with sediment under it. */
export function drift(count: number) {
  const out = new Float32Array(count * 3);
  const n = prices.length - 1;
  for (let i = 0; i < count; i++) {
    const t = Math.random() * n;
    const k = Math.min(n - 1, Math.floor(t));
    const f = t - k;
    const s = f * f * (3 - 2 * f);
    const top = priceY(prices[k] * (1 - s) + prices[k + 1] * s);
    const edge = Math.random() < 0.24;
    const fall = edge ? Math.random() ** 3 * 0.03 : -Math.log(1 - Math.random() * 0.96) * 0.46;
    out[i * 3] = priceX(t);
    out[i * 3 + 1] = top - fall;
    out[i * 3 + 2] = edge ? 0 : (Math.random() - 0.5) * fall * 1.4;
  }
  return out;
}

/** Ten cases. Buying is a solid disc, keeping the money is an empty ring. */
export function verdicts(count: number, columns: number) {
  const out = new Float32Array(count * 3);
  const rows = Math.ceil(10 / columns);
  const step = 1.12;
  const cases = (buy: boolean) => buys.flatMap((b, k) => (b === buy ? [k] : []));
  const discs = cases(true);
  const rings = cases(false);
  for (let i = 0; i < count; i++) {
    // Rings need fewer grains than discs to read at the same weight.
    const solid = Math.random() < 0.72;
    const options = solid ? discs : rings;
    const k = options[Math.floor(Math.random() * options.length)];
    const angle = Math.random() * Math.PI * 2;
    const r = solid ? Math.sqrt(Math.random()) * 0.43 : 0.43 - Math.random() ** 2.4 * 0.07;
    out[i * 3] = ((k % columns) - (columns - 1) / 2) * step + Math.cos(angle) * r;
    out[i * 3 + 1] = ((rows - 1) / 2 - Math.floor(k / columns)) * step + Math.sin(angle) * r;
    // Flat again, so z is night brightness: each solid disc is lit from the upper left, like a moon.
    const x = (Math.cos(angle) * r) / 0.43;
    const y = (Math.sin(angle) * r) / 0.43;
    const lit = -0.55 * x + 0.62 * y + 0.56 * Math.sqrt(Math.max(0, 1 - x * x - y * y));
    out[i * 3 + 2] = solid ? 0.07 + 0.93 * Math.max(0, lit) ** 1.5 : 0.75;
  }
  return out;
}
