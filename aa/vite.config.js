import { defineConfig } from 'vite';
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
        path.join(rootDir, 'layers'),
        path.join(rootDir, 'sections')
      ];
      server.watcher.add(watchTargets);
      server.watcher.on('change', (changedPath) => {
        if (
          changedPath.includes(`${path.sep}layers${path.sep}`) ||
          changedPath.includes(`${path.sep}sections${path.sep}`) ||
          changedPath.endsWith('portfolio.manifest.json')
        ) {
          buildPortfolio({ quiet: false });
          server.ws.send({ type: 'full-reload' });
        }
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
