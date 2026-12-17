import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'vite';

const dist = resolve('dist');
const assets = {};
async function collect(folder, prefix = '') {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const file = resolve(folder, entry.name);
    const path = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) await collect(file, path);
    else assets[path] = (await readFile(file)).toString('base64');
  }
}
await collect(dist);
await mkdir(resolve(dist, 'server'), { recursive: true });
await writeFile(resolve(dist, 'server/assets.js'), `export const assets = ${JSON.stringify(assets)};\n`);
await build({
  configFile: false,
  publicDir: false,
  ssr: { target: 'webworker', noExternal: true },
  build: {
    ssr: 'worker/index.js',
    outDir: resolve(dist, 'server'),
    emptyOutDir: false,
    rollupOptions: {
      external: ['./assets.js'],
      output: { entryFileNames: 'index.js' },
    },
  },
});
