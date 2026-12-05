// Máy chủ static tối giản, không dependency. `npm run dev` -> http://localhost:4173
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const PORT = Number(process.env.PORT) || 4173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const cleaned = normalize(decoded).replace(/^([.][.][/\\])+/, '');
  return join(ROOT, cleaned);
}

const server = createServer(async (req, res) => {
  try {
    let path = safePath(req.url || '/');

    // Alias cho truy cập trực tiếp từng chế độ qua đường dẫn.
    const aliases = {
      '/dev': '/index.html',
      '/developer': '/index.html',
      '/roam': '/roameller.html',
      '/roameller': '/roameller.html',
      '/khong-o-nha': '/roameller.html',
      '/cien-khong-o-nha': '/roameller.html'
    };
    const rawPath = (req.url || '/').split('?')[0].replace(/\/+$/, '') || '/';
    if (aliases[rawPath]) path = join(ROOT, aliases[rawPath]);

    let info = await stat(path).catch(() => null);
    if (info && info.isDirectory()) {
      path = join(path, 'index.html');
      info = await stat(path).catch(() => null);
    }
    if (!info) {
      // Fallback SPA: trả index.html cho đường dẫn không phải file (khi không khớp alias).
      if (!extname(path)) {
        path = join(ROOT, 'index.html');
        info = await stat(path).catch(() => null);
      }
    }
    if (!info) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': MIME[extname(path).toLowerCase()] || 'application/octet-stream' });
    res.end(body);
  } catch (err) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('500 ' + err.message);
  }
});

server.listen(PORT, () => {
  console.log(`Cien portfolio → http://localhost:${PORT}`);
  console.log(`  Developer : http://localhost:${PORT}/            (alias /dev)`);
  console.log(`  Roameller : http://localhost:${PORT}/roameller   (alias /roam, /khong-o-nha)`);
});
