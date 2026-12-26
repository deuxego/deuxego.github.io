/** Data for search engines and AI readers. Every fact here also stands on a page. */
import photo from './assets/vladyslav-prytula.jpg';
import { address, available, links, profiles, root } from './data';
import { path } from './steps';

export type Question = [question: string, answer: string, link?: { text: string; href: string }];
export interface Page {
  url: string; title: string; headline: string; description: string; kind: 'home' | 'article' | 'page' | 'about' | 'contact';
  picture: string; published: string; changed: string; /** The short name in the path from the home page. */ crumb: string;
  questions?: Question[]; steps?: [name: string, text?: string][]; /** What the steps are for. Without it they are the steps of a project. */ way?: { name: string; description: string }; products?: string[];
}
const me = { '@id': `${root}#me` };
const xpaid = { '@type': 'Organization', '@id': `${root}#xpaid`, name: 'XPAID' };

const skills = 'React Native, Expo, React, Next.js, TypeScript, Node.js, NestJS, PostgreSQL, AI coding agents';
const person = {
  '@type': 'Person', ...me, name: 'Vladyslav Prytula', givenName: 'Vladyslav', familyName: 'Prytula', alternateName: ['Vlad Prytula', 'Владислав Притула'],
  jobTitle: 'Product Engineer', url: root, email: links.email, mainEntityOfPage: { '@type': 'AboutPage', '@id': `${root}about/#page`, url: `${root}about/` },
  image: { '@type': 'ImageObject', '@id': `${root}#photo`, url: new URL(photo.src, root).href, width: photo.width, height: photo.height, caption: 'Vladyslav Prytula' },
  description: `Product engineer and React Native developer in Bratislava. Builds whole products for iPhone, Telegram, and the web with AI agents. Available from ${available} for a job or a freelance project, in Bratislava or remote.`,
  address: { '@type': 'PostalAddress', addressLocality: 'Bratislava', addressCountry: 'SK' },
  contactPoint: { '@type': 'ContactPoint', contactType: 'Work and projects', email: address, url: links.call, availableLanguage: ['English', 'Ukrainian', 'Russian'] },
  hasOccupation: { '@type': 'Occupation', name: 'Product engineer', occupationLocation: { '@type': 'City', name: 'Bratislava' } },
  knowsAbout: ['Product engineering', 'AI coding agents', 'Claude Code', 'Codex', 'Model Context Protocol', 'React Native', 'Expo', 'iOS apps', 'React', 'Next.js', 'TypeScript', 'Node.js', 'NestJS', 'PostgreSQL', 'Redis', 'Telegram Mini Apps', 'Payments', 'Stablecoins'],
  knowsLanguage: ['en', 'uk', 'ru'],
  alumniOf: [
    { '@type': 'EducationalOrganization', '@id': `${root}#college`, name: 'Cherkasy Polytechnic Technical College', address: { '@type': 'PostalAddress', addressLocality: 'Cherkasy', addressCountry: 'UA' } },
    { '@type': 'OrganizationRole', roleName: 'Developer', startDate: '2024-08', endDate: '2026-12', alumniOf: xpaid },
  ],
  sameAs: profiles,
};

const app = (id: string, name: string, description: string, url: string, page: string, operatingSystem: string, more = {}) => ({
  '@type': 'SoftwareApplication', '@id': `${root}#${id}`, name, description, url, subjectOf: `${root}${page}/`, operatingSystem, applicationCategory: 'FinanceApplication',
  author: me, publisher: { '@id': `${root}#xpaid` }, inLanguage: 'en', ...more,
});
const apps: Record<string, object> = {
  sendy: app('sendy', 'Sendy', 'An iPhone app for sending digital dollars.', links.sendy, 'sendy', 'iOS 17.0 or later', {
    softwareVersion: '1.0', datePublished: '2026-12-14', image: `${root}share/sendy.png`, installUrl: links.sendy,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', url: links.sendy, seller: { '@id': `${root}#xpaid` } },
  }),
  gasless: app('gasless', 'Gasless Wallet', 'A wallet for digital dollars that opens inside Telegram.', links.gasless, 'gasless', 'Telegram', { image: `${root}share/gasless.png` }),
  tronergy: app('tronergy', 'Tronergy', 'A paid web service that can lower fees for companies that send digital dollars.', links.tronergy, 'tronergy', 'Web', { image: `${root}share/tronergy.png` }),
};

export function graph({ url, title, headline, description, kind, picture, published, changed, crumb, questions, steps, way = { name: 'How a project with Vladyslav Prytula starts', description: path }, products = [] }: Page) {
  const home = kind === 'home';
  const page = {
    '@type': { home: 'ProfilePage', article: 'WebPage', page: 'WebPage', about: 'AboutPage', contact: 'WebPage' }[kind], '@id': `${url}#page`, url, name: title, headline, inLanguage: 'en',
    ...(home ? {} : { description }), isPartOf: { '@id': `${root}#site` }, primaryImageOfPage: { '@type': 'ImageObject', url: picture, width: 1200, height: 630 }, datePublished: published, dateModified: changed, author: me,
    ...(home || kind === 'about' ? { mainEntity: me } : { about: me, breadcrumb: { '@id': `${url}#path` } }),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      // The home page is the first one people open, so its data says nothing twice: knowsAbout already holds the skills.
      home ? person : { ...person, hasOccupation: { ...person.hasOccupation, skills } },
      { '@type': 'WebSite', '@id': `${root}#site`, name: 'Vladyslav Prytula', url: root, description: 'The site of Vladyslav Prytula, a product engineer in Bratislava.', inLanguage: 'en', publisher: me },
      page,
      ...(kind === 'article' ? [{
        '@type': 'Article', '@id': `${url}#article`, headline, name: title, description, url, image: picture, datePublished: published, dateModified: changed,
        author: me, publisher: me, mainEntityOfPage: { '@id': `${url}#page` }, inLanguage: 'en',
      }] : []),
      ...(url === root ? [] : [{
        '@type': 'BreadcrumbList', '@id': `${url}#path`,
        itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Vladyslav Prytula', item: root }, { '@type': 'ListItem', position: 2, name: crumb, item: url }],
      }]),
      ...(products.length ? products.map((id) => apps[id]) : []),
      ...(questions?.length ? [{
        '@type': 'FAQPage', '@id': `${url}#questions`, name: `Questions about ${crumb}`, url, inLanguage: 'en', isPartOf: { '@id': `${url}#page` },
        mainEntity: questions.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
      }] : []),
      ...(steps?.length ? [{
        '@type': 'HowTo', '@id': `${url}#steps`, ...way, inLanguage: 'en',
        step: steps.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text: text ?? name, url: `${url}#start` })),
      }] : []),
    ],
  };
}
