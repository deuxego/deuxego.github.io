// Reads the finished pages in dist/, so run `pnpm build` first, or `pnpm check` for both.
import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const dist = process.env.DIST ?? join(import.meta.dirname, '..', 'dist')
const origin = 'https://vladyslav-prytula.github.io'
const signs = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }
const plain = (text) => text.replace(/&(?:amp|lt|gt|quot|#39);/g, (sign) => signs[sign])

assert.ok(existsSync(join(dist, 'index.html')), 'dist/ is empty. Run `pnpm build` first.')
const all = globSync('**/*.html', { cwd: dist })
  .filter((file) => !file.startsWith('google'))
  .map((file) => ({ file, html: readFileSync(join(dist, file), 'utf8') }))
// An old address holds only a redirect to the new one.
const pages = all.filter(({ html }) => !/http-equiv="refresh"/i.test(html))
const words = ({ html }) => plain(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' '))

/** The file behind an inner address, or undefined. */
function fileFor(path) {
  const clean = decodeURIComponent(path).replace(/^\//, '')
  return [clean, join(clean, 'index.html')].map((name) => join(dist, name)).find((name) => existsSync(name) && /\.[a-z0-9]+$/i.test(name))
}

test('there are pages to check', () => assert.ok(pages.length >= 10))

test('every page has its own title and description of a useful length', () => {
  const seen = new Map()
  for (const { file, html } of pages) {
    const title = plain(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')
    const description = plain(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '')
    assert.ok(title.length >= 10 && title.length <= 90, `${file}: title has ${title.length} signs`)
    if (file === '404.html') continue
    assert.ok(description.length >= 50 && description.length <= 170, `${file}: description has ${description.length} signs`)
    for (const text of [title, description]) {
      assert.equal(seen.get(text), undefined, `${file} and ${seen.get(text)} share "${text}"`)
      seen.set(text, file)
    }
  }
})

test('every page has one main heading, and every picture has a text or is marked as decoration', () => {
  for (const { file, html } of pages) {
    assert.equal(html.match(/<h1\b/g)?.length, 1, file)
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) assert.match(tag, /\balt(?:=|\s|>)/, `${file}: ${tag}`)
  }
})

test('every inner link and file exists, and every jump has a target', () => {
  for (const { file, html } of all) {
    const here = new URL(file.replace(/index\.html$/, ''), `${origin}/`)
    for (const [, value] of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
      const url = new URL(plain(value), here)
      if (url.origin !== origin || !/^https?:$/.test(url.protocol)) continue
      const target = fileFor(url.pathname)
      // Other repositories live under the same address.
      const isOwn = target || !/^\/(?:tronergy-energy-price|when-to-buy-nothing)\//.test(url.pathname)
      if (!isOwn) continue
      assert.ok(target, `${file} links to ${value}, which doesn't exist`)
      if (url.hash.length > 1 && target.endsWith('.html')) {
        const id = decodeURIComponent(url.hash.slice(1))
        assert.ok(readFileSync(target, 'utf8').includes(`id="${id}"`), `${file} jumps to ${value}, which has no target`)
      }
    }
  }
})

test('a space stands between the cells of every table', () => {
  for (const { file, html } of pages) assert.doesNotMatch(html, /<\/t[hd]><t[hd]\b/, file)
})

test('the sitemap names every page and its date', () => {
  const map = readFileSync(join(dist, 'sitemap-0.xml'), 'utf8')
  for (const { file } of pages) {
    if (file === '404.html') continue
    const address = `${origin}/${file.replace(/index\.html$/, '')}`
    assert.match(map.split(`<loc>${address}</loc>`)[1] ?? '', /^<lastmod>\d{4}-/, address)
  }
})

test('the facts for search engines are valid JSON', () => {
  for (const { file, html } of pages) {
    for (const [, json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      const data = JSON.parse(json)
      assert.match(JSON.stringify(data), /schema\.org/, file)
    }
  }
})

test('no page shows a phone number, another email address or something from a computer', () => {
  for (const page of pages) {
    const { file, html } = page
    const text = words(page)
    assert.doesNotMatch(html, /href="tel:/, file)
    assert.doesNotMatch(text, /\+\d{1,3}[\s().-]*(?:\d[\s().-]*){8,}/, `${file}: looks like a phone number`)
    for (const [, address] of html.matchAll(/mailto:([^"?]+)/g)) if (address.includes('@')) assert.equal(address, 'vladprytula.work@gmail.com', file)
    assert.doesNotMatch(html, /\/Users\/|\/home\/\w+\/|localhost|127\.0\.0\.1/, `${file}: a local address`)
    assert.doesNotMatch(text, /lorem ipsum|\bTODO\b|\bundefined\b|\[object Object\]/i, `${file}: an unfinished text`)
  }
})

test('every page has the same menu, the same footer and one end', () => {
  const part = (html, name) => (html.match(new RegExp(`<${name}\\b[\\s\\S]*?</${name}>`))?.[0] ?? '').replace(/ aria-current="page"/g, '').replace(/<p class="soft">Updated[\s\S]*?<\/p>/, '').replace(/\s+/g, ' ')
  const home = pages.find(({ file }) => file === 'index.html')
  for (const { file, html } of pages) {
    for (const name of ['nav', 'footer']) assert.equal(part(html, name).replace(/ >/g, '>'), part(home.html, name).replace(/ >/g, '>'), `${file}: another ${name}`)
    assert.ok((html.match(/id="contact"/g)?.length ?? 0) <= 1, file)
  }
})

test('the home page can be found, names its pictures and says what the example is', () => {
  const { html } = pages.find(({ file }) => file === 'index.html')
  assert.doesNotMatch(html, /noindex/)
  const text = words({ html }).replace(/\s+/g, ' ')
  for (const need of ['version 2, in development, example data', 'test account', 'Example with rounded prices', 'Free from January 2027']) assert.ok(text.includes(need), need)
})
