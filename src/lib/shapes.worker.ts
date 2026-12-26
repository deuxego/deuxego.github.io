import * as forms from './forms';

/** Shapes are counted here, so a new one never holds up scrolling. */
export type Order = { key: string; form: string; count: number; image?: ImageBitmap; tall?: number; bright?: boolean; round?: number };
/** Asks if this computer has a fast graphics chip. The first look can take a second, so the page doesn't wait for it. */
export type Look = { look: true };
export type Answer = { key: string; shape: Float32Array } | { /** Undefined when a worker can't tell. */ able: boolean | undefined };

const seed = (count: number) => Float32Array.from({ length: count * 4 }, Math.random);
const made = new Map([['seed', seed], ['sphere', forms.sphere], ['body', forms.body], ['hundred', forms.hundred], ['gate', forms.gate]]);

function able() {
  if (typeof OffscreenCanvas === 'undefined' || typeof WebGLRenderingContext === 'undefined') return undefined;
  try {
    return !!new OffscreenCanvas(1, 1).getContext('webgl', { failIfMajorPerformanceCaveat: true });
  } catch { return undefined; }
}

addEventListener('message', ({ data }: MessageEvent<Order | Look>) => {
  if ('look' in data) { postMessage({ able: able() } satisfies Answer); return; }
  const { key, form, count, image, tall = 4, bright = false, round = 0 } = data;
  const make = made.get(form);
  if (!image && typeof make !== 'function') throw new Error(`No shape named ${form}`);
  const shape = image ? forms.picture(count, image, tall, bright, round) : make!(count);
  image?.close();
  postMessage({ key, shape } satisfies Answer, { transfer: [shape.buffer] });
});
