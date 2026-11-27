/**
 * STACURE MODULAR PORTFOLIO ASSEMBLER & VALIDATOR
 * Reads portfolio.manifest.json, validates uniqueness of every Layer and Section,
 * and builds index.html, css/stacure.css, js/stacure.js (plus mirrors in aa/).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function writeText(relPath, content) {
  const fullPath = path.join(ROOT_DIR, relPath);
  if (fs.existsSync(fullPath)) {
    try {
      if (fs.readFileSync(fullPath, 'utf8') === content) return;
    } catch {
      // Fall through and rewrite if reading fails
    }
  }
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
}

function validateManifest(manifest) {
  const layerIds = new Set();
  const layerTitles = new Set();
  const layerLabels = new Set();

  for (const layer of manifest.layers) {
    if (layerIds.has(layer.id)) throw new Error(`Duplicate layer id: ${layer.id}`);
    if (layerTitles.has(layer.title)) throw new Error(`Duplicate layer title: ${layer.title}`);
    if (layerLabels.has(layer.label)) throw new Error(`Duplicate layer label: ${layer.label}`);
    layerIds.add(layer.id);
    layerTitles.add(layer.title);
    layerLabels.add(layer.label);
  }

  const secIds = new Set();
  const secAnchors = new Set();
  const secTitles = new Set();
  const secLabels = new Set();

  for (const sec of manifest.sections) {
    if (!layerIds.has(sec.layerId)) {
      throw new Error(`Section "${sec.id}" references unknown layer "${sec.layerId}"`);
    }
    if (secIds.has(sec.id)) throw new Error(`Duplicate section id: ${sec.id}`);
    if (secAnchors.has(sec.anchor)) throw new Error(`Duplicate section anchor: ${sec.anchor}`);
    if (secTitles.has(sec.title)) throw new Error(`Duplicate section title: ${sec.title}`);
    if (secLabels.has(sec.label)) throw new Error(`Duplicate section label: ${sec.label}`);

    secIds.add(sec.id);
    secAnchors.add(sec.anchor);
    secTitles.add(sec.title);
    secLabels.add(sec.label);

    for (const file of ['section.html', 'section.css', 'section.js']) {
      const target = path.join(ROOT_DIR, sec.path, file);
      if (!fs.existsSync(target)) {
        throw new Error(`Missing module file: ${sec.path}/${file}`);
      }
    }
  }
}

function minifyCssSafely(cssText) {
  return cssText
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*\{\s*/g, '{')
    .replace(/\s*\}\s*/g, '}')
    .replace(/\s*;\s*/g, ';')
    .replace(/;\}/g, '}')
    .replace(/:\s+/g, ':')
    .replace(/,\s+/g, ',')
    .replace(/@media\s+\(/g, '@media(')
    .replace(/(^|[\s:,(-])0\.([0-9]+)/g, '$1.$2')
    .replace(/([\s:])0(?:px|em|rem)/g, '$10')
    .trim();
}

function transformEsmToScopedClosure(code, returnNames) {
  // Converts clean ES module `export function X` / `export const Y` into a lexical closure
  const cleaned = code
    .replace(/^\s*export\s+(const|let|var|function|async\s+function)\s+/gm, '$1 ')
    .trim();
  return `(() => {\n${cleaned}\nreturn { ${returnNames.join(', ')} };\n})()`;
}

export function buildPortfolio({ quiet = false } = {}) {
  const manifest = JSON.parse(readText('portfolio.manifest.json'));
  validateManifest(manifest);

  const layerMap = new Map(manifest.layers.map((l) => [l.id, l]));
  const activeSections = manifest.sections.filter((s) => s.enabled !== false);

  const headerSections = activeSections.filter((s) => s.layerId === 'layer-02-navigation');
  const contentSections = activeSections.filter((s) => s.layerId === 'layer-03-content');
  const overlaySections = activeSections.filter((s) => s.layerId === 'layer-04-overlays');
  const footerSections = activeSections.filter((s) => s.layerId === 'layer-05-footer');

  // Generate dynamic nav links synced strictly to enabled contentSections
  const navLinksHtml = contentSections
    .filter((s) => s.showInNav)
    .map((s) => {
      const countSup = s.navCount ? `<sup class="nav-count mono">(${s.navCount})</sup>` : '';
      return `        <li><a href="#${s.anchor}" class="nav-anchor">${s.navLabel || s.title}${countSup}</a></li>`;
    })
    .join('\n');

  const renderSectionHtml = (sec) => {
    let html = readText(`${sec.path}/section.html`).trim();
    if (sec.id === 'header') {
      html = html.replace(
        /<!-- \[NAV_LINKS_START\] -->[\s\S]*?<!-- \[NAV_LINKS_END\] -->/,
        `<!-- [NAV_LINKS_START] -->\n${navLinksHtml}\n        <!-- [NAV_LINKS_END] -->`
      );
    }
    return html;
  };

  const layer01 = layerMap.get('layer-01-foundations');
  const layer02 = layerMap.get('layer-02-navigation');
  const layer03 = layerMap.get('layer-03-content');
  const layer04 = layerMap.get('layer-04-overlays');
  const layer05 = layerMap.get('layer-05-footer');

  // -------------------------------------------------------------------------
  // 1. ASSEMBLE INDEX.HTML
  // -------------------------------------------------------------------------
  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>Abey Paul — Product Designer | Portfolio</title>

  <!-- SEO & Social Graph Meta Tags -->
  <meta name="description" content="Abey Paul — Product Designer with 3+ years of experience across UI/UX design, design systems, and digital product strategy for B2B SaaS and B2C platforms. Based in Bangalore, India." />
  <meta name="keywords" content="Abey Paul, Product Designer, UI/UX Designer, Design Systems, Figma, User Research, Antigravity CLI, Claude Code, SaaS Design" />
  <meta name="author" content="Abey Paul" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="https://stacure.com/" />

  <!-- Open Graph / Social Unfurls -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://stacure.com/" />
  <meta property="og:title" content="Abey Paul — Product Designer | Portfolio" />
  <meta property="og:description" content="End-to-end digital product experiences, scalable design systems, and AI-assisted prototypes." />
  <meta property="og:image" content="https://stacure.com/images/hero-bg.jpg" />
  <meta property="og:site_name" content="Abey Paul Portfolio" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="Abey Paul — Product Designer" />
  <meta name="twitter:description" content="End-to-end digital product experiences, scalable design systems, and AI-assisted prototypes." />
  <meta name="twitter:image" content="https://stacure.com/images/hero-bg.jpg" />

  <!-- Inline High-Res SVG Favicon -->
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%2323252A'/%3E%3Crect x='2' y='2' width='28' height='28' fill='none' stroke='%23A29C5D' stroke-width='1'/%3E%3Ctext x='16' y='21.5' font-family='sans-serif' font-weight='600' font-size='15' fill='%23F8F7EB' text-anchor='middle'%3EA%3C/text%3E%3C/svg%3E" />

  <!-- Fallback Web Fonts (Primary self-hosted BDO Grotesk, Libre Caslon Condensed, undefined medium load via @font-face) -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />

  <!-- Master Compiled Layer & Section Stylesheet -->
  <link rel="stylesheet" href="css/stacure.css" />

  <!-- JSON-LD Schema.org Structured Data -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Abey Paul",
    "jobTitle": "Product Designer",
    "description": "Product Designer with 3+ years of experience across UI/UX design, design systems, and digital product strategy for B2B SaaS and consumer platforms.",
    "url": "https://stacure.com/",
    "email": "mailto:Abeypaul13@gmail.com",
    "telephone": "+917306788491",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Bangalore",
      "addressRegion": "Karnataka",
      "addressCountry": "India"
    },
    "alumniOf": [
      { "@type": "CollegeOrUniversity", "name": "IIT Roorkee" },
      { "@type": "CollegeOrUniversity", "name": "Bangalore University" }
    ],
    "sameAs": [
      "https://www.linkedin.com/in/abeypaul",
      "https://github.com/abbibo"
    ],
    "knowsAbout": [
      "Product Design",
      "UI/UX Design",
      "Design Systems",
      "User Research & Usability Testing",
      "Human-Computer Interaction",
      "B2B SaaS Architecture",
      "Rapid MVP Prototyping (Antigravity CLI, Claude Code)",
      "AI Workflow Automation (n8n)"
    ]
  }
  </script>

  <!-- Anti-FOUC Instant Theme Evaluation Script (Defaults to Archival Warm Paper Light) -->
  <script>
    (function() {
      try {
        var preference = localStorage.getItem('stacure-theme') || 'light';
        var theme = preference;
        if (preference === 'system') {
          theme = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
        }
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.setAttribute('data-theme-preference', preference);
      } catch (e) {
        document.documentElement.setAttribute('data-theme', 'light');
        document.documentElement.setAttribute('data-theme-preference', 'light');
      }
    })();
  </script>
</head>
<body>
  <!-- ========================================================================= -->
  <!-- ${layer01.label} : ${layer01.title.toUpperCase()}                                       -->
  <!-- ========================================================================= -->
  <div class="scroll-progress-bar" id="scroll-progress" data-layer-id="${layer01.id}" aria-hidden="true"></div>
  <a href="#main-content" class="skip-link" data-layer-id="${layer01.id}">Skip to main content</a>

  <!-- ========================================================================= -->
  <!-- ${layer02.label} : ${layer02.title.toUpperCase()}                                       -->
  <!-- ========================================================================= -->
  ${headerSections.map(renderSectionHtml).join('\n\n  ')}

  <!-- ========================================================================= -->
  <!-- ${layer03.label} : ${layer03.title.toUpperCase()}                                     -->
  <!-- ========================================================================= -->
  <main
    id="main-content"
    class="arch-frame"
    data-layer-id="${layer03.id}"
    data-layer-title="${layer03.title}"
    data-layer-label="${layer03.label}"
  >
    ${contentSections.map(renderSectionHtml).join('\n\n    ')}
  </main>

  <!-- ========================================================================= -->
  <!-- ${layer04.label} : ${layer04.title.toUpperCase()}                                        -->
  <!-- ========================================================================= -->
  ${overlaySections.map(renderSectionHtml).join('\n\n  ')}

  <!-- ========================================================================= -->
  <!-- ${layer05.label} : ${layer05.title.toUpperCase()}                                                -->
  <!-- ========================================================================= -->
  ${footerSections.map(renderSectionHtml).join('\n\n  ')}

  <!-- Modular Runtime Orchestrator -->
  <script type="module" src="js/stacure.js"></script>
</body>
</html>
`;

  writeText('index.html', fullHtml);
  writeText('aa/index.html', fullHtml);

  // -------------------------------------------------------------------------
  // 2. ASSEMBLE CSS (LAYER TOKENS -> BASE PRIMITIVES -> ISOLATED SECTIONS)
  // -------------------------------------------------------------------------
  const cssParts = [
    `/* [L01:tokens] */\n` + minifyCssSafely(readText('layers/01-foundations/tokens.css')),
    `/* [L01:base] */\n` + minifyCssSafely(readText('layers/01-foundations/base.css')),
    ...activeSections.map((sec) => {
      const css = minifyCssSafely(readText(`${sec.path}/section.css`));
      return `/* [S:${sec.id}] */\n` + css;
    })
  ];

  const finalCss = cssParts.join('\n') + '\n';
  writeText('css/stacure.css', finalCss);
  writeText('aa/css/stacure.css', finalCss);
  writeText('aa/styles.css', finalCss);

  // -------------------------------------------------------------------------
  // 3. ASSEMBLE MODULAR ES6 RUNTIME (FOUNDATIONS + SECTION CONTROLLERS)
  // -------------------------------------------------------------------------
  const caseStudiesSeedJson = readText('data/case-studies.json').trim();
  writeText('aa/data/case-studies.json', caseStudiesSeedJson + '\n');
  writeText('aa/public/data/case-studies.json', caseStudiesSeedJson + '\n');

  const registryMod = transformEsmToScopedClosure(readText('layers/01-foundations/registry.js'), ['createPortfolioContext']);
  const themeMod = transformEsmToScopedClosure(readText('layers/01-foundations/theme.js'), ['initThemeEngine']);
  const audioMod = transformEsmToScopedClosure(readText('layers/01-foundations/audio.js'), ['initSoundSystem']);
  const cursorMod = transformEsmToScopedClosure(readText('layers/01-foundations/cursor.js'), ['initCustomCursor']);
  const motionMod = transformEsmToScopedClosure(readText('layers/01-foundations/motion.js'), ['initGlobalMotion']);
  const caseStudiesStoreMod = transformEsmToScopedClosure(readText('layers/01-foundations/caseStudiesStore.js'), ['initCaseStudiesStore']);
  const caseStudyStudioMod = transformEsmToScopedClosure(readText('layers/01-foundations/caseStudyStudio.js'), ['initCaseStudyStudio']);

  const sectionModulesJs = activeSections
    .map((sec) => {
      const safeVar = sec.id.replace(/[^a-zA-Z0-9_]/g, '_');
      const closure = transformEsmToScopedClosure(readText(`${sec.path}/section.js`), ['meta', 'mount']);
      return `  // [${sec.label}] ${sec.title}\n  const Section_${safeVar} = ${closure};`;
    })
    .join('\n\n');

  const mountStatementsJs = activeSections
    .map((sec) => {
      const safeVar = sec.id.replace(/[^a-zA-Z0-9_]/g, '_');
      return `    Section_${safeVar}.mount(document.getElementById('${sec.anchor}'), ctx);`;
    })
    .join('\n');

  const manifestSummary = JSON.stringify({
    layers: manifest.layers.map(({ id, title, label }) => ({ id, title, label })),
    sections: activeSections.map(({ id, anchor, layerId, title, label }) => ({ id, anchor, layerId, title, label }))
  });

  const finalJs = `/**
 * STACURE MODULAR ARCHITECTURE RUNTIME v4.0
 * Generated from portfolio.manifest.json — Layers & Isolated Section Controllers
 */

(function () {
  'use strict';

  /* =========================================================================
     LAYER 01: FOUNDATIONS (Registry, Theme, Web Audio, Cursor, Motion, Case Studies)
     ========================================================================= */
  const RegistryModule = ${registryMod};
  const ThemeModule = ${themeMod};
  const AudioModule = ${audioMod};
  const CursorModule = ${cursorMod};
  const MotionModule = ${motionMod};
  const CaseStudiesStoreModule = ${caseStudiesStoreMod};
  const CaseStudyStudioModule = ${caseStudyStudioMod};
  const CASE_STUDIES_SEED = ${caseStudiesSeedJson};

  /* =========================================================================
     LAYERS 02-05: ISOLATED SELF-CONTAINED SECTION CONTROLLERS
     ========================================================================= */
${sectionModulesJs}

  /* =========================================================================
     BOOT ORCHESTRATOR
     ========================================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    const ctx = RegistryModule.createPortfolioContext();
    ctx.manifest = ${manifestSummary};
    ctx.audio = AudioModule.initSoundSystem();
    ctx.theme = ThemeModule.initThemeEngine(ctx);
    ctx.cursor = CursorModule.initCustomCursor(ctx.audio);
    ctx.caseStudies = CaseStudiesStoreModule.initCaseStudiesStore(ctx, CASE_STUDIES_SEED);
    ctx.createStudio = CaseStudyStudioModule.initCaseStudyStudio;
    MotionModule.initGlobalMotion();

    // Mount all enabled section controllers independently
${mountStatementsJs}

    // Expose read-only architecture inspector for debugging & editing
    window.StacureArchitecture = {
      layers: ctx.manifest.layers,
      sections: ctx.inspect(),
      getSection: (id) => document.querySelector(\`[data-section-id="\${id}"]\`),
      events: ctx.events,
      caseStudies: ctx.caseStudies
    };
  });
})();
`;

  writeText('js/stacure.js', finalJs);
  writeText('aa/js/stacure.js', finalJs);

  const vendorThreePath = 'layers/01-foundations/vendor/three-critters-deps.mjs';
  if (fs.existsSync(path.join(ROOT_DIR, vendorThreePath))) {
    const vendorThree = readText(vendorThreePath);
    writeText('js/three-critters-deps.mjs', vendorThree);
    writeText('aa/js/three-critters-deps.mjs', vendorThree);
  }

  if (!quiet) {
    console.log(`[Stacure Builder] Validated ${manifest.layers.length} layers and ${activeSections.length}/${manifest.sections.length} active sections.`);
    console.log(`[Stacure Builder] Built HTML (${(fullHtml.length / 1024).toFixed(2)} KB), CSS (${(finalCss.length / 1024).toFixed(2)} KB), JS (${(finalJs.length / 1024).toFixed(2)} KB).`);
  }

  return { fullHtml, finalCss, finalJs, manifest };
}

// Run directly if executed as CLI script
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  buildPortfolio();
}
