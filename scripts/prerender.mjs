import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, resolveConfig } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export async function renderPortfolio() {
  const { base } = await resolveConfig({ root }, 'build', 'production', 'production');
  // Keep Node's package resolution inside this checkout, and never publish the SSR bundle.
  const cache = join(root, 'node_modules', '.cache');
  await mkdir(cache, { recursive: true });
  const directory = await mkdtemp(join(cache, 'portfolio-prerender-'));
  try {
    await build({
      root,
      logLevel: 'warn',
      // Vite otherwise resolves relative bases to "/" during SSR. Match the browser build.
      define: { 'import.meta.env.BASE_URL': JSON.stringify(base) },
      build: {
        ssr: join(root, 'src/App.svelte'),
        outDir: directory,
        copyPublicDir: false,
        minify: false,
        rollupOptions: { output: { entryFileNames: 'app.mjs' } },
      },
    });
    const { default: App } = await import(pathToFileURL(join(directory, 'app.mjs')).href);
    return App.render();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

export function prerenderHtml(template, { html, head = '' }) {
  const outlet = '<div id="app"><!--app-html--></div>';
  if (!template.includes(outlet) || !html.includes('<main')) {
    throw new Error('Cannot prerender: missing app outlet or portfolio content.');
  }
  return template
    .replace(outlet, () => `<div id="app" data-prerendered>${html}</div>`)
    .replace('</head>', () => `${head}</head>`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index = join(root, 'dist/index.html');
  const template = await readFile(index, 'utf8');
  const rendered = await renderPortfolio();
  await writeFile(index, prerenderHtml(template, rendered));
  console.log('Prerendered portfolio content into dist/index.html.');
}
