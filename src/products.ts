import { links } from './data';

/** The three products on the home page. `told` stands on the first screen, `about` further down. */
interface Product { id: string; name: string; /** What people call it in a link. */ short?: string; kind: string; told: string; about: string; outside: { text: string; href: string }; note?: string }
export const products: Product[] = [
  {
    id: 'sendy', name: 'Sendy', kind: 'iPhone app',
    told: 'Version 1.0 came out on 14 December.',
    about: 'An iPhone app for sending digital dollars, a kind of crypto. I built all of it with AI agents, in about six months from first code to the App Store.',
    outside: { text: 'Open in the App Store', href: links.sendy },
    note: 'XPAID owns it, so the store shows that name.',
  },
  {
    id: 'gasless', name: 'Gasless Wallet', short: 'Gasless', kind: 'in Telegram',
    told: 'It can pay up to 100 people at once.',
    about: 'A wallet that opens inside Telegram. I built the app, the bot, and the server, and kept adding to it for over two years.',
    outside: { text: 'Open in Telegram', href: links.gasless },
    note: 'It opens a chat with the bot. No money needed.',
  },
  {
    id: 'tronergy', name: 'Tronergy', kind: 'web service',
    told: 'You can order there through Claude, too.',
    about: 'A paid web service that can lower fees for companies that send digital dollars. I built the shop, the billing, the customer dashboard, and a Telegram bot.',
    outside: { text: 'Open the website', href: links.tronergy },
  },
];
