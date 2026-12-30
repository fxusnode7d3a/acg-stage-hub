import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);

const PUBLIC_DIR = path.join(__dirname, 'public');
const MMD_DIR = path.join(__dirname, 'dist', 'mmd');
const AIRI_DIR = path.join(__dirname, 'dist', 'airi');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.vrm': 'application/octet-stream',
  '.vrma': 'application/octet-stream',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.pmx': 'application/octet-stream',
  '.pmd': 'application/octet-stream',
  '.vmd': 'application/octet-stream',
  '.moc3': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function sendFile(res, filePath, isHtml = false) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = isHtml
    ? 'no-cache, must-revalidate'
    : 'public, max-age=31536000, immutable';
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    'X-Content-Type-Options': 'nosniff',
  });
  fs.createReadStream(filePath).pipe(res);
}

function serveStaticDir(reqUrl, res, baseDir, prefix, spaFallback = true) {
  let relPath = reqUrl.pathname.slice(prefix.length);
  if (!relPath || relPath === '/') relPath = '/index.html';
  try {
    relPath = decodeURIComponent(relPath);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return true;
  }
  const normalized = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '');
  let candidate = path.join(baseDir, normalized);
  if (!candidate.startsWith(baseDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return true;
  }
  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    candidate = path.join(candidate, 'index.html');
  }
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    sendFile(res, candidate, candidate.endsWith('.html'));
    return true;
  }
  if (fs.existsSync(candidate + '.html')) {
    sendFile(res, candidate + '.html', true);
    return true;
  }
  if (spaFallback && fs.existsSync(path.join(baseDir, 'index.html'))) {
    sendFile(res, path.join(baseDir, 'index.html'), true);
    return true;
  }
  return false;
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const p = reqUrl.pathname;

  if (p === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: true,
      service: 'acg-stage',
      mmdReady: fs.existsSync(path.join(MMD_DIR, 'index.html')),
      airiReady: fs.existsSync(path.join(AIRI_DIR, 'index.html')),
    }));
    return;
  }

  if (p === '/mmd') {
    res.writeHead(302, { Location: '/mmd/' });
    res.end();
    return;
  }
  if (p === '/airi') {
    res.writeHead(302, { Location: '/airi/' });
    res.end();
    return;
  }

  if (p.startsWith('/mmd/')) {
    if (serveStaticDir(reqUrl, res, MMD_DIR, '/mmd', true)) return;
  }

  if (p.startsWith('/airi/')) {
    if (serveStaticDir(reqUrl, res, AIRI_DIR, '/airi', true)) return;
  }

  if (serveStaticDir(reqUrl, res, PUBLIC_DIR, '', false)) return;

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[acg-stage-hub] listening on http://0.0.0.0:${PORT}`);
});
