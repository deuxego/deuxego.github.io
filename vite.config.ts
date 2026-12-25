import { defineConfig, type Plugin } from 'vite';

/** Puts the script and styles inside index.html and preloads the font, so the first paint needs one request. */
const inline = (): Plugin => ({
  name: 'inline',
  enforce: 'post',
  generateBundle(_, bundle) {
    const page = bundle['index.html'];
    if (page?.type !== 'asset') return;
    let html = String(page.source);
    for (const [name, file] of Object.entries(bundle)) {
      if (file.type === 'chunk') {
        html = html.replace(/<script type="module"[^>]*src="[^"]*"[^>]*><\/script>/, '');
        html = html.replace('</body>', () => `<script type="module">${file.code.replaceAll('</script', '<\\/script')}</script>\n</body>`);
        delete bundle[name];
      } else if (name.endsWith('.css')) {
        html = html.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${file.source}</style>`);
        delete bundle[name];
      } else if (/latin-wght.*\.woff2$/.test(name)) {
        html = html.replace('</title>', `</title>\n<link rel="preload" href="/${name}" as="font" type="font/woff2" crossorigin>`);
      }
    }
    page.source = html;
  },
});

export default defineConfig({ build: { target: 'es2022', modulePreload: false }, plugins: [inline()] });
