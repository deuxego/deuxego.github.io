/** Drawings that appear on more than one page, with their words. */
export const checks = {
  scene: 'checks', ratio: 0.68,
  alt: 'A payment of 25 dollars leaves a phone and the answer is lost. The system looks at the public record. If the payment arrived, it finishes. If it can’t arrive anymore, the phone may try again. If it isn’t sure, it waits.',
  labels: [
    { text: '$25', x: 13.5, y: 20.5, w: 17, big: true },
    { text: 'Did it arrive?', x: 78, y: 17.5, w: 30 },
    { id: 'again', text: 'It can’t arrive anymore. Try again.', x: 2, y: 55, w: 33, align: 'left' as const },
    { id: 'wait', text: 'Not sure. Wait.', x: 58, y: 53, w: 26 },
    { id: 'done', text: 'It arrived. Finish.', x: 88, y: 53, w: 24 },
  ],
};
export const networks = {
  scene: 'networks', ratio: 0.6,
  alt: 'One choice splits into three ways. All three end where the money arrives.',
  labels: [
    { text: 'You choose who and how much', x: 0.5, y: 31, w: 19, align: 'left' as const },
    { text: 'Money arrives', x: 80, y: 31, w: 19, align: 'left' as const },
    { text: 'The app picks the route', x: 50, y: 5, w: 40 },
  ],
};
