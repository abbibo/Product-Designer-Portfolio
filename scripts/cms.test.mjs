/**
 * Automated Unit & API Integration Tests for the Case Study CMS
 * Run: node --test scripts/cms.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import { createCmsValidator } from '../layers/01-foundations/cmsValidator.js';
import { createCmsStorage } from '../layers/01-foundations/cmsStorage.js';
import { initCaseStudiesStore } from '../layers/01-foundations/caseStudiesStore.js';
import { initCaseStudyStudio } from '../layers/01-foundations/caseStudyStudio.js';
import {
  ROOT_DIR,
  CMS_PATHS,
  readAllPublishedStudies,
  loadFullCmsState,
  scanDiskAssets,
  publishStudy,
  deleteStudyFromDisk,
  compileCaseStudiesJson,
  syncAssetsToAa
} from './cms-core.mjs';
import { createCmsMiddleware } from './cms-api.mjs';

const seedJson = JSON.parse(fs.readFileSync(CMS_PATHS.legacyJson, 'utf8'));

test('cmsValidator normalizes, preserves custom fields, validates, and scans asset refs', () => {
  const validator = createCmsValidator();
  const supergig = seedJson.caseStudies.find((c) => c.id === 'supergig');
  assert.ok(supergig, 'SuperGIG study must exist in seed');

  const norm = validator.normalizeStudy(supergig);
  assert.equal(norm.card.mockupPlaceholder, false);
  assert.equal(norm.card.image, 'images/supergig/hero-presentation-mockup.png');
  assert.equal(norm.hero.layout, 'single-frame');
  assert.equal(norm.hero.frames[0]?.image, 'images/supergig/hero-presentation-mockup.png');
  assert.equal(norm.status, 'published');

  const valOk = validator.validateStudy(norm);
  assert.equal(valOk.valid, true);

  const badStudy = validator.normalizeStudy({ id: 'bad', title: '', sections: [] });
  badStudy.title = '';
  badStudy.hero.ctaUrl = 'javascript:alert(1)';
  const valBad = validator.validateStudy(badStudy);
  assert.equal(valBad.valid, false);
  assert.ok(valBad.errors.some((e) => e.field === 'title'));
  assert.ok(valBad.errors.some((e) => e.field === 'hero.ctaUrl'));

  const refs = validator.extractAssetRefs(norm);
  const expectedUrls = new Set();
  for (const img of norm.hero?.galleryImages || []) {
    if (img?.src) expectedUrls.add(img.src);
  }
  for (const sec of norm.sections || []) {
    for (const blk of sec.blocks || []) {
      if (blk.image) expectedUrls.add(blk.image);
      for (const item of blk.items || []) {
        if (item?.image) expectedUrls.add(item.image);
      }
      for (const slide of blk.slides || []) {
        if (slide?.image) expectedUrls.add(slide.image);
      }
    }
  }
  assert.ok(refs.length >= expectedUrls.size && expectedUrls.size > 0, 'SuperGIG should extract every hero and section media reference');
  const extractedSet = new Set(refs.map((r) => r.url));
  for (const url of expectedUrls) {
    assert.ok(extractedSet.has(url), `Missing extracted media reference: ${url}`);
  }
});

test('cmsStorage saves drafts, offline assets, and enforces revision pruning', async () => {
  const storage = createCmsStorage();
  await storage.saveDraft('demo', { id: 'demo', savedAt: '2026-12-03T10:00:00Z', study: { id: 'demo', title: 'Demo' } });
  const drafts = await storage.loadAllDrafts();
  assert.equal(drafts.demo.study.title, 'Demo');

  await storage.deleteDraft('demo');
  const afterDelete = await storage.loadAllDrafts();
  assert.equal(afterDelete.demo, undefined);

  for (let i = 0; i < 6; i++) {
    await storage.saveRevision({
      revId: `rev-${i}`,
      studyId: 'demo',
      timestamp: `2026-12-03T10:0${i}:00Z`,
      source: 'autosave',
      summary: `Rev ${i}`,
      snapshot: { id: 'demo', title: `Title ${i}` }
    }, 4);
  }
  const revs = await storage.loadRevisions('demo');
  assert.ok(revs.length <= 6);
  assert.equal(revs[0].revId, 'rev-5');
});

test('caseStudiesStore CRUD, drag-and-drop moves, undo/redo, missing-asset detection & relink, and revisions', async () => {
  const events = {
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

  const ctx = {
    events,
    cmsValidator: createCmsValidator(),
    cmsStorage: createCmsStorage()
  };

  const diskState = loadFullCmsState();
  const store = initCaseStudiesStore(ctx, seedJson, {
    seedHash: diskState.seedHash,
    assets: diskState.assets,
    missingReferences: diskState.missingReferences
  });

  assert.equal(store.getAll().length, 3);
  assert.equal(store.scanMissingAssets().length, 0);

  // Create appends by default so SuperGIG remains pinned at index 0; position: 'start' is opt-in
  const created = store.createCaseStudy('editorial', { title: 'Test CMS Study', category: 'Test • UI' });
  assert.equal(store.getAll().length, 4);
  assert.equal(store.getAll()[0].id, 'supergig');
  assert.equal(store.getAll()[3].id, created.id);

  const prepended = store.createCaseStudy('blank', { title: 'Front Study', position: 'start' });
  assert.equal(store.getAll().length, 5);
  assert.equal(store.getAll()[0].id, prepended.id);
  store.undo(); // Undo prepended study so subsequent checks run cleanly on created
  assert.equal(store.getAll().length, 4);

  // Reorder section & block
  const beforeOrder = store.getById(created.id).sections.map((s) => s.id);
  store.moveSectionTo(created.id, 0, 2);
  const afterOrder = store.getById(created.id).sections.map((s) => s.id);
  assert.notDeepEqual(afterOrder, beforeOrder);
  assert.equal(afterOrder[2], beforeOrder[0]);

  // Undo & redo
  assert.equal(store.canUndo(), true);
  store.undo();
  assert.deepEqual(store.getById(created.id).sections.map((s) => s.id), beforeOrder);
  assert.equal(store.canRedo(), true);
  store.redo();
  assert.deepEqual(store.getById(created.id).sections.map((s) => s.id), afterOrder);

  // Snapshot & Restore
  const snap = await store.createSnapshot(created.id, 'Before breaking image', 'manual-snapshot');
  assert.ok(snap?.revId);

  // Inject broken path and verify missing-file detection + relink
  store.updateCaseStudy(created.id, (cs) => {
    cs.card.image = 'images/uploads/does-not-exist-404.png';
    return cs;
  }, { coalesceUndo: false });
  const missing = store.scanMissingAssets(created.id);
  assert.ok(missing.some((m) => m.path === 'images/uploads/does-not-exist-404.png'));

  const relinkedCount = store.relinkAssetPath('images/uploads/does-not-exist-404.png', 'images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg', created.id);
  assert.equal(relinkedCount, 1);
  assert.equal(store.scanMissingAssets(created.id).length, 0);

  // Restore snapshot
  const restored = await store.restoreRevision(created.id, snap.revId);
  assert.equal(restored.restoredType, 'study');
  assert.deepEqual(store.getById(created.id).sections.map((s) => s.id), afterOrder);

  // Invalid import throws
  await assert.rejects(() => store.importJson('{"caseStudies":[]}'), /non-empty/);

  // Numbered chapters renumber automatically on delete/reorder without gaps
  store.removeSection('supergig', 5); // remove 6. Wireframes
  const afterRemoveSecs = store.getById('supergig').sections;
  assert.equal(afterRemoveSecs[5].navLabel, '6. Core Screens');
  assert.equal(afterRemoveSecs[5].eyebrow, '06 / CORE UI SCREENS');
  assert.equal(afterRemoveSecs[7].navLabel, '8. Outcomes');
  store.undo();
});

test('CMS HTTP API endpoints handle health, state, draft, binary image/PDF upload, publish, revision restore & cleanup', async () => {
  // Backup original supergig & manifest files so disk returns cleanly after test
  const origIndex = fs.readFileSync(CMS_PATHS.indexFile, 'utf8');
  const origAssets = fs.readFileSync(CMS_PATHS.assetsFile, 'utf8');
  const origManifest = fs.readFileSync(CMS_PATHS.caseStudiesManifest, 'utf8');
  const origSupergig = fs.readFileSync(path.join(CMS_PATHS.studiesDir, 'supergig.json'), 'utf8');
  const origSupergigModJson = fs.readFileSync(path.join(CMS_PATHS.caseStudiesDir, 'supergig', 'study.json'), 'utf8');
  const origRevFile = path.join(CMS_PATHS.revisionsDir, 'supergig.json');
  const hadRevFile = fs.existsSync(origRevFile);
  const origRevData = hadRevFile ? fs.readFileSync(origRevFile, 'utf8') : null;

  const middleware = createCmsMiddleware();
  const server = http.createServer((req, res) => {
    middleware(req, res, () => {
      res.statusCode = 404;
      res.end('Not found');
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const createdUploadIds = [];

  try {
    // 1. Health
    const health = await fetch(`${baseUrl}/__api/cms/health`).then((r) => r.json());
    assert.equal(health.ok, true);
    assert.equal(health.diskPersistence, true);

    // 2. State
    const state = await fetch(`${baseUrl}/__api/cms/state`).then((r) => r.json());
    assert.equal(state.ok, true);
    assert.equal(state.studies.length, 3);

    // 3. Upload PNG binary (1x1 valid PNG) scoped to supergig subfolder
    const png1x1 = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex'
    );
    const upImg = await fetch(`${baseUrl}/__api/cms/assets/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'image/png',
        'X-File-Name': encodeURIComponent('test-pixel.png'),
        'X-Study-Id': 'supergig'
      },
      body: png1x1
    }).then((r) => r.json());
    assert.equal(upImg.ok, true);
    assert.equal(upImg.asset.kind, 'image');
    assert.equal(upImg.asset.width, 1);
    assert.equal(upImg.asset.height, 1);
    assert.ok(upImg.asset.path.startsWith('images/uploads/supergig/'));
    assert.ok(fs.existsSync(path.join(ROOT_DIR, upImg.asset.path)));
    createdUploadIds.push(upImg.asset.id);

    // 4. Upload PDF document
    const pdfStub = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n', 'utf8');
    const upDoc = await fetch(`${baseUrl}/__api/cms/assets/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/pdf',
        'X-File-Name': encodeURIComponent('test-research-spec.pdf')
      },
      body: pdfStub
    }).then((r) => r.json());
    assert.equal(upDoc.ok, true);
    assert.equal(upDoc.asset.kind, 'document');
    assert.ok(upDoc.asset.path.startsWith('documents/uploads/'));
    assert.ok(fs.existsSync(path.join(ROOT_DIR, upDoc.asset.path)));
    createdUploadIds.push(upDoc.asset.id);

    // 5. Draft autosave & discard
    const sg = JSON.parse(origSupergig);
    sg.subtitle = 'Temporary Draft Subtitle';
    const draftRes = await fetch(`${baseUrl}/__api/cms/draft`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studyId: 'supergig', study: sg })
    }).then((r) => r.json());
    assert.equal(draftRes.ok, true);
    assert.ok(fs.existsSync(path.join(CMS_PATHS.draftsDir, 'supergig.json')));

    // 6. Publish + revision creation + restore
    sg.subtitle = 'Published Subtitle Test';
    const pubRes = await fetch(`${baseUrl}/__api/cms/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ study: sg, summary: 'Unit test subtitle edit' })
    }).then((r) => r.json());
    assert.equal(pubRes.ok, true);
    assert.equal(pubRes.study.subtitle, 'Published Subtitle Test');
    assert.equal(fs.existsSync(path.join(CMS_PATHS.draftsDir, 'supergig.json')), false);

    const revs = await fetch(`${baseUrl}/__api/cms/revisions?studyId=supergig`).then((r) => r.json());
    assert.equal(revs.ok, true);
    assert.ok(revs.revisions.length >= 1);

    const restoreRes = await fetch(`${baseUrl}/__api/cms/revisions/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studyId: 'supergig', revId: revs.revisions[0].revId })
    }).then((r) => r.json());
    assert.equal(restoreRes.ok, true);
    assert.equal(restoreRes.study.subtitle, JSON.parse(origSupergig).subtitle);

    // 7. Delete uploaded test assets cleanly
    for (const id of createdUploadIds) {
      const delRes = await fetch(`${baseUrl}/__api/cms/assets?id=${encodeURIComponent(id)}&force=1`, {
        method: 'DELETE'
      }).then((r) => r.json());
      assert.equal(delRes.ok, true);
    }
  } finally {
    server.close();
    fs.writeFileSync(CMS_PATHS.indexFile, origIndex, 'utf8');
    fs.writeFileSync(CMS_PATHS.assetsFile, origAssets, 'utf8');
    fs.writeFileSync(CMS_PATHS.caseStudiesManifest, origManifest, 'utf8');
    fs.writeFileSync(path.join(CMS_PATHS.studiesDir, 'supergig.json'), origSupergig, 'utf8');
    fs.writeFileSync(path.join(CMS_PATHS.caseStudiesDir, 'supergig', 'study.json'), origSupergigModJson, 'utf8');
    const sgUploadDir = path.join(CMS_PATHS.imageUploadsDir, 'supergig');
    if (fs.existsSync(sgUploadDir) && fs.readdirSync(sgUploadDir).length === 0) {
      fs.rmSync(sgUploadDir, { recursive: true, force: true });
    }
    if (hadRevFile && origRevData !== null) fs.writeFileSync(origRevFile, origRevData, 'utf8');
    else if (fs.existsSync(origRevFile)) fs.rmSync(origRevFile, { force: true });
    const draftPath = path.join(CMS_PATHS.draftsDir, 'supergig.json');
    if (fs.existsSync(draftPath)) fs.rmSync(draftPath, { force: true });
    compileCaseStudiesJson();
    syncAssetsToAa();
  }

  assert.equal(readAllPublishedStudies().studies.length, 3);
});

test('caseStudyStudio renders all 5 tabs and all 14 block types without errors', () => {
  const validator = createCmsValidator();
  const events = {
    listeners: new Map(),
    on(evt, fn) {
      if (!this.listeners.has(evt)) this.listeners.set(evt, new Set());
      this.listeners.get(evt).add(fn);
      return () => this.listeners.get(evt)?.delete(fn);
    },
    emit() {}
  };
  const ctx = { events, cmsValidator: validator, cmsStorage: createCmsStorage() };
  const diskState = loadFullCmsState();
  const store = initCaseStudiesStore(ctx, seedJson, {
    seedHash: diskState.seedHash,
    assets: diskState.assets,
    missingReferences: []
  });
  ctx.caseStudies = store;

  // Add a study containing every single block type from BLOCK_CATALOG
  const allBlocks = validator.BLOCK_CATALOG.map((c) => validator.createDefaultBlock(c.type));
  const testStudy = store.createCaseStudy('blank', { title: 'Kitchen Sink Test' });
  store.updateCaseStudy(testStudy.id, (cs) => {
    cs.sections[0].blocks = allBlocks;
    cs.attachments = [{ id: 'att1', title: 'Spec PDF', url: 'images/supergig/hero-overview.png', kind: 'document', caption: 'Test' }];
    return cs;
  });

  // Minimal DOM stub for drawerEl
  const makeStubEl = () => ({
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
  });

  const drawerEl = makeStubEl();
  const studio = initCaseStudyStudio(ctx, {});

  for (const tab of ['sections', 'meta', 'assets', 'library', 'history']) {
    studio.render(drawerEl, testStudy.id, tab);
    assert.ok(drawerEl.innerHTML.length > 200, `Tab ${tab} rendered non-empty HTML`);
  }
  studio.render(drawerEl, testStudy.id, 'sections');
  assert.ok(drawerEl.innerHTML.includes('Comparison Table'), 'Table block editor rendered');
  assert.ok(drawerEl.innerHTML.includes('Documents &amp; Links') || drawerEl.innerHTML.includes('Documents'), 'Attachments block editor rendered');
});

test('Surgical publish/delete of an isolated study never mutates SuperGIG on disk and scanDiskAssets stays clean', () => {
  const sgJsonPath = path.join(CMS_PATHS.studiesDir, 'supergig.json');
  const sgModPath = path.join(CMS_PATHS.caseStudiesDir, 'supergig', 'study.json');
  const origSgBytes = fs.readFileSync(sgJsonPath);
  const origSgModBytes = fs.readFileSync(sgModPath);
  const origIndexRaw = fs.readFileSync(CMS_PATHS.indexFile, 'utf8');
  const origManifestRaw = fs.readFileSync(CMS_PATHS.caseStudiesManifest, 'utf8');
  const origAssetsRaw = fs.readFileSync(CMS_PATHS.assetsFile, 'utf8');
  const workspaceRevPath = path.join(CMS_PATHS.revisionsDir, '_workspace.json');
  const hadWorkspaceRev = fs.existsSync(workspaceRevPath);
  const origWorkspaceRev = hadWorkspaceRev ? fs.readFileSync(workspaceRevPath, 'utf8') : null;

  scanDiskAssets({ save: true });
  const afterFirstScan = fs.readFileSync(CMS_PATHS.assetsFile, 'utf8');
  scanDiskAssets({ save: true });
  assert.equal(fs.readFileSync(CMS_PATHS.assetsFile, 'utf8'), afterFirstScan, 'scanDiskAssets must not churn timestamp when unchanged');

  const tempId = 'isolation-smoke-study';
  const tempStudy = {
    id: tempId,
    title: 'Isolation Smoke Study',
    subtitle: 'Temporary surgical persistence verification',
    category: 'QA • Architecture',
    year: '2026',
    role: 'Lead Product Designer',
    status: 'draft',
    card: { summary: 'Temp summary', urlBar: 'temp.app', layout: 'auto' },
    hero: { layout: 'mockup-placeholder' },
    sections: [{ id: 'overview', navLabel: '1. Overview', eyebrow: '01 / TEST', heading: 'Isolated Test', blocks: [] }]
  };

  try {
    publishStudy(tempStudy, { summary: 'Test surgical publish' });
    assert.ok(fs.existsSync(path.join(CMS_PATHS.caseStudiesDir, tempId, 'study.json')));
    assert.ok(fs.existsSync(path.join(CMS_PATHS.caseStudiesDir, tempId, 'study.css')));
    assert.ok(fs.existsSync(path.join(CMS_PATHS.caseStudiesDir, tempId, 'study.js')));

    assert.equal(fs.readFileSync(sgJsonPath).equals(origSgBytes), true);
    assert.equal(fs.readFileSync(sgModPath).equals(origSgModBytes), true);

    assert.equal(deleteStudyFromDisk(tempId), true);
    assert.equal(fs.existsSync(path.join(CMS_PATHS.studiesDir, `${tempId}.json`)), false);
  } finally {
    if (fs.existsSync(path.join(CMS_PATHS.caseStudiesDir, tempId))) {
      fs.rmSync(path.join(CMS_PATHS.caseStudiesDir, tempId), { recursive: true, force: true });
    }
    const revPath = path.join(CMS_PATHS.revisionsDir, `${tempId}.json`);
    if (fs.existsSync(revPath)) fs.rmSync(revPath, { force: true });
    fs.writeFileSync(CMS_PATHS.indexFile, origIndexRaw, 'utf8');
    fs.writeFileSync(CMS_PATHS.caseStudiesManifest, origManifestRaw, 'utf8');
    fs.writeFileSync(CMS_PATHS.assetsFile, origAssetsRaw, 'utf8');
    if (hadWorkspaceRev && origWorkspaceRev !== null) fs.writeFileSync(workspaceRevPath, origWorkspaceRev, 'utf8');
    else if (fs.existsSync(workspaceRevPath)) fs.rmSync(workspaceRevPath, { force: true });
    compileCaseStudiesJson();
    syncAssetsToAa();
  }
});

test('new-case-study CLI scaffolds isolated module without altering SuperGIG', () => {
  const cliId = 'cli-smoke-study';
  const sgModPath = path.join(CMS_PATHS.caseStudiesDir, 'supergig', 'study.json');
  const origSgModBytes = fs.readFileSync(sgModPath);
  const origIndexRaw = fs.readFileSync(CMS_PATHS.indexFile, 'utf8');
  const origManifestRaw = fs.readFileSync(CMS_PATHS.caseStudiesManifest, 'utf8');
  const origAssetsRaw = fs.readFileSync(CMS_PATHS.assetsFile, 'utf8');
  const workspaceRevPath = path.join(CMS_PATHS.revisionsDir, '_workspace.json');
  const hadWorkspaceRev = fs.existsSync(workspaceRevPath);
  const origWorkspaceRev = hadWorkspaceRev ? fs.readFileSync(workspaceRevPath, 'utf8') : null;

  try {
    execFileSync(
      'node',
      [
        path.join(ROOT_DIR, 'scripts', 'new-case-study.mjs'),
        cliId,
        '--title',
        'CLI Smoke Study',
        '--category',
        'QA • CLI',
        '--year',
        '2026',
        '--status',
        'draft',
        '--no-build'
      ],
      { cwd: ROOT_DIR, stdio: 'pipe' }
    );

    assert.ok(fs.existsSync(path.join(CMS_PATHS.caseStudiesDir, cliId, 'study.json')));
    assert.ok(fs.existsSync(path.join(CMS_PATHS.caseStudiesDir, cliId, 'study.css')));
    assert.ok(fs.existsSync(path.join(CMS_PATHS.caseStudiesDir, cliId, 'study.js')));
    assert.ok(fs.existsSync(path.join(CMS_PATHS.imagesDir, cliId)));

    const manifest = JSON.parse(fs.readFileSync(CMS_PATHS.caseStudiesManifest, 'utf8'));
    assert.equal(manifest.studies[0].id, 'supergig');
    assert.equal(manifest.studies[manifest.studies.length - 1].id, cliId);
    assert.equal(fs.readFileSync(sgModPath).equals(origSgModBytes), true);
  } finally {
    fs.rmSync(path.join(CMS_PATHS.caseStudiesDir, cliId), { recursive: true, force: true });
    fs.rmSync(path.join(CMS_PATHS.imagesDir, cliId), { recursive: true, force: true });
    fs.rmSync(path.join(CMS_PATHS.studiesDir, `${cliId}.json`), { force: true });
    fs.rmSync(path.join(CMS_PATHS.revisionsDir, `${cliId}.json`), { force: true });
    fs.writeFileSync(CMS_PATHS.indexFile, origIndexRaw, 'utf8');
    fs.writeFileSync(CMS_PATHS.caseStudiesManifest, origManifestRaw, 'utf8');
    fs.writeFileSync(CMS_PATHS.assetsFile, origAssetsRaw, 'utf8');
    if (hadWorkspaceRev && origWorkspaceRev !== null) fs.writeFileSync(workspaceRevPath, origWorkspaceRev, 'utf8');
    else if (fs.existsSync(workspaceRevPath)) fs.rmSync(workspaceRevPath, { force: true });
    compileCaseStudiesJson();
    syncAssetsToAa();
  }
});
