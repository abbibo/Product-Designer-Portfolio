/**
 * Automated Architecture & Isolation Verification Suite (Read-Only on Workspace Disk)
 * Run: node --test scripts/isolation.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { createCmsValidator } from '../layers/01-foundations/cmsValidator.js';
import { createCmsStorage } from '../layers/01-foundations/cmsStorage.js';
import { createCaseStudyModuleRegistry } from '../layers/01-foundations/caseStudyModules.js';
import { createCaseStudyCardRenderer } from '../layers/01-foundations/caseStudyCardRenderer.js';
import { createCaseStudyRenderer } from '../layers/01-foundations/caseStudyReaderRenderer.js';
import { initCaseStudiesStore } from '../layers/01-foundations/caseStudiesStore.js';
import { initCaseStudyStudio } from '../layers/01-foundations/caseStudyStudio.js';
import * as supergigModule from '../case-studies/supergig/study.js';
import * as zaptockzModule from '../case-studies/zaptockz-crm/study.js';
import {
  ROOT_DIR,
  CMS_PATHS,
  scanDiskAssets,
  loadFullCmsState
} from './cms-core.mjs';
import { validateCaseStudyCss } from './build-portfolio.mjs';

function makeEventBus() {
  return {
    listeners: new Map(),
    on(evt, fn) {
      if (!this.listeners.has(evt)) this.listeners.set(evt, new Set());
      this.listeners.get(evt).add(fn);
      return () => this.listeners.get(evt)?.delete(fn);
    },
    emit(evt, detail) {
      this.listeners.get(evt)?.forEach((fn) => fn(detail));
    }
  };
}

test('SuperGIG module structure, ordering, explicit standard card layout, and assets remain intact', () => {
  const manifest = JSON.parse(fs.readFileSync(CMS_PATHS.caseStudiesManifest, 'utf8'));
  assert.ok(Array.isArray(manifest.studies) && manifest.studies.length >= 3);
  assert.equal(manifest.studies[0].id, 'supergig');

  const sgDir = path.join(CMS_PATHS.caseStudiesDir, 'supergig');
  for (const file of ['study.json', 'study.css', 'study.js']) {
    assert.ok(fs.existsSync(path.join(sgDir, file)), `Missing supergig/${file}`);
  }

  const sg = JSON.parse(fs.readFileSync(path.join(sgDir, 'study.json'), 'utf8'));
  assert.equal(sg.id, 'supergig');
  assert.equal(sg.status, 'published');
  assert.equal(sg.card.mockupPlaceholder, false);
  assert.equal(sg.card.image, 'images/supergig/hero-presentation-mockup.png');
  assert.equal(sg.card.layout, 'standard');
  assert.equal(sg.hero.layout, 'single-frame');
  assert.equal(sg.sections.length, 9);
  assert.equal(sg.sections[0].navLabel, '1. Overview');
  assert.equal(sg.sections[8].navLabel, '9. Outcomes');

  const validator = createCmsValidator();
  const refs = validator.extractAssetRefs(sg);
  assert.ok(refs.length >= 27, 'All SuperGIG visual references must be preserved');
  for (const r of refs) {
    if (!r.url || /^(https?:|data:|blob:)/.test(r.url)) continue;
    assert.ok(fs.existsSync(path.join(ROOT_DIR, r.url)), `Missing SuperGIG asset: ${r.url}`);
  }
});

test('Shared section controllers and CSS contain zero study-specific hardcoding', () => {
  const projectsJs = fs.readFileSync(path.join(ROOT_DIR, 'sections/03-projects/section.js'), 'utf8');
  const projectsHtml = fs.readFileSync(path.join(ROOT_DIR, 'sections/03-projects/section.html'), 'utf8');
  const projectsCss = fs.readFileSync(path.join(ROOT_DIR, 'sections/03-projects/section.css'), 'utf8');
  const modalJs = fs.readFileSync(path.join(ROOT_DIR, 'sections/10-case-study-modal/section.js'), 'utf8');
  const modalCss = fs.readFileSync(path.join(ROOT_DIR, 'sections/10-case-study-modal/section.css'), 'utf8');

  assert.equal(/supergig/i.test(projectsJs), false);
  assert.equal(/ring-biometrics|crm-role-switcher|data-crm-role|data-ring-metric/.test(projectsJs), false);
  assert.equal(/supergig|zaptockz-crm|wowra-ring|stacure-asset-registry/i.test(projectsHtml), false);
  assert.equal(/\.mockup-hud-pill|\.hud-score-big|\.mockup-switch-btn/.test(projectsCss), false);
  assert.equal(/supergig/i.test(modalJs), false);
  assert.equal(/cs-hero-direct-item/.test(modalCss), false);
});

test('validateCaseStudyCss allows properly scoped study CSS and blocks unscoped or cross-study selectors', () => {
  assert.equal(
    validateCaseStudyCss(
      'demo-app',
      `
      @keyframes demo-app-pulse { 0% { opacity: 0.4; } 100% { opacity: 1; } }
      #case-study-modal[data-case-study="demo-app"] {
        .custom-card { padding: 12px; }
      }
      @media (max-width: 768px) {
        [data-theme="dark"] #work .project-editorial-card[data-case-id="demo-app"] .custom-card {
          animation: demo-app-pulse 1s ease infinite;
        }
      }
      `
    ),
    true
  );

  assert.throws(
    () => validateCaseStudyCss('demo-app', `.unscoped-global { color: red; }`),
    /Unscoped selector/
  );
  assert.throws(
    () => validateCaseStudyCss('demo-app', `#case-study-modal[data-case-study="supergig"] .x { color: red; }`),
    /references another case study "supergig"/
  );
  assert.throws(
    () => validateCaseStudyCss('demo-app', `@keyframes pulse { from { opacity: 0; } }`),
    /must be prefixed with "demo-app-"/
  );
  assert.throws(
    () => validateCaseStudyCss('demo-app', `@import url("https://example.com/x.css");`),
    /Disallowed @import/
  );
});

test('Isomorphic card & reader renderers respect study module presentation hooks and preserve SuperGIG layout', () => {
  const events = makeEventBus();
  const ctx = { events };
  const modules = createCaseStudyModuleRegistry(ctx);
  modules.register(supergigModule);
  modules.register(zaptockzModule);

  const hudOptions = modules.getHudOptions();
  assert.ok(hudOptions.some((o) => o.id === 'crm-role-switcher'));

  const cardRenderer = createCaseStudyCardRenderer();
  const sg = JSON.parse(fs.readFileSync(path.join(CMS_PATHS.caseStudiesDir, 'supergig', 'study.json'), 'utf8'));
  const zaptockz = JSON.parse(fs.readFileSync(path.join(CMS_PATHS.caseStudiesDir, 'zaptockz-crm', 'study.json'), 'utf8'));

  // Even when placed at an odd index (1), SuperGIG's explicit card.layout = 'standard' prevents reverse-grid flip
  const cardHtmlAtOddIdx = cardRenderer.renderProjectCard(sg, 1, {
    getModule: (id) => modules.get(id),
    getHud: (hud) => modules.getHud(hud)
  });
  assert.equal(cardHtmlAtOddIdx.includes('reverse-grid'), false, 'SuperGIG explicit standard layout must not flip at odd index');

  const zaptockzCardHtml = cardRenderer.renderProjectCard(zaptockz, 1, {
    getModule: (id) => modules.get(id),
    getHud: (hud) => modules.getHud(hud)
  });
  assert.ok(zaptockzCardHtml.includes('reverse-grid'));
  assert.ok(zaptockzCardHtml.includes('data-hud-type="crm-role-switcher"'));
  assert.ok(zaptockzCardHtml.includes('data-crm-role="agent"'));
  assert.ok(zaptockzCardHtml.includes('data-crm-role-metric'));

  // Verify every Zaptockz CRM asset reference exists on disk
  const zcValidator = createCmsValidator();
  for (const ref of zcValidator.extractAssetRefs(zaptockz)) {
    if (!ref.url || /^(https?:|data:|blob:)/.test(ref.url)) continue;
    assert.ok(fs.existsSync(path.join(ROOT_DIR, ref.url)), `Missing Zaptockz CRM asset: ${ref.url}`);
  }

  // Reader renderer uses supergig module presentation overrides cleanly without hardcoded IDs
  const readerRenderer = createCaseStudyRenderer();
  const testStudy = {
    ...sg,
    hero: {
      ...sg.hero,
      layout: 'triple-mockup',
      frames: [{ image: 'images/supergig/ui-01-landing.png', caption: 'Frame 1', deviceLabel: 'Web' }]
    },
    sections: [
      ...sg.sections,
      {
        id: 'carousel-override-check',
        navLabel: 'Check',
        eyebrow: 'CHECK',
        heading: 'Carousel Check',
        blocks: [
          {
            id: 'car-check',
            type: 'carousel',
            slides: [
              { image: 'images/supergig/ui-01-landing.png', title: 'Direct Phone Slide', caption: 'Test', frame: 'phone' }
            ]
          }
        ]
      }
    ]
  };
  const renderedDoc = readerRenderer.renderCaseStudyDocument(
    testStudy,
    { nextStudy: zaptockz, currentTheme: 'light', inlineEditing: false, studioOpen: false, carouselIndexMap: new Map() },
    {
      resolveImg: (u) => u,
      renderImgTag: (u, alt) => `<img src="${u}" alt="${alt}" />`,
      isSafeUrl: () => true,
      studyModule: modules.get('supergig')
    }
  );
  assert.ok(renderedDoc.includes('cs-hero-direct-item'), 'SuperGIG presentation applies direct frame class');
  assert.ok(renderedDoc.includes('cs-media-thumb is-direct'), 'SuperGIG phone media-grid override applies is-direct');
  assert.ok(renderedDoc.includes('cs-slide-frame is-none'), 'SuperGIG carousel phone override applies is-none');

  // Reader renderer cleanly invokes Zaptockz CRM customHeroLayouts + customBlocks
  const zcRenderedDoc = readerRenderer.renderCaseStudyDocument(
    zaptockz,
    { nextStudy: sg, currentTheme: 'light', inlineEditing: false, studioOpen: false, carouselIndexMap: new Map() },
    {
      resolveImg: (u) => u,
      renderImgTag: (u, alt) => `<img src="${u}" alt="${alt}" />`,
      isSafeUrl: () => true,
      studyModule: modules.get('zaptockz-crm')
    }
  );
  assert.ok(zcRenderedDoc.includes('zc-hero-duo'), 'Zaptockz CRM renders custom responsive duo hero');
  assert.ok(zcRenderedDoc.includes('zc-arch-grid'), 'Zaptockz CRM renders custom role architecture diagram');
  assert.ok(zcRenderedDoc.includes('zc-token-grid'), 'Zaptockz CRM renders custom token contrast plate');
});

test('Summary-first seed, per-study hashes, lazy fetch hydration, and Studio HUD options work cleanly', async () => {
  const validator = createCmsValidator();
  const events = makeEventBus();
  const modules = createCaseStudyModuleRegistry({ events });
  modules.register(supergigModule);
  modules.register(zaptockzModule);

  const diskState = loadFullCmsState();
  const summarySeed = {
    version: diskState.version,
    caseStudies: diskState.studies.map((s) => validator.extractStudySummary(s))
  };

  const ctx = {
    events,
    cmsValidator: validator,
    cmsStorage: createCmsStorage(),
    caseStudyModules: modules
  };
  const store = initCaseStudiesStore(ctx, summarySeed, {
    seedHash: diskState.seedHash,
    studyHashes: diskState.studyHashes,
    assets: diskState.assets,
    missingReferences: diskState.missingReferences
  });
  ctx.caseStudies = store;

  assert.equal(store.isCustomized(), false, 'Boot from summary seed must not mark workspace customized');
  assert.equal(store.getById('supergig')._partial, true, 'Initial entry is lightweight summary until hydrated');

  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const clean = String(url).replace(/^\/+/, '').replace(/\?.*$/, '');
    const match = clean.match(/(?:case-studies\/([^/]+)\/study\.json|data\/cms\/studies\/([^/]+)\.json)$/);
    const studyId = match?.[1] || match?.[2];
    if (studyId) {
      const study = diskState.studies.find((s) => s.id === studyId);
      if (study) {
        return { ok: true, status: 200, json: async () => study };
      }
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };

  try {
    const hydrated = await store.ensureStudyLoaded('supergig');
    assert.equal(Boolean(hydrated._partial), false);
    assert.equal(hydrated.sections.length, 9);
    assert.equal(store.isCustomized(), false, 'Hydrating matching study content leaves isCustomized() false');

    // Verify Studio dynamically includes registered HUD plugins + layout selector
    const studioEl = {
      innerHTML: '',
      scrollTop: 0,
      onkeydown: null,
      closest() { return null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      addEventListener() {},
      setAttribute() {},
      getAttribute() { return ''; },
      hasAttribute() { return false; }
    };
    const studio = initCaseStudyStudio(ctx, {});
    studio.render(studioEl, 'zaptockz-crm', 'meta');
    // Allow microtask fetch for partial zaptockz-crm study to settle under mocked fetch
    await new Promise((r) => setTimeout(r, 15));
    assert.ok(studioEl.innerHTML.includes('crm-role-switcher'));
    assert.ok(studioEl.innerHTML.includes('Card Alternating Layout'));
  } finally {
    globalThis.fetch = origFetch;
  }

  // Also check clean asset scan read-only stability
  const m1 = scanDiskAssets({ save: false });
  const m2 = scanDiskAssets({ save: false });
  assert.equal(m1.assets.length, m2.assets.length);
});
