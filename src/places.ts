/**
 * Where things stand inside the drawings and picture frames.
 * The build turns this file into two small style sheets (see `places` in astro.config.mjs), so no page needs a style attribute.
 */
interface Label { text: string; /** Hundredths of the drawing's width. */ x: number; y: number; w?: number; align?: 'left' | 'right'; big?: boolean }
interface Board { /** Height divided by width. */ ratio: number; labels: Label[] }
interface Frame { /** Height of the picture in the units of the grains. */ tall: number; /** Units from the bottom of the box to its top. */ span: number; /** Corner radius as a part of the width. */ round: number; width: number; height: number }

const parts = ['Online shop', 'Accounts', 'Billing', 'Telegram bot', 'AI orders', 'Guides'];

export const boards: Record<string, Board> = {
  networks: { ratio: 0.6, labels: [
    { text: 'You send', x: 0.5, y: 31, w: 19, align: 'left' },
    { text: 'They receive', x: 80, y: 31, w: 19, align: 'left' },
    { text: 'Sendy picks a network', x: 50, y: 4, w: 65 },
  ] },
  rule: { ratio: 0.7, labels: [
    { text: 'Code and checks', x: 23, y: 14, w: 38 }, { text: 'Blocked', x: 69, y: 14, w: 30, align: 'left' },
    { text: 'Code', x: 19.5, y: 41.8, w: 33 }, { text: 'Checks', x: 19.5, y: 56.8, w: 34 },
    { text: 'Code review', x: 54, y: 35, w: 24 }, { text: 'Check review', x: 54, y: 65.5, w: 24 }, { text: 'Release', x: 88.5, y: 50, w: 18 },
  ] },
  limit: { ratio: 0.6, labels: [
    { text: 'Limit', x: 57, y: 0.5, w: 20 }, { text: 'Refused', x: 48, y: 54, w: 24, align: 'right' }, { text: 'Paid', x: 95, y: 31.5, w: 20, align: 'right' },
  ] },
  embed: { ratio: 0.64, labels: [{ text: 'Your website', x: 7, y: 8.7, w: 50, align: 'left' }, { text: 'Wallet', x: 75, y: 29, w: 28, big: true }] },
  assembly: { ratio: 0.92, labels: parts.map((text, i) => ({ text, x: 16 + (i % 3) * 34, y: i < 3 ? 4 : 88, w: 32 })) },
};

export const frames = {
  phone: { tall: 4.35, span: 4.6, round: 0.168, width: 760, height: 1614 },
  gasless: { tall: 4.05, span: 4.6, round: 0.047, width: 640, height: 1097 },
  tronergy: { tall: 4.05, span: 4.6, round: 0.047, width: 780, height: 1400 },
  dashboard: { tall: 5, span: 5, round: 0.02, width: 2000, height: 1190 },
} satisfies Record<string, Frame>;

const short = (value: number) => String(Number(value.toFixed(3)));

/** The places of the words. Only a page with a drawing loads them. */
export const boardsCss = Object.entries(boards).flatMap(([name, { ratio, labels }]) => [
  `.board-${name}{aspect-ratio:100/${short(ratio * 100)}}`,
  ...labels.map(({ x, y, w = 30 }, i) => `.board-${name} span:nth-of-type(${i + 1}){left:${x}%;top:${short(y / ratio)}%;width:${w}%}`),
]).join('\n');
export const framesCss = Object.entries(frames).map(([name, { tall, span, round, width, height }]) =>
  `.frame-${name}{--fit:${short(tall / span)};--round:${short(round * 100)}% / ${short((round * 100 * width) / height)}%}`).join('\n');
