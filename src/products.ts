/** The tabs on the first screen: a picture, and what I did in that product. Sendy opens first. */
export const products = [
  {
    id: 'sendy', name: 'Sendy', note: 'An iPhone wallet. Version 1.0 is in the App Store. This is version 2, in development.',
    told: [
      'You choose who gets the money and how much. I built the iPhone app to pick the network for you.',
      'I built the server too, and web pages for people who don’t have the app. The fee can come out of the dollars you send.',
      'AI agents wrote most of the code. I chose what to build and checked it before version 1.0 went to the App Store.',
    ],
    tools: 'React Native, Expo, Swift, TypeScript, PostgreSQL',
  },
  {
    id: 'gasless', name: 'Gasless Wallet', note: 'A dollar wallet inside Telegram. This is the test version.',
    told: [
      'I built the wallet to open inside Telegram, so there’s nothing to install. You see the network fee before you send.',
      'If the connection drops, the server I built looks for proof before it allows another try.',
      'I wrote its first code in August 2024, then the server and the bot. It can pay up to 100 people at once.',
    ],
    tools: 'React, TypeScript, NestJS, PostgreSQL',
  },
  {
    id: 'tronergy', name: 'Tronergy', note: 'A paid service for companies that send dollars. This is a test account.',
    told: [
      'I rebuilt the dashboard around what customers come for: how much is left, whether an order worked and how to add money.',
      'I built the billing to charge for what arrived. The rest of the money goes back to the customer’s balance.',
      'I let AI assistants like Claude and ChatGPT place orders, up to a limit the customer sets.',
    ],
    tools: 'Next.js, Node.js, TypeScript, PostgreSQL, Redis',
  },
];
