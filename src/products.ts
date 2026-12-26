import { links } from './data';

/** The first screen says what each product is and links to it. The stories stand once, further down, and link to the pages here. */
export const products = [
  {
    id: 'sendy', name: 'Sendy', note: 'This picture shows version 2, in development, with example data.', released: { text: 'Version 1.0 is on the App Store.', href: links.sendy },
    told: 'An iPhone app for sending digital dollars, a kind of crypto.',
    outside: { text: 'Sendy in the App Store', href: links.sendy },
    problem: 'You could have $50 and still be unable to send it, because each network wants its own coin for the fee.',
    built: 'One screen for three networks. The fee can come out of the same dollars.',
    result: 'On the App Store about six months after the first code.',
    inside: { text: 'How I built Sendy', href: '/sendy/' },
  },
  {
    id: 'gasless', name: 'Gasless Wallet', note: 'Gasless Wallet, test version.',
    told: 'A wallet that opens inside Telegram.',
    outside: { text: 'Gasless Wallet in Telegram', href: links.gasless },
    problem: 'After a lost connection, nobody knows if the money left.',
    built: 'A server that finds the first payment before it allows another try.',
    result: 'Live in Telegram. It can pay up to 100 people at once.',
    inside: { text: 'How I built Gasless Wallet', href: '/gasless/' },
  },
  {
    id: 'tronergy', name: 'Tronergy', note: 'Tronergy, test account.',
    told: 'A paid web service that can lower fees for companies that send digital dollars.',
    outside: { text: 'Tronergy’s website', href: links.tronergy },
    problem: 'A key in a chat would let an AI assistant spend the whole balance.',
    built: 'A sign-in with a limit for 24 hours.',
    result: 'Live. The server refuses any order above the limit.',
    inside: { text: 'How I built Tronergy', href: '/tronergy/' },
  },
];
