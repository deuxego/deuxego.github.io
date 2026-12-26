/** When each page went public and when its words last changed. Change the second date only together with the words. */
export const dates: Record<string, { published: string; changed: string }> = {
  '/': { published: '2026-12-25', changed: '2026-12-26' },
  '/hiring/': { published: '2026-12-25', changed: '2026-12-26' },
  '/ai-agents/': { published: '2026-12-25', changed: '2026-12-26' },
  '/new-product/': { published: '2026-12-25', changed: '2026-12-26' },
  '/existing-product/': { published: '2026-12-25', changed: '2026-12-26' },
  '/react-native-developer/': { published: '2026-12-26', changed: '2026-12-26' },
  '/about/': { published: '2026-12-26', changed: '2026-12-26' },
  '/privacy/': { published: '2026-12-26', changed: '2026-12-26' },
  '/sendy/': { published: '2026-12-25', changed: '2026-12-26' },
  '/gasless/': { published: '2026-12-25', changed: '2026-12-26' },
  // The page of the AI test. It comes from the repository when-to-buy-nothing, and only the sitemap needs its date.
  '/when-to-buy-nothing/': { published: '2026-12-25', changed: '2026-12-26' },
  '/tronergy/': { published: '2026-12-25', changed: '2026-12-26' },
};
