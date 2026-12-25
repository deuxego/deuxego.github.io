import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://deuxego.github.io',
  trailingSlash: 'always',
  redirects: { '/less-manual-work': '/' },
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});
