/** The month he is free from. Every page, the text files and the search data take it from here. */
export const available = 'January 2027';
export const address = 'vladprytula.work@gmail.com';
export const root = 'https://vladyslav-prytula.github.io/';
/** The line about him. It is the same on the site and on his profiles. */
export const line = `Product engineer and React Native developer in Bratislava. I build your app, website and server, from idea to launch, or join your team. Free from ${available}.`;

export const links = {
  call: 'https://cal.com/vladyslav-sfnxbc/15min',
  email: `mailto:${address}`,
  letter: `mailto:${address}?subject=${encodeURIComponent('My app idea')}&body=${encodeURIComponent('Who is it for?\n\n\nWhat should they be able to do first?\n\n\n')}`,
  telegram: 'https://t.me/vladprytula_work',
  linkedin: 'https://www.linkedin.com/in/vladyslav-prytula-dev/',
  github: 'https://github.com/vladyslav-prytula',
  dev: 'https://dev.to/vladyslav-prytula',
  cv: '/Vladyslav-Prytula-CV.pdf',
  sendy: 'https://apps.apple.com/us/app/sendy-digital-dollar-wallet/id6804471167',
  gasless: 'https://t.me/GaslessWalletBot',
  tronergy: 'https://tronergy.io',
  library: 'https://github.com/Tronergy/tron-tx-verdict',
  testReport: 'https://github.com/Tronergy/tron-tx-verdict/blob/main/TESTING.md',
  mercato: 'https://github.com/open-mercato/open-mercato/issues/1083',
  stablecoin: 'https://en.wikipedia.org/wiki/Stablecoin',
  stryker: 'https://stryker-mutator.io/',
  mcp: 'https://modelcontextprotocol.io/',
  appReview: 'https://developer.apple.com/app-store/review/',
};
/** Public profiles that show his full name. */
export const profiles = [
  links.telegram, links.github, links.linkedin, links.dev,
  'https://gitlab.com/vladprytula.work', 'https://rxresu.me/vladyslav-prytula/vladyslav-prytula',
  'https://profile.codersrank.io/user/vladyslav-prytula/', 'https://commitjobs.com/u/vladyslav-prytula', 'https://www.awwwards.com/vladyslav-prytula/',
];
