/** Decides whether things may move on this computer. */
const calm = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
let slow = false;
let frames = 0;
let spent = 0;
const waiting: (() => void)[] = [];

/** True when the visitor asked for less motion or strong contrast, or the computer can't keep up. Then only finished pictures are shown. */
export const still = () => slow || calm.matches;
export const onStill = (run: () => void) => { waiting.push(run); };
calm.addEventListener('change', () => { if (calm.matches) for (const run of waiting) run(); });

/** Looks at the first 20 frames. More than 40 ms each on average is too slow. */
export function measure(ms: number) {
  if (slow || frames >= 20) return;
  frames += 1;
  spent += ms;
  if (spent <= 800) return;
  slow = true;
  for (const run of waiting) run();
}
/** Gives the browser a moment, so no single task gets long. */
export const pause = () => new Promise<void>((done) => { setTimeout(done); });
/** Waits until the browser has nothing more important to do, half a second at most. */
export const idle = () => new Promise<void>((done) => { if ('requestIdleCallback' in window) requestIdleCallback(() => done(), { timeout: 500 }); else setTimeout(done, 50); });
