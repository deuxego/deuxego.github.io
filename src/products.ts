import { links } from './data';

export const products = [
  {
    id: 'sendy', name: 'Sendy', note: 'This picture shows version 2, in development, with example data.', released: { text: 'Version 1.0 is on the App Store.', href: links.sendy },
    built: 'An iPhone app. I built the app, its web pages and the server with AI agents.',
    told: 'Sendy is an iPhone app for sending digital dollars, a kind of crypto. I built the app, web pages and server entirely with AI agents. It took about six months from first code to the App Store.',
    links: [{ text: 'How I built Sendy', href: '/sendy/' }, { text: 'See it on the App Store', href: links.sendy }],
  },
  {
    id: 'gasless', name: 'Gasless Wallet', note: 'Test version.',
    built: 'An app that opens inside Telegram. I built the screens, the bot and the server.',
    told: 'Gasless Wallet opens inside Telegram. I built the app, the bot and the server. Later I added a way to pay up to 100 people at once.',
    links: [{ text: 'How I built Gasless Wallet', href: '/gasless/' }, { text: 'Open it in Telegram', href: 'https://t.me/GaslessWalletBot' }],
  },
  {
    id: 'tronergy', name: 'Tronergy', note: 'Test account.',
    built: 'A paid web service for companies. I built its shop, billing and Telegram bot.',
    told: 'Tronergy can lower fees for companies that send digital dollars. I built the online shop, the billing, the Telegram bot and the tools that let other software place orders.',
    links: [{ text: 'How I built Tronergy', href: '/tronergy/' }, { text: 'Visit Tronergy', href: 'https://tronergy.io' }],
  },
];
