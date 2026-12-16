import { readFile, writeFile, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
const root = 'build/client';
const notFound = join(root, '404.html');
const info = await stat(notFound);
if (info.isDirectory()) {
  const html = await readFile(join(notFound, 'index.html'));
  await rm(notFound, { recursive: true });
  await writeFile(notFound, html);
}
// GitHub Pages uses the real 404 file. Do not publish the generated SPA fallback.
await rm(join(root, '__spa-fallback.html'), { force: true });
await rm(join(root, '.vite'), { recursive: true, force: true });
console.log('Static 404 is a root file; unused SPA fallback and build manifest removed.');
