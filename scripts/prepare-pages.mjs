import { cp, mkdir, readFile, readdir, rm, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = new URL('../', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const pages = new URL('../github-pages/', import.meta.url);
const html = await readFile(new URL('index.html', dist), 'utf8');
const references = [...html.matchAll(/(?:src|href)="(\/angle-shot\/[^"]+)"/g)].map(match => match[1]);
if (references.length < 2 || html.includes('preview=campaign')) {
  throw new Error('Missing production assets or developer preview leaked.');
}
for (const reference of references) {
  const asset = new URL(reference.slice('/angle-shot/'.length), dist);
  if (!(await stat(asset)).isFile()) throw new Error(`Missing asset: ${reference}`);
}
const files = await readdir(new URL('assets/', dist));
if (!files.some(file => file.endsWith('.js')) || !files.some(file => file.endsWith('.css'))) {
  throw new Error('Expected a JavaScript bundle and stylesheet.');
}
const offline = await readFile(new URL('ANGLE_SHOT.html', root), 'utf8');
if (!offline.includes("default-src 'none'") || !offline.includes('<style>') ||
  !offline.includes('<script>') || offline.includes('src="/angle-shot/')) {
  throw new Error('Offline export is missing its inlined assets or CSP.');
}
await rm(pages, { recursive: true, force: true });
await mkdir(pages, { recursive: true });
await cp(dist, pages, { recursive: true });
console.log(`Verified ${references.length} page assets and offline HTML; GitHub Pages folder: ${resolve(pages.pathname)}`);
