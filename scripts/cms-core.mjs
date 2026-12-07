/**
 * STACURE CASE STUDY CMS CORE (Node ESM)
 * Modular per-study architecture (`case-studies/<id>/`) synchronized with
 * normalized CMS runtime stores (`data/cms/`), `data/case-studies.json`, and `aa/`.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createCmsValidator } from '../layers/01-foundations/cmsValidator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');

const validator = createCmsValidator();

export const CMS_PATHS = {
  rootDir: ROOT_DIR,
  legacyJson: path.join(ROOT_DIR, 'data', 'case-studies.json'),
  caseStudiesDir: path.join(ROOT_DIR, 'case-studies'),
  caseStudiesManifest: path.join(ROOT_DIR, 'case-studies', 'manifest.json'),
  scaffoldDir: path.join(ROOT_DIR, 'templates', 'case_study_scaffold'),
  cmsDir: path.join(ROOT_DIR, 'data', 'cms'),
  indexFile: path.join(ROOT_DIR, 'data', 'cms', 'index.json'),
  assetsFile: path.join(ROOT_DIR, 'data', 'cms', 'assets.json'),
  studiesDir: path.join(ROOT_DIR, 'data', 'cms', 'studies'),
  draftsDir: path.join(ROOT_DIR, 'data', 'cms', 'drafts'),
  revisionsDir: path.join(ROOT_DIR, 'data', 'cms', 'revisions'),
  imagesDir: path.join(ROOT_DIR, 'images'),
  imageUploadsDir: path.join(ROOT_DIR, 'images', 'uploads'),
  documentsDir: path.join(ROOT_DIR, 'documents'),
  documentUploadsDir: path.join(ROOT_DIR, 'documents', 'uploads'),
  aaDir: path.join(ROOT_DIR, 'aa')
};

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif']);
const DOCUMENT_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.md', '.txt', '.csv', '.json', '.zip', '.pptx', '.xlsx']);
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB
const MAX_STUDY_REVISIONS = 30;
const MAX_WORKSPACE_REVISIONS = 20;

const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.md': 'text/markdown',
  '.txt': 'text/plain',
  '.csv': 'text/csv',
  '.json': 'application/json',
  '.zip': 'application/zip',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};

export function toPosix(p) {
  return validator.toPosix(p);
}

export function slugify(text, fallback = 'item') {
  return validator.slugify(text, fallback);
}

export function safeId(id, fallback = 'study') {
  return validator.slugify(id, fallback);
}

export function computeHash(value) {
  return validator.computeHash(value);
}

export function computeStudyContentHash(study) {
  return validator.computeStudyContentHash(study);
}

export function normalizeStudy(raw, fallbackStatus = 'published') {
  return validator.normalizeStudy(raw, fallbackStatus);
}

export function extractStudyAssetRefs(study) {
  return validator.extractAssetRefs(study);
}

export function writeFileAtomic(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  if (fs.existsSync(targetPath)) {
    try {
      const existing = fs.readFileSync(targetPath);
      const nextBuf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
      if (existing.equals(nextBuf)) return false;
    } catch {
      // Fall through and rewrite
    }
  }
  const tmpPath = `${targetPath}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  fs.writeFileSync(tmpPath, content);
  fs.renameSync(tmpPath, targetPath);
  return true;
}

export function writeJsonAtomic(targetPath, data) {
  return writeFileAtomic(targetPath, JSON.stringify(data, null, 2) + '\n');
}

export function readJsonSafe(targetPath, fallback = null) {
  try {
    if (!fs.existsSync(targetPath)) return fallback;
    return JSON.parse(fs.readFileSync(targetPath, 'utf8'));
  } catch {
    return fallback;
  }
}

function copyDirIncremental(srcDir, destDir, { skipPredicate = null, removeExtra = false } = {}) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });

  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  const activeNames = new Set();

  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'Thumbs.db') continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (skipPredicate && skipPredicate(srcPath, entry)) continue;
    activeNames.add(entry.name);

    if (entry.isDirectory()) {
      copyDirIncremental(srcPath, destPath, { skipPredicate, removeExtra });
    } else if (entry.isFile()) {
      let needsCopy = !fs.existsSync(destPath);
      if (!needsCopy) {
        const sStat = fs.statSync(srcPath);
        const dStat = fs.statSync(destPath);
        if (sStat.size !== dStat.size || Math.floor(sStat.mtimeMs) > Math.floor(dStat.mtimeMs)) {
          needsCopy = true;
        }
      }
      if (needsCopy) {
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }

  if (removeExtra && fs.existsSync(destDir)) {
    for (const entry of fs.readdirSync(destDir, { withFileTypes: true })) {
      if (!activeNames.has(entry.name)) {
        fs.rmSync(path.join(destDir, entry.name), { recursive: true, force: true });
      }
    }
  }
}

function getImageDimensionsFromBuffer(buf, ext) {
  try {
    if (ext === '.png' && buf.length >= 24 && buf.toString('ascii', 1, 4) === 'PNG') {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    if (ext === '.gif' && buf.length >= 10) {
      return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    }
    if ((ext === '.jpg' || ext === '.jpeg') && buf.length > 4) {
      let offset = 2;
      while (offset < buf.length - 8) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        const len = buf.readUInt16BE(offset + 2);
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
        }
        offset += 2 + len;
      }
    }
    if (ext === '.webp' && buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && buf.length >= 30) {
        const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
        return { width: w, height: h };
      }
      if (chunk === 'VP8 ' && buf.length >= 30) {
        return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
      }
      if (chunk === 'VP8L' && buf.length >= 25) {
        const b = buf.readUInt32LE(21);
        return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
      }
    }
    if (ext === '.svg') {
      const text = buf.toString('utf8', 0, Math.min(buf.length, 2048));
      const wMatch = text.match(/\bwidth=["']?([0-9.]+)/i);
      const hMatch = text.match(/\bheight=["']?([0-9.]+)/i);
      if (wMatch && hMatch) return { width: Math.round(Number(wMatch[1])), height: Math.round(Number(hMatch[1])) };
      const vbMatch = text.match(/viewBox=["'][\d.\s-]+?\s+[\d.\s-]+?\s+([0-9.]+)\s+([0-9.]+)["']/i);
      if (vbMatch) return { width: Math.round(Number(vbMatch[1])), height: Math.round(Number(vbMatch[2])) };
    }
  } catch {
    // Non-fatal dimension read failure
  }
  return { width: null, height: null };
}

function buildStudySummary(study) {
  return {
    id: study.id,
    title: study.title,
    category: study.category,
    year: study.year,
    status: study.status,
    updatedAt: study.updatedAt,
    revision: study.revision
  };
}

function ensureStudyModuleScaffold(study) {
  const id = safeId(study?.id);
  const modDir = path.join(CMS_PATHS.caseStudiesDir, id);
  fs.mkdirSync(modDir, { recursive: true });

  const studyJsonPath = path.join(modDir, 'study.json');
  writeJsonAtomic(studyJsonPath, study);

  const studyCssPath = path.join(modDir, 'study.css');
  if (!fs.existsSync(studyCssPath)) {
    const tplCssPath = path.join(CMS_PATHS.scaffoldDir, 'study.css');
    const cssTpl = fs.existsSync(tplCssPath)
      ? fs.readFileSync(tplCssPath, 'utf8')
      : `/* [CASE STUDY: __ID__] Scoped Reader & Card Styles */\n#case-study-modal[data-case-study="__ID__"] {\n}\n\n#work .project-editorial-card[data-case-id="__ID__"] {\n}\n`;
    writeFileAtomic(
      studyCssPath,
      cssTpl.replace(/__ID__/g, id).replace(/__TITLE__/g, String(study?.title || id))
    );
  }

  const studyJsPath = path.join(modDir, 'study.js');
  if (!fs.existsSync(studyJsPath)) {
    const tplJsPath = path.join(CMS_PATHS.scaffoldDir, 'study.js');
    const jsTpl = fs.existsSync(tplJsPath)
      ? fs.readFileSync(tplJsPath, 'utf8')
      : `/* [CASE STUDY: __ID__] Isolated Module Controller */\nexport const meta = {\n  id: '__ID__',\n  title: '__TITLE__',\n  isolated: true\n};\n`;
    writeFileAtomic(
      studyJsPath,
      jsTpl.replace(/__ID__/g, id).replace(/__TITLE__/g, String(study?.title || id).replace(/'/g, "\\'"))
    );
  }
}

export function discoverCaseStudyModules() {
  fs.mkdirSync(CMS_PATHS.caseStudiesDir, { recursive: true });
  const modules = new Map();
  for (const entry of fs.readdirSync(CMS_PATHS.caseStudiesDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name.startsWith('_')) continue;
    const id = safeId(entry.name);
    const dir = path.join(CMS_PATHS.caseStudiesDir, entry.name);
    const dataPath = path.join(dir, 'study.json');
    const cssPath = path.join(dir, 'study.css');
    const jsPath = path.join(dir, 'study.js');
    modules.set(id, {
      id,
      dirName: entry.name,
      relDir: toPosix(path.relative(ROOT_DIR, dir)),
      dir,
      hasData: fs.existsSync(dataPath),
      hasCss: fs.existsSync(cssPath),
      hasJs: fs.existsSync(jsPath),
      dataPath,
      cssPath,
      jsPath
    });
  }
  return modules;
}

export function syncCaseStudyManifest(indexObj = null) {
  const index = indexObj || readJsonSafe(CMS_PATHS.indexFile, { version: '1.0.0', order: [], studies: {} });
  const discovered = discoverCaseStudyModules();
  const order = Array.isArray(index.order) ? index.order : [];
  const orderedIds = [];
  const seen = new Set();

  for (const id of order) {
    if (discovered.has(id) && !seen.has(id)) {
      orderedIds.push(id);
      seen.add(id);
    }
  }
  for (const id of discovered.keys()) {
    if (!seen.has(id)) {
      orderedIds.push(id);
      seen.add(id);
    }
  }

  const nextEntries = orderedIds.map((id) => {
    const mod = discovered.get(id);
    const summary = index.studies?.[id] || {};
    return {
      id,
      title: summary.title || id,
      path: mod.relDir,
      entryData: mod.hasData ? 'study.json' : null,
      entryStyle: mod.hasCss ? 'study.css' : null,
      entryScript: mod.hasJs ? 'study.js' : null,
      isolated: true,
      enabled: true
    };
  });

  const existing = readJsonSafe(CMS_PATHS.caseStudiesManifest, null);
  const sameEntries = existing && JSON.stringify(existing.studies) === JSON.stringify(nextEntries);
  if (sameEntries) return existing;

  const manifest = {
    version: '1.0.0',
    updatedAt: new Date().toISOString(),
    studies: nextEntries
  };
  writeJsonAtomic(CMS_PATHS.caseStudiesManifest, manifest);
  return manifest;
}

export function scanDiskAssets({ save = true } = {}) {
  const existingManifest = readJsonSafe(CMS_PATHS.assetsFile, { version: '1.0.0', assets: [] });
  const prevByPath = new Map();
  for (const asset of existingManifest?.assets || []) {
    if (asset?.path) prevByPath.set(toPosix(asset.path), asset);
  }

  const discovered = new Map();

  function walk(dirPath, kindDefault) {
    if (!fs.existsSync(dirPath)) return;
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'Thumbs.db') continue;
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath, kindDefault);
      } else if (entry.isFile()) {
        const relPath = toPosix(path.relative(ROOT_DIR, fullPath));
        const ext = path.extname(entry.name).toLowerCase();
        const isImg = IMAGE_EXTENSIONS.has(ext);
        const isDoc = DOCUMENT_EXTENSIONS.has(ext);
        if (!isImg && !isDoc) continue;

        const stat = fs.statSync(fullPath);
        const prev = prevByPath.get(relPath);
        const isVariantThumb = /-p-(?:500|800|1080|1600)\.[a-z0-9]+$/i.test(entry.name);
        let width = prev?.width ?? null;
        let height = prev?.height ?? null;
        if (isImg && (width === null || !prev || prev.size !== stat.size)) {
          const dims = getImageDimensionsFromBuffer(fs.readFileSync(fullPath), ext);
          width = dims.width;
          height = dims.height;
        }

        const folder = toPosix(path.dirname(relPath));
        const assetId = prev?.id || `ast-${crypto.createHash('sha256').update(relPath).digest('hex').slice(0, 12)}`;

        discovered.set(relPath, {
          id: assetId,
          path: relPath,
          filename: entry.name,
          folder,
          kind: isImg ? 'image' : 'document',
          mimeType: MIME_BY_EXT[ext] || (isImg ? 'image/octet-stream' : 'application/octet-stream'),
          size: stat.size,
          width,
          height,
          alt: prev?.alt || entry.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
          tags: Array.isArray(prev?.tags) ? prev.tags : [],
          isResponsiveVariant: isVariantThumb,
          uploaded: relPath.startsWith('images/uploads/') || relPath.startsWith('documents/uploads/'),
          existsOnDisk: true,
          createdAt: prev?.createdAt || stat.birthtime?.toISOString?.() || stat.mtime.toISOString(),
          updatedAt: stat.mtime.toISOString()
        });
      }
    }
  }

  walk(CMS_PATHS.imagesDir, 'image');
  walk(CMS_PATHS.documentsDir, 'document');

  // Also scan per-module assets directories (case-studies/<id>/assets/)
  if (fs.existsSync(CMS_PATHS.caseStudiesDir)) {
    for (const entry of fs.readdirSync(CMS_PATHS.caseStudiesDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name.startsWith('_')) continue;
      const modAssetsDir = path.join(CMS_PATHS.caseStudiesDir, entry.name, 'assets');
      if (fs.existsSync(modAssetsDir)) {
        walk(modAssetsDir, 'image');
      }
    }
  }

  // Preserve any registered assets whose disk file went missing so missing-file detection surfaces them
  for (const [relPath, prev] of prevByPath.entries()) {
    if (!discovered.has(relPath)) {
      const fullPath = path.join(ROOT_DIR, relPath);
      if (!fs.existsSync(fullPath)) {
        discovered.set(relPath, {
          ...prev,
          path: relPath,
          existsOnDisk: false,
          updatedAt: prev.updatedAt || new Date().toISOString()
        });
      }
    }
  }

  const assets = Array.from(discovered.values()).sort((a, b) => {
    if (a.uploaded !== b.uploaded) return a.uploaded ? -1 : 1;
    return a.path.localeCompare(b.path);
  });

  const unchanged = existingManifest && JSON.stringify(existingManifest.assets) === JSON.stringify(assets);
  const payload = {
    version: '1.0.0',
    updatedAt: unchanged && existingManifest.updatedAt ? existingManifest.updatedAt : new Date().toISOString(),
    assets
  };

  if (save && !unchanged) {
    writeJsonAtomic(CMS_PATHS.assetsFile, payload);
  }

  return payload;
}

export function auditAssetReferences(studies, assetsManifest) {
  const byPath = new Map((assetsManifest?.assets || []).map((a) => [toPosix(a.path), a]));
  const usageMap = new Map();
  const missingReferences = [];

  for (const study of studies || []) {
    const refs = extractStudyAssetRefs(study);
    for (const ref of refs) {
      const url = ref.url;
      if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('idb://')) {
        continue;
      }
      const normalized = toPosix(url.replace(/^\.\//, ''));
      const asset = byPath.get(normalized);
      const exists = asset ? asset.existsOnDisk !== false : fs.existsSync(path.join(ROOT_DIR, normalized));

      if (!exists) {
        missingReferences.push({
          studyId: study.id,
          studyTitle: study.title,
          path: normalized,
          location: ref.location,
          kind: ref.kind
        });
      } else {
        if (!usageMap.has(normalized)) usageMap.set(normalized, new Set());
        usageMap.get(normalized).add(study.id);
      }
    }
  }

  const enrichedAssets = (assetsManifest?.assets || []).map((asset) => {
    const usedBy = Array.from(usageMap.get(asset.path) || []);
    return {
      ...asset,
      usedBy,
      usageCount: usedBy.length
    };
  });

  return { assets: enrichedAssets, missingReferences };
}

export function syncAssetsToAa() {
  if (!fs.existsSync(CMS_PATHS.aaDir)) return;

  // Mirror images/ -> aa/images/ (skip uploads here so we sync uploads with removeExtra below)
  copyDirIncremental(CMS_PATHS.imagesDir, path.join(CMS_PATHS.aaDir, 'images'), {
    skipPredicate: (_p, entry) => entry.isDirectory() && entry.name === 'uploads'
  });

  // Mirror images/uploads/ -> aa/images/uploads/ & aa/public/images/uploads/ with cleanup of deleted uploads
  if (fs.existsSync(CMS_PATHS.imageUploadsDir)) {
    copyDirIncremental(
      CMS_PATHS.imageUploadsDir,
      path.join(CMS_PATHS.aaDir, 'images', 'uploads'),
      { removeExtra: true }
    );
    copyDirIncremental(
      CMS_PATHS.imageUploadsDir,
      path.join(CMS_PATHS.aaDir, 'public', 'images', 'uploads'),
      { removeExtra: true }
    );
  }

  // Mirror per-module case-studies/<id>/assets/ -> aa/case-studies/<id>/assets/ & aa/public/case-studies/<id>/assets/
  if (fs.existsSync(CMS_PATHS.caseStudiesDir)) {
    for (const entry of fs.readdirSync(CMS_PATHS.caseStudiesDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name.startsWith('_')) continue;
      const modAssets = path.join(CMS_PATHS.caseStudiesDir, entry.name, 'assets');
      if (fs.existsSync(modAssets)) {
        copyDirIncremental(modAssets, path.join(CMS_PATHS.aaDir, 'case-studies', entry.name, 'assets'), { removeExtra: true });
        copyDirIncremental(modAssets, path.join(CMS_PATHS.aaDir, 'public', 'case-studies', entry.name, 'assets'), { removeExtra: true });
      }
    }
  }

  // Mirror documents/ -> aa/public/documents/ so PDF/doc links always work in dev and dist/
  if (fs.existsSync(CMS_PATHS.documentsDir)) {
    copyDirIncremental(
      CMS_PATHS.documentsDir,
      path.join(CMS_PATHS.aaDir, 'public', 'documents'),
      { removeExtra: true }
    );
  }

  // Mirror data/cms/ -> aa/public/data/cms/ (index, assets, studies)
  if (fs.existsSync(CMS_PATHS.cmsDir)) {
    const pubCms = path.join(CMS_PATHS.aaDir, 'public', 'data', 'cms');
    fs.mkdirSync(pubCms, { recursive: true });
    if (fs.existsSync(CMS_PATHS.indexFile)) {
      writeFileAtomic(path.join(pubCms, 'index.json'), fs.readFileSync(CMS_PATHS.indexFile));
    }
    if (fs.existsSync(CMS_PATHS.assetsFile)) {
      writeFileAtomic(path.join(pubCms, 'assets.json'), fs.readFileSync(CMS_PATHS.assetsFile));
    }
    if (fs.existsSync(CMS_PATHS.studiesDir)) {
      copyDirIncremental(CMS_PATHS.studiesDir, path.join(pubCms, 'studies'), { removeExtra: true });
    }
  }
}

export function ensureMigrated() {
  fs.mkdirSync(CMS_PATHS.studiesDir, { recursive: true });
  fs.mkdirSync(CMS_PATHS.draftsDir, { recursive: true });
  fs.mkdirSync(CMS_PATHS.revisionsDir, { recursive: true });
  fs.mkdirSync(CMS_PATHS.imageUploadsDir, { recursive: true });
  fs.mkdirSync(CMS_PATHS.documentUploadsDir, { recursive: true });
  fs.mkdirSync(CMS_PATHS.caseStudiesDir, { recursive: true });

  const indexExists = fs.existsSync(CMS_PATHS.indexFile);
  const legacy = readJsonSafe(CMS_PATHS.legacyJson, { version: '1.0.0', caseStudies: [] });

  if (!indexExists) {
    const legacyList = Array.isArray(legacy?.caseStudies) ? legacy.caseStudies : [];
    const order = [];
    const summaries = {};

    for (const raw of legacyList) {
      const normalized = normalizeStudy(raw, 'published');
      if (!normalized) continue;
      order.push(normalized.id);
      summaries[normalized.id] = buildStudySummary(normalized);
      writeJsonAtomic(path.join(CMS_PATHS.studiesDir, `${normalized.id}.json`), normalized);
      ensureStudyModuleScaffold(normalized);
    }

    writeJsonAtomic(CMS_PATHS.indexFile, {
      version: legacy?.version || '1.0.0',
      updatedAt: new Date().toISOString(),
      order,
      studies: summaries
    });
  }

  // Synchronize modular case-studies/<id>/study.json <-> data/cms/studies/<id>.json
  const index = readJsonSafe(CMS_PATHS.indexFile, { version: '1.0.0', order: [], studies: {} });
  const modules = discoverCaseStudyModules();
  let indexDirty = false;
  const nextOrder = Array.isArray(index.order) ? [...index.order] : [];
  const nextSummaries = { ...(index.studies || {}) };

  // 1. Discover any new or edited modular studies under case-studies/<id>/study.json
  for (const [id, mod] of modules.entries()) {
    if (!mod.hasData) continue;
    const cmsPath = path.join(CMS_PATHS.studiesDir, `${id}.json`);
    const modRaw = readJsonSafe(mod.dataPath);
    const modNorm = normalizeStudy(modRaw, 'published');
    if (!modNorm) continue;

    if (!fs.existsSync(cmsPath)) {
      writeJsonAtomic(cmsPath, modNorm);
      if (!nextOrder.includes(modNorm.id)) {
        nextOrder.push(modNorm.id); // Append at end so existing studies (e.g. SuperGIG) never shift
      }
      nextSummaries[modNorm.id] = buildStudySummary(modNorm);
      indexDirty = true;
    } else {
      const cmsRaw = readJsonSafe(cmsPath);
      const cmsNorm = normalizeStudy(cmsRaw, 'published');
      if (!cmsNorm || computeStudyContentHash(modNorm) !== computeStudyContentHash(cmsNorm)) {
        const modMtime = fs.statSync(mod.dataPath).mtimeMs;
        const cmsMtime = fs.statSync(cmsPath).mtimeMs;
        if (modMtime > cmsMtime + 50) {
          writeJsonAtomic(cmsPath, modNorm);
          nextSummaries[modNorm.id] = buildStudySummary(modNorm);
          indexDirty = true;
        } else if (cmsNorm) {
          writeJsonAtomic(mod.dataPath, cmsNorm);
        }
      }
    }
  }

  // 2. Ensure every CMS study on disk has its modular directory synced if missing
  if (fs.existsSync(CMS_PATHS.studiesDir)) {
    for (const file of fs.readdirSync(CMS_PATHS.studiesDir)) {
      if (!file.endsWith('.json')) continue;
      const cmsPath = path.join(CMS_PATHS.studiesDir, file);
      const norm = normalizeStudy(readJsonSafe(cmsPath), 'published');
      if (!norm) continue;
      const mod = modules.get(norm.id);
      if (!mod || !mod.hasData) {
        ensureStudyModuleScaffold(norm);
      }
      if (!nextOrder.includes(norm.id)) {
        nextOrder.push(norm.id);
        nextSummaries[norm.id] = buildStudySummary(norm);
        indexDirty = true;
      }
    }
  }

  if (indexDirty) {
    writeJsonAtomic(CMS_PATHS.indexFile, {
      version: index.version || '1.0.0',
      updatedAt: new Date().toISOString(),
      order: nextOrder,
      studies: nextSummaries
    });
  }

  const finalIndex = readJsonSafe(CMS_PATHS.indexFile, { version: '1.0.0', order: nextOrder, studies: nextSummaries });
  syncCaseStudyManifest(finalIndex);
  const assetsManifest = scanDiskAssets({ save: true });
  return {
    index: finalIndex,
    assetsManifest
  };
}

export function readAllPublishedStudies() {
  ensureMigrated();
  const index = readJsonSafe(CMS_PATHS.indexFile, { version: '1.0.0', order: [], studies: {} });
  const order = Array.isArray(index.order) ? index.order : [];
  const files = fs.existsSync(CMS_PATHS.studiesDir)
    ? fs.readdirSync(CMS_PATHS.studiesDir).filter((f) => f.endsWith('.json'))
    : [];

  const byId = new Map();
  for (const file of files) {
    const raw = readJsonSafe(path.join(CMS_PATHS.studiesDir, file));
    const norm = normalizeStudy(raw, 'published');
    if (norm) byId.set(norm.id, norm);
  }

  const ordered = [];
  const seen = new Set();
  for (const id of order) {
    if (byId.has(id)) {
      ordered.push(byId.get(id));
      seen.add(id);
    }
  }
  for (const [id, study] of byId.entries()) {
    if (!seen.has(id)) ordered.push(study);
  }

  return { index, studies: ordered };
}

export function compileCaseStudiesJson() {
  const { index, studies } = readAllPublishedStudies();
  const existing = readJsonSafe(CMS_PATHS.legacyJson, null);
  const sameStudies = existing && JSON.stringify(existing.caseStudies) === JSON.stringify(studies);
  const payload = {
    version: index?.version || '1.0.0',
    updatedAt: sameStudies && existing?.updatedAt ? existing.updatedAt : (index?.updatedAt || new Date().toISOString()),
    caseStudies: studies
  };
  writeJsonAtomic(CMS_PATHS.legacyJson, payload);
  return payload;
}

export function readAllDrafts() {
  if (!fs.existsSync(CMS_PATHS.draftsDir)) return {};
  const drafts = {};
  for (const file of fs.readdirSync(CMS_PATHS.draftsDir)) {
    if (!file.endsWith('.json')) continue;
    const data = readJsonSafe(path.join(CMS_PATHS.draftsDir, file));
    if (data && data.id) {
      drafts[data.id] = data;
    }
  }
  return drafts;
}

export function saveDraft(studyId, draftPayload) {
  ensureMigrated();
  const id = safeId(studyId || draftPayload?.id);
  const normalized = normalizeStudy({ ...draftPayload, id }, draftPayload?.status || 'published');
  const record = {
    id,
    savedAt: new Date().toISOString(),
    baseRevision: Number(draftPayload?.revision) || 1,
    contentHash: computeHash(normalized),
    study: normalized
  };
  writeJsonAtomic(path.join(CMS_PATHS.draftsDir, `${id}.json`), record);
  return record;
}

export function discardDraft(studyId) {
  const id = safeId(studyId);
  const target = path.join(CMS_PATHS.draftsDir, `${id}.json`);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { force: true });
    return true;
  }
  return false;
}

export function appendRevision(studyId, snapshot, { source = 'publish', summary = '' } = {}) {
  ensureMigrated();
  const key = studyId === '_workspace' ? '_workspace' : safeId(studyId);
  const revFile = path.join(CMS_PATHS.revisionsDir, `${key}.json`);
  const existing = readJsonSafe(revFile, { studyId: key, revisions: [] });
  const list = Array.isArray(existing.revisions) ? existing.revisions : [];

  const contentHash = computeHash(snapshot);
  if (list.length > 0 && list[0].contentHash === contentHash && source === 'autosave') {
    return list[0];
  }

  const rev = {
    revId: `rev-${Date.now().toString(36)}-${contentHash.slice(0, 6)}`,
    studyId: key,
    timestamp: new Date().toISOString(),
    source,
    summary: summary || (source === 'publish' ? 'Published changes' : 'Snapshot saved'),
    contentHash,
    sectionCount: Array.isArray(snapshot?.sections) ? snapshot.sections.length : (Array.isArray(snapshot) ? snapshot.length : 0),
    snapshot
  };

  const limit = key === '_workspace' ? MAX_WORKSPACE_REVISIONS : MAX_STUDY_REVISIONS;
  const nextList = [rev, ...list].slice(0, limit);
  writeJsonAtomic(revFile, { studyId: key, revisions: nextList });
  return rev;
}

export function getRevisions(studyId = null) {
  ensureMigrated();
  if (studyId) {
    const key = studyId === '_workspace' ? '_workspace' : safeId(studyId);
    const data = readJsonSafe(path.join(CMS_PATHS.revisionsDir, `${key}.json`), { studyId: key, revisions: [] });
    return data.revisions || [];
  }
  const all = {};
  if (fs.existsSync(CMS_PATHS.revisionsDir)) {
    for (const file of fs.readdirSync(CMS_PATHS.revisionsDir)) {
      if (!file.endsWith('.json')) continue;
      const data = readJsonSafe(path.join(CMS_PATHS.revisionsDir, file));
      if (data?.studyId) all[data.studyId] = data.revisions || [];
    }
  }
  return all;
}

export function publishStudy(rawStudy, { order = null, source = 'publish', summary = '' } = {}) {
  ensureMigrated();
  const { index, studies } = readAllPublishedStudies();
  const id = safeId(rawStudy?.id || rawStudy?.title);
  const existing = studies.find((s) => s.id === id);

  if (existing) {
    appendRevision(id, existing, {
      source: source === 'restore' ? 'pre-restore' : 'publish',
      summary: summary || `Backup before ${source}`
    });
  }

  const nextRevision = Math.max(Number(existing?.revision) || 0, Number(rawStudy?.revision) || 0) + 1;
  const nextStudy = normalizeStudy({
    ...rawStudy,
    id,
    revision: nextRevision,
    updatedAt: new Date().toISOString()
  }, rawStudy?.status || 'published');

  // Write ONLY the target study to CMS store + its isolated case-studies/<id>/ folder
  writeJsonAtomic(path.join(CMS_PATHS.studiesDir, `${id}.json`), nextStudy);
  ensureStudyModuleScaffold(nextStudy);

  // Append newly added studies to the end of index.order so existing studies (like SuperGIG) never shift!
  const nextOrder = Array.isArray(order) && order.length
    ? order.map((x) => safeId(x))
    : (index.order.includes(id) ? index.order : [...index.order, id]);

  const nextSummaries = { ...(index.studies || {}) };
  nextSummaries[id] = buildStudySummary(nextStudy);

  const nextIndex = {
    version: index.version || '1.0.0',
    updatedAt: new Date().toISOString(),
    order: nextOrder,
    studies: nextSummaries
  };
  writeJsonAtomic(CMS_PATHS.indexFile, nextIndex);
  syncCaseStudyManifest(nextIndex);

  if (!existing) {
    appendRevision(id, nextStudy, { source, summary: summary || `Initial publish of "${nextStudy.title}"` });
  }

  discardDraft(id);
  compileCaseStudiesJson();
  return nextStudy;
}

export function publishWorkspace(rawStudies, { source = 'publish', summary = 'Workspace update' } = {}) {
  ensureMigrated();
  const { studies: prevStudies, index } = readAllPublishedStudies();
  appendRevision('_workspace', prevStudies, { source: `pre-${source}`, summary: `Workspace backup before ${summary}` });

  const prevById = new Map(prevStudies.map((s) => [s.id, s]));
  const nextOrder = [];
  const nextSummaries = {};
  const validIds = new Set();

  for (const raw of rawStudies) {
    const id = safeId(raw?.id || raw?.title);
    const prev = prevById.get(id);
    const normalizedCandidate = normalizeStudy({ ...raw, id }, raw?.status || 'published');
    if (!normalizedCandidate) continue;

    // Surgical isolation: if an existing study's canonical content did NOT change,
    // preserve its exact file, timestamp, and revision without touching it on disk!
    const contentChanged = !prev || computeStudyContentHash(prev) !== computeStudyContentHash(normalizedCandidate);
    let finalStudy;

    if (!contentChanged && prev) {
      finalStudy = prev;
    } else {
      const nextRev = prev ? Number(prev.revision || 1) + 1 : 1;
      finalStudy = normalizeStudy({
        ...raw,
        id,
        revision: nextRev,
        updatedAt: new Date().toISOString()
      }, raw?.status || 'published');

      if (prev) {
        appendRevision(id, prev, { source, summary: summary || `Updated "${finalStudy.title}"` });
      }
      writeJsonAtomic(path.join(CMS_PATHS.studiesDir, `${finalStudy.id}.json`), finalStudy);
      ensureStudyModuleScaffold(finalStudy);
    }

    validIds.add(finalStudy.id);
    nextOrder.push(finalStudy.id);
    nextSummaries[finalStudy.id] = buildStudySummary(finalStudy);
    discardDraft(finalStudy.id);
  }

  // Remove studies deleted from workspace (after _workspace backup above)
  if (fs.existsSync(CMS_PATHS.studiesDir)) {
    for (const file of fs.readdirSync(CMS_PATHS.studiesDir)) {
      const id = file.replace(/\.json$/, '');
      if (file.endsWith('.json') && !validIds.has(id)) {
        fs.rmSync(path.join(CMS_PATHS.studiesDir, file), { force: true });
        discardDraft(id);
      }
    }
  }

  const nextIndex = {
    version: index?.version || '1.0.0',
    updatedAt: new Date().toISOString(),
    order: nextOrder,
    studies: nextSummaries
  };
  writeJsonAtomic(CMS_PATHS.indexFile, nextIndex);
  syncCaseStudyManifest(nextIndex);

  return compileCaseStudiesJson();
}

export function deleteStudyFromDisk(studyId) {
  ensureMigrated();
  const id = safeId(studyId);
  const { index, studies } = readAllPublishedStudies();
  if (studies.length <= 1) {
    throw new Error('Cannot delete the last remaining case study.');
  }
  const targetStudy = studies.find((s) => s.id === id);
  if (!targetStudy) {
    throw new Error(`Case study "${id}" not found.`);
  }

  appendRevision('_workspace', studies, {
    source: 'pre-delete',
    summary: `Backup before deleting "${targetStudy.title}"`
  });
  appendRevision(id, targetStudy, {
    source: 'pre-delete',
    summary: `Deleted "${targetStudy.title}"`
  });

  const studyPath = path.join(CMS_PATHS.studiesDir, `${id}.json`);
  if (fs.existsSync(studyPath)) fs.rmSync(studyPath, { force: true });
  const modDataPath = path.join(CMS_PATHS.caseStudiesDir, id, 'study.json');
  if (fs.existsSync(modDataPath)) fs.rmSync(modDataPath, { force: true });
  discardDraft(id);

  const nextOrder = (index.order || []).filter((item) => item !== id);
  const nextSummaries = { ...(index.studies || {}) };
  delete nextSummaries[id];

  const nextIndex = {
    ...index,
    updatedAt: new Date().toISOString(),
    order: nextOrder,
    studies: nextSummaries
  };
  writeJsonAtomic(CMS_PATHS.indexFile, nextIndex);
  syncCaseStudyManifest(nextIndex);

  compileCaseStudiesJson();
  return true;
}

export function reorderStudiesOnDisk(nextOrder) {
  ensureMigrated();
  const { index, studies } = readAllPublishedStudies();
  const existingSet = new Set(studies.map((s) => s.id));
  const cleaned = [];
  for (const rawId of nextOrder || []) {
    const id = safeId(rawId);
    if (existingSet.has(id) && !cleaned.includes(id)) cleaned.push(id);
  }
  for (const s of studies) {
    if (!cleaned.includes(s.id)) cleaned.push(s.id);
  }
  const nextIndex = {
    ...index,
    updatedAt: new Date().toISOString(),
    order: cleaned
  };
  writeJsonAtomic(CMS_PATHS.indexFile, nextIndex);
  syncCaseStudyManifest(nextIndex);
  return compileCaseStudiesJson();
}

export function restoreRevisionOnDisk(studyId, revId) {
  ensureMigrated();
  const key = studyId === '_workspace' ? '_workspace' : safeId(studyId);
  const revisions = getRevisions(key);
  const match = revisions.find((r) => r.revId === revId);
  if (!match) throw new Error(`Revision "${revId}" not found.`);

  if (key === '_workspace') {
    if (!Array.isArray(match.snapshot)) throw new Error('Invalid workspace snapshot.');
    publishWorkspace(match.snapshot, { source: 'restore', summary: `Restored workspace revision ${revId}` });
    return { restoredType: 'workspace', revId };
  }

  const restored = publishStudy(match.snapshot, {
    source: 'restore',
    summary: `Restored revision from ${match.timestamp}`
  });
  return { restoredType: 'study', study: restored, revId };
}

export function saveUploadedAsset({ buffer, originalName, mimeType = '', alt = '', tags = [], studyId = '' }) {
  ensureMigrated();
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Upload payload is empty.');
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error(`File exceeds maximum upload limit (${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB).`);
  }

  const rawName = path.basename(String(originalName || 'asset.bin'));
  const ext = path.extname(rawName).toLowerCase();
  const isImg = IMAGE_EXTENSIONS.has(ext);
  const isDoc = DOCUMENT_EXTENSIONS.has(ext);
  if (!isImg && !isDoc) {
    throw new Error(`Unsupported file extension "${ext || '(none)'}". Allowed images: PNG, JPG, WEBP, GIF, SVG, AVIF. Documents: PDF, DOCX, MD, TXT, CSV, JSON, ZIP.`);
  }

  const baseSlug = slugify(path.basename(rawName, ext), isImg ? 'image' : 'document').slice(0, 48);
  const hash8 = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 8);
  const fileName = `${baseSlug}-${hash8}${ext}`;
  const baseUploadDir = isImg ? CMS_PATHS.imageUploadsDir : CMS_PATHS.documentUploadsDir;
  const scopedStudyId = studyId ? safeId(studyId) : '';
  const targetDir = scopedStudyId ? path.join(baseUploadDir, scopedStudyId) : baseUploadDir;
  const fullPath = path.join(targetDir, fileName);
  const relPath = toPosix(path.relative(ROOT_DIR, fullPath));

  fs.mkdirSync(targetDir, { recursive: true });
  writeFileAtomic(fullPath, buffer);

  const manifest = scanDiskAssets({ save: false });
  const idx = manifest.assets.findIndex((a) => a.path === relPath);
  if (idx !== -1) {
    if (alt) manifest.assets[idx].alt = String(alt).trim();
    if (Array.isArray(tags) && tags.length) manifest.assets[idx].tags = tags;
    if (mimeType && manifest.assets[idx].mimeType === 'application/octet-stream') {
      manifest.assets[idx].mimeType = mimeType;
    }
  }
  manifest.updatedAt = new Date().toISOString();
  writeJsonAtomic(CMS_PATHS.assetsFile, manifest);
  syncAssetsToAa();

  const savedAsset = manifest.assets.find((a) => a.path === relPath);
  return savedAsset;
}

export function updateAssetMetaOnDisk(assetId, patch = {}) {
  ensureMigrated();
  const manifest = scanDiskAssets({ save: false });
  const target = manifest.assets.find((a) => a.id === assetId || a.path === toPosix(assetId));
  if (!target) throw new Error(`Asset "${assetId}" not found.`);

  if (typeof patch.alt === 'string') target.alt = patch.alt.trim();
  if (Array.isArray(patch.tags)) target.tags = patch.tags.map((t) => String(t).trim()).filter(Boolean);

  if (typeof patch.relinkPath === 'string' && patch.relinkPath.trim()) {
    const relinked = toPosix(patch.relinkPath.trim());
    const full = path.join(ROOT_DIR, relinked);
    if (!fs.existsSync(full)) throw new Error(`Relink target "${relinked}" does not exist on disk.`);
    target.existsOnDisk = true;
  }

  target.updatedAt = new Date().toISOString();
  manifest.updatedAt = new Date().toISOString();
  writeJsonAtomic(CMS_PATHS.assetsFile, manifest);
  return target;
}

export function deleteAssetOnDisk(assetId, { force = false } = {}) {
  ensureMigrated();
  const manifest = scanDiskAssets({ save: false });
  const { studies } = readAllPublishedStudies();
  const audited = auditAssetReferences(studies, manifest);
  const target = audited.assets.find((a) => a.id === assetId || a.path === toPosix(assetId));
  if (!target) throw new Error(`Asset "${assetId}" not found.`);

  if (target.usageCount > 0 && !force) {
    const err = new Error(`Asset is still referenced by ${target.usageCount} case stud${target.usageCount === 1 ? 'y' : 'ies'}: ${target.usedBy.join(', ')}`);
    err.code = 'ASSET_IN_USE';
    err.usedBy = target.usedBy;
    throw err;
  }

  const fullPath = path.resolve(ROOT_DIR, target.path);
  const uploadsImgRoot = path.resolve(CMS_PATHS.imageUploadsDir);
  const uploadsDocRoot = path.resolve(CMS_PATHS.documentUploadsDir);
  const isUpload = fullPath.startsWith(uploadsImgRoot + path.sep) || fullPath.startsWith(uploadsDocRoot + path.sep);

  if (isUpload && fs.existsSync(fullPath)) {
    fs.rmSync(fullPath, { force: true });
  }

  manifest.assets = manifest.assets.filter((a) => a.id !== target.id);
  manifest.updatedAt = new Date().toISOString();
  writeJsonAtomic(CMS_PATHS.assetsFile, manifest);
  syncAssetsToAa();

  return { deletedId: target.id, deletedPath: target.path, removedFile: isUpload };
}

export function loadFullCmsState() {
  ensureMigrated();
  const { index, studies } = readAllPublishedStudies();
  const drafts = readAllDrafts();
  const assetsManifest = scanDiskAssets({ save: true });
  const { assets, missingReferences } = auditAssetReferences(studies, assetsManifest);
  const studyHashes = Object.fromEntries(studies.map((s) => [s.id, computeHash(s)]));

  return {
    version: index.version || '1.0.0',
    seedHash: computeHash(studies),
    studyHashes,
    updatedAt: index.updatedAt,
    index,
    studies,
    drafts,
    assets,
    missingReferences
  };
}
