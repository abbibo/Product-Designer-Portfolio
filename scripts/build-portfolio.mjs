/**
 * STACURE MODULAR PORTFOLIO ASSEMBLER & VALIDATOR
 * Reads portfolio.manifest.json + isolated case-studies/<id>/ modules,
 * validates Layers, Sections, and per-study CSS isolation boundaries,
 * renders SSR #work cards via isomorphic cardRenderer, emits lean summary seeds
 * for lazy runtime hydration, and compiles index.html, css/stacure.css, js/stacure.js (+ mirrors in aa/).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCmsValidator } from '../layers/01-foundations/cmsValidator.js';
import { createCaseStudyModuleRegistry } from '../layers/01-foundations/caseStudyModules.js';
import { createCaseStudyCardRenderer } from '../layers/01-foundations/caseStudyCardRenderer.js';
import {
  ROOT_DIR,
  CMS_PATHS,
  ensureMigrated,
  compileCaseStudiesJson,
  discoverCaseStudyModules,
  loadFullCmsState,
  syncAssetsToAa,
  extractStudyAssetRefs,
  toPosix
} from './cms-core.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const validator = createCmsValidator();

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

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

function stripCssCommentsPreservingStrings(cssText) {
  let out = '';
  let quote = null;
  for (let i = 0; i < cssText.length; i++) {
    const ch = cssText[i];
    const next = cssText[i + 1];
    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < cssText.length) {
        out += next;
        i++;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < cssText.length && !(cssText[i] === '*' && cssText[i + 1] === '/')) {
        i++;
      }
      i++; // Skip closing '/'
      out += ' ';
      continue;
    }
    out += ch;
  }
  return out;
}

function splitTopLevelSelectors(selectorList) {
  const parts = [];
  let buf = '';
  let parenDepth = 0;
  let bracketDepth = 0;
  let quote = null;

  for (let i = 0; i < selectorList.length; i++) {
    const ch = selectorList[i];
    if (quote) {
      buf += ch;
      if (ch === '\\' && i + 1 < selectorList.length) {
        buf += selectorList[++i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
      continue;
    }
    if (ch === '(') parenDepth++;
    else if (ch === ')' && parenDepth > 0) parenDepth--;
    else if (ch === '[') bracketDepth++;
    else if (ch === ']' && bracketDepth > 0) bracketDepth--;
    else if (ch === ',' && parenDepth === 0 && bracketDepth === 0) {
      if (buf.trim()) parts.push(buf.trim());
      buf = '';
      continue;
    }
    buf += ch;
  }
  if (buf.trim()) parts.push(buf.trim());
  return parts;
}

function hasStudyScopeSelector(sel, studyId) {
  const scopeRe = /\[data-case-(?:study|id)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s\]]+))\]/g;
  let m;
  while ((m = scopeRe.exec(sel)) !== null) {
    const matchedId = m[1] ?? m[2] ?? m[3];
    if (matchedId === studyId) return true;
  }
  return false;
}

/**
 * Enforces strict CSS isolation for per-case-study stylesheets (`case-studies/<id>/study.css`):
 * - Every top-level selector (including inside @media/@supports/@container/@layer) must scope to
 *   `[data-case-study="<id>"]` or `[data-case-id="<id>"]`.
 * - Zero cross-study selectors (`[data-case-study="<other>"]` or `[data-case-id="<other>"]`).
 * - Any `@keyframes` name must start with `<id>-`.
 * - Disallows `@import` or arbitrary global at-rules.
 */
export function validateCaseStudyCss(studyId, cssText) {
  const cleaned = stripCssCommentsPreservingStrings(String(cssText || ''));

  const crossRefRe = /\[data-case-(?:study|id)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s\]]+))\]/g;
  let crossMatch;
  while ((crossMatch = crossRefRe.exec(cleaned)) !== null) {
    const referencedId = crossMatch[1] ?? crossMatch[2] ?? crossMatch[3];
    if (referencedId && referencedId !== studyId) {
      throw new Error(
        `[Stacure Builder] CSS isolation violation in case-studies/${studyId}/study.css: references another case study "${referencedId}".`
      );
    }
  }

  function validateBlock(blockCss) {
    let i = 0;
    const len = blockCss.length;

    while (i < len) {
      while (i < len && /\s/.test(blockCss[i])) i++;
      if (i >= len) break;

      let prelude = '';
      let quote = null;
      let parenDepth = 0;
      let bracketDepth = 0;
      let foundOpen = false;
      let foundSemi = false;

      while (i < len) {
        const ch = blockCss[i];
        if (quote) {
          prelude += ch;
          if (ch === '\\' && i + 1 < len) prelude += blockCss[++i];
          else if (ch === quote) quote = null;
          i++;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          prelude += ch;
          i++;
          continue;
        }
        if (ch === '(') parenDepth++;
        else if (ch === ')' && parenDepth > 0) parenDepth--;
        else if (ch === '[') bracketDepth++;
        else if (ch === ']' && bracketDepth > 0) bracketDepth--;
        else if (ch === '{' && parenDepth === 0 && bracketDepth === 0) {
          i++;
          foundOpen = true;
          break;
        } else if (ch === ';' && parenDepth === 0 && bracketDepth === 0) {
          i++;
          foundSemi = true;
          break;
        }
        prelude += ch;
        i++;
      }

      const header = prelude.trim();
      if (foundSemi) {
        if (/^@import\b/i.test(header)) {
          throw new Error(
            `[Stacure Builder] Disallowed @import in case-studies/${studyId}/study.css.`
          );
        }
        continue;
      }

      if (!foundOpen) {
        if (header) {
          throw new Error(
            `[Stacure Builder] Malformed CSS prelude "${header}" in case-studies/${studyId}/study.css.`
          );
        }
        break;
      }

      // Read balanced block body `{ ... }`
      const bodyStart = i;
      let depth = 1;
      quote = null;
      while (i < len && depth > 0) {
        const ch = blockCss[i];
        if (quote) {
          if (ch === '\\' && i + 1 < len) i++;
          else if (ch === quote) quote = null;
        } else if (ch === '"' || ch === "'") {
          quote = ch;
        } else if (ch === '{') {
          depth++;
        } else if (ch === '}') {
          depth--;
        }
        i++;
      }
      if (depth !== 0) {
        throw new Error(
          `[Stacure Builder] Unclosed CSS block "${header}" in case-studies/${studyId}/study.css.`
        );
      }
      const bodyCss = blockCss.slice(bodyStart, i - 1);

      if (/^@(?:-\w+-)?keyframes\b/i.test(header)) {
        const kfMatch = header.match(/^@(?:-\w+-)?keyframes\s+["']?([^\s"'{}]+)/i);
        const kfName = kfMatch?.[1] || '';
        if (!kfName.startsWith(`${studyId}-`)) {
          throw new Error(
            `[Stacure Builder] @keyframes "${kfName}" in case-studies/${studyId}/study.css must be prefixed with "${studyId}-".`
          );
        }
        continue;
      }

      if (/^@(?:media|supports|container|layer)\b/i.test(header)) {
        validateBlock(bodyCss);
        continue;
      }

      if (header.startsWith('@')) {
        throw new Error(
          `[Stacure Builder] Disallowed at-rule "${header}" in case-studies/${studyId}/study.css.`
        );
      }

      const selectors = splitTopLevelSelectors(header);
      if (selectors.length === 0) {
        throw new Error(
          `[Stacure Builder] Empty CSS selector in case-studies/${studyId}/study.css.`
        );
      }
      for (const sel of selectors) {
        if (!hasStudyScopeSelector(sel, studyId)) {
          throw new Error(
            `[Stacure Builder] Unscoped selector "${sel}" in case-studies/${studyId}/study.css. Scope all top-level selectors with [data-case-study="${studyId}"] or [data-case-id="${studyId}"].`
          );
        }
      }
    }
  }

  validateBlock(cleaned);
  return true;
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

function transformEsmToScopedClosure(code, returnNames, label = 'module') {
  if (/^\s*import\s+/m.test(code)) {
    throw new Error(
      `[Stacure Builder] Browser module "${label}" contains a static top-level "import" statement; pass dependencies through ctx instead.`
    );
  }
  const cleaned = code
    .replace(/^\s*export\s+(const|let|var|function|async\s+function)\s+/gm, '$1 ')
    .trim();
  const returnEntries = returnNames.map(
    (name) => `${name}: typeof ${name} !== 'undefined' ? ${name} : undefined`
  );
  return `(() => {\n${cleaned}\nreturn { ${returnEntries.join(', ')} };\n})()`;
}

function buildAssetRegistryHtml(cmsState, existingImageSet) {
  const referencedPaths = new Set();
  for (const study of cmsState.studies || []) {
    for (const ref of extractStudyAssetRefs(study)) {
      if (ref.kind === 'image') {
        referencedPaths.add(toPosix(ref.url.replace(/^\.\//, '')));
      }
    }
  }

  const registryPaths = [];
  const seen = new Set();
  for (const asset of cmsState.assets || []) {
    if (asset.kind !== 'image' || asset.existsOnDisk === false) continue;
    if (!existingImageSet.has(asset.path)) continue;
    // Include all uploaded/case-study/cdn/referenced non-variant images so Vite bundles them safely
    const include = referencedPaths.has(asset.path) || asset.uploaded || (!asset.isResponsiveVariant && !asset.path.startsWith('images/life/'));
    if (!include || seen.has(asset.path)) continue;
    seen.add(asset.path);
    registryPaths.push(asset.path);
  }

  return registryPaths
    .map((p) => `    <img data-asset-key="${escHtml(p)}" src="${escHtml(p)}" alt="" />`)
    .join('\n');
}

export async function buildPortfolio({ quiet = false } = {}) {
  ensureMigrated();
  compileCaseStudiesJson();
  const cmsState = loadFullCmsState();
  syncAssetsToAa();

  const existingImageSet = new Set(
    (cmsState.assets || [])
      .filter((a) => a.kind === 'image' && a.existsOnDisk !== false)
      .map((a) => a.path)
  );

  const publishedStudies = (cmsState.studies || []).filter((s) => s.status !== 'draft');
  const activeGalleryStudies = publishedStudies.length > 0 ? publishedStudies : (cmsState.studies || []);
  const workCountStr = String(activeGalleryStudies.length).padStart(2, '0');

  const manifest = JSON.parse(readText('portfolio.manifest.json'));
  validateManifest(manifest);

  // Discover, validate & load all isolated case-studies/<id>/ modules in order
  const moduleById = discoverCaseStudyModules();
  const orderedModuleIds = [];
  const seenModIds = new Set();

  for (const study of cmsState.studies || []) {
    if (!moduleById.has(study.id)) {
      throw new Error(`Missing isolated case-study module folder: case-studies/${study.id}/`);
    }
    orderedModuleIds.push(study.id);
    seenModIds.add(study.id);
  }
  for (const m of moduleById.values()) {
    if (!seenModIds.has(m.id)) {
      orderedModuleIds.push(m.id);
      seenModIds.add(m.id);
    }
  }

  const orderedModules = orderedModuleIds.map((id) => moduleById.get(id)).filter(Boolean);
  const ssrModuleRegistry = createCaseStudyModuleRegistry({});
  const studyModulesMeta = [];

  for (const mod of orderedModules) {
    if (!mod.hasCss || !fs.existsSync(mod.cssPath)) {
      throw new Error(`Missing study CSS file: case-studies/${mod.id}/study.css`);
    }
    if (!mod.hasJs || !fs.existsSync(mod.jsPath)) {
      throw new Error(`Missing study controller file: case-studies/${mod.id}/study.js`);
    }
    const rawCss = fs.readFileSync(mod.cssPath, 'utf8');
    validateCaseStudyCss(mod.id, rawCss);

    const jsStat = fs.statSync(mod.jsPath);
    const modUrl = `${pathToFileURL(mod.jsPath).href}?t=${Math.trunc(jsStat.mtimeMs)}`;
    const importedMod = await import(modUrl);
    ssrModuleRegistry.register(importedMod);

    studyModulesMeta.push({
      mod,
      rawCss,
      rawJs: fs.readFileSync(mod.jsPath, 'utf8')
    });
  }

  const cardRenderer = createCaseStudyCardRenderer();

  const layerMap = new Map(manifest.layers.map((l) => [l.id, l]));
  const activeSections = manifest.sections.filter((s) => s.enabled !== false);

  const headerSections = activeSections.filter((s) => s.layerId === 'layer-02-navigation');
  const contentSections = activeSections.filter((s) => s.layerId === 'layer-03-content');
  const overlaySections = activeSections.filter((s) => s.layerId === 'layer-04-overlays');
  const footerSections = activeSections.filter((s) => s.layerId === 'layer-05-footer');

  // Generate dynamic nav links synced strictly to enabled contentSections & live published case study count
  const navLinksHtml = contentSections
    .filter((s) => s.showInNav)
    .map((s) => {
      const effectiveCount = s.id === 'projects' ? workCountStr : s.navCount;
      const countSup = effectiveCount ? `<sup class="nav-count mono">(${effectiveCount})</sup>` : '';
      return `        <li><a href="#${s.anchor}" class="nav-anchor">${s.navLabel || s.title}${countSup}</a></li>`;
    })
    .join('\n');

  const dotsHtml = cardRenderer.renderStepDotsHtml(activeGalleryStudies, 0);
  const counterHtml = cardRenderer.renderCounterHtml(activeGalleryStudies, 0);
  const cardsHtml = cardRenderer.renderProjectsCardsHtml(activeGalleryStudies, {
    existingImageSet,
    getModule: (id) => ssrModuleRegistry.get(id),
    getHud: (hudType) => ssrModuleRegistry.getHud(hudType),
    activeIdx: 0
  });
  const assetRegistryHtml = buildAssetRegistryHtml(cmsState, existingImageSet);

  const renderSectionHtml = (sec) => {
    let html = readText(`${sec.path}/section.html`).trim();
    if (sec.id === 'header') {
      html = html.replace(
        /<!-- \[NAV_LINKS_START\] -->[\s\S]*?<!-- \[NAV_LINKS_END\] -->/,
        `<!-- [NAV_LINKS_START] -->\n${navLinksHtml}\n        <!-- [NAV_LINKS_END] -->`
      );
    } else if (sec.id === 'projects') {
      html = html
        .replace(
          /<!-- \[PROJECTS_STEP_DOTS_START\] -->[\s\S]*?<!-- \[PROJECTS_STEP_DOTS_END\] -->/,
          `<!-- [PROJECTS_STEP_DOTS_START] -->\n${dotsHtml}\n                <!-- [PROJECTS_STEP_DOTS_END] -->`
        )
        .replace(
          /<!-- \[PROJECTS_COUNTER_START\] -->[\s\S]*?<!-- \[PROJECTS_COUNTER_END\] -->/,
          `<!-- [PROJECTS_COUNTER_START] -->\n${counterHtml}\n                <!-- [PROJECTS_COUNTER_END] -->`
        )
        .replace(
          /<!-- \[PROJECTS_CARDS_START\] -->[\s\S]*?<!-- \[PROJECTS_CARDS_END\] -->/,
          `<!-- [PROJECTS_CARDS_START] -->\n${cardsHtml}\n            <!-- [PROJECTS_CARDS_END] -->`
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

  <!-- Microsoft Clarity -->
  <script type="text/javascript">
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "zrd6uw3u75");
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

  <!-- Vite Build Asset Registry for Lazy Case Study & Dynamic Media Resolution -->
  <template id="stacure-asset-registry" hidden>
    <!-- [ASSET_REGISTRY_START] -->
${assetRegistryHtml}
    <!-- [ASSET_REGISTRY_END] -->
  </template>

  <!-- Modular Runtime Orchestrator -->
  <script type="module" src="js/stacure.js"></script>
</body>
</html>
`;

  writeText('index.html', fullHtml);
  writeText('aa/index.html', fullHtml);

  // -------------------------------------------------------------------------
  // 2. ASSEMBLE CSS (LAYER TOKENS -> BASE PRIMITIVES -> SECTIONS -> ISOLATED STUDIES)
  // -------------------------------------------------------------------------
  const cssParts = [
    `/* [L01:tokens] */\n` + minifyCssSafely(readText('layers/01-foundations/tokens.css')),
    `/* [L01:base] */\n` + minifyCssSafely(readText('layers/01-foundations/base.css')),
    ...activeSections.map((sec) => {
      const css = minifyCssSafely(readText(`${sec.path}/section.css`));
      return `/* [S:${sec.id}] */\n` + css;
    }),
    ...studyModulesMeta
      .map(({ mod, rawCss }) => {
        const minCss = minifyCssSafely(rawCss);
        return minCss ? `/* [CS:${mod.id}] */\n` + minCss : '';
      })
      .filter(Boolean)
  ];

  const finalCss = cssParts.join('\n') + '\n';
  writeText('css/stacure.css', finalCss);
  writeText('aa/css/stacure.css', finalCss);
  writeText('aa/styles.css', finalCss);

  // -------------------------------------------------------------------------
  // 3. ASSEMBLE MODULAR ES6 RUNTIME (FOUNDATIONS + CASE STUDIES + SECTIONS)
  // -------------------------------------------------------------------------
  const caseStudiesSeedJson = readText('data/case-studies.json').trim();
  writeText('aa/data/case-studies.json', caseStudiesSeedJson + '\n');
  writeText('aa/public/data/case-studies.json', caseStudiesSeedJson + '\n');

  const caseStudiesSummarySeedJson = JSON.stringify({
    version: cmsState.version || '1.0.0',
    caseStudies: (cmsState.studies || []).map((s) => validator.extractStudySummary(s))
  });

  const cmsBootstrapSeed = JSON.stringify({
    version: cmsState.version,
    seedHash: cmsState.seedHash,
    studyHashes: cmsState.studyHashes || {},
    updatedAt: cmsState.updatedAt,
    index: cmsState.index,
    assets: cmsState.assets,
    missingReferences: cmsState.missingReferences
  });

  const registryMod = transformEsmToScopedClosure(readText('layers/01-foundations/registry.js'), ['createPortfolioContext'], 'registry.js');
  const themeMod = transformEsmToScopedClosure(readText('layers/01-foundations/theme.js'), ['initThemeEngine'], 'theme.js');
  const audioMod = transformEsmToScopedClosure(readText('layers/01-foundations/audio.js'), ['initSoundSystem'], 'audio.js');
  const cursorMod = transformEsmToScopedClosure(readText('layers/01-foundations/cursor.js'), ['initCustomCursor'], 'cursor.js');
  const motionMod = transformEsmToScopedClosure(readText('layers/01-foundations/motion.js'), ['initGlobalMotion'], 'motion.js');
  const cmsStorageMod = transformEsmToScopedClosure(readText('layers/01-foundations/cmsStorage.js'), ['createCmsStorage'], 'cmsStorage.js');
  const cmsValidatorMod = transformEsmToScopedClosure(readText('layers/01-foundations/cmsValidator.js'), ['createCmsValidator'], 'cmsValidator.js');
  const caseStudyModulesMod = transformEsmToScopedClosure(readText('layers/01-foundations/caseStudyModules.js'), ['createCaseStudyModuleRegistry'], 'caseStudyModules.js');
  const caseStudyCardRendererMod = transformEsmToScopedClosure(readText('layers/01-foundations/caseStudyCardRenderer.js'), ['createCaseStudyCardRenderer'], 'caseStudyCardRenderer.js');
  const caseStudyReaderRendererMod = transformEsmToScopedClosure(readText('layers/01-foundations/caseStudyReaderRenderer.js'), ['createCaseStudyRenderer'], 'caseStudyReaderRenderer.js');
  const caseStudiesStoreMod = transformEsmToScopedClosure(readText('layers/01-foundations/caseStudiesStore.js'), ['initCaseStudiesStore'], 'caseStudiesStore.js');
  const caseStudyStudioMod = transformEsmToScopedClosure(readText('layers/01-foundations/caseStudyStudio.js'), ['initCaseStudyStudio'], 'caseStudyStudio.js');

  const studyReturnNames = [
    'meta',
    'presentation',
    'renderCardControls',
    'renderCardOverlay',
    'mountCard',
    'mountReader',
    'customHeroLayouts',
    'customBlocks',
    'cardHuds'
  ];

  const studyModulesJs = studyModulesMeta
    .map(({ mod, rawJs }) => {
      const safeVar = mod.id.replace(/[^a-zA-Z0-9_]/g, '_');
      const closure = transformEsmToScopedClosure(rawJs, studyReturnNames, `case-studies/${mod.id}/study.js`);
      return `  // [CASE STUDY: ${mod.id}]\n  const CaseStudy_${safeVar} = ${closure};`;
    })
    .join('\n\n');

  const registerCaseStudyStatementsJs = studyModulesMeta
    .map(({ mod }) => {
      const safeVar = mod.id.replace(/[^a-zA-Z0-9_]/g, '_');
      return `    ctx.caseStudyModules.register(CaseStudy_${safeVar});`;
    })
    .join('\n');

  const sectionModulesJs = activeSections
    .map((sec) => {
      const safeVar = sec.id.replace(/[^a-zA-Z0-9_]/g, '_');
      const closure = transformEsmToScopedClosure(readText(`${sec.path}/section.js`), ['meta', 'mount'], `${sec.path}/section.js`);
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
    sections: activeSections.map(({ id, anchor, layerId, title, label }) => ({ id, anchor, layerId, title, label })),
    caseStudies: orderedModules.map((m) => ({ id: m.id }))
  });

  const finalJs = `/**
 * STACURE MODULAR ARCHITECTURE RUNTIME v5.0
 * Generated from portfolio.manifest.json + isolated case-studies/<id>/ modules
 */

(function () {
  'use strict';

  /* =========================================================================
     LAYER 01: FOUNDATIONS (Registry, Theme, Audio, Cursor, Motion, Renderers, CMS)
     ========================================================================= */
  const RegistryModule = ${registryMod};
  const ThemeModule = ${themeMod};
  const AudioModule = ${audioMod};
  const CursorModule = ${cursorMod};
  const MotionModule = ${motionMod};
  const CmsStorageModule = ${cmsStorageMod};
  const CmsValidatorModule = ${cmsValidatorMod};
  const CaseStudyModulesModule = ${caseStudyModulesMod};
  const CaseStudyCardRendererModule = ${caseStudyCardRendererMod};
  const CaseStudyReaderRendererModule = ${caseStudyReaderRendererMod};
  const CaseStudiesStoreModule = ${caseStudiesStoreMod};
  const CaseStudyStudioModule = ${caseStudyStudioMod};
  const CASE_STUDIES_SEED = ${caseStudiesSummarySeedJson};
  const CMS_BOOTSTRAP_SEED = ${cmsBootstrapSeed};

  /* =========================================================================
     ISOLATED CASE STUDY MODULES (case-studies/<id>/study.js)
     ========================================================================= */
${studyModulesJs}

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
    ctx.cmsValidator = CmsValidatorModule.createCmsValidator();
    ctx.cmsStorage = CmsStorageModule.createCmsStorage();
    ctx.caseStudyModules = CaseStudyModulesModule.createCaseStudyModuleRegistry(ctx);
${registerCaseStudyStatementsJs}
    ctx.cardRenderer = CaseStudyCardRendererModule.createCaseStudyCardRenderer();
    ctx.caseStudyRenderer = CaseStudyReaderRendererModule.createCaseStudyRenderer();
    ctx.caseStudies = CaseStudiesStoreModule.initCaseStudiesStore(ctx, CASE_STUDIES_SEED, CMS_BOOTSTRAP_SEED);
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
      caseStudies: ctx.caseStudies,
      caseStudyModules: ctx.caseStudyModules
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
    console.log(`[Stacure Builder] Validated ${manifest.layers.length} layers, ${activeSections.length}/${manifest.sections.length} active sections, and ${orderedModules.length} isolated case study modules (${activeGalleryStudies.length} published, ${cmsState.assets.length} indexed assets).`);
    console.log(`[Stacure Builder] Built HTML (${(fullHtml.length / 1024).toFixed(2)} KB), CSS (${(finalCss.length / 1024).toFixed(2)} KB), JS (${(finalJs.length / 1024).toFixed(2)} KB).`);
  }

  return { fullHtml, finalCss, finalJs, manifest, cmsState };
}

// Run directly if executed as CLI script
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  buildPortfolio().catch((err) => {
    console.error(err?.message || err);
    process.exit(1);
  });
}
