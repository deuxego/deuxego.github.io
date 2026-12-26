import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { dates } from './src/dates.ts';
import { boardsCss, framesCss } from './src/places.ts';

const site = 'https://vladyslav-prytula.github.io';
/** Classes for the places inside drawings and frames, made from src/places.ts. */
const sheets = { 'virtual:boards.css': boardsCss, 'virtual:frames.css': framesCss };
const places = { name: 'places', resolveId: (id) => (id in sheets ? id : undefined), load: (id) => sheets[id] };
/** The one script that stands inside the page. The policy below allows it by its hash. */
const first = createHash('sha256').update(readFileSync(new URL('./src/lib/first.js', import.meta.url), 'utf8')).digest('base64');

export default defineConfig({
  site,
  trailingSlash: 'always',
  redirects: { '/less-manual-work': '/', '/lost-payment': '/gasless/', '/new-product': '/' },
  integrations: [sitemap({ customPages: [`${site}/when-to-buy-nothing/`], serialize: (item) => ({ ...item, lastmod: dates[new URL(item.url).pathname]?.changed }) })],
  build: { inlineStylesheets: 'always' },
  // Phones from 2022 don't know the short form of media queries, so the build writes the long one.
  vite: { plugins: [places], build: { cssTarget: ['chrome107', 'safari16', 'ios16', 'firefox110'] } },
  security: {
    csp: {
      directives: [
        "default-src 'self'", "img-src 'self' data: blob:", "media-src 'self'", "font-src 'self'", "connect-src 'self'", "manifest-src 'self'",
        "worker-src 'self' blob:", "object-src 'none'", "base-uri 'none'", "form-action 'none'",
        'upgrade-insecure-requests', "require-trusted-types-for 'script'", 'trusted-types own',
      ],
      scriptDirective: { hashes: [`sha256-${first}`] },
    },
  },
});
