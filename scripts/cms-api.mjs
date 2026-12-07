/**
 * STACURE CASE STUDY CMS HTTP API MIDDLEWARE
 * Shared between Vite dev server (aa/vite.config.js) and standalone dev server (scripts/dev-server.mjs).
 */

import {
  loadFullCmsState,
  saveDraft,
  discardDraft,
  publishStudy,
  publishWorkspace,
  deleteStudyFromDisk,
  reorderStudiesOnDisk,
  appendRevision,
  getRevisions,
  restoreRevisionOnDisk,
  saveUploadedAsset,
  updateAssetMetaOnDisk,
  deleteAssetOnDisk,
  scanDiskAssets,
  auditAssetReferences,
  readAllPublishedStudies,
  normalizeStudy
} from './cms-core.mjs';

const MAX_JSON_BYTES = 16 * 1024 * 1024;
const MAX_BINARY_BYTES = 26 * 1024 * 1024;

function readRawBody(req, maxBytes = MAX_JSON_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(Object.assign(new Error('Request payload exceeds maximum allowed size.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  const buf = await readRawBody(req, MAX_JSON_BYTES);
  if (!buf.length) return {};
  try {
    return JSON.parse(buf.toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON request body.'), { statusCode: 400 });
  }
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export function createCmsMiddleware({ onBeforeDiskWrite = null, onRebuildPortfolio = null } = {}) {
  const runDiskWrite = async (fn, { rebuild = false } = {}) => {
    onBeforeDiskWrite?.();
    const result = await fn();
    if (rebuild && typeof onRebuildPortfolio === 'function') {
      onBeforeDiskWrite?.();
      await onRebuildPortfolio();
    }
    return result;
  };

  return async function cmsMiddleware(req, res, next) {
    const rawUrl = req.url || '/';
    const urlObj = new URL(rawUrl, 'http://localhost');
    const pathname = urlObj.pathname;

    // Preserve legacy endpoint /__api/case-studies for compatibility
    if (pathname === '/__api/case-studies') {
      if (req.method !== 'POST') return next();
      try {
        const parsed = await readJsonBody(req);
        if (!Array.isArray(parsed?.caseStudies) || parsed.caseStudies.length === 0) {
          return sendJson(res, 400, { savedToDisk: false, error: 'Invalid caseStudies payload' });
        }
        await runDiskWrite(
          () => publishWorkspace(parsed.caseStudies, { source: 'publish', summary: 'Synced case studies workspace' }),
          { rebuild: true }
        );
        return sendJson(res, 200, { savedToDisk: true, count: parsed.caseStudies.length });
      } catch (err) {
        return sendJson(res, err.statusCode || 500, { savedToDisk: false, error: err.message });
      }
    }

    if (!pathname.startsWith('/__api/cms/')) {
      return next();
    }

    const route = pathname.slice('/__api/cms'.length);
    const method = (req.method || 'GET').toUpperCase();

    try {
      // GET /__api/cms/health
      if (route === '/health' && method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          diskPersistence: true,
          uploadPersistence: true,
          versioning: true,
          timestamp: new Date().toISOString()
        });
      }

      // GET /__api/cms/state
      if (route === '/state' && method === 'GET') {
        const state = loadFullCmsState();
        return sendJson(res, 200, { ok: true, ...state });
      }

      // PUT /__api/cms/draft
      if (route === '/draft' && (method === 'PUT' || method === 'POST')) {
        const body = await readJsonBody(req);
        const study = body?.study;
        const studyId = body?.studyId || study?.id;
        if (!study || !studyId) {
          return sendJson(res, 400, { ok: false, error: 'Missing studyId or study payload.' });
        }
        const record = await runDiskWrite(() => saveDraft(studyId, study), { rebuild: false });
        return sendJson(res, 200, { ok: true, draft: record });
      }

      // DELETE /__api/cms/draft?id=...
      if (route === '/draft' && method === 'DELETE') {
        const id = urlObj.searchParams.get('id');
        if (!id) return sendJson(res, 400, { ok: false, error: 'Missing id query parameter.' });
        const removed = await runDiskWrite(() => discardDraft(id), { rebuild: false });
        return sendJson(res, 200, { ok: true, removed });
      }

      // POST /__api/cms/publish
      if (route === '/publish' && method === 'POST') {
        const body = await readJsonBody(req);
        if (Array.isArray(body?.caseStudies) && body.caseStudies.length > 0) {
          const compiled = await runDiskWrite(
            () => publishWorkspace(body.caseStudies, { source: 'publish', summary: body.summary || 'Published workspace' }),
            { rebuild: true }
          );
          const state = loadFullCmsState();
          return sendJson(res, 200, { ok: true, count: compiled.caseStudies.length, state });
        }

        if (!body?.study) {
          return sendJson(res, 400, { ok: false, error: 'Expected study or caseStudies array.' });
        }

        const published = await runDiskWrite(
          () => publishStudy(body.study, {
            order: Array.isArray(body.order) ? body.order : null,
            source: 'publish',
            summary: body.summary || `Published "${body.study.title || body.study.id}"`
          }),
          { rebuild: true }
        );
        const state = loadFullCmsState();
        return sendJson(res, 200, { ok: true, study: published, state });
      }

      // POST /__api/cms/study/reorder
      if (route === '/study/reorder' && method === 'POST') {
        const body = await readJsonBody(req);
        if (!Array.isArray(body?.order) || body.order.length === 0) {
          return sendJson(res, 400, { ok: false, error: 'Invalid order array.' });
        }
        await runDiskWrite(() => reorderStudiesOnDisk(body.order), { rebuild: true });
        return sendJson(res, 200, { ok: true, state: loadFullCmsState() });
      }

      // DELETE /__api/cms/study?id=...
      if (route === '/study' && method === 'DELETE') {
        const id = urlObj.searchParams.get('id');
        if (!id) return sendJson(res, 400, { ok: false, error: 'Missing id query parameter.' });
        await runDiskWrite(() => deleteStudyFromDisk(id), { rebuild: true });
        return sendJson(res, 200, { ok: true, state: loadFullCmsState() });
      }

      // GET /__api/cms/revisions?studyId=...
      if (route === '/revisions' && method === 'GET') {
        const studyId = urlObj.searchParams.get('studyId');
        const revisions = getRevisions(studyId || null);
        return sendJson(res, 200, { ok: true, revisions });
      }

      // POST /__api/cms/revisions/snapshot
      if (route === '/revisions/snapshot' && method === 'POST') {
        const body = await readJsonBody(req);
        const studyId = body?.studyId || body?.study?.id || '_workspace';
        const snapshot = body?.study || body?.snapshot;
        if (!snapshot) return sendJson(res, 400, { ok: false, error: 'Missing snapshot payload.' });
        const rev = await runDiskWrite(
          () => appendRevision(studyId, snapshot, { source: body?.source || 'manual-snapshot', summary: body?.summary || 'Manual checkpoint' }),
          { rebuild: false }
        );
        return sendJson(res, 200, { ok: true, revision: rev });
      }

      // POST /__api/cms/revisions/restore
      if (route === '/revisions/restore' && method === 'POST') {
        const body = await readJsonBody(req);
        const { studyId, revId } = body || {};
        if (!studyId || !revId) {
          return sendJson(res, 400, { ok: false, error: 'Missing studyId or revId.' });
        }
        const restored = await runDiskWrite(() => restoreRevisionOnDisk(studyId, revId), { rebuild: true });
        return sendJson(res, 200, { ok: true, ...restored, state: loadFullCmsState() });
      }

      // GET /__api/cms/assets
      if (route === '/assets' && method === 'GET') {
        const manifest = scanDiskAssets({ save: true });
        const { studies } = readAllPublishedStudies();
        const audited = auditAssetReferences(studies, manifest);
        return sendJson(res, 200, { ok: true, ...audited });
      }

      // POST /__api/cms/assets/upload
      if (route === '/assets/upload' && method === 'POST') {
        const contentType = String(req.headers['content-type'] || '').toLowerCase();
        let assetInput = null;

        if (contentType.includes('application/json')) {
          const body = await readJsonBody(req);
          const rawB64 = String(body?.dataBase64 || '').replace(/^data:[^;]+;base64,/, '');
          if (!rawB64 || !body?.filename) {
            return sendJson(res, 400, { ok: false, error: 'Missing filename or dataBase64.' });
          }
          assetInput = {
            buffer: Buffer.from(rawB64, 'base64'),
            originalName: body.filename,
            mimeType: body.mimeType || '',
            alt: body.alt || '',
            tags: Array.isArray(body.tags) ? body.tags : [],
            studyId: body.studyId || ''
          };
        } else {
          const buf = await readRawBody(req, MAX_BINARY_BYTES);
          const headerName = req.headers['x-file-name'];
          const decodedName = headerName ? decodeURIComponent(String(headerName)) : 'upload.bin';
          const altHeader = req.headers['x-asset-alt'] ? decodeURIComponent(String(req.headers['x-asset-alt'])) : '';
          const studyHeader = req.headers['x-study-id'] ? decodeURIComponent(String(req.headers['x-study-id'])) : '';
          assetInput = {
            buffer: buf,
            originalName: decodedName,
            mimeType: contentType.split(';')[0].trim(),
            alt: altHeader,
            studyId: studyHeader
          };
        }

        const asset = await runDiskWrite(() => saveUploadedAsset(assetInput), { rebuild: true });
        const { studies } = readAllPublishedStudies();
        const manifest = scanDiskAssets({ save: false });
        const audited = auditAssetReferences(studies, manifest);
        return sendJson(res, 200, { ok: true, asset, ...audited });
      }

      // PATCH /__api/cms/assets
      if (route === '/assets' && method === 'PATCH') {
        const body = await readJsonBody(req);
        if (!body?.id) return sendJson(res, 400, { ok: false, error: 'Missing asset id.' });
        const updated = await runDiskWrite(() => updateAssetMetaOnDisk(body.id, body), { rebuild: false });
        return sendJson(res, 200, { ok: true, asset: updated });
      }

      // DELETE /__api/cms/assets?id=...&force=1
      if (route === '/assets' && method === 'DELETE') {
        const id = urlObj.searchParams.get('id');
        const force = urlObj.searchParams.get('force') === '1';
        if (!id) return sendJson(res, 400, { ok: false, error: 'Missing asset id.' });
        const result = await runDiskWrite(() => deleteAssetOnDisk(id, { force }), { rebuild: true });
        return sendJson(res, 200, { ok: true, ...result, state: loadFullCmsState() });
      }

      // POST /__api/cms/import
      if (route === '/import' && method === 'POST') {
        const body = await readJsonBody(req);
        const list = Array.isArray(body) ? body : body?.caseStudies;
        if (!Array.isArray(list) || list.length === 0) {
          return sendJson(res, 400, { ok: false, error: 'Import JSON must contain a non-empty caseStudies array.' });
        }
        const normalized = list.map((s) => normalizeStudy(s, 'published')).filter(Boolean);
        if (normalized.length === 0) {
          return sendJson(res, 400, { ok: false, error: 'No valid case study records found in payload.' });
        }
        await runDiskWrite(
          () => publishWorkspace(normalized, { source: 'import', summary: `Imported ${normalized.length} case studies` }),
          { rebuild: true }
        );
        return sendJson(res, 200, { ok: true, state: loadFullCmsState() });
      }

      return sendJson(res, 404, { ok: false, error: `Unknown CMS API route: ${method} ${route}` });
    } catch (err) {
      return sendJson(res, err.statusCode || (err.code === 'ASSET_IN_USE' ? 409 : 500), {
        ok: false,
        error: err.message || 'Internal CMS API error',
        code: err.code || undefined,
        usedBy: err.usedBy || undefined
      });
    }
  };
}
