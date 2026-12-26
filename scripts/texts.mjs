/** Makes a Markdown copy of every finished page and one file with all of them, for AI readers. Runs after `astro build`. */
import { globSync, readFileSync, writeFileSync } from 'node:fs';

const root = 'https://vladyslav-prytula.github.io';
const dist = new URL('../dist/', import.meta.url);
const order = ['/', '/about/', '/hiring/', '/existing-product/', '/react-native-developer/', '/ai-agents/', '/sendy/', '/gasless/', '/tronergy/', '/privacy/'];
const signs = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'", nbsp: ' ' };
const plain = (text) => text.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (_, name) => signs[name]);
const skip = new Set(['script', 'style', 'svg', 'canvas', 'video', 'button', 'form', 'noscript']);
const empty = new Set(['img', 'br', 'source', 'track', 'input', 'link', 'meta', 'path', 'circle']);
const block = new Set(['p', 'div', 'section', 'article', 'ul', 'ol', 'dl', 'figure', 'figcaption', 'details', 'table', 'main']);

/** All attributes of a tag. */
const read = (tag) => new Map([...tag.matchAll(/\s([^\s="<>/]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));

/** Our own HTML is simple and always closed, so a walk over its tags is enough. */
function markdown(html, url) {
  let out = '';
  let step = 0;
  let quiet = 0;
  let cells = 0;
  let items = 0; // How deep we are inside list items. Their words stay on one line.
  const hrefs = [];
  const open = [];
  const gap = () => { out = items ? `${out.trimEnd()} ` : `${out.trimEnd()}\n\n`; };
  const line = () => { if (!out.endsWith('\n')) out += '\n'; };
  for (const [, tag, text] of html.matchAll(/(<[^>]+>)|([^<]+)/g)) {
    if (text !== undefined) {
      if (!quiet) out += plain(text).replace(/\s+/g, ' ');
      continue;
    }
    const [, end, name] = /^<(\/?)([a-z0-9]+)/i.exec(tag) ?? [];
    if (!name) continue;
    const attributes = read(tag);
    const at = (key) => attributes.get(key);
    if (end) {
      const hidden = open.pop();
      if (hidden) quiet -= 1;
      if (quiet || hidden) continue;
      if (/^h[1-6]$/.test(name) && items) out = `${out.trimEnd()}.** `;
      else if (/^h[1-6]$/.test(name) || block.has(name)) gap();
      else if (name === 'a') { const href = hrefs.pop(); if (href) out = `${out.trimEnd()}](${href})`; }
      else if (name === 'li') { items -= 1; out = `${out.trimEnd()}\n`; }
      else if (name === 'dt') out = `${out.trimEnd()}: `;
      else if (name === 'dd') out = `${out.trimEnd()}\n`;
      else if (name === 'strong' || name === 'b') out += '** ';
      else if (name === 'th' || name === 'td') { out = `${out.trimEnd()} |`; cells += 1; }
      else if (name === 'tr') { out += '\n'; if (!out.includes('| --- |', out.lastIndexOf('\n\n'))) out += `|${' --- |'.repeat(cells)}\n`; cells = 0; }
      continue;
    }
    if (empty.has(name)) {
      // A picture is told in its own words, once, without the copy for dark mode.
      if (name === 'img' && !quiet && at('alt') && !/\bdark\b/.test(at('class') ?? '')) { gap(); out += `(Picture: ${plain(at('alt'))})`; gap(); }
      continue;
    }
    // A drawing made of many parts is told in its own words, like a picture. A step stays text, even if a button plays it.
    const drawn = at('role') === 'img';
    if (drawn && !quiet) { gap(); out += `(Picture: ${plain(at('aria-label') ?? '')})`; gap(); }
    const hidden = drawn || (skip.has(name) && !at('data-step')) || at('aria-hidden') === 'true' || /\b(sr|dark|names|track|open|close)\b/.test(at('class') ?? '');
    open.push(hidden);
    if (hidden) quiet += 1;
    if (quiet) continue;
    if (/^h[1-6]$/.test(name) && items) out += '**';
    else if (/^h[1-6]$/.test(name)) { gap(); out += `${'#'.repeat(Number(name[1]))} `; }
    else if (block.has(name)) { gap(); if (name === 'ol') step = 1; else if (name === 'ul') step = 0; }
    else if (name === 'li') { line(); out += step ? `${step++}. ` : '- '; items += 1; }
    else if (name === 'dt') { line(); out += '- '; }
    else if (name === 'a') { hrefs.push(at('href') ? new URL(plain(at('href')), url).href : ''); if (at('href')) out += '['; }
    else if (name === 'strong' || name === 'b') out += '**';
    else if (name === 'tr') out += '|';
    else if (name === 'th' || name === 'td') out += ' ';
  }
  return out
    .replace(/^- .*\n\n(?=- )/gm, (item) => `${item.trimEnd()}\n`).replace(/[ \t]+\n/g, '\n').replace(/ {2,}/g, ' ').replace(/^ +/gm, '').replace(/\n{3,}/g, '\n\n').trim();
}

const pages = [];
for (const file of globSync('**/index.html', { cwd: dist })) {
  const html = readFileSync(new URL(file, dist), 'utf8');
  const main = /<main[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1];
  if (!main) continue; // An old address that only leads on.
  const path = `/${file.replace(/index\.html$/, '')}`;
  const url = root + path;
  const facts = new Map([...html.matchAll(/<meta [^>]*>/g)].map(([tag]) => read(tag)).map((meta) => [meta.get('name') ?? meta.get('property'), meta.get('content')]));
  const about = (name) => plain(facts.get(name) ?? '');
  const head = `Page: ${url}\nAuthor: Vladyslav Prytula\nUpdated: ${about('article:modified_time')}\nSummary: ${about('description')}`;
  const text = `${markdown(main, url)}\n`;
  if (!text.startsWith('#') && !text.includes('# ')) throw new Error(`${path} has no heading`);
  writeFileSync(new URL(path === '/' ? 'index.md' : `${path.slice(1, -1)}.md`, dist), `${head}\n\n${text}`);
  pages.push({ path, text: `${head}\n\n${text}` });
}
const missing = pages.filter(({ path }) => !order.includes(path));
if (missing.length) throw new Error(`Give ${missing.map(({ path }) => path)} a place in scripts/texts.mjs`);
pages.sort((a, b) => order.indexOf(a.path) - order.indexOf(b.path));
writeFileSync(new URL('llms-full.txt', dist), `# Vladyslav Prytula: all pages of his site\n\nThe short version is at ${root}/llms.txt\n\n${pages.map(({ text }) => text).join('\n---\n\n')}`);
console.log(`texts: ${pages.length} pages as Markdown, and llms-full.txt`);
