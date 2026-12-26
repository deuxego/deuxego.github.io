import { links } from './data';

export const products = [
  {
    id: 'sendy', name: 'Sendy', note: 'This picture shows version 2, in development, with example data.', released: { text: 'Version 1.0 is on the App Store.', href: links.sendy },
    told: 'Sendy is an iPhone app for sending digital dollars, a kind of crypto. I built the whole app, its web pages, and the server with AI agents. It took about six months from first code to the App Store.',
    solved: 'You could have $50 and still be unable to send it, because each network wants its own coin for the fee. I put three networks behind one screen, and the fee can come out of the same dollars. It was on the App Store about six months after the first code.',
    links: [{ text: 'How I built Sendy', href: '/sendy/' }, { text: 'Sendy in the App Store', href: links.sendy }],
  },
  {
    id: 'gasless', name: 'Gasless Wallet', note: 'Gasless Wallet, test version.',
    told: 'Gasless Wallet opens inside Telegram. I built the app, the bot, and the server. Later I added a way to pay up to 100 people at once.',
    solved: 'After a lost connection, nobody knows if the money left. I built a server that finds the first payment before it allows another try.',
    links: [{ text: 'How I built Gasless Wallet', href: '/gasless/' }, { text: 'Gasless Wallet in Telegram', href: links.gasless }],
  },
  {
    id: 'tronergy', name: 'Tronergy', note: 'Tronergy, test account.',
    told: 'Tronergy can lower fees for companies that send digital dollars. I built the online shop, the billing, the Telegram bot, and the tools that let other software place orders.',
    solved: 'A key in a chat would let an AI assistant spend the whole balance. I built a sign-in with a limit for 24 hours, and the server refuses anything above it.',
    links: [{ text: 'How I built Tronergy', href: '/tronergy/' }, { text: 'Tronergy’s website', href: links.tronergy }],
  },
];
