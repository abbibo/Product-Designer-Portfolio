/**
 * STANDALONE LOCAL CMS & STATIC DEV SERVER (Zero external dependencies)
 * Serves the root portfolio (`index.html`, `images/`, `documents/`, `data/`, `css/`, `js/`)
 * with full `/__api/cms/*` disk persistence, asset upload, and auto-rebuild.
 * Usage: `node scripts/dev-server.mjs`
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR } from './cms-core.mjs';
import { createCmsMiddleware } from './cms-api.mjs';
import { buildPortfolio } from './build-portfolio.mjs';

const PORT = Number(process.env.PORT) || 3030;

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

await buildPortfolio({ quiet: false });

const cmsHandler = createCmsMiddleware({
  onRebuildPortfolio: () => buildPortfolio({ quiet: true })
});

const server = http.createServer((req, res) => {
  cmsHandler(req, res, () => {
    const urlObj = new URL(req.url || '/', `http://localhost:${PORT}`);
    let reqPath = decodeURIComponent(urlObj.pathname);
    if (reqPath === '/') reqPath = '/index.html';

    const resolved = path.resolve(ROOT_DIR, reqPath.replace(/^\/+/, ''));
    if (!resolved.startsWith(ROOT_DIR + path.sep) && resolved !== path.join(ROOT_DIR, 'index.html')) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', CONTENT_TYPES[ext] || 'application/octet-stream');
    fs.createReadStream(resolved).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`[Stacure CMS Server] Serving ${ROOT_DIR} at http://localhost:${PORT}`);
});
