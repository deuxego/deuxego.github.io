/**
 * The example of an order through Claude. The page and its script use the same numbers.
 * One test order cost 4.25 TRX, about $1.20. The guide https://docs.tronergy.io/docs/guides/mcp says that the limit is
 * 10 TRX until the customer changes it, about $3 on 27 December 2026.
 */
const price = 1.2;
export const limit = {
  price,
  /** Where the slider starts and where it ends. */
  usual: 3, most: 4.5,
  fits: (cap: number) => Math.min(3, Math.floor(cap / price + 1e-9)),
  money: (cap: number) => `$${Number.isInteger(cap) ? cap : cap.toFixed(2)} a day`,
  replies: [
    'Tronergy refused all three. One order costs more than your limit.',
    'One order is placed. Tronergy refused the other two, because they would go over your limit.',
    'Two orders are placed. Tronergy refused the third, because it would go over your limit.',
    'All three orders are placed. They fit your limit.',
  ],
};
