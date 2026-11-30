import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const contentTypes = {
  html: 'text/html; charset=utf-8', mjs: 'text/javascript; charset=utf-8', js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png'
};
const port = Number(process.argv[2] ?? 4173);
const mount = process.argv[3] ?? '/';
if (!/^\/(?:[a-z0-9-]+\/)?$/.test(mount)) throw new Error('Sous-chemin invalide.');
const assets = new URL('./dist/', import.meta.url);

export const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const filename = pathname.startsWith(mount) ? pathname.slice(mount.length) || 'index.html' : '';
  const extension = filename.split('.').at(-1);
  if (!/^[\w-]+\.[a-z]+$/.test(filename) || !Object.hasOwn(contentTypes, extension) || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(404).end('Page introuvable');
    return;
  }
  try {
    const data = await readFile(new URL(filename, assets));
    response.writeHead(200, { 'Content-Type': contentTypes[extension], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end('Fichier indisponible');
  }
});

server.listen(port, '127.0.0.1', () => console.log(`Constraint Lab · http://127.0.0.1:${server.address().port}${mount}`));
