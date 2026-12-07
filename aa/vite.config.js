import { defineConfig } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPortfolio } from '../scripts/build-portfolio.mjs';
import { createCmsMiddleware } from '../scripts/cms-api.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function stacureModularPlugin() {
  let internalWriteUntil = 0;
  const markInternalWrite = (ms = 2500) => {
    internalWriteUntil = Math.max(internalWriteUntil, Date.now() + ms);
  };

  return {
    name: 'stacure-modular-architecture',
    buildStart() {
      return buildPortfolio({ quiet: false });
    },
    configureServer(server) {
      const watchTargets = [
        path.join(rootDir, 'portfolio.manifest.json'),
        path.join(rootDir, 'layers'),
        path.join(rootDir, 'sections'),
        path.join(rootDir, 'case-studies'),
        path.join(rootDir, 'data', 'case-studies.json')
      ];
      server.watcher.add(watchTargets);

      let rebuildTimer = null;
      server.watcher.on('change', (changedPath) => {
        // Never force a disruptive browser full-reload while CMS API is saving/uploading
        if (Date.now() < internalWriteUntil) return;

        const rel = path.relative(rootDir, path.resolve(changedPath));
        const isCmsInternal =
          rel.startsWith(`data${path.sep}cms${path.sep}`) ||
          rel.startsWith(`images${path.sep}uploads${path.sep}`) ||
          rel.startsWith(`documents${path.sep}`);

        if (isCmsInternal) return;

        const isSourceFile =
          rel.startsWith(`layers${path.sep}`) ||
          rel.startsWith(`sections${path.sep}`) ||
          rel.startsWith(`case-studies${path.sep}`) ||
          rel === `data${path.sep}case-studies.json` ||
          rel === 'portfolio.manifest.json';

        if (!isSourceFile) return;

        clearTimeout(rebuildTimer);
        rebuildTimer = setTimeout(async () => {
          markInternalWrite(1500);
          await buildPortfolio({ quiet: false });
          server.ws.send({ type: 'full-reload' });
        }, 120);
      });

      const cmsMiddleware = createCmsMiddleware({
        onBeforeDiskWrite: () => markInternalWrite(3000),
        onRebuildPortfolio: async () => {
          markInternalWrite(3000);
          await buildPortfolio({ quiet: true });
        }
      });

      server.middlewares.use(cmsMiddleware);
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
