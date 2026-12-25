import { links } from './data';

export const products = [
  {
    id: 'sendy', name: 'Sendy', note: 'Version 2, in development, example data.',
    told: 'Sendy is an iPhone app for sending digital dollars, a kind of crypto. I built the app, web pages and server entirely with AI agents. It took about six months from first code to the App Store.',
    links: [{ text: 'How I built Sendy', href: '/sendy/' }, { text: 'See it on the App Store', href: links.sendy }],
  },
  {
    id: 'gasless', name: 'Gasless Wallet', note: 'Test version.',
    told: 'Gasless Wallet opens inside Telegram. I built the app, the bot and the server. Later I added a way to pay up to 100 people at once.',
    links: [{ text: 'How I built Gasless Wallet', href: '/gasless/' }, { text: 'Open it in Telegram', href: 'https://t.me/GaslessWalletBot' }],
  },
  {
    id: 'tronergy', name: 'Tronergy', note: 'Test account.',
    told: 'Tronergy can lower fees for companies that send digital dollars. I built the whole service, from the online shop to the tools that let other software place orders.',
    links: [{ text: 'How I built Tronergy', href: '/tronergy/' }, { text: 'Visit Tronergy', href: 'https://tronergy.io' }],
  },
];
