import * as forms from './forms';

/** Shapes are counted here, so a new one never holds up scrolling. */
export type Order = { key: string; form: string; count: number; image?: ImageBitmap; tall?: number; bright?: boolean; round?: number };

const seed = (count: number) => Float32Array.from({ length: count * 4 }, Math.random);
const made = new Map([['seed', seed], ['sphere', forms.sphere], ['body', forms.body], ['hundred', forms.hundred], ['gate', forms.gate]]);

addEventListener('message', ({ data }: MessageEvent<Order>) => {
  const { key, form, count, image, tall = 4, bright = false, round = 0 } = data;
  const make = made.get(form);
  if (!image && typeof make !== 'function') throw new Error(`No shape named ${form}`);
  const shape = image ? forms.picture(count, image, tall, bright, round) : make!(count);
  image?.close();
  postMessage({ key, shape }, { transfer: [shape.buffer] });
});
