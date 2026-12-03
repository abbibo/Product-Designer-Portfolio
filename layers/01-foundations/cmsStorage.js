/* [LAYER 01] IndexedDB + LocalStorage Persistence Adapter for Drafts, Offline Blobs & Revisions */
export function createCmsStorage() {
  const DB_NAME = 'stacure-cms-db';
  const DB_VERSION = 1;
  const LEGACY_LS_KEY = 'stacure-case-studies-v1';
  const META_LS_KEY = 'stacure-cms-meta-v1';

  const memoryDrafts = new Map();
  const memoryAssets = new Map();
  const memoryRevisions = new Map();
  const memoryMeta = new Map();
  const objectUrlCache = new Map();

  let dbPromise = null;
  let idbBroken = false;

  function openDb() {
    if (idbBroken || typeof indexedDB === 'undefined') return Promise.resolve(null);
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('drafts')) {
            db.createObjectStore('drafts', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('assets')) {
            db.createObjectStore('assets', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('revisions')) {
            const store = db.createObjectStore('revisions', { keyPath: 'revId' });
            store.createIndex('studyId', 'studyId', { unique: false });
          }
          if (!db.objectStoreNames.contains('meta')) {
            db.createObjectStore('meta', { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          idbBroken = true;
          resolve(null);
        };
      } catch {
        idbBroken = true;
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function withStore(storeName, mode, fn) {
    const db = await openDb();
    if (!db) return null;
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const res = fn(store);
        tx.oncomplete = () => resolve(res?.result ?? true);
        tx.onerror = () => reject(tx.error || new Error(`IndexedDB tx failed on ${storeName}`));
      } catch (err) {
        reject(err);
      }
    });
  }

  function idbGetAll(storeName) {
    return openDb().then((db) => {
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readonly');
          const req = tx.objectStore(storeName).getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => resolve([]);
        } catch {
          resolve([]);
        }
      });
    });
  }

  async function saveDraft(id, record) {
    const clean = { ...record, id };
    memoryDrafts.set(id, clean);
    try {
      await withStore('drafts', 'readwrite', (store) => store.put(clean));
    } catch (_) {}
    return clean;
  }

  async function deleteDraft(id) {
    memoryDrafts.delete(id);
    try {
      await withStore('drafts', 'readwrite', (store) => store.delete(id));
    } catch (_) {}
  }

  async function loadAllDrafts() {
    const rows = await idbGetAll('drafts');
    if (Array.isArray(rows)) {
      rows.forEach((r) => {
        if (r?.id) memoryDrafts.set(r.id, r);
      });
    }
    const out = {};
    memoryDrafts.forEach((v, k) => { out[k] = v; });
    return out;
  }

  async function clearAllDrafts() {
    memoryDrafts.clear();
    try {
      await withStore('drafts', 'readwrite', (store) => store.clear());
    } catch (_) {}
  }

  async function saveOfflineAsset(assetRecord) {
    memoryAssets.set(assetRecord.id, assetRecord);
    if (assetRecord.blob && typeof URL !== 'undefined' && URL.createObjectURL) {
      if (!objectUrlCache.has(assetRecord.id)) {
        objectUrlCache.set(assetRecord.id, URL.createObjectURL(assetRecord.blob));
      }
    }
    try {
      await withStore('assets', 'readwrite', (store) => store.put(assetRecord));
    } catch (_) {}
    return assetRecord;
  }

  async function loadOfflineAssets() {
    const rows = await idbGetAll('assets');
    if (Array.isArray(rows)) {
      rows.forEach((r) => {
        if (!r?.id) return;
        memoryAssets.set(r.id, r);
        if (r.blob && typeof URL !== 'undefined' && URL.createObjectURL && !objectUrlCache.has(r.id)) {
          objectUrlCache.set(r.id, URL.createObjectURL(r.blob));
        }
      });
    }
    return Array.from(memoryAssets.values());
  }

  async function deleteOfflineAsset(assetId) {
    memoryAssets.delete(assetId);
    const cachedUrl = objectUrlCache.get(assetId);
    if (cachedUrl && typeof URL !== 'undefined' && URL.revokeObjectURL) {
      URL.revokeObjectURL(cachedUrl);
    }
    objectUrlCache.delete(assetId);
    try {
      await withStore('assets', 'readwrite', (store) => store.delete(assetId));
    } catch (_) {}
  }

  function resolveIdbAssetUrl(idbPath) {
    if (!idbPath || typeof idbPath !== 'string' || !idbPath.startsWith('idb://')) return '';
    const assetId = idbPath.slice('idb://'.length);
    if (objectUrlCache.has(assetId)) return objectUrlCache.get(assetId);
    const rec = memoryAssets.get(assetId);
    if (rec?.blob && typeof URL !== 'undefined' && URL.createObjectURL) {
      const objUrl = URL.createObjectURL(rec.blob);
      objectUrlCache.set(assetId, objUrl);
      return objUrl;
    }
    return '';
  }

  async function saveRevision(revRecord, maxPerStudy = 30) {
    memoryRevisions.set(revRecord.revId, revRecord);
    try {
      await withStore('revisions', 'readwrite', (store) => store.put(revRecord));
      const all = await loadRevisions(revRecord.studyId);
      if (all.length > maxPerStudy) {
        const toDrop = all.slice(maxPerStudy);
        await withStore('revisions', 'readwrite', (store) => {
          toDrop.forEach((item) => {
            memoryRevisions.delete(item.revId);
            store.delete(item.revId);
          });
        });
      }
    } catch (_) {}
    return revRecord;
  }

  async function loadRevisions(studyId = null) {
    const rows = await idbGetAll('revisions');
    if (Array.isArray(rows)) {
      rows.forEach((r) => {
        if (r?.revId) memoryRevisions.set(r.revId, r);
      });
    }
    const list = Array.from(memoryRevisions.values());
    const filtered = studyId ? list.filter((r) => r.studyId === studyId) : list;
    return filtered.sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
  }

  async function setMeta(key, value) {
    memoryMeta.set(key, value);
    try {
      await withStore('meta', 'readwrite', (store) => store.put({ key, value }));
    } catch (_) {}
    try {
      if (typeof localStorage !== 'undefined') {
        const existing = JSON.parse(localStorage.getItem(META_LS_KEY) || '{}');
        existing[key] = value;
        localStorage.setItem(META_LS_KEY, JSON.stringify(existing));
      }
    } catch (_) {}
  }

  async function getMeta(key, fallback = null) {
    if (memoryMeta.has(key)) return memoryMeta.get(key);
    const rows = await idbGetAll('meta');
    if (Array.isArray(rows)) {
      rows.forEach((r) => { if (r?.key) memoryMeta.set(r.key, r.value); });
      if (memoryMeta.has(key)) return memoryMeta.get(key);
    }
    try {
      if (typeof localStorage !== 'undefined') {
        const existing = JSON.parse(localStorage.getItem(META_LS_KEY) || '{}');
        if (Object.prototype.hasOwnProperty.call(existing, key)) return existing[key];
      }
    } catch (_) {}
    return fallback;
  }

  function readLegacyLocalStorage() {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(LEGACY_LS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.caseStudies) && parsed.caseStudies.length > 0) {
        return parsed;
      }
    } catch (_) {}
    return null;
  }

  function clearLegacyLocalStorage() {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(LEGACY_LS_KEY);
    } catch (_) {}
  }

  return {
    saveDraft,
    deleteDraft,
    loadAllDrafts,
    clearAllDrafts,
    saveOfflineAsset,
    loadOfflineAssets,
    deleteOfflineAsset,
    resolveIdbAssetUrl,
    saveRevision,
    loadRevisions,
    setMeta,
    getMeta,
    readLegacyLocalStorage,
    clearLegacyLocalStorage
  };
}
