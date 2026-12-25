import { links } from './data';
/** The tabs on the first screen: a picture, what a person gets, and what I did. Sendy opens first. */
export const products = [
  {
    id: 'sendy', name: 'Sendy', note: 'In the App Store since 14 December 2026. The picture shows version 2, which I’m building now.',
    told: [
      'An iPhone app for sending digital dollars, a kind of crypto. You can have $50 and be unable to send it when the fee must be paid in another currency. I built Sendy so the fee can come out of the same dollars.',
    ],
    links: [{ text: 'How I built Sendy', href: '/sendy/' }, { text: 'See it on the App Store', href: links.sendy }],
  },
  {
    id: 'gasless', name: 'Gasless Wallet', note: 'Live in Telegram. The picture was taken in the test version.',
    told: [
      'An app for sending digital dollars inside Telegram, with nothing to install. I built it to show the fee before you send, and to pay up to 100 people at once.',
    ],
    links: [{ text: 'How it avoids paying twice', href: '/lost-payment/' }, { text: 'Open it in Telegram', href: 'https://t.me/GaslessWalletBot' }],
  },
  {
    id: 'tronergy', name: 'Tronergy', note: 'Live on the web. The picture shows a test account.',
    told: [
      'A paid service that can cut what companies pay to send digital dollars. I built the screens customers use, the shop and the billing.',
    ],
    links: [{ text: 'How I built Tronergy', href: '/tronergy/' }, { text: 'Open tronergy.io', href: 'https://tronergy.io' }],
  },
];
