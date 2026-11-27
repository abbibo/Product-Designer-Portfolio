import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPortfolio } from '../scripts/build-portfolio.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function stacureModularPlugin() {
  return {
    name: 'stacure-modular-architecture',
    buildStart() {
      buildPortfolio({ quiet: false });
    },
    configureServer(server) {
      const watchTargets = [
        path.join(rootDir, 'portfolio.manifest.json'),
        path.join(rootDir, 'data'),
        path.join(rootDir, 'layers'),
        path.join(rootDir, 'sections')
      ];
      server.watcher.add(watchTargets);
      let rebuildTimer = null;
      server.watcher.on('change', (changedPath) => {
        const rel = path.relative(rootDir, path.resolve(changedPath));
        const isSourceFile =
          rel.startsWith(`layers${path.sep}`) ||
          rel.startsWith(`sections${path.sep}`) ||
          rel.startsWith(`data${path.sep}`) ||
          rel === 'portfolio.manifest.json';

        if (!isSourceFile) return;

        clearTimeout(rebuildTimer);
        rebuildTimer = setTimeout(() => {
          buildPortfolio({ quiet: false });
          server.ws.send({ type: 'full-reload' });
        }, 120);
      });

      // Local Dev No-Code Save Endpoint: writes data/case-studies.json directly on disk
      server.middlewares.use('/__api/case-studies', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let body = '';
        req.on('data', (chunk) => { body += chunk; });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (!Array.isArray(parsed?.caseStudies)) {
              res.statusCode = 400;
              res.end(JSON.stringify({ savedToDisk: false, error: 'Invalid caseStudies payload' }));
              return;
            }
            const target = path.join(rootDir, 'data', 'case-studies.json');
            fs.writeFileSync(target, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
            buildPortfolio({ quiet: true });
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ savedToDisk: true, count: parsed.caseStudies.length }));
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ savedToDisk: false, error: err.message }));
          }
        });
      });
    }
  };
}

export default defineConfig({
  plugins: [stacureModularPlugin()],
  server: {
    port: 3000,
    open: true
  }
});
