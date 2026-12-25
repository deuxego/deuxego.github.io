import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://vladyslav-prytula.github.io',
  trailingSlash: 'always',
  redirects: { '/less-manual-work': '/', '/lost-payment': '/gasless/' },
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});
