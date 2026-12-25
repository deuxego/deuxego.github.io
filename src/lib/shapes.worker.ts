import * as forms from './forms';

/** Shapes are counted here, so a new one never holds up scrolling. */
export type Order = { key: string; form: string; count: number; image?: ImageBitmap; tall?: number; bright?: boolean; round?: number };

const seed = (count: number) => Float32Array.from({ length: count * 4 }, Math.random);
const made = { seed, sphere: forms.sphere, hundred: forms.hundred, gate: forms.gate, inside: forms.inside, verdicts: forms.verdicts } as const;

addEventListener('message', ({ data }: MessageEvent<Order>) => {
  const { key, form, count, image, tall = 4, bright = false, round = 0 } = data;
  const shape = image ? forms.picture(count, image, tall, bright, round) : made[form as keyof typeof made](count);
  image?.close();
  postMessage({ key, shape }, { transfer: [shape.buffer] });
});
