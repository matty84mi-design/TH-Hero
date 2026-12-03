import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "single" produce un unico file HTML (comodo da condividere o pubblicare come pagina).
// Nella versione "single" niente app installabile: manifesto, icone e service worker servono solo su GitHub Pages.
const noPwa = {
  name: 'no-pwa',
  transformIndexHtml: (html: string) => html.replace(/<link rel="(manifest|apple-touch-icon|icon)"[^>]*>\n?/g, ''),
};

export default defineConfig(({ mode }) => ({
  base: './',
  publicDir: mode === 'single' ? false : 'public',
  plugins: mode === 'single' ? [viteSingleFile(), noPwa] : [],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', target: 'es2020' },
}));
