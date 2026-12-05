/**
 * STACURE MODULAR ARCHITECTURE RUNTIME v4.1
 * Generated from portfolio.manifest.json — Layers & Isolated Section Controllers
 */

(function () {
  'use strict';

  /* =========================================================================
     LAYER 01: FOUNDATIONS (Registry, Theme, Web Audio, Cursor, Motion, CMS)
     ========================================================================= */
  const RegistryModule = (() => {
/* [LAYER 01] Modular Section Registry & Inter-Layer Event Bus */
function createPortfolioContext() {
  const registeredSections = new Map();
  const listeners = new Map();

  const events = {
    on(eventName, handler) {
      if (!listeners.has(eventName)) listeners.set(eventName, new Set());
      listeners.get(eventName).add(handler);
      return () => listeners.get(eventName)?.delete(handler);
    },
    emit(eventName, detail = {}) {
      listeners.get(eventName)?.forEach((fn) => {
        try { fn(detail); } catch (err) { console.error(`[Stacure Event Error: ${eventName}]`, err); }
      });
    }
  };

  return {
    events,
    registerSection(meta, element, cleanupFn = null) {
      registeredSections.set(meta.id, { ...meta, element, cleanup: cleanupFn });
    },
    getSections(layerId = null) {
      const list = Array.from(registeredSections.values());
      return layerId ? list.filter((s) => s.layerId === layerId) : list;
    },
    inspect() {
      return Array.from(registeredSections.values()).map(({ id, anchor, layerId, title, label }) => ({
        id, anchor, layerId, title, label
      }));
    }
  };
}
return { createPortfolioContext };
})();
  const ThemeModule = (() => {
/* [LAYER 01] Theme Engine (Archival Paper Light Default / Dark / System + Cross-Tab & OS Sync) */
function initThemeEngine(ctx) {
  const STORAGE_KEY = 'stacure-theme';
  const buttons = document.querySelectorAll('.theme-option-btn');
  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getSystemTheme() {
    return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
  }

  function getEffectiveTheme(pref) {
    if (pref === 'system') return getSystemTheme();
    return pref === 'dark' ? 'dark' : 'light';
  }

  function updateActiveButtons(pref) {
    buttons.forEach((btn) => {
      const val = btn.getAttribute('data-theme-val');
      const isMatch = val === pref;
      btn.setAttribute('aria-checked', isMatch ? 'true' : 'false');
      btn.classList.toggle('active', isMatch);
    });
  }

  function applyTheme(pref, animate = true) {
    const effective = getEffectiveTheme(pref);
    if (animate) document.documentElement.classList.add('theme-transitioning');

    document.documentElement.setAttribute('data-theme', effective);
    document.documentElement.setAttribute('data-theme-preference', pref);
    try { localStorage.setItem(STORAGE_KEY, pref); } catch (_) { }

    updateActiveButtons(pref);
    ctx?.events?.emit('theme:change', { preference: pref, theme: effective });

    if (animate) {
      setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 320);
    }
  }

  // Default to GenXell Archival Cream Paper ('light') unless user explicitly saved another preference
  let savedPref = 'light';
  try { savedPref = localStorage.getItem(STORAGE_KEY) || 'light'; } catch (_) { }
  applyTheme(savedPref, false);

  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      applyTheme(btn.getAttribute('data-theme-val'), true);
      ctx?.audio?.click();
    });

    btn.addEventListener('keydown', (e) => {
      let nextIndex = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        nextIndex = (idx + 1) % buttons.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        nextIndex = (idx - 1 + buttons.length) % buttons.length;
      }
      if (nextIndex !== null) {
        buttons[nextIndex].focus();
        applyTheme(buttons[nextIndex].getAttribute('data-theme-val'), true);
        ctx?.audio?.click();
      }
    });
  });

  if (mediaQuery) {
    mediaQuery.addEventListener('change', () => {
      let pref = 'light';
      try { pref = localStorage.getItem(STORAGE_KEY) || 'light'; } catch (_) { }
      if (pref === 'system') applyTheme('system', true);
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) applyTheme(e.newValue || 'light', true);
  });

  return { applyTheme, getEffectiveTheme };
}
return { initThemeEngine };
})();
  const AudioModule = (() => {
/* [LAYER 01] Zero-Latency Web Audio API Micro-Sound Synthesizer (Default OFF) */
function initSoundSystem() {
  let audioCtx = null;
  let isSoundEnabled = false;

  const toggleBtn = document.getElementById('sound-toggle');
  const labelSpan = document.getElementById('sound-toggle-label');

  function enableSound(playFeedback) {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    isSoundEnabled = true;
    if (toggleBtn) {
      toggleBtn.classList.add('is-active');
      toggleBtn.setAttribute('aria-pressed', 'true');
    }
    if (labelSpan) labelSpan.textContent = 'SOUND: ON';
    try { localStorage.setItem('stacure_sound_enabled', 'true'); } catch (_) {}
    if (playFeedback) click();
  }

  function disableSound() {
    isSoundEnabled = false;
    if (toggleBtn) {
      toggleBtn.classList.remove('is-active');
      toggleBtn.setAttribute('aria-pressed', 'false');
    }
    if (labelSpan) labelSpan.textContent = 'SOUND: OFF';
    try { localStorage.setItem('stacure_sound_enabled', 'false'); } catch (_) {}
  }

  function hover() {
    if (!isSoundEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(820, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(890, audioCtx.currentTime + 0.02);
      gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.025);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.025);
    } catch (_) {}
  }

  function click() {
    if (!isSoundEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.045);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.045);
    } catch (_) {}
  }

  function chime(ascending = true) {
    if (!isSoundEnabled || !audioCtx) return;
    try {
      const f1 = ascending ? 523.25 : 659.25;
      const f2 = ascending ? 659.25 : 523.25;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f1, audioCtx.currentTime);
      osc.frequency.setValueAtTime(f2, audioCtx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.16);
    } catch (_) {}
  }

  if (toggleBtn) {
    try {
      if (localStorage.getItem('stacure_sound_enabled') === 'true') enableSound(false);
    } catch (_) {}
    toggleBtn.addEventListener('click', () => (isSoundEnabled ? disableSound() : enableSound(true)));
  }

  return { hover, click, chime };
}
return { initSoundSystem };
})();
  const CursorModule = (() => {
/* [LAYER 01] Custom Follower Cursor & Context Awareness */
function initCustomCursor(audio) {
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
    return { rebind: () => {} };
  }

  const dot = document.createElement('div');
  dot.className = 'custom-cursor-dot';
  dot.setAttribute('data-layer-id', 'layer-04-overlays');
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  const follower = document.createElement('div');
  follower.className = 'custom-cursor-follower';
  follower.setAttribute('data-layer-id', 'layer-04-overlays');
  follower.setAttribute('aria-hidden', 'true');
  document.body.appendChild(follower);

  let mouseX = -100, mouseY = -100;
  let followerX = -100, followerY = -100;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  function renderFollower() {
    followerX += (mouseX - followerX) * 0.16;
    followerY += (mouseY - followerY) * 0.16;
    follower.style.transform = `translate(${followerX}px, ${followerY}px)`;
    requestAnimationFrame(renderFollower);
  }
  requestAnimationFrame(renderFollower);

  function bindCursorContext(scopeEl = document) {
    const elements = scopeEl.querySelectorAll('[data-cursor], a, button, .project-editorial-card');
    elements.forEach((el) => {
      if (el.dataset.cursorBound === '1') return;
      el.dataset.cursorBound = '1';

      el.addEventListener('mouseenter', () => {
        const customLabel = el.getAttribute('data-cursor');
        follower.classList.add('is-hover');
        if (customLabel) {
          follower.classList.add('has-label');
          follower.textContent = customLabel;
        }
        audio?.hover();
      });

      el.addEventListener('mouseleave', () => {
        follower.classList.remove('is-hover', 'has-label');
        follower.textContent = '';
      });
    });
  }

  bindCursorContext();
  window.rebindCursor = () => bindCursorContext(document);
  return { rebind: bindCursorContext };
}
return { initCustomCursor };
})();
  const MotionModule = (() => {
/* [LAYER 01] Global Motion Primitives: Scroll Progress, Reveals, Magnetic Pull & IST Clock */
function initGlobalMotion() {
  // 1. Reading Progress Bar
  const bar = document.getElementById('scroll-progress');
  if (bar) {
    window.addEventListener('scroll', () => {
      const scrollTotal = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollTotal > 0 ? (window.scrollY / scrollTotal) * 100 : 0;
      bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }, { passive: true });
  }

  // 2. Scroll Reveal Observer
  const reveals = document.querySelectorAll('.reveal-init');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((r) => r.classList.add('revealed'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((r) => observer.observe(r));
  }

  // 3. Magnetic Buttons
  if (
    !window.matchMedia('(hover: none) and (pointer: coarse)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 4. Real-Time Dynamic Local Time Clock (Asia/Kolkata IST)
  const clockElements = document.querySelectorAll('.live-local-time');
  if (clockElements.length > 0) {
    const updateTime = () => {
      const timeStr = new Date().toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      clockElements.forEach((el) => {
        el.textContent = `${timeStr} IST • Available for Work`;
      });
    };
    updateTime();
    setInterval(updateTime, 1000);
  }
}
return { initGlobalMotion };
})();
  const CmsStorageModule = (() => {
/* [LAYER 01] IndexedDB + LocalStorage Persistence Adapter for Drafts, Offline Blobs & Revisions */
function createCmsStorage() {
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
return { createCmsStorage };
})();
  const CmsValidatorModule = (() => {
/* [LAYER 01] CMS Schema Normalization, Validation, Diffing & Asset Reference Scanner */
function createCmsValidator() {
  const BLOCK_CATALOG = [
    { type: 'paragraph', category: 'text', label: 'Paragraph', hint: 'Editorial prose block' },
    { type: 'subheading', category: 'text', label: 'Subheading + Copy', hint: 'Feature or chapter narrative' },
    { type: 'callout', category: 'text', label: 'Insight Callout', hint: 'Highlighted insight card' },
    { type: 'quote', category: 'text', label: 'Pull Quote', hint: 'User or research quote' },
    { type: 'bullet-list', category: 'text', label: 'Editorial List', hint: 'Numbered or bulleted takeaways' },
    { type: 'split-two-col', category: 'text', label: '2-Column Split', hint: 'Side-by-side comparison or takeaways' },
    { type: 'image-showcase', category: 'media', label: 'Image Showcase', hint: 'Full-width framed visual' },
    { type: 'media-grid', category: 'media', label: 'Media Gallery Grid', hint: '1-4 col screens + captions' },
    { type: 'carousel', category: 'media', label: 'Interactive Carousel', hint: 'Swipeable slides + device frames' },
    { type: 'attachments', category: 'media', label: 'Documents & Links', hint: 'Downloadable PDFs, decks, specs' },
    { type: 'metadata-grid', category: 'data', label: 'Metadata Grid', hint: 'Role, Timeline, Tooling, Scope' },
    { type: 'step-cards-grid', category: 'data', label: 'Step / Journey Cards', hint: 'Numbered 2-3 col cards' },
    { type: 'metrics-row', category: 'data', label: 'Impact Metrics', hint: 'KPI outcomes grid' },
    { type: 'table', category: 'data', label: 'Comparison Table', hint: 'Structured matrix with editable cells' }
  ];

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function slugify(text, fallback = 'case-study') {
    return String(text || fallback)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `${fallback}-${Date.now().toString(36)}`;
  }

  function uniqueId(base, existingIds) {
    const clean = slugify(base);
    let candidate = clean;
    let idx = 2;
    while (existingIds && existingIds.has(candidate)) {
      candidate = `${clean}-${idx++}`;
    }
    return candidate;
  }

  function computeHash(value) {
    const str = typeof value === 'string' ? value : JSON.stringify(value);
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function isSafeUrl(url) {
    if (!url || typeof url !== 'string') return true;
    const trimmed = url.trim();
    if (!trimmed) return true;
    if (/^(javascript|vbscript|data:text\/html)/i.test(trimmed)) return false;
    return true;
  }

  function createDefaultBlock(type = 'paragraph') {
    const uid = `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const defaultImg = 'images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg';
    switch (type) {
      case 'paragraph':
        return { id: uid, type: 'paragraph', text: 'Write your editorial narrative here. Focus on user context, design intent, and concrete decisions.' };
      case 'subheading':
        return { id: uid, type: 'subheading', title: 'Feature or Design Step Title', text: 'Describe how this flow solves the core problem with clarity and minimal cognitive friction.' };
      case 'metadata-grid':
        return {
          id: uid,
          type: 'metadata-grid',
          items: [
            { label: 'Role', values: ['Lead Product Designer'] },
            { label: 'Timeline', values: ['8 Weeks'] },
            { label: 'Team', values: ['Product Manager', '2 Engineers'] },
            { label: 'Skills', values: ['User Research', 'UI/UX', 'Prototyping'] }
          ]
        };
      case 'callout':
        return {
          id: uid,
          type: 'callout',
          eyebrow: 'Key Insight',
          title: 'Core Synthesis',
          text: 'Highlight the decisive research takeaway, architectural pivot, or engineering breakthrough here.'
        };
      case 'step-cards-grid':
        return {
          id: uid,
          type: 'step-cards-grid',
          columns: 3,
          cards: [
            { label: '[01] DISCOVER', title: 'Initial Friction', body: 'Users struggled to locate primary actions during time-critical tasks.' },
            { label: '[02] DEFINE', title: 'Mental Model Gap', body: 'Terminology mirrored backend schemas rather than user workflows.' },
            { label: '[03] DELIVER', title: 'Guided Clarity', body: 'Progressive disclosure reduced cognitive load across key journeys.' }
          ]
        };
      case 'media-grid':
        return {
          id: uid,
          type: 'media-grid',
          title: '',
          columns: 3,
          aspect: 'default',
          items: [
            { image: defaultImg, title: 'Insight 01', caption: 'Short editorial caption explaining what this artifact demonstrates.' },
            { image: 'images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg', title: 'Insight 02', caption: 'Short editorial caption explaining the interaction pattern.' },
            { image: 'images/cdn/69c76fe56a27450e9081c899_Work_3.jpg', title: 'Insight 03', caption: 'Short editorial caption comparing before and after states.' }
          ]
        };
      case 'carousel':
        return {
          id: uid,
          type: 'carousel',
          slides: [
            { image: defaultImg, title: 'Exploration 01', caption: 'Early wireflow validating the core user interaction.', frame: 'browser' },
            { image: 'images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg', title: 'Exploration 02', caption: 'Refined visual iteration tested with target users.', frame: 'phone' }
          ]
        };
      case 'image-showcase':
        return {
          id: uid,
          type: 'image-showcase',
          title: '',
          image: defaultImg,
          frame: 'browser',
          fit: 'cover',
          caption: 'Full-width product showcase visual with subtle editorial framing.'
        };
      case 'attachments':
        return {
          id: uid,
          type: 'attachments',
          title: 'Supporting Documents & Artifacts',
          items: [
            { title: 'Product Spec / Research Deck', url: '', kind: 'document', caption: 'Upload or link a PDF, Figma prototype, or research summary.' }
          ]
        };
      case 'bullet-list':
        return {
          id: uid,
          type: 'bullet-list',
          title: 'Key Objectives',
          style: 'numbered',
          items: [
            'Reduce multi-step workflow friction by 50%',
            'Establish reusable design tokens and accessible components',
            'Validate prototype with real target users before engineering handoff'
          ]
        };
      case 'metrics-row':
        return {
          id: uid,
          type: 'metrics-row',
          metrics: [
            { value: '+45%', label: 'Task Completion', context: 'Measured across usability benchmark cohort' },
            { value: '-60%', label: 'Time on Task', context: 'Faster end-to-end flow execution' },
            { value: '4.8 / 5', label: 'CSAT Score', context: 'Post-launch user satisfaction survey' }
          ]
        };
      case 'quote':
        return {
          id: uid,
          type: 'quote',
          quote: 'I finally felt confident finishing the whole workflow in under a minute without second-guessing any step.',
          attribution: 'Usability Study Participant'
        };
      case 'split-two-col':
        return {
          id: uid,
          type: 'split-two-col',
          left: { title: 'Key Takeaway 01', text: 'Visualizing solutions early aligned engineering and product stakeholders far faster than written specs alone.' },
          right: { title: 'Key Takeaway 02', text: 'Validating mental models through low-friction prototypes prevented costly mid-sprint rework.' }
        };
      case 'table':
        return {
          id: uid,
          type: 'table',
          title: 'Comparison Matrix',
          columns: ['Criteria', 'Current Baseline', 'Proposed V2'],
          rows: [
            ['Workflow Step', 'Observed behavior', 'Streamlined experience'],
            ['Outcome', 'Measured baseline', 'Target benchmark']
          ],
          caption: ''
        };
      default:
        return { id: uid, type: 'paragraph', text: 'Custom text block.' };
    }
  }

  function normalizeStudy(raw, fallbackStatus = 'published') {
    if (!raw || typeof raw !== 'object') return null;
    const copy = clone(raw);
    const id = slugify(copy.id || copy.title || 'case-study');
    copy.id = id;
    copy.title = String(copy.title || 'Untitled Case Study').trim();
    copy.subtitle = String(copy.subtitle ?? '').trim();
    copy.category = String(copy.category || 'Product Design • UX').trim();
    copy.fullCategory = String(copy.fullCategory || copy.category).trim();
    copy.client = String(copy.client ?? '').trim();
    copy.year = String(copy.year || String(new Date().getFullYear())).trim();
    copy.country = String(copy.country ?? '').trim();
    copy.role = String(copy.role || 'Product Designer').trim();
    copy.duration = String(copy.duration ?? '').trim();
    copy.status = copy.status === 'draft' ? 'draft' : (copy.status === 'published' ? 'published' : fallbackStatus);
    copy.updatedAt = copy.updatedAt || new Date().toISOString();
    copy.revision = Number.isFinite(Number(copy.revision)) ? Number(copy.revision) : 1;

    copy.card = {
      summary: copy.card?.summary ?? copy.subtitle ?? '',
      image: copy.card?.image ?? '',
      imageAlt: copy.card?.imageAlt ?? `${copy.title} Case Study Mockup`,
      urlBar: copy.card?.urlBar ?? `${id}.app`,
      roleLabel: copy.card?.roleLabel ?? copy.role,
      impactLabel: copy.card?.impactLabel ?? 'Impact',
      impactValue: copy.card?.impactValue ?? '',
      stack: Array.isArray(copy.card?.stack) ? copy.card.stack.filter(Boolean) : [],
      hudType: copy.card?.hudType ?? 'none',
      ...copy.card
    };

    const defaultFrames = Array.isArray(copy.hero?.frames) && copy.hero.frames.length
      ? copy.hero.frames
      : [{ image: copy.card.image || '', caption: copy.title, deviceLabel: 'Preview' }];

    copy.hero = {
      layout: 'browser-frame',
      backdropImage: copy.hero?.backdropImage ?? copy.card.image ?? '',
      accentColor: '#A29C5D',
      urlBar: copy.hero?.urlBar ?? copy.card.urlBar ?? `${id}.app`,
      ctaLabel: copy.hero?.ctaLabel ?? '',
      ctaUrl: copy.hero?.ctaUrl ?? '#solution',
      ...copy.hero,
      frames: defaultFrames.map((f) => ({
        image: f?.image ?? '',
        caption: f?.caption ?? '',
        deviceLabel: f?.deviceLabel ?? ''
      }))
    };

    copy.attachments = Array.isArray(copy.attachments)
      ? copy.attachments.filter(Boolean).map((a, idx) => ({
          id: a.id || `att-${idx}-${computeHash(a.url || a.title || idx)}`,
          title: String(a.title || 'Attachment'),
          kind: a.kind || 'document',
          url: String(a.url || ''),
          assetId: a.assetId || '',
          caption: String(a.caption || ''),
          size: Number(a.size) || 0,
          mimeType: String(a.mimeType || '')
        }))
      : [];

    copy.sections = Array.isArray(copy.sections)
      ? copy.sections.map((sec, sIdx) => ({
          id: slugify(sec?.id || sec?.navLabel || `section-${sIdx + 1}`),
          navLabel: String(sec?.navLabel || sec?.eyebrow || `Section ${sIdx + 1}`),
          eyebrow: String(sec?.eyebrow ?? ''),
          heading: String(sec?.heading ?? ''),
          variant: sec?.variant === 'callout-band' ? 'callout-band' : 'default',
          blocks: Array.isArray(sec?.blocks)
            ? sec.blocks.filter((b) => b && b.type).map((b, bIdx) => ({
                ...b,
                id: b.id || `${id}-s${sIdx}-b${bIdx}`
              }))
            : []
        }))
      : [];

    return copy;
  }

  function validateStudy(study, existingIds = null) {
    const errors = [];
    const warnings = [];
    if (!study || typeof study !== 'object') {
      return { valid: false, errors: [{ field: 'study', message: 'Case study object is missing.' }], warnings };
    }
    if (!String(study.title || '').trim()) {
      errors.push({ field: 'title', message: 'Project title is required.' });
    }
    if (!String(study.id || '').trim() || !/^[a-z0-9-]+$/.test(study.id)) {
      errors.push({ field: 'id', message: 'Slug ID must use lowercase letters, numbers, and hyphens only.' });
    }
    if (existingIds && existingIds.filter((x) => x === study.id).length > 1) {
      errors.push({ field: 'id', message: `Duplicate case study ID "${study.id}".` });
    }
    if (!Array.isArray(study.sections) || study.sections.length === 0) {
      errors.push({ field: 'sections', message: 'At least one section/chapter is required.' });
    } else {
      const secIds = new Set();
      study.sections.forEach((sec, idx) => {
        if (!String(sec.navLabel || '').trim() && !String(sec.eyebrow || '').trim()) {
          warnings.push({ field: `sections[${idx}]`, message: `Section ${idx + 1} has no sidebar or eyebrow label.` });
        }
        if (secIds.has(sec.id)) {
          warnings.push({ field: `sections[${idx}].id`, message: `Duplicate section ID "${sec.id}".` });
        }
        secIds.add(sec.id);
      });
    }
    if (!isSafeUrl(study.hero?.ctaUrl)) {
      errors.push({ field: 'hero.ctaUrl', message: 'CTA link contains an unsafe URL scheme.' });
    }
    for (const ref of extractAssetRefs(study)) {
      if (!isSafeUrl(ref.url)) {
        errors.push({ field: ref.location, message: `Unsafe asset URL in ${ref.location}.` });
      }
    }
    return { valid: errors.length === 0, errors, warnings };
  }

  function validateWorkspace(studies) {
    if (!Array.isArray(studies) || studies.length === 0) {
      return { valid: false, errors: [{ field: 'caseStudies', message: 'At least one case study is required.' }], warnings: [] };
    }
    const ids = studies.map((s) => s?.id).filter(Boolean);
    const allErrors = [];
    const allWarnings = [];
    studies.forEach((s) => {
      const res = validateStudy(s, ids);
      res.errors.forEach((e) => allErrors.push({ ...e, studyId: s?.id }));
      res.warnings.forEach((w) => allWarnings.push({ ...w, studyId: s?.id }));
    });
    return { valid: allErrors.length === 0, errors: allErrors, warnings: allWarnings };
  }

  function extractAssetRefs(study) {
    const refs = [];
    if (!study || typeof study !== 'object') return refs;

    const addRef = (url, location, kind, setUrl) => {
      if (!url || typeof url !== 'string') return;
      const clean = url.trim();
      if (!clean) return;
      refs.push({ url: clean, location, kind, setUrl });
    };

    addRef(study.card?.image, 'Portfolio Card → Thumbnail', 'image', (cs, v) => {
      cs.card = cs.card || {};
      cs.card.image = v;
    });
    addRef(study.hero?.backdropImage, 'Hero Banner → Backdrop', 'image', (cs, v) => {
      cs.hero = cs.hero || {};
      cs.hero.backdropImage = v;
    });
    (study.hero?.frames || []).forEach((f, idx) => {
      addRef(f?.image, `Hero Banner → Frame ${idx + 1}`, 'image', (cs, v) => {
        if (cs.hero?.frames?.[idx]) cs.hero.frames[idx].image = v;
      });
    });
    (study.attachments || []).forEach((att, idx) => {
      addRef(att?.url, `Documents → ${att?.title || `Attachment ${idx + 1}`}`, att?.kind || 'document', (cs, v) => {
        if (cs.attachments?.[idx]) cs.attachments[idx].url = v;
      });
    });

    (study.sections || []).forEach((sec, sIdx) => {
      const secLabel = sec.navLabel || `Section ${sIdx + 1}`;
      (sec.blocks || []).forEach((blk, bIdx) => {
        if (blk.type === 'image-showcase') {
          addRef(blk.image, `${secLabel} → Image Showcase #${bIdx + 1}`, 'image', (cs, v) => {
            if (cs.sections?.[sIdx]?.blocks?.[bIdx]) cs.sections[sIdx].blocks[bIdx].image = v;
          });
        } else if (blk.type === 'media-grid') {
          (blk.items || []).forEach((it, i) => {
            addRef(it?.image, `${secLabel} → Media Grid #${bIdx + 1} (${it?.title || `Card ${i + 1}`})`, 'image', (cs, v) => {
              if (cs.sections?.[sIdx]?.blocks?.[bIdx]?.items?.[i]) cs.sections[sIdx].blocks[bIdx].items[i].image = v;
            });
          });
        } else if (blk.type === 'carousel') {
          (blk.slides || []).forEach((sl, i) => {
            addRef(sl?.image, `${secLabel} → Carousel #${bIdx + 1} (Slide ${i + 1})`, 'image', (cs, v) => {
              if (cs.sections?.[sIdx]?.blocks?.[bIdx]?.slides?.[i]) cs.sections[sIdx].blocks[bIdx].slides[i].image = v;
            });
          });
        } else if (blk.type === 'attachments') {
          (blk.items || []).forEach((it, i) => {
            addRef(it?.url, `${secLabel} → Documents #${bIdx + 1} (${it?.title || `Doc ${i + 1}`})`, 'document', (cs, v) => {
              if (cs.sections?.[sIdx]?.blocks?.[bIdx]?.items?.[i]) cs.sections[sIdx].blocks[bIdx].items[i].url = v;
            });
          });
        }
      });
    });

    return refs;
  }

  function summarizeChanges(prevStudy, nextStudy) {
    if (!prevStudy) return `Created "${nextStudy?.title || 'Case Study'}"`;
    if (!nextStudy) return `Removed "${prevStudy.title}"`;
    const parts = [];
    if (prevStudy.title !== nextStudy.title) parts.push('renamed title');
    if (computeHash(prevStudy.hero) !== computeHash(nextStudy.hero)) parts.push('updated hero');
    if (computeHash(prevStudy.card) !== computeHash(nextStudy.card)) parts.push('updated card');
    if (computeHash(prevStudy.attachments) !== computeHash(nextStudy.attachments)) parts.push('updated attachments');

    const prevSecs = prevStudy.sections || [];
    const nextSecs = nextStudy.sections || [];
    if (prevSecs.length !== nextSecs.length) {
      const diff = nextSecs.length - prevSecs.length;
      parts.push(diff > 0 ? `added ${diff} section${diff > 1 ? 's' : ''}` : `removed ${Math.abs(diff)} section${Math.abs(diff) > 1 ? 's' : ''}`);
    } else {
      const changedSecs = [];
      nextSecs.forEach((sec, idx) => {
        if (computeHash(sec) !== computeHash(prevSecs[idx])) {
          changedSecs.push(sec.navLabel || `Sec ${idx + 1}`);
        }
      });
      if (changedSecs.length > 0) {
        parts.push(`edited ${changedSecs.slice(0, 2).join(', ')}${changedSecs.length > 2 ? ` +${changedSecs.length - 2}` : ''}`);
      }
    }
    return parts.length ? parts.join(' • ') : 'Saved updates';
  }

  return {
    BLOCK_CATALOG,
    clone,
    slugify,
    uniqueId,
    computeHash,
    isSafeUrl,
    createDefaultBlock,
    normalizeStudy,
    validateStudy,
    validateWorkspace,
    extractAssetRefs,
    summarizeChanges
  };
}
return { createCmsValidator };
})();
  const CaseStudiesStoreModule = (() => {
/* [LAYER 01] Canonical Case Studies Store, Draft/Publish State Machine, Asset Library & Revision Engine */
function initCaseStudiesStore(ctx, seedPayload = { caseStudies: [] }, bootstrapSeed = {}) {
  const validator = ctx?.cmsValidator;
  const storage = ctx?.cmsStorage;

  const clone = (val) => JSON.parse(JSON.stringify(val));
  const normalizeStudy = (raw, status = 'published') =>
    validator ? validator.normalizeStudy(raw, status) : raw;
  const computeHash = (val) =>
    validator ? validator.computeHash(val) : String(JSON.stringify(val).length);

  const defaultStudies = (Array.isArray(seedPayload?.caseStudies) ? seedPayload.caseStudies : [])
    .map((s) => normalizeStudy(s, 'published'))
    .filter(Boolean);

  const seedHash = bootstrapSeed?.seedHash || computeHash(defaultStudies);

  // Asset URL Resolution Index (Vite hashed assets + DOM registry + disk assets + IndexedDB blobs)
  const assetMap = new Map();
  const assetRecords = new Map();
  const brokenProbeCache = new Map(); // url -> boolean (true = verified ok, false = missing/404)

  function indexDomAssets() {
    if (typeof document === 'undefined') return;
    const collect = (rawSrc) => {
      if (!rawSrc || rawSrc.startsWith('data:') || rawSrc.startsWith('http') || rawSrc.startsWith('blob:')) return;
      const clean = rawSrc.replace(/^\.\//, '');
      const filePart = clean.split('/').pop()?.replace(/-[a-zA-Z0-9_-]{8}(?=\.[a-z0-9]+$)/i, '');
      if (filePart && !assetMap.has(filePart)) assetMap.set(filePart, rawSrc);
    };

    const tpl = document.getElementById('stacure-asset-registry');
    if (tpl && tpl.content) {
      tpl.content.querySelectorAll('img[data-asset-key]').forEach((img) => {
        const key = img.getAttribute('data-asset-key');
        const resolved = img.getAttribute('src');
        if (key && resolved) assetMap.set(key, resolved);
        collect(resolved);
      });
    }
    document.querySelectorAll('img[src]').forEach((img) => {
      collect(img.getAttribute('src'));
    });
  }
  indexDomAssets();

  function registerAssetList(list = []) {
    list.forEach((asset) => {
      if (!asset?.path && !asset?.id) return;
      const key = asset.path || `idb://${asset.id}`;
      assetRecords.set(key, asset);
    });
  }
  registerAssetList(bootstrapSeed?.assets || []);

  function resolveAssetUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('idb://')) {
      return storage?.resolveIdbAssetUrl(trimmed) || '';
    }
    if (trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }
    const normalized = trimmed.replace(/^\.\//, '');
    if (assetMap.has(normalized)) return assetMap.get(normalized);
    if (assetMap.has(trimmed)) return assetMap.get(trimmed);
    const filename = normalized.split('/').pop();
    if (filename && assetMap.has(filename)) return assetMap.get(filename);
    return trimmed;
  }

  function getAssetMeta(url) {
    if (!url || typeof url !== 'string') return null;
    const trimmed = url.trim();
    if (!trimmed) return null;
    const normalized = trimmed.replace(/^\.\//, '');
    return assetRecords.get(normalized) || assetRecords.get(trimmed) || null;
  }

  // Canonical state
  let publishedStudies = clone(defaultStudies);
  let studies = clone(defaultStudies);
  let serverConnected = false;
  let saveState = {
    status: 'published', // 'published' | 'saving' | 'draft' | 'error'
    lastSavedAt: null,
    lastPublishedAt: bootstrapSeed?.updatedAt || null,
    lastError: null,
    serverConnected: false,
    dirtyStudyIds: [],
    orderDirty: false
  };

  let pendingRecoveries = []; // [{ id, title, savedAt, source, study, order }]
  let missingReferences = Array.isArray(bootstrapSeed?.missingReferences) ? [...bootstrapSeed.missingReferences] : [];
  const serverRevisionsCache = new Map();

  // Undo / Redo Stacks
  const undoStack = [];
  const redoStack = [];
  let lastUndoTimestamp = 0;
  let lastUndoStudyId = null;

  let autosaveTimer = null;
  let lastAutoSnapshotAt = 0;

  function pushUndoSnapshot(studyId, label = 'Edit', coalesce = false) {
    const now = Date.now();
    if (
      coalesce &&
      undoStack.length > 0 &&
      lastUndoStudyId === studyId &&
      now - lastUndoTimestamp < 900
    ) {
      lastUndoTimestamp = now;
      return;
    }
    undoStack.push({
      studies: clone(studies),
      studyId,
      label,
      timestamp: now
    });
    if (undoStack.length > 40) undoStack.shift();
    redoStack.length = 0;
    lastUndoTimestamp = now;
    lastUndoStudyId = studyId;
  }

  function computeDirtyState() {
    const pubById = new Map(publishedStudies.map((s) => [s.id, s]));
    const dirtyIds = [];
    for (const s of studies) {
      const pub = pubById.get(s.id);
      if (!pub || computeHash(pub) !== computeHash(s)) {
        dirtyIds.push(s.id);
      }
    }
    const pubOrder = publishedStudies.map((s) => s.id).join(',');
    const curOrder = studies.map((s) => s.id).join(',');
    const orderDirty = pubOrder !== curOrder || publishedStudies.length !== studies.length;
    return { dirtyIds, orderDirty };
  }

  function refreshSaveFlags() {
    const { dirtyIds, orderDirty } = computeDirtyState();
    saveState.dirtyStudyIds = dirtyIds;
    saveState.orderDirty = orderDirty;
    saveState.serverConnected = serverConnected;
    if (saveState.status !== 'saving' && saveState.status !== 'error') {
      saveState.status = (dirtyIds.length > 0 || orderDirty) ? 'draft' : 'published';
    }
    ctx?.events?.emit('cms:save-status', { ...saveState });
  }

  function emitChange(reason = 'update', extra = {}) {
    refreshSaveFlags();
    ctx?.events?.emit('case-studies:change', {
      reason,
      caseStudies: getAll(),
      galleryStudies: getPublishedForGallery(),
      saveState: getSaveState(),
      ...extra
    });
  }

  async function flushDraftToPersistence(affectedStudyIds = null) {
    if (!storage) return;
    saveState.status = 'saving';
    saveState.lastError = null;
    ctx?.events?.emit('cms:save-status', { ...saveState });

    const { dirtyIds, orderDirty } = computeDirtyState();
    const idsToSave = affectedStudyIds || dirtyIds;
    const nowIso = new Date().toISOString();

    try {
      const pubById = new Map(publishedStudies.map((s) => [s.id, s]));

      for (const s of studies) {
        const pub = pubById.get(s.id);
        const isDirty = !pub || computeHash(pub) !== computeHash(s);
        if (isDirty && idsToSave.includes(s.id)) {
          const draftRecord = {
            id: s.id,
            seedHash,
            savedAt: nowIso,
            baseRevision: Number(pub?.revision || s.revision || 1),
            contentHash: computeHash(s),
            study: clone(s)
          };
          await storage.saveDraft(s.id, draftRecord);

          if (serverConnected) {
            const resp = await fetch('/__api/cms/draft', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ studyId: s.id, study: s })
            });
            if (!resp.ok) throw new Error(`Server draft autosave HTTP ${resp.status}`);
          }
        } else if (!isDirty) {
          await storage.deleteDraft(s.id);
          if (serverConnected) {
            fetch(`/__api/cms/draft?id=${encodeURIComponent(s.id)}`, { method: 'DELETE' }).catch(() => {});
          }
        }
      }

      if (orderDirty) {
        await storage.saveDraft('_order', {
          id: '_order',
          seedHash,
          savedAt: nowIso,
          order: studies.map((s) => s.id)
        });
      } else {
        await storage.deleteDraft('_order');
      }

      // Periodic local autosave snapshot (at most every 45s) for safety recovery
      if (dirtyIds.length > 0 && Date.now() - lastAutoSnapshotAt > 45000) {
        lastAutoSnapshotAt = Date.now();
        for (const id of dirtyIds) {
          const st = studies.find((x) => x.id === id);
          if (st) {
            await storage.saveRevision({
              revId: `rev-auto-${Date.now().toString(36)}-${computeHash(st).slice(0, 5)}`,
              studyId: id,
              timestamp: nowIso,
              source: 'autosave',
              summary: `Autosave snapshot (${st.sections?.length || 0} chapters)`,
              contentHash: computeHash(st),
              sectionCount: st.sections?.length || 0,
              snapshot: clone(st)
            });
          }
        }
      }

      saveState.lastSavedAt = nowIso;
      saveState.status = (dirtyIds.length > 0 || orderDirty) ? 'draft' : 'published';
      ctx?.events?.emit('cms:save-status', { ...saveState });
    } catch (err) {
      saveState.status = 'error';
      saveState.lastError = err?.message || 'Autosave failed';
      ctx?.events?.emit('cms:save-status', { ...saveState });
    }
  }

  function scheduleAutosave(reason = 'edit', studyId = null) {
    const affected = studyId ? [studyId] : null;
    saveState.status = 'saving';
    ctx?.events?.emit('cms:save-status', { ...saveState });
    if (autosaveTimer) clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      autosaveTimer = null;
      flushDraftToPersistence(affected);
    }, 380);
    emitChange(reason, { studyId });
  }

  async function hydrateAsync() {
    try {
      const offlineAssets = await storage?.loadOfflineAssets();
      if (Array.isArray(offlineAssets)) {
        registerAssetList(offlineAssets.map((a) => ({ ...a, path: `idb://${a.id}`, offlineOnly: true })));
      }
    } catch (_) {}

    // 1. Probe local dev CMS API
    try {
      const healthRes = await fetch('/__api/cms/health', { cache: 'no-store' });
      if (healthRes.ok) {
        const health = await healthRes.json();
        serverConnected = Boolean(health?.ok);
      }
    } catch (_) {
      serverConnected = false;
    }

    if (serverConnected) {
      try {
        const stateRes = await fetch('/__api/cms/state', { cache: 'no-store' });
        if (stateRes.ok) {
          const data = await stateRes.json();
          if (Array.isArray(data?.studies) && data.studies.length > 0) {
            publishedStudies = data.studies.map((s) => normalizeStudy(s, 'published')).filter(Boolean);
            studies = clone(publishedStudies);
            saveState.lastPublishedAt = data.updatedAt || saveState.lastPublishedAt;
          }
          if (Array.isArray(data?.assets)) {
            assetRecords.clear();
            registerAssetList(data.assets);
            const offlineAssets = await storage?.loadOfflineAssets();
            if (Array.isArray(offlineAssets)) {
              registerAssetList(offlineAssets.map((a) => ({ ...a, path: `idb://${a.id}`, offlineOnly: true })));
            }
          }
          missingReferences = Array.isArray(data?.missingReferences) ? data.missingReferences : [];

          // Detect disk drafts or newer IndexedDB drafts for recovery!
          const diskDrafts = data?.drafts || {};
          const idbDrafts = (await storage?.loadAllDrafts()) || {};
          const mergedIds = new Set([...Object.keys(diskDrafts), ...Object.keys(idbDrafts)].filter((k) => k !== '_order'));

          for (const id of mergedIds) {
            const diskD = diskDrafts[id];
            const idbD = idbDrafts[id];
            const candidate = (idbD && (!diskD || String(idbD.savedAt) > String(diskD.savedAt))) ? idbD : diskD;
            if (!candidate?.study) continue;
            const pubMatch = publishedStudies.find((s) => s.id === id);
            if (!pubMatch || computeHash(pubMatch) !== computeHash(candidate.study)) {
              pendingRecoveries.push({
                id,
                title: candidate.study.title || id,
                savedAt: candidate.savedAt,
                source: idbD === candidate ? 'browser-autosave' : 'disk-draft',
                study: normalizeStudy(candidate.study, candidate.study.status || 'published')
              });
            }
          }
        }
      } catch (err) {
        console.warn('[CaseStudiesStore] Could not hydrate from CMS API:', err);
      }
    } else {
      // Offline / static deployment mode: check IndexedDB drafts & legacy localStorage
      try {
        const idbDrafts = (await storage?.loadAllDrafts()) || {};
        const pubById = new Map(publishedStudies.map((s) => [s.id, s]));
        let appliedCurrentSeedDrafts = false;

        Object.entries(idbDrafts).forEach(([id, rec]) => {
          if (id === '_order' || !rec?.study) return;
          const norm = normalizeStudy(rec.study, rec.study.status || 'published');
          const pub = pubById.get(id);
          if (rec.seedHash === seedHash) {
            // Matching deployment seed: auto-apply editor draft seamlessly & flag recovery info
            const idx = studies.findIndex((s) => s.id === id);
            if (idx !== -1) studies[idx] = norm;
            else studies.push(norm);
            appliedCurrentSeedDrafts = true;
          } else if (
            !pub ||
            computeHash({ ...pub, revision: 0, updatedAt: '' }) !== computeHash({ ...norm, revision: 0, updatedAt: '' })
          ) {
            // Seed changed since last edit (new deployment!): preserve safely in recovery queue without breaking deployed content!
            pendingRecoveries.push({
              id,
              title: norm.title || id,
              savedAt: rec.savedAt,
              source: 'previous-deploy-draft',
              study: norm
            });
          }
        });

        if (idbDrafts._order && idbDrafts._order.seedHash === seedHash && Array.isArray(idbDrafts._order.order)) {
          const byId = new Map(studies.map((s) => [s.id, s]));
          const reordered = [];
          idbDrafts._order.order.forEach((id) => { if (byId.has(id)) reordered.push(byId.get(id)); });
          studies.forEach((s) => { if (!idbDrafts._order.order.includes(s.id)) reordered.push(s); });
          if (reordered.length === studies.length) studies = reordered;
        }

        // Safely migrate any legacy v1 localStorage edits without silently shadowing new builds
        const legacy = storage?.readLegacyLocalStorage();
        if (legacy && Array.isArray(legacy.caseStudies)) {
          legacy.caseStudies.forEach((oldStudy) => {
            const norm = normalizeStudy(oldStudy, 'published');
            if (!norm) return;
            const pub = pubById.get(norm.id);
            if (!pub || computeHash(pub) !== computeHash(norm)) {
              if (!pendingRecoveries.some((r) => r.id === norm.id)) {
                pendingRecoveries.push({
                  id: norm.id,
                  title: norm.title,
                  savedAt: legacy.updatedAt || new Date().toISOString(),
                  source: 'legacy-browser-storage',
                  study: norm
                });
              }
            }
          });
        }

        if (appliedCurrentSeedDrafts) {
          saveState.lastSavedAt = new Date().toISOString();
        }
      } catch (_) {}
    }

    refreshSaveFlags();
    ctx?.events?.emit('cms:ready', {
      serverConnected,
      pendingRecoveries: getPendingRecoveries(),
      missingReferences: scanMissingAssets(),
      saveState: getSaveState()
    });
    emitChange('hydrate');
  }

  // Trigger hydration asynchronously after initial synchronous mount
  if (typeof window !== 'undefined') {
    setTimeout(() => { hydrateAsync(); }, 0);
    window.addEventListener('beforeunload', (e) => {
      if (autosaveTimer !== null || saveState.status === 'saving') {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  // -------------------------------------------------------------------------
  // PUBLIC READERS
  // -------------------------------------------------------------------------
  function getAll() {
    return clone(studies);
  }

  function getPublishedForGallery() {
    const pub = studies.filter((s) => s.status !== 'draft');
    return clone(pub.length > 0 ? pub : studies);
  }

  function getById(id) {
    const found = studies.find((c) => c.id === id);
    return found ? clone(found) : null;
  }

  function getNext(id) {
    const list = getPublishedForGallery();
    if (list.length === 0) return null;
    const idx = list.findIndex((c) => c.id === id);
    if (idx === -1) return clone(list[0]);
    return clone(list[(idx + 1) % list.length]);
  }

  function getSaveState() {
    return { ...saveState, dirtyStudyIds: [...saveState.dirtyStudyIds] };
  }

  function getStudyStatusInfo(id) {
    const cur = studies.find((s) => s.id === id);
    const pub = publishedStudies.find((s) => s.id === id);
    const hasUnsavedDraft = Boolean(cur && (!pub || computeHash(pub) !== computeHash(cur)));
    return {
      status: cur?.status || 'published',
      hasUnsavedDraft,
      revision: Number(cur?.revision || 1),
      updatedAt: cur?.updatedAt || null
    };
  }

  function getPendingRecoveries() {
    return clone(pendingRecoveries);
  }

  async function recoverDraft(id) {
    const matchIdx = pendingRecoveries.findIndex((r) => r.id === id);
    if (matchIdx === -1) return null;
    const rec = pendingRecoveries[matchIdx];
    pushUndoSnapshot(id, `Recover draft for ${rec.title}`);
    const existingIdx = studies.findIndex((s) => s.id === id);
    if (existingIdx !== -1) studies[existingIdx] = clone(rec.study);
    else studies.unshift(clone(rec.study));
    pendingRecoveries.splice(matchIdx, 1);
    if (rec.source === 'legacy-browser-storage' && pendingRecoveries.every((r) => r.source !== 'legacy-browser-storage')) {
      storage?.clearLegacyLocalStorage();
    }
    scheduleAutosave('recover-draft', id);
    ctx?.events?.emit('cms:recovery-updated', { pendingRecoveries: getPendingRecoveries() });
    return clone(rec.study);
  }

  async function dismissRecovery(id) {
    const match = pendingRecoveries.find((r) => r.id === id);
    pendingRecoveries = pendingRecoveries.filter((r) => r.id !== id);
    await storage?.deleteDraft(id);
    if (serverConnected) {
      fetch(`/__api/cms/draft?id=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    }
    if (match?.source === 'legacy-browser-storage' && pendingRecoveries.every((r) => r.source !== 'legacy-browser-storage')) {
      storage?.clearLegacyLocalStorage();
    }
    ctx?.events?.emit('cms:recovery-updated', { pendingRecoveries: getPendingRecoveries() });
  }

  // -------------------------------------------------------------------------
  // MUTATIONS & DRAG-AND-DROP REORDERING
  // -------------------------------------------------------------------------
  function createDefaultBlock(type = 'paragraph') {
    return validator ? validator.createDefaultBlock(type) : { id: `blk-${Date.now()}`, type, text: '' };
  }

  function slugify(text) {
    return validator ? validator.slugify(text) : String(text || 'case-study').toLowerCase();
  }

  function uniqueId(base, existingIds) {
    return validator ? validator.uniqueId(base, existingIds) : base;
  }

  function buildTemplateStudy(preset = 'editorial', overrides = {}) {
    const existingIds = new Set(studies.map((c) => c.id));
    const title = overrides.title?.trim() || 'Untitled Case Study';
    const id = uniqueId(overrides.id || title, existingIds);
    const defaultImg = overrides.image || 'images/cdn/69c38392274fd9935823338b_Services_1.jpg';
    const year = overrides.year || String(new Date().getFullYear());
    const category = overrides.category || 'Product Design • UX';
    const role = overrides.role || 'Lead Product Designer';
    const impact = overrides.impact || 'Measurable Product Impact';

    const base = {
      id,
      title,
      subtitle: overrides.subtitle || 'End-to-end product design case study',
      category,
      fullCategory: overrides.fullCategory || category,
      client: overrides.client || 'Independent / Client Project',
      year,
      country: overrides.country || 'Global',
      role,
      duration: overrides.duration || '8 Weeks',
      status: overrides.status === 'draft' ? 'draft' : 'published',
      revision: 1,
      updatedAt: new Date().toISOString(),
      card: {
        summary: overrides.summary || 'End-to-end digital product experience combining user research, structured information architecture, and polished interactive prototyping.',
        image: defaultImg,
        imageAlt: `${title} Case Study Mockup`,
        urlBar: `${id}.app/overview`,
        roleLabel: role,
        impactLabel: 'Outcome',
        impactValue: impact,
        stack: Array.isArray(overrides.stack) && overrides.stack.length ? overrides.stack : ['Product Design', 'UX Research', 'Design Systems'],
        hudType: 'none'
      },
      hero: {
        layout: preset === 'interaction' ? 'triple-mockup' : 'browser-frame',
        backdropImage: defaultImg,
        accentColor: '#A29C5D',
        urlBar: `${id}.app/overview`,
        ctaLabel: 'View Prototype',
        ctaUrl: '#solution',
        frames: preset === 'interaction'
          ? [
              { image: defaultImg, caption: 'Capture Flow', deviceLabel: 'Step 01' },
              { image: 'images/cdn/69c38391264106c67f216d92_Services_2.jpg', caption: 'Core Experience', deviceLabel: 'Step 02' },
              { image: 'images/cdn/69c383913b738fa3d035a294_Services_3.jpg', caption: 'Refined Output', deviceLabel: 'Step 03' }
            ]
          : [{ image: defaultImg, caption: `${title} Product Showcase`, deviceLabel: 'Showcase' }]
      },
      attachments: [],
      sections: []
    };

    const tldrSection = {
      id: 'tldr',
      navLabel: 'TL;DR',
      eyebrow: 'TL;DR',
      heading: 'Overview',
      variant: 'default',
      blocks: [
        {
          id: `${id}-ov`,
          type: 'paragraph',
          text: overrides.summary || `${title} explores how thoughtful interaction design and systems thinking solve high-friction user workflows.`
        },
        {
          id: `${id}-meta`,
          type: 'metadata-grid',
          items: [
            { label: 'Role', values: [role] },
            { label: 'Timeline', values: [overrides.duration || '8 Weeks'] },
            { label: 'Client', values: [overrides.client || 'Confidential / Studio', overrides.country || 'Global'] },
            { label: 'Skills', values: Array.isArray(overrides.stack) && overrides.stack.length ? overrides.stack : ['User Research', 'UI/UX Design', 'Prototyping'] }
          ]
        }
      ]
    };

    if (preset === 'blank') {
      base.sections = [
        tldrSection,
        {
          id: 'problem',
          navLabel: 'Problem',
          eyebrow: 'The Problem',
          heading: 'Define the core problem statement here.',
          variant: 'default',
          blocks: [createDefaultBlock('paragraph')]
        }
      ];
    } else if (preset === 'interaction') {
      base.sections = [
        tldrSection,
        {
          id: 'problem',
          navLabel: 'Problem',
          eyebrow: 'The Problem',
          heading: 'Users capture ideas in scattered fragments — causing friction before momentum begins.',
          variant: 'callout-band',
          blocks: [
            { id: `${id}-prob`, type: 'paragraph', text: 'How might we design a lightweight, personal interaction that takes users from rough input to a refined draft effortlessly?' }
          ]
        },
        {
          id: 'research',
          navLabel: 'Research',
          eyebrow: 'Research',
          heading: 'Key insights from user interviews and workflow studies',
          variant: 'default',
          blocks: [createDefaultBlock('media-grid')]
        },
        {
          id: 'solution',
          navLabel: 'Solution',
          eyebrow: 'The Solution',
          heading: 'Guided end-to-end flow keeping creative control firmly with the user',
          variant: 'default',
          blocks: [createDefaultBlock('subheading'), createDefaultBlock('carousel')]
        },
        {
          id: 'learnings',
          navLabel: 'Learnings',
          eyebrow: 'Learnings',
          heading: 'Key Takeaways',
          variant: 'default',
          blocks: [createDefaultBlock('metrics-row'), createDefaultBlock('split-two-col')]
        }
      ];
    } else if (preset === 'systems') {
      base.sections = [
        tldrSection,
        {
          id: 'problem',
          navLabel: 'Problem',
          eyebrow: 'The Challenge',
          heading: 'Replacing fragmented enterprise tools with a unified, precision workflow.',
          variant: 'callout-band',
          blocks: [createDefaultBlock('bullet-list')]
        },
        {
          id: 'research',
          navLabel: 'Field Study',
          eyebrow: 'Research & Audit',
          heading: 'Mapping critical pain points across enterprise users',
          variant: 'default',
          blocks: [createDefaultBlock('step-cards-grid'), createDefaultBlock('callout')]
        },
        {
          id: 'architecture',
          navLabel: 'Architecture',
          eyebrow: 'System Architecture',
          heading: 'Scalable tokens, modular workflows, and instant feedback',
          variant: 'default',
          blocks: [createDefaultBlock('image-showcase'), createDefaultBlock('split-two-col')]
        },
        {
          id: 'impact',
          navLabel: 'Impact',
          eyebrow: 'Outcomes',
          heading: 'Verified business & user impact',
          variant: 'default',
          blocks: [createDefaultBlock('metrics-row')]
        }
      ];
    } else {
      base.sections = [
        tldrSection,
        {
          id: 'problem',
          navLabel: 'Problem',
          eyebrow: 'The Problem',
          heading: 'Everyone has a workflow goal — but existing tools add overwhelming complexity.',
          variant: 'default',
          blocks: [
            { id: `${id}-prob`, type: 'paragraph', text: 'How can we empower everyday users to move from raw starting inputs to finished outcomes with confidence?' }
          ]
        },
        {
          id: 'research',
          navLabel: 'Research',
          eyebrow: 'Research',
          heading: 'Competitive landscape & user journey friction',
          variant: 'default',
          blocks: [createDefaultBlock('paragraph'), createDefaultBlock('callout'), createDefaultBlock('step-cards-grid')]
        },
        {
          id: 'ideation',
          navLabel: 'Ideation',
          eyebrow: 'Ideation',
          heading: 'Exploring and testing alternative product directions',
          variant: 'default',
          blocks: [createDefaultBlock('carousel')]
        },
        {
          id: 'solution',
          navLabel: 'Solution',
          eyebrow: 'The Solution',
          heading: 'An intuitive, guided experience built around user momentum',
          variant: 'default',
          blocks: [createDefaultBlock('subheading'), createDefaultBlock('image-showcase')]
        },
        {
          id: 'learnings',
          navLabel: 'Learnings',
          eyebrow: 'Learnings',
          heading: 'Key Takeaways & Impact',
          variant: 'default',
          blocks: [createDefaultBlock('metrics-row'), createDefaultBlock('split-two-col')]
        }
      ];
    }

    return normalizeStudy(base, base.status);
  }

  function createCaseStudy(preset = 'editorial', overrides = {}) {
    pushUndoSnapshot(null, 'Create case study');
    const newStudy = buildTemplateStudy(preset, overrides);
    studies.unshift(newStudy);
    scheduleAutosave('create-case-study', newStudy.id);
    return clone(newStudy);
  }

  function updateCaseStudy(id, updater, { coalesceUndo = true, reason = 'update-case-study' } = {}) {
    const idx = studies.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    pushUndoSnapshot(id, reason, coalesceUndo);
    const current = clone(studies[idx]);
    const updatedRaw = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
    if (!updatedRaw.id) updatedRaw.id = current.id;
    updatedRaw.updatedAt = new Date().toISOString();
    studies[idx] = normalizeStudy(updatedRaw, current.status || 'published');
    scheduleAutosave(reason, studies[idx].id);
    return clone(studies[idx]);
  }

  function duplicateCaseStudy(id) {
    const src = studies.find((c) => c.id === id);
    if (!src) return null;
    pushUndoSnapshot(id, `Duplicate ${src.title}`);
    const existingIds = new Set(studies.map((c) => c.id));
    const copy = clone(src);
    copy.id = uniqueId(`${src.id}-copy`, existingIds);
    copy.title = `${src.title} (Copy)`;
    copy.revision = 1;
    copy.updatedAt = new Date().toISOString();
    const idx = studies.findIndex((c) => c.id === id);
    studies.splice(idx + 1, 0, normalizeStudy(copy, copy.status || 'published'));
    scheduleAutosave('duplicate-case-study', copy.id);
    return clone(copy);
  }

  async function deleteCaseStudy(id) {
    if (studies.length <= 1) return false;
    const target = studies.find((c) => c.id === id);
    if (!target) return false;

    pushUndoSnapshot(id, `Delete ${target.title}`);
    // Save safety backup before delete!
    await createSnapshot(id, `Pre-delete backup of "${target.title}"`, 'pre-delete');
    await createSnapshot('_workspace', `Workspace backup before deleting "${target.title}"`, 'pre-delete');

    studies = studies.filter((c) => c.id !== id);
    publishedStudies = publishedStudies.filter((c) => c.id !== id);
    await storage?.deleteDraft(id);

    if (serverConnected) {
      try {
        await fetch(`/__api/cms/study?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      } catch (_) {}
    }

    scheduleAutosave('delete-case-study', id);
    return true;
  }

  function moveCaseStudyTo(fromIdx, toIdx) {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= studies.length || toIdx >= studies.length) {
      return false;
    }
    pushUndoSnapshot(studies[fromIdx]?.id, 'Reorder case studies');
    const [item] = studies.splice(fromIdx, 1);
    studies.splice(toIdx, 0, item);
    scheduleAutosave('reorder-case-studies', item?.id);
    return true;
  }

  function moveCaseStudy(id, delta) {
    const idx = studies.findIndex((c) => c.id === id);
    return moveCaseStudyTo(idx, idx + delta);
  }

  function syncNumberedSectionPrefixes(cs) {
    const secs = cs?.sections;
    if (!Array.isArray(secs) || secs.length === 0) return;
    const numberedCount = secs.filter((s) => /^\d+\.\s+/.test(String(s?.navLabel || '').trim())).length;
    if (numberedCount >= 2) {
      secs.forEach((sec, idx) => {
        const num = idx + 1;
        const pad = String(num).padStart(2, '0');
        const rawNav = String(sec.navLabel || '').trim();
        const navBody = rawNav.replace(/^\d+\.\s*/, '');
        sec.navLabel = `${num}. ${navBody || `Section ${num}`}`;
        const rawEye = String(sec.eyebrow || '').trim();
        if (rawEye) {
          const eyeBody = rawEye.replace(/^\d{1,2}\s*\/\s*/, '');
          sec.eyebrow = `${pad} / ${eyeBody}`;
        }
      });
    }
    if (cs.hero?.captureSummary && /^\d+\s+chapters\b/i.test(cs.hero.captureSummary)) {
      cs.hero.captureSummary = cs.hero.captureSummary.replace(/^\d+(\s+chapters\b)/i, `${secs.length}$1`);
    }
    if (cs.hero?.placeholderNote && /\bAll\s+\d+\s+chapters\b/i.test(cs.hero.placeholderNote)) {
      cs.hero.placeholderNote = cs.hero.placeholderNote.replace(/(\bAll\s+)\d+(\s+chapters\b)/i, `$1${secs.length}$2`);
    }
  }

  function addSection(caseId, sectionDraft = {}) {
    return updateCaseStudy(caseId, (cs) => {
      const existingSecIds = new Set((cs.sections || []).map((s) => s.id));
      const label = sectionDraft.navLabel || 'New Chapter';
      const secId = uniqueId(sectionDraft.id || label, existingSecIds);
      const sec = {
        id: secId,
        navLabel: label,
        eyebrow: sectionDraft.eyebrow || label.toUpperCase(),
        heading: sectionDraft.heading || 'New Section Heading',
        variant: sectionDraft.variant || 'default',
        blocks: Array.isArray(sectionDraft.blocks) ? sectionDraft.blocks : [createDefaultBlock('paragraph')]
      };
      cs.sections = [...(cs.sections || []), sec];
      syncNumberedSectionPrefixes(cs);
      return cs;
    }, { coalesceUndo: false, reason: 'add-section' });
  }

  function updateSection(caseId, secIndex, patch) {
    return updateCaseStudy(caseId, (cs) => {
      if (!cs.sections?.[secIndex]) return cs;
      cs.sections[secIndex] = { ...cs.sections[secIndex], ...patch };
      return cs;
    }, { coalesceUndo: true, reason: 'update-section' });
  }

  function removeSection(caseId, secIndex) {
    return updateCaseStudy(caseId, (cs) => {
      if (!cs.sections || cs.sections.length <= 1) return cs;
      cs.sections.splice(secIndex, 1);
      syncNumberedSectionPrefixes(cs);
      return cs;
    }, { coalesceUndo: false, reason: 'remove-section' });
  }

  function moveSectionTo(caseId, fromIdx, toIdx) {
    return updateCaseStudy(caseId, (cs) => {
      if (!cs.sections || fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= cs.sections.length || toIdx >= cs.sections.length) {
        return cs;
      }
      const [sec] = cs.sections.splice(fromIdx, 1);
      cs.sections.splice(toIdx, 0, sec);
      syncNumberedSectionPrefixes(cs);
      return cs;
    }, { coalesceUndo: false, reason: 'reorder-section' });
  }

  function moveSection(caseId, secIndex, delta) {
    return moveSectionTo(caseId, secIndex, secIndex + delta);
  }

  function addBlock(caseId, secIndex, blockType = 'paragraph', insertAt = null) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      if (!sec) return cs;
      const newBlock = createDefaultBlock(blockType);
      sec.blocks = Array.isArray(sec.blocks) ? sec.blocks : [];
      if (insertAt !== null && insertAt >= 0 && insertAt <= sec.blocks.length) {
        sec.blocks.splice(insertAt, 0, newBlock);
      } else {
        sec.blocks.push(newBlock);
      }
      return cs;
    }, { coalesceUndo: false, reason: 'add-block' });
  }

  function updateBlock(caseId, secIndex, blockIndex, patch) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      if (!sec?.blocks?.[blockIndex]) return cs;
      sec.blocks[blockIndex] = { ...sec.blocks[blockIndex], ...patch };
      return cs;
    }, { coalesceUndo: true, reason: 'update-block' });
  }

  function removeBlock(caseId, secIndex, blockIndex) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      if (!sec?.blocks) return cs;
      sec.blocks.splice(blockIndex, 1);
      return cs;
    }, { coalesceUndo: false, reason: 'remove-block' });
  }

  function duplicateBlock(caseId, secIndex, blockIndex) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      if (!sec?.blocks?.[blockIndex]) return cs;
      const copy = clone(sec.blocks[blockIndex]);
      copy.id = `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      sec.blocks.splice(blockIndex + 1, 0, copy);
      return cs;
    }, { coalesceUndo: false, reason: 'duplicate-block' });
  }

  function moveBlockTo(caseId, secIndex, fromIdx, toIdx) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      if (!sec?.blocks || fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= sec.blocks.length || toIdx >= sec.blocks.length) {
        return cs;
      }
      const [blk] = sec.blocks.splice(fromIdx, 1);
      sec.blocks.splice(toIdx, 0, blk);
      return cs;
    }, { coalesceUndo: false, reason: 'reorder-block' });
  }

  function moveBlock(caseId, secIndex, blockIndex, delta) {
    return moveBlockTo(caseId, secIndex, blockIndex, blockIndex + delta);
  }

  function moveArrayItem(caseId, secIndex, blockIndex, arrName, fromIdx, toIdx) {
    return updateCaseStudy(caseId, (cs) => {
      const arr = cs.sections?.[secIndex]?.blocks?.[blockIndex]?.[arrName];
      if (!Array.isArray(arr) || fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= arr.length || toIdx >= arr.length) {
        return cs;
      }
      const [item] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, item);
      return cs;
    }, { coalesceUndo: false, reason: 'reorder-subitem' });
  }

  function moveHeroFrameTo(caseId, fromIdx, toIdx) {
    return updateCaseStudy(caseId, (cs) => {
      const arr = cs.hero?.frames;
      if (!Array.isArray(arr) || fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= arr.length || toIdx >= arr.length) {
        return cs;
      }
      const [item] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, item);
      return cs;
    }, { coalesceUndo: false, reason: 'reorder-hero-frame' });
  }

  // -------------------------------------------------------------------------
  // UNDO / REDO
  // -------------------------------------------------------------------------
  function undo() {
    if (undoStack.length === 0) return null;
    const snap = undoStack.pop();
    redoStack.push({
      studies: clone(studies),
      studyId: snap.studyId,
      label: snap.label,
      timestamp: Date.now()
    });
    studies = clone(snap.studies);
    scheduleAutosave('undo', snap.studyId);
    return snap;
  }

  function redo() {
    if (redoStack.length === 0) return null;
    const snap = redoStack.pop();
    undoStack.push({
      studies: clone(studies),
      studyId: snap.studyId,
      label: snap.label,
      timestamp: Date.now()
    });
    studies = clone(snap.studies);
    scheduleAutosave('redo', snap.studyId);
    return snap;
  }

  // -------------------------------------------------------------------------
  // EXPLICIT SAVE / PUBLISH / DISCARD DRAFT
  // -------------------------------------------------------------------------
  function validateStudy(study) {
    const ids = studies.map((s) => s.id);
    return validator ? validator.validateStudy(study, ids) : { valid: true, errors: [], warnings: [] };
  }

  async function publishStudy(studyId) {
    const idx = studies.findIndex((s) => s.id === studyId);
    if (idx === -1) return { ok: false, error: 'Case study not found.' };
    const candidate = clone(studies[idx]);
    const validation = validateStudy(candidate);
    if (!validation.valid) {
      return { ok: false, error: validation.errors[0]?.message || 'Validation failed.', validation };
    }

    if (autosaveTimer) {
      clearTimeout(autosaveTimer);
      autosaveTimer = null;
    }

    const prevPub = publishedStudies.find((s) => s.id === studyId);
    const summary = validator ? validator.summarizeChanges(prevPub, candidate) : 'Published update';

    saveState.status = 'saving';
    ctx?.events?.emit('cms:save-status', { ...saveState });

    if (serverConnected) {
      try {
        const res = await fetch('/__api/cms/publish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            study: candidate,
            order: studies.map((s) => s.id),
            summary
          })
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          throw new Error(data?.error || `Publish failed (${res.status})`);
        }
        if (data.state?.studies) {
          publishedStudies = data.state.studies.map((s) => normalizeStudy(s, 'published')).filter(Boolean);
          const refreshed = publishedStudies.find((s) => s.id === studyId);
          if (refreshed) studies[idx] = clone(refreshed);
        } else {
          const pubIdx = publishedStudies.findIndex((s) => s.id === studyId);
          if (pubIdx !== -1) publishedStudies[pubIdx] = clone(candidate);
          else publishedStudies.push(clone(candidate));
        }
        if (Array.isArray(data.state?.assets)) {
          registerAssetList(data.state.assets);
        }
        missingReferences = data.state?.missingReferences || missingReferences;
        await storage?.deleteDraft(studyId);
        await storage?.deleteDraft('_order');
        saveState.lastPublishedAt = new Date().toISOString();
        saveState.lastError = null;
        saveState.status = 'published';
        emitChange('publish', { studyId });
        return { ok: true, savedToDisk: true, study: getById(studyId) };
      } catch (err) {
        saveState.status = 'error';
        saveState.lastError = err.message;
        ctx?.events?.emit('cms:save-status', { ...saveState });
        return { ok: false, savedToDisk: false, error: err.message };
      }
    }

    // Offline / static browser publish -> record local revision + keep saved in IndexedDB
    await createSnapshot(studyId, summary, 'publish');
    const pubIdx = publishedStudies.findIndex((s) => s.id === studyId);
    candidate.revision = Number(candidate.revision || 1) + 1;
    candidate.updatedAt = new Date().toISOString();
    studies[idx] = clone(candidate);
    if (pubIdx !== -1) publishedStudies[pubIdx] = clone(candidate);
    else publishedStudies.push(clone(candidate));
    await storage?.saveDraft(studyId, {
      id: studyId,
      seedHash,
      savedAt: candidate.updatedAt,
      baseRevision: candidate.revision,
      contentHash: computeHash(candidate),
      study: candidate
    });
    saveState.lastPublishedAt = candidate.updatedAt;
    saveState.lastSavedAt = candidate.updatedAt;
    saveState.status = 'published';
    emitChange('publish-local', { studyId });
    return { ok: true, savedToDisk: false, study: getById(studyId) };
  }

  async function publishAll(summary = 'Published all case studies') {
    const validation = validator ? validator.validateWorkspace(studies) : { valid: true, errors: [] };
    if (!validation.valid) {
      return { ok: false, error: validation.errors[0]?.message || 'Validation failed.', validation };
    }
    if (autosaveTimer) {
      clearTimeout(autosaveTimer);
      autosaveTimer = null;
    }

    saveState.status = 'saving';
    ctx?.events?.emit('cms:save-status', { ...saveState });

    if (serverConnected) {
      try {
        const res = await fetch('/__api/cms/publish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ caseStudies: studies, summary })
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) throw new Error(data?.error || 'Publish failed');
        if (data.state?.studies) {
          publishedStudies = data.state.studies.map((s) => normalizeStudy(s, 'published')).filter(Boolean);
          studies = clone(publishedStudies);
        } else {
          publishedStudies = clone(studies);
        }
        missingReferences = data.state?.missingReferences || [];
        await storage?.clearAllDrafts();
        saveState.lastPublishedAt = new Date().toISOString();
        saveState.lastError = null;
        saveState.status = 'published';
        emitChange('publish-all');
        return { ok: true, savedToDisk: true, count: studies.length };
      } catch (err) {
        saveState.status = 'error';
        saveState.lastError = err.message;
        ctx?.events?.emit('cms:save-status', { ...saveState });
        return { ok: false, savedToDisk: false, error: err.message };
      }
    }

    await createSnapshot('_workspace', summary, 'publish');
    const nowIso = new Date().toISOString();
    const defaultById = new Map(defaultStudies.map((s) => [s.id, s]));
    const isDiffFromSeed = (study) => {
      const def = defaultById.get(study.id);
      return !def || computeHash({ ...def, revision: 0, updatedAt: '' }) !== computeHash({ ...study, revision: 0, updatedAt: '' });
    };
    studies = studies.map((s) => (
      isDiffFromSeed(s)
        ? { ...s, revision: Number(s.revision || 1) + 1, updatedAt: nowIso }
        : s
    ));
    publishedStudies = clone(studies);
    for (const s of studies) {
      if (isDiffFromSeed(s)) {
        await storage?.saveDraft(s.id, {
          id: s.id,
          seedHash,
          savedAt: nowIso,
          baseRevision: s.revision,
          contentHash: computeHash(s),
          study: clone(s)
        });
      } else {
        await storage?.deleteDraft(s.id);
      }
    }
    const defOrder = defaultStudies.map((s) => s.id).join(',');
    const curOrder = studies.map((s) => s.id).join(',');
    if (defOrder !== curOrder || defaultStudies.length !== studies.length) {
      await storage?.saveDraft('_order', {
        id: '_order',
        seedHash,
        savedAt: nowIso,
        order: studies.map((s) => s.id)
      });
    } else {
      await storage?.deleteDraft('_order');
    }
    saveState.lastPublishedAt = nowIso;
    saveState.lastSavedAt = nowIso;
    saveState.status = 'published';
    emitChange('publish-all-local');
    return { ok: true, savedToDisk: false, count: studies.length };
  }

  async function discardDraft(studyId) {
    const pub = publishedStudies.find((s) => s.id === studyId);
    if (!pub) return false;
    const cur = studies.find((s) => s.id === studyId);
    if (cur) {
      await createSnapshot(studyId, 'Backup before discarding draft', 'pre-restore');
    }
    pushUndoSnapshot(studyId, `Discard draft for ${pub.title}`);
    const idx = studies.findIndex((s) => s.id === studyId);
    if (idx !== -1) studies[idx] = clone(pub);
    await storage?.deleteDraft(studyId);
    if (serverConnected) {
      await fetch(`/__api/cms/draft?id=${encodeURIComponent(studyId)}`, { method: 'DELETE' }).catch(() => {});
    }
    emitChange('discard-draft', { studyId });
    return true;
  }

  // -------------------------------------------------------------------------
  // VERSION HISTORY & RECOVERY
  // -------------------------------------------------------------------------
  async function createSnapshot(studyId, summary = 'Manual checkpoint', source = 'manual-snapshot') {
    const target = studyId === '_workspace'
      ? clone(studies)
      : clone(studies.find((s) => s.id === studyId));
    if (!target) return null;

    const revRecord = {
      revId: `rev-${Date.now().toString(36)}-${computeHash(target).slice(0, 6)}`,
      studyId,
      timestamp: new Date().toISOString(),
      source,
      summary,
      contentHash: computeHash(target),
      sectionCount: Array.isArray(target?.sections) ? target.sections.length : (Array.isArray(target) ? target.length : 0),
      snapshot: target
    };

    await storage?.saveRevision(revRecord);

    if (serverConnected) {
      try {
        const res = await fetch('/__api/cms/revisions/snapshot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studyId, snapshot: target, source, summary })
        });
        const data = await res.json();
        if (res.ok && data?.revision) {
          return data.revision;
        }
      } catch (_) {}
    }

    return revRecord;
  }

  async function getRevisions(studyId = null) {
    const localRevs = (await storage?.loadRevisions(studyId)) || [];
    let diskRevs = [];
    if (serverConnected) {
      try {
        const q = studyId ? `?studyId=${encodeURIComponent(studyId)}` : '';
        const res = await fetch(`/__api/cms/revisions${q}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (studyId && Array.isArray(data?.revisions)) {
            diskRevs = data.revisions;
            serverRevisionsCache.set(studyId, diskRevs);
          } else if (!studyId && data?.revisions && typeof data.revisions === 'object') {
            diskRevs = Object.values(data.revisions).flat();
          }
        }
      } catch (_) {}
    }

    const byId = new Map();
    [...diskRevs, ...localRevs].forEach((r) => {
      if (r?.revId && !byId.has(r.revId)) byId.set(r.revId, r);
    });
    return Array.from(byId.values()).sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
  }

  async function restoreRevision(studyId, revId) {
    const revs = await getRevisions(studyId);
    const match = revs.find((r) => r.revId === revId);
    if (!match || !match.snapshot) throw new Error('Revision snapshot not found.');

    pushUndoSnapshot(studyId, `Restore version ${revId}`);
    await createSnapshot(studyId, `Safety backup before restoring ${revId}`, 'pre-restore');

    if (studyId === '_workspace' && Array.isArray(match.snapshot)) {
      studies = match.snapshot.map((s) => normalizeStudy(s, 'published')).filter(Boolean);
      if (serverConnected && !String(revId).startsWith('rev-auto-')) {
        try {
          await fetch('/__api/cms/revisions/restore', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ studyId, revId })
          });
        } catch (_) {}
      }
      scheduleAutosave('restore-revision');
      return { restoredType: 'workspace' };
    }

    const restoredStudy = normalizeStudy(match.snapshot, match.snapshot.status || 'published');
    const idx = studies.findIndex((s) => s.id === restoredStudy.id);
    if (idx !== -1) studies[idx] = restoredStudy;
    else studies.unshift(restoredStudy);

    scheduleAutosave('restore-revision', restoredStudy.id);
    return { restoredType: 'study', study: clone(restoredStudy) };
  }

  // -------------------------------------------------------------------------
  // CENTRALIZED ASSET MANAGEMENT & MISSING-FILE DETECTION
  // -------------------------------------------------------------------------
  function getAssets() {
    const usageMap = new Map();
    for (const s of studies) {
      const refs = validator ? validator.extractAssetRefs(s) : [];
      for (const ref of refs) {
        const clean = ref.url.replace(/^\.\//, '');
        if (!usageMap.has(clean)) usageMap.set(clean, new Set());
        usageMap.get(clean).add(s.id);
      }
    }
    return Array.from(assetRecords.values())
      .filter((a) => !a.isResponsiveVariant)
      .map((a) => {
        const usedBy = Array.from(usageMap.get(a.path) || []);
        return { ...a, usedBy, usageCount: usedBy.length };
      });
  }

  async function refreshAssetsFromServer() {
    if (!serverConnected) return getAssets();
    try {
      const res = await fetch('/__api/cms/assets', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.assets)) {
          assetRecords.clear();
          registerAssetList(data.assets);
          const offlineAssets = await storage?.loadOfflineAssets();
          if (Array.isArray(offlineAssets)) {
            registerAssetList(offlineAssets.map((a) => ({ ...a, path: `idb://${a.id}`, offlineOnly: true })));
          }
          missingReferences = data.missingReferences || [];
        }
      }
    } catch (_) {}
    return getAssets();
  }

  async function uploadAsset(file, meta = {}) {
    if (!file) throw new Error('No file provided.');
    const filename = file.name || `upload-${Date.now()}`;
    const ext = filename.includes('.') ? `.${filename.split('.').pop().toLowerCase()}` : '';
    const isImage = (file.type || '').startsWith('image/') || /\.(png|jpe?g|webp|gif|svg|avif)$/i.test(ext);

    if (serverConnected) {
      const res = await fetch('/__api/cms/assets/upload', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'X-File-Name': encodeURIComponent(filename),
          'X-Asset-Alt': encodeURIComponent(meta.alt || '')
        },
        body: file
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `Upload failed (${res.status})`);
      }
      if (Array.isArray(data.assets)) {
        assetRecords.clear();
        registerAssetList(data.assets);
      } else if (data.asset) {
        registerAssetList([data.asset]);
      }
      missingReferences = data.missingReferences || [];
      ctx?.events?.emit('cms:assets-change', { assets: getAssets() });
      return data.asset;
    }

    // Offline / static browser persistence using IndexedDB Blob (no 5MB localStorage blowup!)
    const id = `upl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    let width = null;
    let height = null;
    if (isImage && typeof createImageBitmap === 'function') {
      try {
        const bmp = await createImageBitmap(file);
        width = bmp.width;
        height = bmp.height;
        bmp.close();
      } catch (_) {}
    }

    const record = {
      id,
      path: `idb://${id}`,
      filename,
      folder: isImage ? 'images/uploads' : 'documents/uploads',
      kind: isImage ? 'image' : 'document',
      mimeType: file.type || 'application/octet-stream',
      size: file.size || 0,
      width,
      height,
      alt: meta.alt || filename.replace(/\.[^.]+$/, ''),
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      uploaded: true,
      offlineOnly: true,
      existsOnDisk: true,
      blob: file,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await storage?.saveOfflineAsset(record);
    registerAssetList([record]);
    ctx?.events?.emit('cms:assets-change', { assets: getAssets() });
    return record;
  }

  async function updateAssetMeta(assetId, patch = {}) {
    if (serverConnected && !String(assetId).startsWith('upl-')) {
      const res = await fetch('/__api/cms/assets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: assetId, ...patch })
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || 'Failed to update asset metadata.');
      registerAssetList([data.asset]);
      ctx?.events?.emit('cms:assets-change', { assets: getAssets() });
      return data.asset;
    }

    for (const [k, a] of assetRecords.entries()) {
      if (a.id === assetId || a.path === assetId) {
        const updated = { ...a, ...patch, updatedAt: new Date().toISOString() };
        assetRecords.set(k, updated);
        if (updated.offlineOnly) await storage?.saveOfflineAsset(updated);
        ctx?.events?.emit('cms:assets-change', { assets: getAssets() });
        return updated;
      }
    }
    return null;
  }

  async function deleteAsset(assetId, force = false) {
    const target = Array.from(assetRecords.values()).find((a) => a.id === assetId || a.path === assetId);
    if (!target) throw new Error('Asset not found.');

    if (target.offlineOnly) {
      await storage?.deleteOfflineAsset(target.id);
      assetRecords.delete(target.path);
      ctx?.events?.emit('cms:assets-change', { assets: getAssets() });
      return { deletedId: target.id };
    }

    if (serverConnected) {
      const res = await fetch(`/__api/cms/assets?id=${encodeURIComponent(target.id)}&force=${force ? '1' : '0'}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || 'Could not delete asset.');
      assetRecords.delete(target.path);
      ctx?.events?.emit('cms:assets-change', { assets: getAssets() });
      return data;
    }

    throw new Error('Deleting built-in repository assets requires running the local CMS dev server.');
  }

  function reportBrokenUrl(url, isBroken = true) {
    if (!url || typeof url !== 'string') return;
    const prev = brokenProbeCache.get(url);
    brokenProbeCache.set(url, !isBroken);
    if (prev !== !isBroken) {
      ctx?.events?.emit('cms:assets-health', { missingReferences: scanMissingAssets() });
    }
  }

  function scanMissingAssets(targetStudyId = null) {
    const issues = [];
    const list = targetStudyId ? studies.filter((s) => s.id === targetStudyId) : studies;
    for (const s of list) {
      const refs = validator ? validator.extractAssetRefs(s) : [];
      for (const ref of refs) {
        const url = ref.url;
        if (url.startsWith('data:') || url.startsWith('blob:')) continue;
        if (url.startsWith('idb://')) {
          const resolved = resolveAssetUrl(url);
          if (!resolved) {
            issues.push({
              studyId: s.id,
              studyTitle: s.title,
              path: url,
              location: ref.location,
              kind: ref.kind,
              reason: 'Offline browser asset not found in IndexedDB'
            });
          }
          continue;
        }
        if (url.startsWith('http://') || url.startsWith('https://')) {
          if (brokenProbeCache.get(url) === false) {
            issues.push({
              studyId: s.id,
              studyTitle: s.title,
              path: url,
              location: ref.location,
              kind: ref.kind,
              reason: 'External URL failed to load'
            });
          }
          continue;
        }
        const clean = url.replace(/^\.\//, '');
        const rec = assetRecords.get(clean);
        const resolved = resolveAssetUrl(clean);
        const probeFailed = brokenProbeCache.get(clean) === false || brokenProbeCache.get(resolved) === false;
        const missingOnDisk = rec ? rec.existsOnDisk === false : (assetRecords.size > 0 && !assetMap.has(clean));
        if (missingOnDisk || probeFailed) {
          issues.push({
            studyId: s.id,
            studyTitle: s.title,
            path: clean,
            location: ref.location,
            kind: ref.kind,
            reason: missingOnDisk ? 'File missing from project disk' : 'Image failed to load'
          });
        }
      }
    }
    return issues;
  }

  function relinkAssetPath(oldPath, newPath, targetStudyId = null) {
    const cleanOld = String(oldPath || '').replace(/^\.\//, '');
    const list = targetStudyId ? studies.filter((s) => s.id === targetStudyId) : studies;
    let updatedCount = 0;
    for (const s of list) {
      const refs = validator ? validator.extractAssetRefs(s) : [];
      const matching = refs.filter((r) => r.url.replace(/^\.\//, '') === cleanOld);
      if (matching.length > 0) {
        updateCaseStudy(s.id, (cs) => {
          matching.forEach((m) => m.setUrl(cs, newPath));
          return cs;
        }, { coalesceUndo: false, reason: 'relink-asset' });
        updatedCount += matching.length;
      }
    }
    return updatedCount;
  }

  // -------------------------------------------------------------------------
  // IMPORT / EXPORT / LEGACY COMPAT
  // -------------------------------------------------------------------------
  function exportJson() {
    return JSON.stringify({ version: seedPayload?.version || '1.0.0', updatedAt: new Date().toISOString(), caseStudies: studies }, null, 2);
  }

  async function importJson(rawText) {
    const parsed = JSON.parse(rawText);
    const list = Array.isArray(parsed) ? parsed : parsed?.caseStudies;
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error('JSON must contain a non-empty "caseStudies" array.');
    }
    const normalized = list.map((s) => normalizeStudy(s, 'published')).filter(Boolean);
    const check = validator ? validator.validateWorkspace(normalized) : { valid: true, errors: [] };
    if (!check.valid) {
      throw new Error(check.errors[0]?.message || 'Imported JSON failed schema validation.');
    }

    pushUndoSnapshot(null, 'Import JSON workspace');
    await createSnapshot('_workspace', 'Backup before JSON import', 'pre-import');
    studies = normalized;
    scheduleAutosave('import-json');
    return getAll();
  }

  async function saveToProjectDisk() {
    return publishAll('Synced from Studio');
  }

  async function resetToDefaults() {
    pushUndoSnapshot(null, 'Reset to defaults');
    await createSnapshot('_workspace', 'Backup before resetting to built-in defaults', 'pre-reset');
    studies = clone(defaultStudies);
    await storage?.clearAllDrafts();
    storage?.clearLegacyLocalStorage();
    if (serverConnected) {
      return publishAll('Reset to built-in defaults');
    }
    emitChange('reset');
    return getAll();
  }

  function isCustomized() {
    const { dirtyIds, orderDirty } = computeDirtyState();
    return dirtyIds.length > 0 || orderDirty || computeHash(studies) !== seedHash;
  }

  return {
    // Core readers
    getAll,
    getPublishedForGallery,
    getById,
    getNext,
    resolveAssetUrl,
    getAssetMeta,
    isCustomized,

    // Status & Recovery
    getSaveState,
    getStudyStatusInfo,
    getPendingRecoveries,
    recoverDraft,
    dismissRecovery,
    isServerConnected: () => serverConnected,

    // CRUD & Drag-and-Drop Reordering
    createDefaultBlock,
    createCaseStudy,
    updateCaseStudy,
    duplicateCaseStudy,
    deleteCaseStudy,
    moveCaseStudy,
    moveCaseStudyTo,
    addSection,
    updateSection,
    removeSection,
    moveSection,
    moveSectionTo,
    addBlock,
    updateBlock,
    removeBlock,
    duplicateBlock,
    moveBlock,
    moveBlockTo,
    moveArrayItem,
    moveHeroFrameTo,

    // Undo / Redo & Validation
    undo,
    redo,
    canUndo: () => undoStack.length > 0,
    canRedo: () => redoStack.length > 0,
    validateStudy,

    // Explicit Save / Publish / Revisions
    publishStudy,
    publishAll,
    discardDraft,
    flushDraftNow: () => flushDraftToPersistence(),
    createSnapshot,
    getRevisions,
    restoreRevision,

    // Asset Library & Missing-File Detection
    getAssets,
    refreshAssetsFromServer,
    uploadAsset,
    updateAssetMeta,
    deleteAsset,
    reportBrokenUrl,
    scanMissingAssets,
    relinkAssetPath,

    // Import / Export / Legacy Compat
    exportJson,
    importJson,
    saveToProjectDisk,
    resetToDefaults
  };
}
return { initCaseStudiesStore };
})();
  const CaseStudyStudioModule = (() => {
/* [LAYER 01] Redesigned Modular Case Study CMS Studio Controller */
function initCaseStudyStudio(ctx, callbacks = {}) {
  const BLOCK_CATALOG = ctx.cmsValidator?.BLOCK_CATALOG || [
    { type: 'paragraph', category: 'text', label: 'Paragraph', hint: 'Editorial prose block' },
    { type: 'subheading', category: 'text', label: 'Subheading + Copy', hint: 'Step or feature narrative' },
    { type: 'callout', category: 'text', label: 'Insight Callout', hint: 'Highlighted insight card' },
    { type: 'quote', category: 'text', label: 'Pull Quote', hint: 'Research or user quote' },
    { type: 'bullet-list', category: 'text', label: 'Editorial List', hint: 'Numbered or bulleted list' },
    { type: 'split-two-col', category: 'text', label: '2-Column Split', hint: 'Takeaways or comparison' },
    { type: 'image-showcase', category: 'media', label: 'Image Showcase', hint: 'Full-width framed visual' },
    { type: 'media-grid', category: 'media', label: 'Media Gallery Grid', hint: '1-4 col image + caption cards' },
    { type: 'carousel', category: 'media', label: 'Interactive Carousel', hint: 'Swipeable slides + dots' },
    { type: 'attachments', category: 'media', label: 'Documents & Links', hint: 'PDFs, decks & specs' },
    { type: 'metadata-grid', category: 'data', label: 'Metadata Grid', hint: 'Role, Timeline, Team, Skills' },
    { type: 'step-cards-grid', category: 'data', label: 'Journey / Step Cards', hint: 'Numbered 2-3 col cards' },
    { type: 'metrics-row', category: 'data', label: 'Impact Metrics', hint: 'KPI results grid' },
    { type: 'table', category: 'data', label: 'Comparison Table', hint: 'Structured matrix with editable cells' }
  ];

  let activeTab = 'sections'; // 'sections' | 'meta' | 'assets' | 'library' | 'history'
  let expandedSections = new Set([0]);
  let wideMode = false;
  let statusNotice = '';
  let statusKind = 'info';
  let assetPickerTarget = null; // { label, kind, apply(newUrl, asset) }
  let assetFilter = 'all'; // 'all' | 'image' | 'document' | 'uploads' | 'used' | 'unused' | 'missing'
  let assetSearch = '';
  let studySearch = '';
  let historyScope = 'study'; // 'study' | '_workspace'
  let historyCache = [];
  let historyLoadedFor = null;
  let previewedRevId = null;
  let pendingConfirm = null; // { title, message, confirmLabel, danger, onConfirm }
  let openBlockMenuSection = null;
  let lastRenderEl = null;
  let lastRenderStudyId = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDateTime(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return String(iso);
    }
  }

  function setStatus(msg, kind = 'info') {
    statusNotice = msg;
    statusKind = kind;
  }

  function isPathMissing(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    const clean = rawUrl.trim().replace(/^\.\//, '');
    if (!clean || clean.startsWith('data:') || clean.startsWith('blob:')) return false;
    if (clean.startsWith('idb://')) {
      return !ctx.caseStudies.resolveAssetUrl(clean);
    }
    const assets = ctx.caseStudies.getAssets();
    const rec = assets.find((a) => a.path === clean);
    if (rec) return rec.existsOnDisk === false;
    const issues = ctx.caseStudies.scanMissingAssets();
    return issues.some((i) => i.path === clean);
  }

  function getSaveBadgeHtml(studyId) {
    const st = ctx.caseStudies.getSaveState();
    const studyDirty = st.dirtyStudyIds.includes(studyId) || st.orderDirty;
    if (st.status === 'saving') {
      return `<span class="studio-save-pill is-saving"><span class="studio-dot-pulse"></span>Autosaving&hellip;</span>`;
    }
    if (st.status === 'error') {
      return `<span class="studio-save-pill is-error" title="${esc(st.lastError || 'Save failed')}">Save Error</span>`;
    }
    if (studyDirty || st.status === 'draft') {
      const savedTime = st.lastSavedAt ? ` &bull; ${formatDateTime(st.lastSavedAt)}` : '';
      return `<span class="studio-save-pill is-draft" title="Draft autosaved locally; publish to commit">Draft Saved${savedTime}</span>`;
    }
    const modeLabel = st.serverConnected ? 'Published to Disk' : 'Browser Only (Local)';
    return `<span class="studio-save-pill is-published" title="${st.serverConnected ? 'Synced with local repository files' : 'Saved only in this browser — Export JSON or use local dev server to push to GitHub'}">&#10003; ${modeLabel}</span>`;
  }

  function updateSaveStatusInDom(drawerEl, studyId) {
    if (!drawerEl) return;
    const slot = drawerEl.querySelector('[data-studio-save-slot]');
    if (slot) slot.innerHTML = getSaveBadgeHtml(studyId);

    const st = ctx.caseStudies.getSaveState();
    const pubBtn = drawerEl.querySelector('[data-act="study-publish"]');
    if (pubBtn) {
      const dirty = st.dirtyStudyIds.includes(studyId) || st.orderDirty;
      pubBtn.classList.toggle('is-dirty', dirty);
      pubBtn.textContent = st.serverConnected
        ? (dirty ? 'Save & Publish' : 'Published ✓')
        : (dirty ? 'Save Browser Copy' : 'Saved in Browser ✓');
    }

    const undoBtn = drawerEl.querySelector('[data-act="studio-undo"]');
    const redoBtn = drawerEl.querySelector('[data-act="studio-redo"]');
    if (undoBtn) undoBtn.disabled = !ctx.caseStudies.canUndo();
    if (redoBtn) redoBtn.disabled = !ctx.caseStudies.canRedo();
  }

  // Subscribe to store save-status updates so pill always reflects live autosave
  if (ctx?.events?.on) {
    ctx.events.on('cms:save-status', () => {
      if (lastRenderEl && lastRenderStudyId) {
        updateSaveStatusInDom(lastRenderEl, lastRenderStudyId);
      }
    });
    ctx.events.on('cms:recovery-updated', () => {
      if (lastRenderEl && lastRenderStudyId && lastRenderEl.closest('.cs-shell.has-studio')) {
        render(lastRenderEl, lastRenderStudyId);
      }
    });
  }

  // -------------------------------------------------------------------------
  // REUSABLE IMAGE / DOCUMENT PICKER WITH LIVE PREVIEW & MISSING DETECTION
  // -------------------------------------------------------------------------
  function renderMediaPickerField(label, value, targetDescriptor, { kind = 'image', placeholder = 'images/uploads/... or https://...' } = {}) {
    const resolved = value ? ctx.caseStudies.resolveAssetUrl(value) : '';
    const missing = value ? isPathMissing(value) : false;
    const assets = ctx.caseStudies.getAssets().filter((a) => kind === 'any' ? true : a.kind === kind);
    const thumbHtml = value
      ? (kind === 'image' && resolved && !missing
          ? `<img src="${esc(resolved)}" alt="" class="studio-picker-thumb" loading="lazy" />`
          : `<span class="studio-picker-doc-badge">${missing ? '!' : (kind === 'document' ? 'DOC' : 'IMG')}</span>`)
      : `<span class="studio-picker-empty-thumb">Empty</span>`;

    const quickOptions = assets
      .slice(0, 60)
      .map((a) => `<option value="${esc(a.path)}" ${a.path === value ? 'selected' : ''}>${esc(a.filename)} (${esc(a.folder)})</option>`)
      .join('');

    return `
      <div class="studio-field studio-media-picker ${missing ? 'is-missing-ref' : ''}">
        <div class="studio-field-head">
          <label class="studio-label">${esc(label)}</label>
          ${missing ? `<span class="studio-missing-badge">Missing file</span>` : ''}
        </div>
        <div class="studio-picker-box">
          <div class="studio-picker-preview">${thumbHtml}</div>
          <div class="studio-picker-controls">
            <div class="studio-img-row">
              <input type="text" class="studio-input" ${targetDescriptor.attrStr} value="${esc(value || '')}" placeholder="${esc(placeholder)}" />
              <button type="button" class="studio-btn studio-btn-xs" data-act="open-asset-picker" data-picker-kind="${esc(kind)}" data-picker-label="${esc(label)}" ${targetDescriptor.attrStr} title="Choose from Asset Library">Library</button>
              <label class="studio-btn studio-btn-xs studio-upload-btn" title="Upload file directly">
                Upload
                <input type="file" accept="${kind === 'document' ? '.pdf,.doc,.docx,.md,.txt,.csv,.json,.zip,.pptx,.xlsx' : 'image/*'}" class="studio-file-input" ${targetDescriptor.attrStr} hidden />
              </label>
              ${value ? `<button type="button" class="studio-icon-btn danger" data-act="clear-media" ${targetDescriptor.attrStr} title="Clear asset">&times;</button>` : ''}
            </div>
            <select class="studio-select studio-asset-preset" ${targetDescriptor.attrStr}>
              <option value="">Quick-pick from ${assets.length} registered ${kind === 'document' ? 'documents' : 'images'}...</option>
              ${quickOptions}
            </select>
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // MODULAR BLOCK EDITORS (ALL 14 TYPES INCLUDING VISUAL TABLE & ATTACHMENTS)
  // -------------------------------------------------------------------------
  function renderBlockEditor(studyId, secIdx, blk, blkIdx, totalBlocks) {
    const typeInfo = BLOCK_CATALOG.find((c) => c.type === blk.type);
    const typeLabel = typeInfo?.label || blk.type;
    const prefix = `data-s="${secIdx}" data-b="${blkIdx}"`;
    let fieldsHtml = '';

    if (blk.type === 'paragraph') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Body Copy</label>
          <textarea class="studio-textarea" rows="4" data-blk-field="text" ${prefix}>${esc(blk.text)}</textarea>
        </div>
      `;
    } else if (blk.type === 'subheading') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Subheading Title</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
        </div>
        <div class="studio-field">
          <label class="studio-label">Supporting Copy</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="text" ${prefix}>${esc(blk.text)}</textarea>
        </div>
      `;
    } else if (blk.type === 'callout') {
      fieldsHtml = `
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">Eyebrow</label>
            <input type="text" class="studio-input" data-blk-field="eyebrow" ${prefix} value="${esc(blk.eyebrow)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Callout Title</label>
            <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
          </div>
        </div>
        <div class="studio-field">
          <label class="studio-label">Callout Message</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="text" ${prefix}>${esc(blk.text)}</textarea>
        </div>
      `;
    } else if (blk.type === 'quote') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Quote Text</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="quote" ${prefix}>${esc(blk.quote)}</textarea>
        </div>
        <div class="studio-field">
          <label class="studio-label">Attribution</label>
          <input type="text" class="studio-input" data-blk-field="attribution" ${prefix} value="${esc(blk.attribution)}" />
        </div>
      `;
    } else if (blk.type === 'image-showcase') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Visual Heading (Optional)</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" placeholder="e.g. Information Architecture & Role Switcher" />
        </div>
        ${renderMediaPickerField('Showcase Image', blk.image, { attrStr: `data-blk-field="image" ${prefix}` }, { kind: 'image' })}
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">Frame Style</label>
            <select class="studio-select" data-blk-field="frame" ${prefix}>
              <option value="browser" ${blk.frame === 'browser' ? 'selected' : ''}>Browser Frame</option>
              <option value="phone" ${blk.frame === 'phone' ? 'selected' : ''}>Phone Device Frame</option>
              <option value="none" ${blk.frame === 'none' || !blk.frame ? 'selected' : ''}>Clean Editorial Image</option>
            </select>
          </div>
          <div class="studio-field">
            <label class="studio-label">Image Fit</label>
            <select class="studio-select" data-blk-field="fit" ${prefix}>
              <option value="cover" ${blk.fit !== 'contain' ? 'selected' : ''}>Cover (Edge-to-Edge)</option>
              <option value="contain" ${blk.fit === 'contain' ? 'selected' : ''}>Contain (Full Diagram / Uncropped)</option>
            </select>
          </div>
        </div>
        <div class="studio-field">
          <label class="studio-label">Caption</label>
          <input type="text" class="studio-input" data-blk-field="caption" ${prefix} value="${esc(blk.caption)}" />
        </div>
      `;
    } else if (blk.type === 'bullet-list') {
      fieldsHtml = `
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">List Heading (Optional)</label>
            <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">List Style</label>
            <select class="studio-select" data-blk-field="style" ${prefix}>
              <option value="numbered" ${blk.style === 'numbered' ? 'selected' : ''}>Numbered (01, 02...)</option>
              <option value="bullets" ${blk.style !== 'numbered' ? 'selected' : ''}>Editorial Bullets</option>
            </select>
          </div>
        </div>
        <div class="studio-field">
          <label class="studio-label">Items (one per line)</label>
          <textarea class="studio-textarea" rows="4" data-blk-lines="items" ${prefix}>${esc((blk.items || []).join('\n'))}</textarea>
        </div>
      `;
    } else if (blk.type === 'split-two-col') {
      fieldsHtml = `
        <div class="studio-grid-2">
          <div>
            <div class="studio-field">
              <label class="studio-label">Left Column Title</label>
              <input type="text" class="studio-input" data-blk-nested="left.title" ${prefix} value="${esc(blk.left?.title)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Left Column Text</label>
              <textarea class="studio-textarea" rows="4" data-blk-nested="left.text" ${prefix}>${esc(blk.left?.text)}</textarea>
            </div>
          </div>
          <div>
            <div class="studio-field">
              <label class="studio-label">Right Column Title</label>
              <input type="text" class="studio-input" data-blk-nested="right.title" ${prefix} value="${esc(blk.right?.title)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Right Column Text</label>
              <textarea class="studio-textarea" rows="4" data-blk-nested="right.text" ${prefix}>${esc(blk.right?.text)}</textarea>
            </div>
          </div>
        </div>
      `;
    } else if (blk.type === 'metadata-grid') {
      const itemsHtml = (blk.items || []).map((it, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="items" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="label" ${prefix} value="${esc(it.label)}" placeholder="Label (e.g. Role)" />
            <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="items" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''} title="Move Up">&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="items" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''} title="Move Down">&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''} title="Remove">&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="values" ${prefix} value="${esc((it.values || []).join(', '))}" placeholder="Comma-separated values" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-sublist">${itemsHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${prefix}>+ Add Metadata Field</button>
      `;
    } else if (blk.type === 'step-cards-grid') {
      const cardsHtml = (blk.cards || []).map((c, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="cards" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <input type="text" class="studio-input" data-arr="cards" data-idx="${i}" data-k="label" ${prefix} value="${esc(c.label)}" placeholder="[01] LABEL" />
            <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="cards" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''}>&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="cards" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="cards" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''} title="Remove">&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="cards" data-idx="${i}" data-k="title" ${prefix} value="${esc(c.title)}" placeholder="Card Title" />
          <textarea class="studio-textarea" rows="2" data-arr="cards" data-idx="${i}" data-k="body" ${prefix} placeholder="Card body copy">${esc(c.body)}</textarea>
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Columns</label>
          <select class="studio-select" data-blk-num="columns" ${prefix}>
            <option value="2" ${Number(blk.columns) === 2 ? 'selected' : ''}>2 Columns</option>
            <option value="3" ${Number(blk.columns) !== 2 ? 'selected' : ''}>3 Columns</option>
          </select>
        </div>
        <div class="studio-sublist">${cardsHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="cards" ${prefix}>+ Add Journey Card</button>
      `;
    } else if (blk.type === 'media-grid') {
      const mediaHtml = (blk.items || []).map((m, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="items" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <strong>Card ${i + 1}</strong>
            <div class="studio-actions-row">
              <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="items" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''}>&uarr;</button>
              <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="items" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
              <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''} title="Remove">&times;</button>
            </div>
          </div>
          ${renderMediaPickerField('Image', m.image, { attrStr: `data-arr="items" data-idx="${i}" data-k="image" ${prefix}` }, { kind: 'image' })}
          <div class="studio-field">
            <label class="studio-label">Screen / Card Title</label>
            <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="title" ${prefix} value="${esc(m.title)}" placeholder="Screen / Card title" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Caption</label>
            <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="caption" ${prefix} value="${esc(m.caption)}" placeholder="Caption" />
          </div>
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Group Heading (Optional)</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" placeholder="e.g. Role home screens" />
        </div>
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">Columns</label>
            <select class="studio-select" data-blk-num="columns" ${prefix}>
              <option value="1" ${Number(blk.columns) === 1 ? 'selected' : ''}>1 Column</option>
              <option value="2" ${Number(blk.columns) === 2 ? 'selected' : ''}>2 Columns</option>
              <option value="3" ${Number(blk.columns) === 3 || !blk.columns ? 'selected' : ''}>3 Columns</option>
              <option value="4" ${Number(blk.columns) === 4 ? 'selected' : ''}>4 Columns</option>
            </select>
          </div>
          <div class="studio-field">
            <label class="studio-label">Aspect Ratio</label>
            <select class="studio-select" data-blk-field="aspect" ${prefix}>
              <option value="default" ${!blk.aspect || blk.aspect === 'default' ? 'selected' : ''}>Editorial 4:3</option>
              <option value="direct" ${blk.aspect === 'direct' ? 'selected' : ''}>Direct Screenshot (No Device Frame)</option>
              <option value="phone" ${blk.aspect === 'phone' ? 'selected' : ''}>Mobile Screen (9:18.8)</option>
              <option value="wide" ${blk.aspect === 'wide' ? 'selected' : ''}>Wide Desktop (16:10)</option>
            </select>
          </div>
        </div>
        <div class="studio-sublist">${mediaHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${prefix}>+ Add Media Card</button>
      `;
    } else if (blk.type === 'carousel') {
      const slidesHtml = (blk.slides || []).map((sl, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="slides" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <strong>Slide ${i + 1}</strong>
            <div class="studio-actions-row">
              <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="slides" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''}>&uarr;</button>
              <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="slides" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
              <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="slides" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''}>&times;</button>
            </div>
          </div>
          ${renderMediaPickerField('Slide Visual', sl.image, { attrStr: `data-arr="slides" data-idx="${i}" data-k="image" ${prefix}` }, { kind: 'image' })}
          <div class="studio-grid-2">
            <input type="text" class="studio-input" data-arr="slides" data-idx="${i}" data-k="title" ${prefix} value="${esc(sl.title)}" placeholder="Slide Title" />
            <select class="studio-select" data-arr="slides" data-idx="${i}" data-k="frame" ${prefix}>
              <option value="browser" ${sl.frame === 'browser' ? 'selected' : ''}>Browser Frame</option>
              <option value="phone" ${sl.frame === 'phone' ? 'selected' : ''}>Phone Frame</option>
              <option value="none" ${sl.frame === 'none' ? 'selected' : ''}>No Frame</option>
            </select>
          </div>
          <input type="text" class="studio-input" data-arr="slides" data-idx="${i}" data-k="caption" ${prefix} value="${esc(sl.caption)}" placeholder="Slide caption" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-sublist">${slidesHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="slides" ${prefix}>+ Add Carousel Slide</button>
      `;
    } else if (blk.type === 'metrics-row') {
      const metHtml = (blk.metrics || []).map((mt, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="metrics" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <input type="text" class="studio-input" data-arr="metrics" data-idx="${i}" data-k="value" ${prefix} value="${esc(mt.value)}" placeholder="+42%" />
            <input type="text" class="studio-input" data-arr="metrics" data-idx="${i}" data-k="label" ${prefix} value="${esc(mt.label)}" placeholder="Metric Label" />
            <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="metrics" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''}>&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="metrics" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="metrics" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''}>&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="metrics" data-idx="${i}" data-k="context" ${prefix} value="${esc(mt.context)}" placeholder="Context description" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-sublist">${metHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="metrics" ${prefix}>+ Add KPI Metric</button>
      `;
    } else if (blk.type === 'table') {
      const cols = Array.isArray(blk.columns) && blk.columns.length ? blk.columns : ['Column 1', 'Column 2'];
      const rows = Array.isArray(blk.rows) ? blk.rows : [];
      const colHeadersHtml = cols.map((col, cIdx) => `
        <th>
          <div class="studio-table-col-head">
            <input type="text" class="studio-input studio-table-input" data-tbl-col="${cIdx}" ${prefix} value="${esc(col)}" placeholder="Column ${cIdx + 1}" />
            ${cols.length > 1 ? `<button type="button" class="studio-icon-btn danger" data-act="tbl-del-col" data-c="${cIdx}" ${prefix} title="Remove Column">&times;</button>` : ''}
          </div>
        </th>
      `).join('');

      const rowsHtml = rows.map((row, rIdx) => `
        <tr>
          <td class="studio-table-row-ops">
            <button type="button" class="studio-icon-btn" data-act="tbl-row-up" data-r="${rIdx}" ${prefix} ${rIdx === 0 ? 'disabled' : ''} title="Move row up">&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="tbl-row-down" data-r="${rIdx}" ${prefix} ${rIdx === rows.length - 1 ? 'disabled' : ''} title="Move row down">&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="tbl-del-row" data-r="${rIdx}" ${prefix} ${rows.length <= 1 ? 'disabled' : ''} title="Remove row">&times;</button>
          </td>
          ${cols.map((_, cIdx) => `
            <td>
              <textarea class="studio-textarea studio-table-cell" rows="2" data-tbl-cell="${rIdx}:${cIdx}" ${prefix}>${esc(row?.[cIdx] ?? '')}</textarea>
            </td>
          `).join('')}
        </tr>
      `).join('');

      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Table Title (Optional)</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" placeholder="e.g. Competitive Benchmark" />
        </div>
        <div class="studio-table-editor-wrap">
          <table class="studio-table-editor">
            <thead>
              <tr>
                <th class="studio-table-row-ops">Rows</th>
                ${colHeadersHtml}
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
        <div class="studio-actions-row studio-table-actions">
          <button type="button" class="studio-btn studio-btn-xs" data-act="tbl-add-row" ${prefix}>+ Add Row</button>
          <button type="button" class="studio-btn studio-btn-xs" data-act="tbl-add-col" ${prefix}>+ Add Column</button>
        </div>
        <div class="studio-field">
          <label class="studio-label">Table Caption (Optional)</label>
          <input type="text" class="studio-input" data-blk-field="caption" ${prefix} value="${esc(blk.caption)}" />
        </div>
      `;
    } else if (blk.type === 'attachments') {
      const itemsHtml = (blk.items || []).map((att, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="items" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <strong>Document ${i + 1}</strong>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''}>&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="title" ${prefix} value="${esc(att.title)}" placeholder="Document title (e.g. Research Synthesis PDF)" />
          ${renderMediaPickerField('Document / URL', att.url, { attrStr: `data-arr="items" data-idx="${i}" data-k="url" ${prefix}` }, { kind: 'document', placeholder: 'documents/uploads/... or https://...' })}
          <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="caption" ${prefix} value="${esc(att.caption)}" placeholder="Short description" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Attachments Heading</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
        </div>
        <div class="studio-sublist">${itemsHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${prefix}>+ Add Document</button>
      `;
    }

    return `
      <div class="studio-block-card" draggable="true" data-dnd-kind="block" data-block-id="${esc(blk.id)}" ${prefix}>
        <div class="studio-block-head">
          <div class="studio-block-head-left">
            <span class="studio-drag-handle" title="Drag block to reorder">&#8942;&#8942;</span>
            <span class="studio-block-badge">${esc(typeLabel)}</span>
          </div>
          <div class="studio-actions-row">
            <button type="button" class="studio-icon-btn" data-act="blk-jump" ${prefix} title="Scroll to block in preview">&#8618;</button>
            <button type="button" class="studio-icon-btn" data-act="blk-up" ${prefix} ${blkIdx === 0 ? 'disabled' : ''} title="Move Block Up">&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="blk-down" ${prefix} ${blkIdx === totalBlocks - 1 ? 'disabled' : ''} title="Move Block Down">&darr;</button>
            <button type="button" class="studio-icon-btn" data-act="blk-dup" ${prefix} title="Duplicate Block">&#x2398;</button>
            <button type="button" class="studio-icon-btn danger" data-act="blk-del" ${prefix} title="Remove Block">&times;</button>
          </div>
        </div>
        <div class="studio-block-body">${fieldsHtml}</div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 1: SECTIONS & MODULAR BLOCKS
  // -------------------------------------------------------------------------
  function renderSectionsTab(study) {
    const sections = study.sections || [];
    const outlineChips = sections.map((sec, sIdx) => `
      <button type="button" class="studio-outline-chip ${expandedSections.has(sIdx) ? 'is-active' : ''}" draggable="true" data-dnd-kind="section-chip" data-s="${sIdx}" data-act="sec-focus" title="Click to open chapter, drag to reorder">
        <span class="studio-drag-handle">&#8942;&#8942;</span>
        <span>${esc(sec.navLabel || `Ch ${sIdx + 1}`)}</span>
        <span class="studio-chip-count">${(sec.blocks || []).length}</span>
      </button>
    `).join('');

    const renderCatalogGroups = (sIdx) => {
      const groups = [
        { key: 'text', title: 'Narrative & Structure' },
        { key: 'media', title: 'Visuals & Documents' },
        { key: 'data', title: 'Research & Metrics' }
      ];
      return groups.map((g) => {
        const items = BLOCK_CATALOG.filter((b) => b.category === g.key);
        return `
          <div class="studio-blk-group">
            <div class="studio-blk-group-title">${esc(g.title)}</div>
            <div class="studio-add-blk-grid">
              ${items.map((c) => `
                <button type="button" class="studio-add-blk-chip" data-act="blk-add" data-s="${sIdx}" data-blk-type="${esc(c.type)}" title="${esc(c.hint)}">
                  + ${esc(c.label)}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');
    };

    const sectionsHtml = sections.map((sec, sIdx) => {
      const isOpen = expandedSections.has(sIdx);
      const blocksHtml = (sec.blocks || []).map((b, bIdx) => renderBlockEditor(study.id, sIdx, b, bIdx, sec.blocks.length)).join('');

      return `
        <div class="studio-section-card ${isOpen ? 'is-open' : ''}" draggable="true" data-dnd-kind="section" data-s="${sIdx}">
          <div class="studio-section-head">
            <span class="studio-drag-handle" title="Drag chapter to reorder">&#8942;&#8942;</span>
            <button type="button" class="studio-section-toggle" data-act="sec-toggle" data-s="${sIdx}">
              <span class="studio-caret">${isOpen ? '&#9662;' : '&#9656;'}</span>
              <span class="studio-sec-title">${esc(sec.navLabel || sec.eyebrow || `Section ${sIdx + 1}`)}</span>
              <span class="studio-sec-count">${(sec.blocks || []).length} blocks</span>
            </button>
            <div class="studio-actions-row">
              <button type="button" class="studio-icon-btn" data-act="sec-up" data-s="${sIdx}" ${sIdx === 0 ? 'disabled' : ''} title="Move Section Up">&uarr;</button>
              <button type="button" class="studio-icon-btn" data-act="sec-down" data-s="${sIdx}" ${sIdx === sections.length - 1 ? 'disabled' : ''} title="Move Section Down">&darr;</button>
              <button type="button" class="studio-icon-btn danger" data-act="sec-del" data-s="${sIdx}" ${sections.length <= 1 ? 'disabled' : ''} title="Delete Section">&times;</button>
            </div>
          </div>
          ${isOpen ? `
            <div class="studio-section-body">
              <div class="studio-grid-2">
                <div class="studio-field">
                  <label class="studio-label">Sidebar TOC Label</label>
                  <input type="text" class="studio-input" data-sec-field="navLabel" data-s="${sIdx}" value="${esc(sec.navLabel)}" />
                </div>
                <div class="studio-field">
                  <label class="studio-label">Eyebrow Label</label>
                  <input type="text" class="studio-input" data-sec-field="eyebrow" data-s="${sIdx}" value="${esc(sec.eyebrow)}" />
                </div>
              </div>
              <div class="studio-field">
                <label class="studio-label">Section Statement Heading</label>
                <textarea class="studio-textarea" rows="2" data-sec-field="heading" data-s="${sIdx}">${esc(sec.heading)}</textarea>
              </div>
              <div class="studio-grid-2">
                <div class="studio-field">
                  <label class="studio-label">Section Surface Style</label>
                  <select class="studio-select" data-sec-field="variant" data-s="${sIdx}">
                    <option value="default" ${sec.variant !== 'callout-band' ? 'selected' : ''}>Open Editorial Canvas</option>
                    <option value="callout-band" ${sec.variant === 'callout-band' ? 'selected' : ''}>Shaded Callout Band</option>
                  </select>
                </div>
                <div class="studio-field">
                  <label class="studio-label">Anchor Slug ID</label>
                  <input type="text" class="studio-input" data-sec-field="id" data-s="${sIdx}" value="${esc(sec.id)}" />
                </div>
              </div>

              <div class="studio-blocks-wrap">${blocksHtml || '<p class="studio-empty">No content blocks yet. Add a modular block below.</p>'}</div>

              <div class="studio-add-blk-box">
                <button type="button" class="studio-btn studio-btn-sm studio-btn-full" data-act="toggle-blk-picker" data-s="${sIdx}">
                  ${openBlockMenuSection === sIdx ? '&#9662; Hide Block Picker' : '+ Add Modular Content Block'}
                </button>
                ${openBlockMenuSection === sIdx ? `<div class="studio-blk-catalog-panel">${renderCatalogGroups(sIdx)}</div>` : ''}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    return `
      <div class="studio-panel-stack">
        <div class="studio-outline-card">
          <div class="studio-outline-head">
            <span class="studio-label">Chapters Outline (${sections.length}) &bull; Drag to reorder</span>
          </div>
          <div class="studio-outline-chips">${outlineChips}</div>
        </div>
        ${sectionsHtml}
        <div class="studio-new-sec-bar">
          <input type="text" class="studio-input" id="studio-new-sec-name" placeholder="New chapter title (e.g. Validation, Prototype)..." />
          <button type="button" class="studio-btn studio-btn-primary" data-act="sec-add">+ Add Chapter</button>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 2: METADATA, HERO, CARD & ATTACHMENTS
  // -------------------------------------------------------------------------
  function renderMetaTab(study) {
    const heroFramesHtml = (study.hero?.frames || []).map((f, i, arr) => `
      <div class="studio-subitem" draggable="true" data-dnd-kind="hero-frame" data-idx="${i}">
        <div class="studio-subitem-head">
          <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
          <strong>Hero Frame ${i + 1}</strong>
          <div class="studio-actions-row">
            <button type="button" class="studio-icon-btn" data-act="hero-frame-up" data-idx="${i}" ${i === 0 ? 'disabled' : ''}>&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="hero-frame-down" data-idx="${i}" ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="hero-frame-del" data-idx="${i}" ${arr.length <= 1 ? 'disabled' : ''}>&times;</button>
          </div>
        </div>
        ${renderMediaPickerField('Frame Image', f.image, { attrStr: `data-hero-frame="${i}" data-k="image"` }, { kind: 'image' })}
        <div class="studio-grid-2">
          <input type="text" class="studio-input" data-hero-frame="${i}" data-k="deviceLabel" value="${esc(f.deviceLabel)}" placeholder="Device tag (e.g. Mobile)" />
          <input type="text" class="studio-input" data-hero-frame="${i}" data-k="caption" value="${esc(f.caption)}" placeholder="Caption" />
        </div>
      </div>
    `).join('');

    const attachmentsHtml = (study.attachments || []).map((att, i) => `
      <div class="studio-subitem">
        <div class="studio-subitem-head">
          <strong>Attachment ${i + 1}</strong>
          <button type="button" class="studio-icon-btn danger" data-act="study-att-del" data-idx="${i}" title="Remove attachment">&times;</button>
        </div>
        <input type="text" class="studio-input" data-study-att="${i}" data-k="title" value="${esc(att.title)}" placeholder="Document title (e.g. Case Study PDF / Figma Spec)" />
        ${renderMediaPickerField('File / URL', att.url, { attrStr: `data-study-att="${i}" data-k="url"` }, { kind: 'document', placeholder: 'documents/uploads/... or https://...' })}
        <input type="text" class="studio-input" data-study-att="${i}" data-k="caption" value="${esc(att.caption)}" placeholder="Short note" />
      </div>
    `).join('');

    const validation = ctx.caseStudies.validateStudy(study);
    const validationBanner = !validation.valid
      ? `<div class="studio-status studio-status-error">${esc(validation.errors.map((e) => e.message).join(' • '))}</div>`
      : '';

    return `
      <div class="studio-panel-stack">
        ${validationBanner}
        <div class="studio-card-box">
          <h4 class="studio-box-title">Core Identity &amp; Publishing Status</h4>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Visibility Status</label>
              <select class="studio-select" data-cs-field="status">
                <option value="published" ${study.status !== 'draft' ? 'selected' : ''}>Published (Visible in Portfolio)</option>
                <option value="draft" ${study.status === 'draft' ? 'selected' : ''}>Draft (Hidden from Public Gallery)</option>
              </select>
            </div>
            <div class="studio-field">
              <label class="studio-label">URL Slug ID</label>
              <input type="text" class="studio-input" value="${esc(study.id)}" disabled title="Unique canonical ID" />
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">Project Title</label>
            <input type="text" class="studio-input" data-cs-field="title" value="${esc(study.title)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Subtitle / Hook</label>
            <input type="text" class="studio-input" data-cs-field="subtitle" value="${esc(study.subtitle)}" />
          </div>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Category Badge</label>
              <input type="text" class="studio-input" data-cs-field="category" value="${esc(study.category)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Year</label>
              <input type="text" class="studio-input" data-cs-field="year" value="${esc(study.year)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Client</label>
              <input type="text" class="studio-input" data-cs-field="client" value="${esc(study.client)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Country / Region</label>
              <input type="text" class="studio-input" data-cs-field="country" value="${esc(study.country)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Role</label>
              <input type="text" class="studio-input" data-cs-field="role" value="${esc(study.role)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Timeline / Scope</label>
              <input type="text" class="studio-input" data-cs-field="duration" value="${esc(study.duration)}" />
            </div>
          </div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Hero Showcase Banner</h4>
          <div class="studio-field">
            <label class="studio-label">Hero Presentation Layout</label>
            <select class="studio-select" data-hero-field="layout">
              <option value="mockup-placeholder" ${study.hero?.layout === 'mockup-placeholder' ? 'selected' : ''}>Mockup Placeholder (Reserved Slot)</option>
              <option value="browser-frame" ${study.hero?.layout === 'browser-frame' ? 'selected' : ''}>Browser Frame (Desktop App / Web)</option>
              <option value="triple-mockup" ${study.hero?.layout === 'triple-mockup' ? 'selected' : ''}>Triple Mobile Frames</option>
              <option value="single-frame" ${study.hero?.layout === 'single-frame' ? 'selected' : ''}>Single Floating Showcase Frame</option>
              <option value="editorial-banner" ${study.hero?.layout === 'editorial-banner' ? 'selected' : ''}>Full-Bleed Editorial Banner</option>
            </select>
          </div>
          ${study.hero?.layout === 'mockup-placeholder' ? `
            <div class="studio-grid-2">
              <div class="studio-field">
                <label class="studio-label">Slot Title</label>
                <input type="text" class="studio-input" data-hero-field="placeholderTitle" value="${esc(study.hero?.placeholderTitle || '')}" />
              </div>
              <div class="studio-field">
                <label class="studio-label">Slot Dimensions Tag</label>
                <input type="text" class="studio-input" data-hero-field="slotDimensions" value="${esc(study.hero?.slotDimensions || '')}" />
              </div>
            </div>
            <div class="studio-field">
              <label class="studio-label">Slot Description</label>
              <textarea class="studio-textarea" rows="2" data-hero-field="placeholderNote">${esc(study.hero?.placeholderNote || '')}</textarea>
            </div>
          ` : ''}
          ${renderMediaPickerField('Backdrop Image', study.hero?.backdropImage, { attrStr: 'data-hero-field="backdropImage"' }, { kind: 'image' })}
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Sidebar CTA Label</label>
              <input type="text" class="studio-input" data-hero-field="ctaLabel" value="${esc(study.hero?.ctaLabel)}" placeholder="Explore Prototype" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Sidebar CTA Link / Anchor</label>
              <input type="text" class="studio-input" data-hero-field="ctaUrl" value="${esc(study.hero?.ctaUrl)}" placeholder="#solution or https://..." />
            </div>
          </div>
          <div class="studio-sublist">${heroFramesHtml}</div>
          <button type="button" class="studio-btn studio-btn-sm" data-act="hero-frame-add">+ Add Hero Frame</button>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Portfolio Card (#work Listing)</h4>
          ${renderMediaPickerField('Card Thumbnail Image', study.card?.image, { attrStr: 'data-card-field="image"' }, { kind: 'image' })}
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Card Visual Mode</label>
              <select class="studio-select" data-card-bool="mockupPlaceholder">
                <option value="false" ${!study.card?.mockupPlaceholder ? 'selected' : ''}>Show Card Image</option>
                <option value="true" ${study.card?.mockupPlaceholder ? 'selected' : ''}>Reserved Mockup Slot</option>
              </select>
            </div>
            <div class="studio-field">
              <label class="studio-label">Interactive HUD Overlay</label>
              <select class="studio-select" data-card-field="hudType">
                <option value="none" ${study.card?.hudType !== 'ring-biometrics' ? 'selected' : ''}>None (Clean Visual)</option>
                <option value="ring-biometrics" ${study.card?.hudType === 'ring-biometrics' ? 'selected' : ''}>Biometric Readiness Switcher</option>
              </select>
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">Card Summary</label>
            <textarea class="studio-textarea" rows="3" data-card-field="summary">${esc(study.card?.summary)}</textarea>
          </div>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Role Label</label>
              <input type="text" class="studio-input" data-card-field="roleLabel" value="${esc(study.card?.roleLabel)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Impact Metric Label</label>
              <input type="text" class="studio-input" data-card-field="impactLabel" value="${esc(study.card?.impactLabel)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Impact Value</label>
              <input type="text" class="studio-input" data-card-field="impactValue" value="${esc(study.card?.impactValue)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">URL Bar Label</label>
              <input type="text" class="studio-input" data-card-field="urlBar" value="${esc(study.card?.urlBar)}" />
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">Stack Tags (comma-separated)</label>
            <input type="text" class="studio-input" data-card-tags="stack" value="${esc((study.card?.stack || []).join(', '))}" />
          </div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Attached Documents &amp; Deliverables (${(study.attachments || []).length})</h4>
          <p class="studio-help-text">Attach persistent PDFs, research decks, Figma links, or spec sheets shown in the case study reader.</p>
          <div class="studio-sublist">${attachmentsHtml}</div>
          <button type="button" class="studio-btn studio-btn-sm" data-act="study-att-add">+ Add Document Attachment</button>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 3: CENTRALIZED ASSET LIBRARY & MISSING-FILE DETECTOR
  // -------------------------------------------------------------------------
  function renderAssetsTab(activeStudyId) {
    const allAssets = ctx.caseStudies.getAssets();
    const missingRefs = ctx.caseStudies.scanMissingAssets();
    const q = assetSearch.trim().toLowerCase();

    const filteredAssets = allAssets.filter((a) => {
      if (assetFilter === 'image' && a.kind !== 'image') return false;
      if (assetFilter === 'document' && a.kind !== 'document') return false;
      if (assetFilter === 'uploads' && !a.uploaded) return false;
      if (assetFilter === 'used' && !(a.usedBy || []).includes(activeStudyId)) return false;
      if (assetFilter === 'unused' && (a.usageCount || 0) > 0) return false;
      if (assetFilter === 'missing' && a.existsOnDisk !== false) return false;
      if (q) {
        const hay = `${a.filename} ${a.path} ${a.alt || ''} ${(a.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const pickerBanner = assetPickerTarget ? `
      <div class="studio-picker-mode-banner">
        <div>
          <div class="studio-kicker">SELECTING ASSET FOR</div>
          <div class="studio-picker-target-name">${esc(assetPickerTarget.label)}</div>
        </div>
        <button type="button" class="studio-btn studio-btn-xs" data-act="cancel-asset-picker">Cancel</button>
      </div>
    ` : '';

    const missingPanel = missingRefs.length > 0 ? `
      <div class="studio-card-box studio-missing-panel">
        <div class="studio-box-head">
          <h4 class="studio-box-title">Missing / Broken References (${missingRefs.length})</h4>
        </div>
        <div class="studio-missing-list">
          ${missingRefs.map((m, idx) => `
            <div class="studio-missing-row">
              <div class="studio-missing-info">
                <div class="studio-missing-loc">${esc(m.studyTitle)} &bull; ${esc(m.location)}</div>
                <div class="studio-missing-path">${esc(m.path)}</div>
                <div class="studio-missing-reason">${esc(m.reason)}</div>
              </div>
              <div class="studio-actions-row">
                <label class="studio-btn studio-btn-xs studio-upload-btn">
                  Replace File
                  <input type="file" accept="${m.kind === 'document' ? '.pdf,.doc,.docx,.md,.txt,.csv,.json,.zip' : 'image/*'}" class="studio-relink-upload" data-relink-old="${esc(m.path)}" data-relink-study="${esc(m.studyId)}" hidden />
                </label>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    const assetCardsHtml = filteredAssets.map((a) => {
      const url = ctx.caseStudies.resolveAssetUrl(a.path);
      const isMissing = a.existsOnDisk === false;
      const dims = a.width && a.height ? `${a.width}×${a.height}` : '';
      const sizeStr = formatBytes(a.size);
      const metaLine = [a.kind.toUpperCase(), dims, sizeStr].filter(Boolean).join(' • ');

      return `
        <div class="studio-asset-card ${isMissing ? 'is-missing' : ''}">
          <div class="studio-asset-thumb">
            ${a.kind === 'image' && url && !isMissing
              ? `<img src="${esc(url)}" alt="${esc(a.alt || a.filename)}" loading="lazy" />`
              : `<div class="studio-asset-doc-icon">${isMissing ? 'MISSING' : (a.filename.split('.').pop()?.toUpperCase() || 'FILE')}</div>`
            }
            ${a.uploaded ? `<span class="studio-asset-tag">Uploaded</span>` : ''}
          </div>
          <div class="studio-asset-body">
            <div class="studio-asset-name" title="${esc(a.path)}">${esc(a.filename)}</div>
            <div class="studio-asset-meta">${esc(metaLine)}</div>
            <div class="studio-asset-usage ${a.usageCount > 0 ? 'is-used' : ''}">
              ${isMissing ? '⚠ Missing on disk' : (a.usageCount > 0 ? `Used in ${a.usageCount} stud${a.usageCount === 1 ? 'y' : 'ies'}` : 'Unused asset')}
            </div>
            <div class="studio-asset-actions">
              ${assetPickerTarget ? `
                <button type="button" class="studio-btn studio-btn-xs studio-btn-primary" data-act="pick-asset" data-asset-path="${esc(a.path)}">Select</button>
              ` : `
                <button type="button" class="studio-btn studio-btn-xs" data-act="copy-asset-path" data-asset-path="${esc(a.path)}">Copy Path</button>
              `}
              ${a.uploaded ? `<button type="button" class="studio-icon-btn danger" data-act="delete-asset" data-asset-id="${esc(a.id)}" title="Delete uploaded asset">&times;</button>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="studio-panel-stack">
        ${pickerBanner}
        <div class="studio-dropzone" id="studio-asset-dropzone">
          <div class="studio-dropzone-title">Drag &amp; drop images or documents here</div>
          <div class="studio-dropzone-sub">Persists directly as project files (${ctx.caseStudies.isServerConnected() ? 'images/uploads & documents/uploads' : 'IndexedDB offline blob store'}) &bull; PNG, JPG, WEBP, SVG, PDF, DOCX, MD</div>
          <label class="studio-btn studio-btn-primary studio-btn-sm studio-upload-btn">
            + Upload Files
            <input type="file" multiple accept="image/*,.pdf,.doc,.docx,.md,.txt,.csv,.json,.zip,.pptx,.xlsx" id="studio-library-upload-input" hidden />
          </label>
        </div>

        ${missingPanel}

        <div class="studio-card-box">
          <div class="studio-assets-toolbar">
            <input type="search" class="studio-input" id="studio-asset-search" value="${esc(assetSearch)}" placeholder="Search assets by filename or folder..." />
            <div class="studio-filter-pills">
              ${[
                ['all', `All (${allAssets.length})`],
                ['image', 'Images'],
                ['document', 'Docs'],
                ['uploads', 'Uploads'],
                ['used', 'In Study'],
                ['unused', 'Unused'],
                ['missing', `Missing (${allAssets.filter((x) => x.existsOnDisk === false).length})`]
              ].map(([k, lbl]) => `
                <button type="button" class="studio-filter-chip ${assetFilter === k ? 'is-active' : ''}" data-act="asset-filter" data-filter="${k}">${esc(lbl)}</button>
              `).join('')}
            </div>
          </div>
          <div class="studio-asset-grid">
            ${assetCardsHtml || '<p class="studio-empty">No matching assets found.</p>'}
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 4: STUDIES LIBRARY & PORTABILITY
  // -------------------------------------------------------------------------
  function renderLibraryTab(activeStudyId) {
    const list = ctx.caseStudies.getAll();
    const missing = ctx.caseStudies.scanMissingAssets();
    const q = studySearch.trim().toLowerCase();
    const filtered = q
      ? list.filter((cs) => `${cs.title} ${cs.category} ${cs.client || ''}`.toLowerCase().includes(q))
      : list;

    const itemsHtml = filtered.map((cs, idx) => {
      const realIdx = list.findIndex((x) => x.id === cs.id);
      const info = ctx.caseStudies.getStudyStatusInfo(cs.id);
      const thumbUrl = ctx.caseStudies.resolveAssetUrl(cs.card?.image || cs.hero?.frames?.[0]?.image || '');
      const studyMissing = missing.filter((m) => m.studyId === cs.id).length;

      return `
        <div class="studio-lib-row ${cs.id === activeStudyId ? 'is-current' : ''}" draggable="true" data-dnd-kind="study" data-idx="${realIdx}" data-cs-id="${esc(cs.id)}">
          <span class="studio-drag-handle" title="Drag to reorder in portfolio">&#8942;&#8942;</span>
          <div class="studio-lib-thumb">
            ${thumbUrl ? `<img src="${esc(thumbUrl)}" alt="" />` : `<span>${esc(cs.title.slice(0, 2).toUpperCase())}</span>`}
          </div>
          <div class="studio-lib-info">
            <div class="studio-lib-title-row">
              <span class="studio-lib-title">${esc(cs.title)}</span>
              <span class="studio-badge ${cs.status === 'draft' ? 'is-draft' : 'is-pub'}">${cs.status === 'draft' ? 'Draft' : 'Published'}</span>
              ${info.hasUnsavedDraft ? `<span class="studio-badge is-dirty">Edited</span>` : ''}
              ${studyMissing > 0 ? `<span class="studio-badge is-err">${studyMissing} missing</span>` : ''}
            </div>
            <div class="studio-lib-sub">${esc(cs.category)} &bull; ${cs.sections?.length || 0} chapters &bull; rev ${info.revision}</div>
          </div>
          <div class="studio-actions-row">
            <button type="button" class="studio-btn studio-btn-xs" data-act="cs-open" data-cs-id="${esc(cs.id)}">${cs.id === activeStudyId ? 'Editing' : 'Edit'}</button>
            <button type="button" class="studio-icon-btn" data-act="cs-up" data-cs-id="${esc(cs.id)}" ${realIdx === 0 ? 'disabled' : ''} title="Move Up">&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="cs-down" data-cs-id="${esc(cs.id)}" ${realIdx === list.length - 1 ? 'disabled' : ''} title="Move Down">&darr;</button>
            <button type="button" class="studio-icon-btn" data-act="cs-dup" data-cs-id="${esc(cs.id)}" title="Duplicate">&#x2398;</button>
            <button type="button" class="studio-icon-btn danger" data-act="cs-del" data-cs-id="${esc(cs.id)}" ${list.length <= 1 ? 'disabled' : ''} title="Delete">&times;</button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="studio-panel-stack">
        <div class="studio-card-box">
          <h4 class="studio-box-title">Create New Case Study</h4>
          <div class="studio-field">
            <label class="studio-label">Project Title</label>
            <input type="text" class="studio-input" id="studio-create-title" placeholder="e.g. Pulse AI Health" />
          </div>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Category</label>
              <input type="text" class="studio-input" id="studio-create-category" placeholder="AI • Mobile App" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Starting Preset</label>
              <select class="studio-select" id="studio-create-preset">
                <option value="editorial">Editorial Deep-Dive (6 Chapters)</option>
                <option value="interaction">Interaction Showcase (Triple Mobile)</option>
                <option value="systems">B2B Systems &amp; Architecture</option>
                <option value="blank">Minimal Blank Starter</option>
              </select>
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">One-line Impact / Summary</label>
            <input type="text" class="studio-input" id="studio-create-summary" placeholder="Short description shown on portfolio card..." />
          </div>
          <button type="button" class="studio-btn studio-btn-primary studio-btn-full" data-act="cs-create">+ Create &amp; Open Case Study</button>
        </div>

        <div class="studio-card-box">
          <div class="studio-box-head">
            <h4 class="studio-box-title">All Case Studies (${list.length}) &bull; Drag to reorder</h4>
          </div>
          <input type="search" class="studio-input" id="studio-study-search" value="${esc(studySearch)}" placeholder="Filter case studies..." />
          <div class="studio-lib-list">${itemsHtml}</div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Backup, Export &amp; Sync</h4>
          <p class="studio-help-text">${ctx.caseStudies.isServerConnected()
            ? 'Edits autosave continuously to IndexedDB &amp; local disk drafts. Publish commits changes to project files and creates a restore point.'
            : 'Live static site mode: edits save only in this browser (IndexedDB). Use Export JSON or the local dev server to commit changes to GitHub.'}</p>
          <div class="studio-export-row">
            <button type="button" class="studio-btn studio-btn-sm" data-act="json-export">Export JSON</button>
            <label class="studio-btn studio-btn-sm studio-upload-btn">
              Import JSON
              <input type="file" accept="application/json,.json" id="studio-import-json-file" hidden />
            </label>
            <button type="button" class="studio-btn studio-btn-sm" data-act="json-disk">${ctx.caseStudies.isServerConnected() ? 'Publish Workspace' : 'Save Browser Snapshot'}</button>
            <button type="button" class="studio-btn studio-btn-sm danger" data-act="json-reset">Reset Defaults</button>
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 5: VERSION HISTORY & RECOVERY
  // -------------------------------------------------------------------------
  function renderHistoryTab(study) {
    const scopeTarget = historyScope === '_workspace' ? '_workspace' : study.id;
    const revs = historyCache.filter((r) => r.studyId === scopeTarget);

    const revListHtml = revs.map((rev) => {
      const isExpanded = previewedRevId === rev.revId;
      const snap = rev.snapshot;
      const previewDetails = isExpanded
        ? (Array.isArray(snap)
            ? `<div class="studio-rev-preview">Contains ${snap.length} case studies: ${esc(snap.map((s) => s.title).join(', '))}</div>`
            : `<div class="studio-rev-preview">
                <div><strong>${esc(snap?.title)}</strong> &bull; ${esc(snap?.category)}</div>
                <div class="studio-rev-chapters">${(snap?.sections || []).map((s) => `<span class="studio-rev-chap-pill">${esc(s.navLabel)} (${(s.blocks || []).length})</span>`).join('')}</div>
              </div>`)
        : '';

      return `
        <div class="studio-rev-card">
          <div class="studio-rev-head">
            <div>
              <span class="studio-badge is-${esc(rev.source)}">${esc(rev.source)}</span>
              <span class="studio-rev-time">${esc(formatDateTime(rev.timestamp))}</span>
            </div>
            <span class="studio-rev-hash">${esc(rev.contentHash?.slice(0, 7) || '')}</span>
          </div>
          <div class="studio-rev-summary">${esc(rev.summary || 'Saved version')}</div>
          <div class="studio-rev-meta">${rev.sectionCount || 0} ${scopeTarget === '_workspace' ? 'studies' : 'chapters'}</div>
          ${previewDetails}
          <div class="studio-actions-row studio-rev-actions">
            <button type="button" class="studio-btn studio-btn-xs" data-act="rev-preview" data-rev-id="${esc(rev.revId)}">${isExpanded ? 'Hide Details' : 'Inspect'}</button>
            <button type="button" class="studio-btn studio-btn-xs studio-btn-primary" data-act="rev-restore" data-rev-id="${esc(rev.revId)}" data-rev-scope="${esc(scopeTarget)}">Restore Version</button>
          </div>
        </div>
      `;
    }).join('');

    const info = ctx.caseStudies.getStudyStatusInfo(study.id);

    return `
      <div class="studio-panel-stack">
        <div class="studio-card-box">
          <h4 class="studio-box-title">Create Recovery Checkpoint</h4>
          <div class="studio-img-row">
            <input type="text" class="studio-input" id="studio-snapshot-note" placeholder="Optional checkpoint note (e.g. Before rewriting hero)" />
            <button type="button" class="studio-btn studio-btn-primary studio-btn-sm" data-act="rev-snapshot">Save Snapshot</button>
          </div>
          ${info.hasUnsavedDraft ? `
            <div class="studio-draft-notice">
              <span>Unpublished edits exist on this case study.</span>
              <button type="button" class="studio-btn studio-btn-xs danger" data-act="study-discard-draft">Discard Draft &amp; Revert</button>
            </div>
          ` : ''}
        </div>

        <div class="studio-card-box">
          <div class="studio-box-head">
            <h4 class="studio-box-title">Revision Timeline (${revs.length})</h4>
            <div class="studio-filter-pills">
              <button type="button" class="studio-filter-chip ${historyScope === 'study' ? 'is-active' : ''}" data-act="rev-scope" data-scope="study">This Study</button>
              <button type="button" class="studio-filter-chip ${historyScope === '_workspace' ? 'is-active' : ''}" data-act="rev-scope" data-scope="_workspace">Workspace</button>
            </div>
          </div>
          <div class="studio-rev-list">
            ${revListHtml || '<p class="studio-empty">No revision snapshots recorded yet. Publishing or creating a checkpoint saves a recoverable version.</p>'}
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // RENDER SHELL & TARGETED SCROLL PRESERVATION
  // -------------------------------------------------------------------------
  async function loadHistoryIfNeeded(studyId, drawerEl) {
    const scopeKey = historyScope === '_workspace' ? '_workspace' : studyId;
    if (historyLoadedFor === `${scopeKey}:${activeTab}`) return;
    historyLoadedFor = `${scopeKey}:${activeTab}`;
    historyCache = await ctx.caseStudies.getRevisions(scopeKey);
    if (activeTab === 'history' && drawerEl) {
      render(drawerEl, studyId);
    }
  }

  function render(drawerEl, activeStudyId, initialTab = null) {
    if (!drawerEl) return;
    lastRenderEl = drawerEl;
    if (initialTab) activeTab = initialTab;
    const allStudies = ctx.caseStudies.getAll();
    const study = ctx.caseStudies.getById(activeStudyId) || allStudies[0];
    if (!study) return;
    lastRenderStudyId = study.id;

    const prevScrollEl = drawerEl.querySelector('.studio-scroll');
    const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;

    const shell = drawerEl.closest('#cs-shell');
    if (shell) shell.classList.toggle('has-studio-wide', wideMode);

    const recoveries = ctx.caseStudies.getPendingRecoveries();
    const recoveryBanner = recoveries.length > 0 ? `
      <div class="studio-recovery-banner">
        <div class="studio-recovery-text">
          <strong>Recover unsaved changes?</strong>
          <span>Found ${recoveries.length} unsaved draft${recoveries.length > 1 ? 's' : ''}: &ldquo;${esc(recoveries[0].title)}&rdquo; (${esc(formatDateTime(recoveries[0].savedAt))}).</span>
        </div>
        <div class="studio-actions-row">
          <button type="button" class="studio-btn studio-btn-xs studio-btn-primary" data-act="recover-draft" data-rec-id="${esc(recoveries[0].id)}">Restore</button>
          <button type="button" class="studio-btn studio-btn-xs" data-act="dismiss-recovery" data-rec-id="${esc(recoveries[0].id)}">Dismiss</button>
        </div>
      </div>
    ` : '';

    const missingInStudy = ctx.caseStudies.scanMissingAssets(study.id);
    const missingBanner = missingInStudy.length > 0 && activeTab !== 'assets' ? `
      <div class="studio-missing-banner">
        <span>&#9888; ${missingInStudy.length} missing file reference${missingInStudy.length > 1 ? 's' : ''} in this study.</span>
        <button type="button" class="studio-btn studio-btn-xs" data-act="tab" data-tab="assets">Inspect &amp; Relink</button>
      </div>
    ` : '';

    const statusBanner = statusNotice
      ? `<div class="studio-status studio-status-${esc(statusKind)}">${esc(statusNotice)}</div>`
      : '';

    const confirmDialog = pendingConfirm ? `
      <div class="studio-confirm-backdrop" role="dialog" aria-modal="true" aria-label="${esc(pendingConfirm.title)}">
        <div class="studio-confirm-box">
          <h4>${esc(pendingConfirm.title)}</h4>
          <p>${esc(pendingConfirm.message)}</p>
          <div class="studio-actions-row">
            <button type="button" class="studio-btn studio-btn-sm" data-act="confirm-cancel">Cancel</button>
            <button type="button" class="studio-btn studio-btn-sm ${pendingConfirm.danger ? 'danger' : 'studio-btn-primary'}" data-act="confirm-ok">${esc(pendingConfirm.confirmLabel || 'Confirm')}</button>
          </div>
        </div>
      </div>
    ` : '';

    const st = ctx.caseStudies.getSaveState();
    const isDirty = st.dirtyStudyIds.includes(study.id) || st.orderDirty;
    const inlineActive = callbacks.isInlineEditing?.() || false;

    const studyOptionsHtml = allStudies.map((s) => `
      <option value="${esc(s.id)}" ${s.id === study.id ? 'selected' : ''}>${esc(s.title)}${s.status === 'draft' ? ' (Draft)' : ''}</option>
    `).join('');

    let tabContent = '';
    if (activeTab === 'sections') tabContent = renderSectionsTab(study);
    else if (activeTab === 'meta') tabContent = renderMetaTab(study);
    else if (activeTab === 'assets') tabContent = renderAssetsTab(study.id);
    else if (activeTab === 'history') tabContent = renderHistoryTab(study);
    else tabContent = renderLibraryTab(study.id);

    drawerEl.innerHTML = `
      <div class="studio-head">
        <div class="studio-head-main">
          <div class="studio-head-top">
            <div class="studio-kicker">CASE STUDY CMS</div>
            <div data-studio-save-slot>${getSaveBadgeHtml(study.id)}</div>
          </div>
          <div class="studio-study-switch-row">
            <select class="studio-study-switcher" data-act="switch-study-select" aria-label="Switch active case study">
              ${studyOptionsHtml}
            </select>
          </div>
        </div>
        <div class="studio-head-actions">
          <button type="button" class="studio-icon-btn" data-act="studio-undo" ${ctx.caseStudies.canUndo() ? '' : 'disabled'} title="Undo (Ctrl+Z)">&#8630;</button>
          <button type="button" class="studio-icon-btn" data-act="studio-redo" ${ctx.caseStudies.canRedo() ? '' : 'disabled'} title="Redo (Ctrl+Shift+Z)">&#8631;</button>
          <button type="button" class="studio-btn studio-btn-xs ${inlineActive ? 'is-inline-on' : ''}" data-act="toggle-inline-edit" title="Edit text & blocks directly inside the case study reader">Inline</button>
          <button type="button" class="studio-icon-btn" data-act="toggle-wide" title="${wideMode ? 'Dock Studio Sidebar' : 'Expand Workspace'}">${wideMode ? '&#8690;' : '&#8689;'}</button>
          <button type="button" class="studio-btn studio-btn-xs studio-btn-primary ${isDirty ? 'is-dirty' : ''}" data-act="study-publish" title="${st.serverConnected ? 'Publish & save to disk (Ctrl+S)' : 'Save snapshot in this browser (Ctrl+S) — Export JSON to push to GitHub'}">
            ${st.serverConnected ? (isDirty ? 'Save &amp; Publish' : 'Published ✓') : (isDirty ? 'Save Browser Copy' : 'Saved in Browser ✓')}
          </button>
          <button type="button" class="studio-icon-btn studio-close-btn" data-act="studio-close" aria-label="Close Studio">&times;</button>
        </div>
      </div>

      <div class="studio-tabs" role="tablist">
        <button type="button" class="studio-tab ${activeTab === 'sections' ? 'is-active' : ''}" data-act="tab" data-tab="sections">Content</button>
        <button type="button" class="studio-tab ${activeTab === 'meta' ? 'is-active' : ''}" data-act="tab" data-tab="meta">Meta &amp; Hero</button>
        <button type="button" class="studio-tab ${activeTab === 'assets' ? 'is-active' : ''}" data-act="tab" data-tab="assets">Assets${missingInStudy.length ? ` (${missingInStudy.length}!)` : ''}</button>
        <button type="button" class="studio-tab ${activeTab === 'library' ? 'is-active' : ''}" data-act="tab" data-tab="library">Studies</button>
        <button type="button" class="studio-tab ${activeTab === 'history' ? 'is-active' : ''}" data-act="tab" data-tab="history">History</button>
      </div>

      ${recoveryBanner}
      ${missingBanner}
      ${statusBanner}
      <div class="studio-scroll">${tabContent}</div>
      ${confirmDialog}
    `;

    const nextScrollEl = drawerEl.querySelector('.studio-scroll');
    if (nextScrollEl && prevScrollTop > 0) {
      nextScrollEl.scrollTop = prevScrollTop;
    }

    bindEvents(drawerEl, study.id);

    if (activeTab === 'history') {
      loadHistoryIfNeeded(study.id, drawerEl);
    }
  }

  function setNested(obj, dottedPath, value) {
    const parts = dottedPath.split('.');
    let ref = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!ref[parts[i]] || typeof ref[parts[i]] !== 'object') ref[parts[i]] = {};
      ref = ref[parts[i]];
    }
    ref[parts[parts.length - 1]] = value;
  }

  // -------------------------------------------------------------------------
  // DRAG-AND-DROP REORDERING ENGINE
  // -------------------------------------------------------------------------
  function bindDragAndDrop(drawerEl, studyId, refreshLive) {
    let dragPayload = null;

    const clearDropIndicators = () => {
      drawerEl.querySelectorAll('.is-dragging, .is-drag-over-before, .is-drag-over-after').forEach((el) => {
        el.classList.remove('is-dragging', 'is-drag-over-before', 'is-drag-over-after');
      });
    };

    drawerEl.querySelectorAll('[draggable="true"][data-dnd-kind]').forEach((el) => {
      let allowDrag = false;
      el.addEventListener('pointerdown', (e) => {
        // Allow dragging if grabbing handle OR if element is a section chip itself
        allowDrag = Boolean(e.target.closest('.studio-drag-handle')) || el.getAttribute('data-dnd-kind') === 'section-chip';
      });

      el.addEventListener('dragstart', (e) => {
        if (!allowDrag && el.getAttribute('data-dnd-kind') !== 'section-chip') {
          e.preventDefault();
          return;
        }
        e.stopPropagation();
        dragPayload = {
          kind: el.getAttribute('data-dnd-kind'),
          s: Number(el.getAttribute('data-s')),
          b: Number(el.getAttribute('data-b')),
          arr: el.getAttribute('data-arr'),
          idx: Number(el.getAttribute('data-idx'))
        };
        el.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', JSON.stringify(dragPayload));
        }
      });

      el.addEventListener('dragover', (e) => {
        if (!dragPayload) return;
        const targetKind = el.getAttribute('data-dnd-kind');
        const sameGroup =
          dragPayload.kind === targetKind &&
          (targetKind !== 'block' || dragPayload.s === Number(el.getAttribute('data-s'))) &&
          (targetKind !== 'arr' || (
            dragPayload.s === Number(el.getAttribute('data-s')) &&
            dragPayload.b === Number(el.getAttribute('data-b')) &&
            dragPayload.arr === el.getAttribute('data-arr')
          ));
        if (!sameGroup) return;

        e.preventDefault();
        e.stopPropagation();
        const rect = el.getBoundingClientRect();
        const isHorizontal = targetKind === 'section-chip';
        const after = isHorizontal
          ? (e.clientX - rect.left) > rect.width / 2
          : (e.clientY - rect.top) > rect.height / 2;
        el.classList.toggle('is-drag-over-before', !after);
        el.classList.toggle('is-drag-over-after', after);
      });

      el.addEventListener('dragleave', () => {
        el.classList.remove('is-drag-over-before', 'is-drag-over-after');
      });

      el.addEventListener('dragend', () => {
        dragPayload = null;
        clearDropIndicators();
      });

      el.addEventListener('drop', (e) => {
        if (!dragPayload) return;
        const targetKind = el.getAttribute('data-dnd-kind');
        if (dragPayload.kind !== targetKind) return;

        e.preventDefault();
        e.stopPropagation();
        const rect = el.getBoundingClientRect();
        const isHorizontal = targetKind === 'section-chip';
        const after = isHorizontal
          ? (e.clientX - rect.left) > rect.width / 2
          : (e.clientY - rect.top) > rect.height / 2;

        const computeTargetIndex = (fromIdx, targetIdx) => {
          let dest = after ? targetIdx + 1 : targetIdx;
          if (fromIdx < dest) dest -= 1;
          return dest;
        };

        if (targetKind === 'section' || targetKind === 'section-chip') {
          const fromIdx = dragPayload.s;
          const rawTarget = Number(el.getAttribute('data-s'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveSectionTo(studyId, fromIdx, toIdx);
            expandedSections = new Set([toIdx]);
            setStatus('Reordered sections.');
            refreshLive();
          }
        } else if (targetKind === 'block' && dragPayload.s === Number(el.getAttribute('data-s'))) {
          const fromIdx = dragPayload.b;
          const rawTarget = Number(el.getAttribute('data-b'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveBlockTo(studyId, dragPayload.s, fromIdx, toIdx);
            setStatus('Reordered content blocks.');
            refreshLive();
          }
        } else if (
          targetKind === 'arr' &&
          dragPayload.s === Number(el.getAttribute('data-s')) &&
          dragPayload.b === Number(el.getAttribute('data-b')) &&
          dragPayload.arr === el.getAttribute('data-arr')
        ) {
          const fromIdx = dragPayload.idx;
          const rawTarget = Number(el.getAttribute('data-idx'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveArrayItem(studyId, dragPayload.s, dragPayload.b, dragPayload.arr, fromIdx, toIdx);
            setStatus('Reordered items.');
            refreshLive();
          }
        } else if (targetKind === 'hero-frame') {
          const fromIdx = dragPayload.idx;
          const rawTarget = Number(el.getAttribute('data-idx'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveHeroFrameTo(studyId, fromIdx, toIdx);
            refreshLive();
          }
        } else if (targetKind === 'study') {
          const fromIdx = dragPayload.idx;
          const rawTarget = Number(el.getAttribute('data-idx'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveCaseStudyTo(fromIdx, toIdx);
            setStatus('Reordered case studies.');
            refreshLive();
          }
        }

        dragPayload = null;
        clearDropIndicators();
      });
    });
  }

  // -------------------------------------------------------------------------
  // EVENT BINDING
  // -------------------------------------------------------------------------
  function bindEvents(drawerEl, studyId) {
    const refreshLive = (nextId = studyId) => {
      callbacks.onMutate?.(nextId);
      render(drawerEl, nextId);
    };

    const emitLivePreviewOnly = () => {
      callbacks.onMutate?.(studyId);
      updateSaveStatusInDom(drawerEl, studyId);
    };

    const applyFieldAssetChange = (sourceEl, newValue) => {
      ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
        if (sourceEl.hasAttribute('data-blk-field')) {
          const sIdx = Number(sourceEl.getAttribute('data-s'));
          const bIdx = Number(sourceEl.getAttribute('data-b'));
          const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
          if (blk) blk[sourceEl.getAttribute('data-blk-field')] = newValue;
        } else if (sourceEl.hasAttribute('data-arr')) {
          const sIdx = Number(sourceEl.getAttribute('data-s'));
          const bIdx = Number(sourceEl.getAttribute('data-b'));
          const arrName = sourceEl.getAttribute('data-arr');
          const idx = Number(sourceEl.getAttribute('data-idx'));
          const k = sourceEl.getAttribute('data-k');
          const item = cs.sections?.[sIdx]?.blocks?.[bIdx]?.[arrName]?.[idx];
          if (item) item[k] = newValue;
        } else if (sourceEl.hasAttribute('data-hero-field')) {
          cs.hero = cs.hero || {};
          cs.hero[sourceEl.getAttribute('data-hero-field')] = newValue;
        } else if (sourceEl.hasAttribute('data-hero-frame')) {
          const idx = Number(sourceEl.getAttribute('data-hero-frame'));
          if (cs.hero?.frames?.[idx]) cs.hero.frames[idx].image = newValue;
        } else if (sourceEl.hasAttribute('data-card-field')) {
          cs.card = cs.card || {};
          cs.card[sourceEl.getAttribute('data-card-field')] = newValue;
        } else if (sourceEl.hasAttribute('data-study-att')) {
          const idx = Number(sourceEl.getAttribute('data-study-att'));
          if (cs.attachments?.[idx]) cs.attachments[idx][sourceEl.getAttribute('data-k')] = newValue;
        }
        return cs;
      }, { coalesceUndo: false, reason: 'update-asset-ref' });
    };

    // Keyboard shortcuts inside Studio (Ctrl+S publish, Ctrl+Z undo, Ctrl+Shift+Z redo)
    drawerEl.onkeydown = async (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        const res = await ctx.caseStudies.publishStudy(studyId);
        setStatus(res.ok ? (res.savedToDisk ? 'Saved & published to disk!' : 'Saved snapshot!') : res.error, res.ok ? 'success' : 'error');
        refreshLive();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.closest('input, textarea')) {
        e.preventDefault();
        if (e.shiftKey) ctx.caseStudies.redo();
        else ctx.caseStudies.undo();
        refreshLive();
      }
    };

    // Switch active study dropdown
    drawerEl.querySelector('[data-act="switch-study-select"]')?.addEventListener('change', (e) => {
      const targetId = e.target.value;
      if (targetId && targetId !== studyId) {
        expandedSections = new Set([0]);
        historyLoadedFor = null;
        callbacks.onSwitchStudy?.(targetId);
      }
    });

    drawerEl.querySelectorAll('[data-act]').forEach((btn) => {
      if (btn.tagName === 'SELECT') return;
      btn.addEventListener('click', async () => {
        const act = btn.getAttribute('data-act');
        const sIdx = Number(btn.getAttribute('data-s'));
        const bIdx = Number(btn.getAttribute('data-b'));
        const arrName = btn.getAttribute('data-arr');
        const idx = Number(btn.getAttribute('data-idx'));

        if (act === 'studio-close') { callbacks.onClose?.(); return; }
        if (act === 'toggle-wide') { wideMode = !wideMode; render(drawerEl, studyId); return; }
        if (act === 'toggle-inline-edit') {
          const nextVal = !(callbacks.isInlineEditing?.());
          callbacks.onToggleInline?.(nextVal);
          render(drawerEl, studyId);
          return;
        }
        if (act === 'studio-undo') {
          if (ctx.caseStudies.undo()) {
            setStatus('Undid last change.');
            refreshLive();
          }
          return;
        }
        if (act === 'studio-redo') {
          if (ctx.caseStudies.redo()) {
            setStatus('Redid change.');
            refreshLive();
          }
          return;
        }
        if (act === 'study-publish') {
          const res = await ctx.caseStudies.publishStudy(studyId);
          if (res?.ok) {
            historyLoadedFor = null;
            setStatus(
              res.savedToDisk
                ? 'Published & rebuilt portfolio files on disk!'
                : 'Saved in this browser only — Export JSON or use local dev server to publish to GitHub.',
              'success'
            );
          } else {
            setStatus(res?.error || 'Publish failed.', 'error');
          }
          refreshLive();
          return;
        }
        if (act === 'tab') {
          activeTab = btn.getAttribute('data-tab') || 'sections';
          if (activeTab !== 'assets') assetPickerTarget = null;
          setStatus('');
          if (activeTab === 'assets') {
            await ctx.caseStudies.refreshAssetsFromServer();
          }
          if (activeTab === 'history') {
            historyLoadedFor = null;
          }
          render(drawerEl, studyId);
          return;
        }

        // Recovery & Confirmations
        if (act === 'recover-draft') {
          const recId = btn.getAttribute('data-rec-id');
          const restored = await ctx.caseStudies.recoverDraft(recId);
          if (restored) {
            setStatus(`Restored unsaved draft for "${restored.title}".`, 'success');
            callbacks.onSwitchStudy?.(restored.id);
          }
          return;
        }
        if (act === 'dismiss-recovery') {
          await ctx.caseStudies.dismissRecovery(btn.getAttribute('data-rec-id'));
          setStatus('Dismissed old draft.');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'confirm-cancel') { pendingConfirm = null; render(drawerEl, studyId); return; }
        if (act === 'confirm-ok') {
          const fn = pendingConfirm?.onConfirm;
          pendingConfirm = null;
          if (typeof fn === 'function') await fn();
          return;
        }

        // Sections
        if (act === 'sec-focus') {
          expandedSections = new Set([sIdx]);
          render(drawerEl, studyId);
          const card = drawerEl.querySelector(`.studio-section-card[data-s="${sIdx}"]`);
          card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (act === 'sec-toggle') {
          if (expandedSections.has(sIdx)) expandedSections.delete(sIdx);
          else expandedSections.add(sIdx);
          render(drawerEl, studyId);
          return;
        }
        if (act === 'sec-up') { ctx.caseStudies.moveSection(studyId, sIdx, -1); expandedSections = new Set([Math.max(0, sIdx - 1)]); refreshLive(); return; }
        if (act === 'sec-down') { ctx.caseStudies.moveSection(studyId, sIdx, 1); expandedSections = new Set([sIdx + 1]); refreshLive(); return; }
        if (act === 'sec-del') {
          pendingConfirm = {
            title: 'Delete Chapter?',
            message: 'This removes the chapter and its blocks from the current draft (Undo or Version History can restore it).',
            confirmLabel: 'Delete Chapter',
            danger: true,
            onConfirm: () => {
              ctx.caseStudies.removeSection(studyId, sIdx);
              expandedSections = new Set([0]);
              setStatus('Removed chapter.');
              refreshLive();
            }
          };
          render(drawerEl, studyId);
          return;
        }
        if (act === 'sec-add') {
          const inp = drawerEl.querySelector('#studio-new-sec-name');
          const name = inp?.value?.trim() || 'New Chapter';
          const updated = ctx.caseStudies.addSection(studyId, { navLabel: name, eyebrow: name.toUpperCase(), heading: `${name} overview and takeaways` });
          if (updated) {
            expandedSections = new Set([(updated.sections?.length || 1) - 1]);
            setStatus(`Added chapter "${name}".`, 'success');
            refreshLive();
          }
          return;
        }
        if (act === 'toggle-blk-picker') {
          openBlockMenuSection = openBlockMenuSection === sIdx ? null : sIdx;
          render(drawerEl, studyId);
          return;
        }

        // Blocks
        if (act === 'blk-add') {
          const blkType = btn.getAttribute('data-blk-type') || 'paragraph';
          ctx.caseStudies.addBlock(studyId, sIdx, blkType);
          openBlockMenuSection = null;
          setStatus(`Added ${blkType} block.`, 'success');
          refreshLive();
          return;
        }
        if (act === 'blk-jump') {
          const cs = ctx.caseStudies.getById(studyId);
          const blkId = cs?.sections?.[sIdx]?.blocks?.[bIdx]?.id;
          const secId = cs?.sections?.[sIdx]?.id;
          callbacks.onJumpToBlock?.(secId, blkId);
          return;
        }
        if (act === 'blk-up') { ctx.caseStudies.moveBlock(studyId, sIdx, bIdx, -1); refreshLive(); return; }
        if (act === 'blk-down') { ctx.caseStudies.moveBlock(studyId, sIdx, bIdx, 1); refreshLive(); return; }
        if (act === 'blk-dup') { ctx.caseStudies.duplicateBlock(studyId, sIdx, bIdx); setStatus('Duplicated block.'); refreshLive(); return; }
        if (act === 'blk-del') { ctx.caseStudies.removeBlock(studyId, sIdx, bIdx); setStatus('Removed block.'); refreshLive(); return; }

        // Nested arrays inside blocks
        if (act === 'arr-add') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (!blk) return cs;
            blk[arrName] = Array.isArray(blk[arrName]) ? blk[arrName] : [];
            if (arrName === 'items' && blk.type === 'metadata-grid') blk.items.push({ label: 'Field', values: ['Value'] });
            else if (arrName === 'cards') blk.cards.push({ label: `[0${blk.cards.length + 1}] INSIGHT`, title: 'New Card', body: 'Describe key finding.' });
            else if (arrName === 'items' && blk.type === 'media-grid') blk.items.push({ image: 'images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg', title: 'Artifact', caption: 'Short caption.' });
            else if (arrName === 'slides') blk.slides.push({ image: 'images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg', title: `Slide ${blk.slides.length + 1}`, caption: 'Slide description.', frame: 'browser' });
            else if (arrName === 'metrics') blk.metrics.push({ value: '+25%', label: 'New KPI', context: 'Measured impact.' });
            else if (arrName === 'items' && blk.type === 'attachments') blk.items.push({ title: 'New Document', url: '', kind: 'document', caption: '' });
            return cs;
          }, { coalesceUndo: false, reason: 'add-subitem' });
          refreshLive();
          return;
        }
        if (act === 'arr-up') { ctx.caseStudies.moveArrayItem(studyId, sIdx, bIdx, arrName, idx, idx - 1); refreshLive(); return; }
        if (act === 'arr-down') { ctx.caseStudies.moveArrayItem(studyId, sIdx, bIdx, arrName, idx, idx + 1); refreshLive(); return; }
        if (act === 'arr-del') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (blk && Array.isArray(blk[arrName]) && blk[arrName].length > 1) blk[arrName].splice(idx, 1);
            return cs;
          }, { coalesceUndo: false, reason: 'remove-subitem' });
          refreshLive();
          return;
        }

        // Visual Table Editor Actions
        if (act === 'tbl-add-row') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (!blk) return cs;
            const colCount = Math.max(1, (blk.columns || []).length);
            blk.rows = Array.isArray(blk.rows) ? blk.rows : [];
            blk.rows.push(new Array(colCount).fill(''));
            return cs;
          }, { coalesceUndo: false, reason: 'table-add-row' });
          refreshLive();
          return;
        }
        if (act === 'tbl-del-row') {
          const r = Number(btn.getAttribute('data-r'));
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (blk?.rows && blk.rows.length > 1) blk.rows.splice(r, 1);
            return cs;
          }, { coalesceUndo: false, reason: 'table-del-row' });
          refreshLive();
          return;
        }
        if (act === 'tbl-row-up' || act === 'tbl-row-down') {
          const r = Number(btn.getAttribute('data-r'));
          const delta = act === 'tbl-row-up' ? -1 : 1;
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const rows = cs.sections?.[sIdx]?.blocks?.[bIdx]?.rows;
            if (!rows || r + delta < 0 || r + delta >= rows.length) return cs;
            const [item] = rows.splice(r, 1);
            rows.splice(r + delta, 0, item);
            return cs;
          }, { coalesceUndo: false, reason: 'table-move-row' });
          refreshLive();
          return;
        }
        if (act === 'tbl-add-col') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (!blk) return cs;
            blk.columns = Array.isArray(blk.columns) ? blk.columns : [];
            blk.columns.push(`Column ${blk.columns.length + 1}`);
            blk.rows = (blk.rows || []).map((row) => [...row, '']);
            return cs;
          }, { coalesceUndo: false, reason: 'table-add-col' });
          refreshLive();
          return;
        }
        if (act === 'tbl-del-col') {
          const c = Number(btn.getAttribute('data-c'));
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (!blk?.columns || blk.columns.length <= 1) return cs;
            blk.columns.splice(c, 1);
            blk.rows = (blk.rows || []).map((row) => row.filter((_, i) => i !== c));
            return cs;
          }, { coalesceUndo: false, reason: 'table-del-col' });
          refreshLive();
          return;
        }

        // Hero Frames & Study Attachments
        if (act === 'hero-frame-add') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            cs.hero = cs.hero || {};
            cs.hero.frames = Array.isArray(cs.hero.frames) ? cs.hero.frames : [];
            cs.hero.frames.push({ image: 'images/cdn/69c38392274fd9935823338b_Services_1.jpg', caption: 'New Showcase Screen', deviceLabel: `Screen ${cs.hero.frames.length + 1}` });
            return cs;
          }, { coalesceUndo: false, reason: 'add-hero-frame' });
          refreshLive();
          return;
        }
        if (act === 'hero-frame-up') { ctx.caseStudies.moveHeroFrameTo(studyId, idx, idx - 1); refreshLive(); return; }
        if (act === 'hero-frame-down') { ctx.caseStudies.moveHeroFrameTo(studyId, idx, idx + 1); refreshLive(); return; }
        if (act === 'hero-frame-del') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            if (cs.hero?.frames && cs.hero.frames.length > 1) cs.hero.frames.splice(idx, 1);
            return cs;
          }, { coalesceUndo: false, reason: 'remove-hero-frame' });
          refreshLive();
          return;
        }
        if (act === 'study-att-add') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            cs.attachments = Array.isArray(cs.attachments) ? cs.attachments : [];
            cs.attachments.push({ id: `att-${Date.now().toString(36)}`, title: 'Project Document / PDF', url: '', kind: 'document', caption: '' });
            return cs;
          }, { coalesceUndo: false, reason: 'add-attachment' });
          refreshLive();
          return;
        }
        if (act === 'study-att-del') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            if (Array.isArray(cs.attachments)) cs.attachments.splice(idx, 1);
            return cs;
          }, { coalesceUndo: false, reason: 'remove-attachment' });
          refreshLive();
          return;
        }

        // Asset Picker & Library
        if (act === 'open-asset-picker') {
          const returnTab = activeTab;
          const kind = btn.getAttribute('data-picker-kind') || 'image';
          const label = btn.getAttribute('data-picker-label') || 'Asset';
          const snapshotAttrs = {};
          ['data-blk-field', 'data-s', 'data-b', 'data-arr', 'data-idx', 'data-k', 'data-hero-field', 'data-hero-frame', 'data-card-field', 'data-study-att'].forEach((attr) => {
            if (btn.hasAttribute(attr)) snapshotAttrs[attr] = btn.getAttribute(attr);
          });
          assetFilter = kind === 'document' ? 'document' : 'image';
          assetPickerTarget = {
            label,
            kind,
            apply(newUrl) {
              const dummyEl = document.createElement('input');
              Object.entries(snapshotAttrs).forEach(([k, v]) => dummyEl.setAttribute(k, v));
              applyFieldAssetChange(dummyEl, newUrl);
              assetPickerTarget = null;
              activeTab = returnTab;
              setStatus(`Assigned "${newUrl.split('/').pop()}" to ${label}.`, 'success');
              refreshLive();
            }
          };
          activeTab = 'assets';
          await ctx.caseStudies.refreshAssetsFromServer();
          render(drawerEl, studyId);
          return;
        }
        if (act === 'cancel-asset-picker') {
          assetPickerTarget = null;
          activeTab = 'sections';
          render(drawerEl, studyId);
          return;
        }
        if (act === 'pick-asset' && assetPickerTarget) {
          assetPickerTarget.apply(btn.getAttribute('data-asset-path'));
          return;
        }
        if (act === 'clear-media') {
          applyFieldAssetChange(btn, '');
          setStatus('Cleared media reference.');
          refreshLive();
          return;
        }
        if (act === 'copy-asset-path') {
          const pathVal = btn.getAttribute('data-asset-path') || '';
          try { await navigator.clipboard?.writeText(pathVal); } catch (_) {}
          setStatus(`Copied path: ${pathVal}`, 'success');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'asset-filter') {
          assetFilter = btn.getAttribute('data-filter') || 'all';
          render(drawerEl, studyId);
          return;
        }
        if (act === 'delete-asset') {
          const assetId = btn.getAttribute('data-asset-id');
          pendingConfirm = {
            title: 'Delete Uploaded Asset?',
            message: 'Removes this uploaded file from the asset library and disk.',
            confirmLabel: 'Delete Asset',
            danger: true,
            onConfirm: async () => {
              try {
                await ctx.caseStudies.deleteAsset(assetId, false);
                setStatus('Deleted asset from library.', 'success');
              } catch (err) {
                setStatus(err.message || 'Could not delete asset (still in use).', 'error');
              }
              render(drawerEl, studyId);
            }
          };
          render(drawerEl, studyId);
          return;
        }

        // Case Study Library Actions
        if (act === 'cs-open') {
          const targetId = btn.getAttribute('data-cs-id');
          expandedSections = new Set([0]);
          historyLoadedFor = null;
          activeTab = 'sections';
          callbacks.onSwitchStudy?.(targetId);
          return;
        }
        if (act === 'cs-up') { ctx.caseStudies.moveCaseStudy(btn.getAttribute('data-cs-id'), -1); refreshLive(); return; }
        if (act === 'cs-down') { ctx.caseStudies.moveCaseStudy(btn.getAttribute('data-cs-id'), 1); refreshLive(); return; }
        if (act === 'cs-dup') {
          const copy = ctx.caseStudies.duplicateCaseStudy(btn.getAttribute('data-cs-id'));
          if (copy) {
            setStatus(`Duplicated "${copy.title}".`, 'success');
            callbacks.onSwitchStudy?.(copy.id);
          }
          return;
        }
        if (act === 'cs-del') {
          const targetId = btn.getAttribute('data-cs-id');
          const all = ctx.caseStudies.getAll();
          if (all.length <= 1) return;
          const targetStudy = all.find((x) => x.id === targetId);
          pendingConfirm = {
            title: `Delete "${targetStudy?.title || targetId}"?`,
            message: 'A Workspace Backup snapshot will be saved automatically in Version History before deletion.',
            confirmLabel: 'Delete Case Study',
            danger: true,
            onConfirm: async () => {
              await ctx.caseStudies.deleteCaseStudy(targetId);
              const next = ctx.caseStudies.getAll()[0];
              historyLoadedFor = null;
              setStatus('Case study removed (backup saved in History).');
              callbacks.onSwitchStudy?.(targetId === studyId ? next.id : studyId);
            }
          };
          render(drawerEl, studyId);
          return;
        }
        if (act === 'cs-create') {
          const titleVal = drawerEl.querySelector('#studio-create-title')?.value?.trim();
          const catVal = drawerEl.querySelector('#studio-create-category')?.value?.trim();
          const presetVal = drawerEl.querySelector('#studio-create-preset')?.value || 'editorial';
          const sumVal = drawerEl.querySelector('#studio-create-summary')?.value?.trim();
          const created = ctx.caseStudies.createCaseStudy(presetVal, {
            title: titleVal || 'New Product Case Study',
            category: catVal || 'Product Design • UX',
            summary: sumVal || undefined
          });
          expandedSections = new Set([0, 1]);
          activeTab = 'sections';
          historyLoadedFor = null;
          setStatus(`Created "${created.title}"! Edit chapters below or click Save & Publish.`, 'success');
          callbacks.onSwitchStudy?.(created.id);
          return;
        }
        if (act === 'json-export') {
          const blob = new Blob([ctx.caseStudies.exportJson()], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'case-studies.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          setStatus('Exported case-studies.json.', 'success');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'json-disk') {
          const res = await ctx.caseStudies.publishAll('Published workspace from Studio');
          setStatus(
            res?.savedToDisk
              ? 'Published all case studies to disk & rebuilt portfolio!'
              : (res?.error || 'Saved snapshot in this browser only — Export JSON to sync to GitHub.'),
            res?.ok ? 'success' : 'error'
          );
          refreshLive();
          return;
        }
        if (act === 'json-reset') {
          pendingConfirm = {
            title: 'Reset All Case Studies to Built-In Defaults?',
            message: 'A workspace backup will be saved in Version History before restoring built-in defaults.',
            confirmLabel: 'Reset Workspace',
            danger: true,
            onConfirm: async () => {
              await ctx.caseStudies.resetToDefaults();
              const first = ctx.caseStudies.getAll()[0];
              expandedSections = new Set([0]);
              historyLoadedFor = null;
              setStatus('Restored built-in defaults (backup saved in History).');
              callbacks.onSwitchStudy?.(first.id);
            }
          };
          render(drawerEl, studyId);
          return;
        }

        // Version History Actions
        if (act === 'rev-scope') {
          historyScope = btn.getAttribute('data-scope') || 'study';
          historyLoadedFor = null;
          render(drawerEl, studyId);
          return;
        }
        if (act === 'rev-snapshot') {
          const note = drawerEl.querySelector('#studio-snapshot-note')?.value?.trim() || 'Manual checkpoint';
          await ctx.caseStudies.createSnapshot(studyId, note, 'manual-snapshot');
          historyLoadedFor = null;
          setStatus('Saved recovery checkpoint.', 'success');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'rev-preview') {
          const revId = btn.getAttribute('data-rev-id');
          previewedRevId = previewedRevId === revId ? null : revId;
          render(drawerEl, studyId);
          return;
        }
        if (act === 'rev-restore') {
          const revId = btn.getAttribute('data-rev-id');
          const scope = btn.getAttribute('data-rev-scope') || studyId;
          pendingConfirm = {
            title: 'Restore Previous Version?',
            message: 'Your current version will automatically be backed up as a Pre-Restore snapshot first so nothing is lost.',
            confirmLabel: 'Restore Version',
            danger: false,
            onConfirm: async () => {
              try {
                const res = await ctx.caseStudies.restoreRevision(scope, revId);
                historyLoadedFor = null;
                setStatus('Restored selected version!', 'success');
                if (res?.study?.id) callbacks.onSwitchStudy?.(res.study.id);
                else refreshLive();
              } catch (err) {
                setStatus(err.message || 'Restore failed.', 'error');
                render(drawerEl, studyId);
              }
            }
          };
          render(drawerEl, studyId);
          return;
        }
        if (act === 'study-discard-draft') {
          pendingConfirm = {
            title: 'Discard Unsaved Draft?',
            message: 'Reverts this case study to its last published version. A backup snapshot will be created in History first.',
            confirmLabel: 'Discard Draft',
            danger: true,
            onConfirm: async () => {
              await ctx.caseStudies.discardDraft(studyId);
              historyLoadedFor = null;
              setStatus('Reverted to published version.');
              refreshLive();
            }
          };
          render(drawerEl, studyId);
          return;
        }
      });
    });

    // Live non-destructive text bindings (preserve caret & scroll)
    drawerEl.querySelectorAll('[data-sec-field]').forEach((el) => {
      const handler = () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const field = el.getAttribute('data-sec-field');
        ctx.caseStudies.updateSection(studyId, sIdx, { [field]: el.value });
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-blk-field], [data-blk-num], [data-blk-lines], [data-blk-nested]').forEach((el) => {
      if (el.type === 'file' || el.tagName === 'BUTTON' || el.classList.contains('studio-asset-preset')) return;
      const handler = () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const bIdx = Number(el.getAttribute('data-b'));
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
          if (!blk) return cs;
          if (el.hasAttribute('data-blk-field')) blk[el.getAttribute('data-blk-field')] = el.value;
          else if (el.hasAttribute('data-blk-num')) blk[el.getAttribute('data-blk-num')] = Number(el.value) || 3;
          else if (el.hasAttribute('data-blk-lines')) {
            blk[el.getAttribute('data-blk-lines')] = el.value.split('\n').map((l) => l.trim()).filter(Boolean);
          } else if (el.hasAttribute('data-blk-nested')) {
            setNested(blk, el.getAttribute('data-blk-nested'), el.value);
          }
          return cs;
        });
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    // Visual Table Editor cell/header inputs
    drawerEl.querySelectorAll('[data-tbl-col]').forEach((el) => {
      el.addEventListener('input', () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const bIdx = Number(el.getAttribute('data-b'));
        const cIdx = Number(el.getAttribute('data-tbl-col'));
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
          if (blk?.columns) blk.columns[cIdx] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      });
    });
    drawerEl.querySelectorAll('[data-tbl-cell]').forEach((el) => {
      el.addEventListener('input', () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const bIdx = Number(el.getAttribute('data-b'));
        const [rIdx, cIdx] = el.getAttribute('data-tbl-cell').split(':').map(Number);
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
          if (blk?.rows?.[rIdx]) blk.rows[rIdx][cIdx] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      });
    });

    drawerEl.querySelectorAll('input[data-arr], textarea[data-arr], select[data-arr]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      const handler = () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const bIdx = Number(el.getAttribute('data-b'));
        const arrName = el.getAttribute('data-arr');
        const idx = Number(el.getAttribute('data-idx'));
        const key = el.getAttribute('data-k');
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          const item = cs.sections?.[sIdx]?.blocks?.[bIdx]?.[arrName]?.[idx];
          if (!item) return cs;
          if (key === 'values') item[key] = el.value.split(',').map((v) => v.trim()).filter(Boolean);
          else item[key] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-cs-field]').forEach((el) => {
      const handler = () => {
        const f = el.getAttribute('data-cs-field');
        ctx.caseStudies.updateCaseStudy(studyId, { [f]: el.value });
        if (f === 'title') {
          const opt = drawerEl.querySelector(`[data-act="switch-study-select"] option[value="${CSS.escape(studyId)}"]`);
          if (opt) opt.textContent = el.value || 'Untitled';
        }
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-hero-field]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      const handler = () => {
        const f = el.getAttribute('data-hero-field');
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          cs.hero = cs.hero || {};
          cs.hero[f] = el.value;
          return cs;
        });
        if (f === 'layout') refreshLive();
        else emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-hero-frame]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-hero-frame'));
        const key = el.getAttribute('data-k');
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          if (cs.hero?.frames?.[idx]) cs.hero.frames[idx][key] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      });
    });

    drawerEl.querySelectorAll('[data-study-att]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-study-att'));
        const key = el.getAttribute('data-k');
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          if (cs.attachments?.[idx]) cs.attachments[idx][key] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      });
    });

    drawerEl.querySelectorAll('[data-card-field], [data-card-bool], [data-card-tags]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      const handler = () => {
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          cs.card = cs.card || {};
          if (el.hasAttribute('data-card-tags')) {
            cs.card.stack = el.value.split(',').map((t) => t.trim()).filter(Boolean);
          } else if (el.hasAttribute('data-card-bool')) {
            cs.card[el.getAttribute('data-card-bool')] = el.value === 'true';
          } else {
            cs.card[el.getAttribute('data-card-field')] = el.value;
          }
          return cs;
        });
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    // Quick-pick asset dropdowns & direct persistent file uploads
    drawerEl.querySelectorAll('.studio-asset-preset').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (!sel.value) return;
        applyFieldAssetChange(sel, sel.value);
        setStatus('Updated asset reference.', 'success');
        refreshLive();
      });
    });

    drawerEl.querySelectorAll('.studio-file-input').forEach((fileInp) => {
      fileInp.addEventListener('change', async () => {
        const file = fileInp.files?.[0];
        if (!file) return;
        try {
          setStatus(`Uploading "${file.name}"...`, 'info');
          const asset = await ctx.caseStudies.uploadAsset(file);
          applyFieldAssetChange(fileInp, asset.path);
          setStatus(`Uploaded & linked "${asset.filename}"!`, 'success');
          refreshLive();
        } catch (err) {
          setStatus(err.message || 'File upload failed.', 'error');
          render(drawerEl, studyId);
        }
      });
    });

    // Asset Library Upload Dropzone & Multi-file Upload
    const handleMultiUpload = async (fileList) => {
      const files = Array.from(fileList || []);
      if (files.length === 0) return;
      let okCount = 0;
      let lastAsset = null;
      let lastErr = null;
      for (const f of files) {
        try {
          lastAsset = await ctx.caseStudies.uploadAsset(f);
          okCount++;
        } catch (err) {
          lastErr = err;
        }
      }
      if (okCount > 0 && assetPickerTarget && files.length === 1 && lastAsset) {
        assetPickerTarget.apply(lastAsset.path);
        return;
      }
      if (lastErr) {
        setStatus(`Uploaded ${okCount}/${files.length}. Error: ${lastErr.message}`, 'error');
      } else {
        setStatus(`Uploaded ${okCount} file${okCount > 1 ? 's' : ''} to Asset Library!`, 'success');
      }
      render(drawerEl, studyId);
    };

    const libUploadInp = drawerEl.querySelector('#studio-library-upload-input');
    libUploadInp?.addEventListener('change', () => handleMultiUpload(libUploadInp.files));

    const dropzone = drawerEl.querySelector('#studio-asset-dropzone');
    if (dropzone) {
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('is-drag-active');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-drag-active'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-drag-active');
        if (e.dataTransfer?.files?.length) handleMultiUpload(e.dataTransfer.files);
      });
    }

    // Relink broken reference by uploading replacement
    drawerEl.querySelectorAll('.studio-relink-upload').forEach((inp) => {
      inp.addEventListener('change', async () => {
        const file = inp.files?.[0];
        const oldPath = inp.getAttribute('data-relink-old');
        const targetSid = inp.getAttribute('data-relink-study');
        if (!file || !oldPath) return;
        try {
          const asset = await ctx.caseStudies.uploadAsset(file);
          const count = ctx.caseStudies.relinkAssetPath(oldPath, asset.path, targetSid);
          setStatus(`Replaced missing file across ${count} reference${count === 1 ? '' : 's'}!`, 'success');
          refreshLive();
        } catch (err) {
          setStatus(err.message || 'Replacement upload failed.', 'error');
          render(drawerEl, studyId);
        }
      });
    });

    // Search filters (keep focus when typing!)
    const assetSearchInp = drawerEl.querySelector('#studio-asset-search');
    assetSearchInp?.addEventListener('input', () => {
      assetSearch = assetSearchInp.value;
      const pos = assetSearchInp.selectionStart;
      render(drawerEl, studyId);
      const nextInp = drawerEl.querySelector('#studio-asset-search');
      if (nextInp) {
        nextInp.focus();
        if (typeof pos === 'number') nextInp.setSelectionRange(pos, pos);
      }
    });

    const studySearchInp = drawerEl.querySelector('#studio-study-search');
    studySearchInp?.addEventListener('input', () => {
      studySearch = studySearchInp.value;
      const pos = studySearchInp.selectionStart;
      render(drawerEl, studyId);
      const nextInp = drawerEl.querySelector('#studio-study-search');
      if (nextInp) {
        nextInp.focus();
        if (typeof pos === 'number') nextInp.setSelectionRange(pos, pos);
      }
    });

    const jsonFileInp = drawerEl.querySelector('#studio-import-json-file');
    if (jsonFileInp) {
      jsonFileInp.addEventListener('change', async () => {
        const file = jsonFileInp.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const imported = await ctx.caseStudies.importJson(text);
          historyLoadedFor = null;
          setStatus(`Imported ${imported.length} case studies (previous version backed up in History).`, 'success');
          callbacks.onSwitchStudy?.(imported[0].id);
        } catch (err) {
          setStatus(err.message || 'Invalid JSON file.', 'error');
          render(drawerEl, studyId);
        }
      });
    }

    bindDragAndDrop(drawerEl, studyId, refreshLive);
  }

  return {
    render,
    setTab(tab) {
      activeTab = tab;
    },
    focusBlock(secIdx, drawerEl, studyId) {
      activeTab = 'sections';
      expandedSections = new Set([secIdx]);
      render(drawerEl, studyId);
    }
  };
}
return { initCaseStudyStudio };
})();
  const CASE_STUDIES_SEED = {
  "version": "1.0.0",
  "updatedAt": "2026-12-05T17:18:46.025Z",
  "caseStudies": [
    {
      "id": "supergig",
      "title": "SuperGIG",
      "subtitle": "Designing Shift Integrity, Fair Pay & Multi-Role Trust in an Indian Gig Marketplace",
      "category": "Gig Marketplace • 3-Role Staffing",
      "fullCategory": "Mobile-First Shift & Event Staffing Marketplace (390px + 1280px Ops)",
      "client": "SuperGIG (Patel Web Solutions Ecosystem)",
      "year": "2026",
      "country": "India",
      "role": "UI/UX Product Designer",
      "duration": "390px Mobile + 1280px Ops",
      "card": {
        "summary": "Designing shift integrity, fair pay, and multi-role trust for an Indian short-term staffing marketplace across Job Seekers, Job Creators, and Operations Admins.",
        "image": "",
        "imageAlt": "SuperGIG presentation mockup slot",
        "urlBar": "supergig.in/case-study",
        "roleLabel": "UI/UX Product Designer",
        "impactLabel": "Ecosystem",
        "impactValue": "390px Mobile + 1280px Ops",
        "stack": [
          "Figma Systems",
          "FigJam Flows",
          "Interaction Design",
          "Usability Audit"
        ],
        "hudType": "none",
        "mockupPlaceholder": true,
        "placeholderLabel": "SuperGIG presentation mockup",
        "placeholderNote": "Add a custom showcase mockup here (1740 × 960 px). Live screens, flows, and V2 explorations open inside the case study."
      },
      "hero": {
        "layout": "mockup-placeholder",
        "backdropImage": "",
        "accentColor": "#7D39EB",
        "urlBar": "supergig.in/case-study",
        "ctaLabel": "Explore Core Screens",
        "ctaUrl": "#ui-designs",
        "placeholderTitle": "SuperGIG presentation mockup",
        "placeholderNote": "Space reserved for a custom presentation mockup. Add an asset in Customize Studio to display it here. All 9 chapters and 27 visuals appear below.",
        "slotDimensions": "1740 × 960 px (16:9)",
        "captureSummary": "9 chapters • 27 visuals below",
        "frames": [
          {
            "image": "",
            "caption": "Reserved presentation mockup slot",
            "deviceLabel": "Mockup slot"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "1. Overview",
          "eyebrow": "01 / OVERVIEW",
          "heading": "SuperGIG — Designing a Better Shift-Based Gig Marketplace",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-ov-p1",
              "type": "paragraph",
              "text": "SuperGIG is a mobile-first gig marketplace that connects job seekers with businesses looking for short-term and shift-based workers across events, hospitality, logistics and field promotions.\nI designed a three-role experience for Job Seekers, Job Creators and Operations Admins, focusing on simpler job discovery, clearer eligibility, reliable shift scheduling and transparent hiring workflows.\nThe project explores how a single marketplace can support different user needs while keeping the experience consistent, accessible and easy to navigate."
            },
            {
              "id": "sg-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "My Role",
                  "values": [
                    "Product Designer",
                    "( End-to-end Product Discovery & Information Architecture )"
                  ]
                },
                {
                  "label": "Tooling",
                  "values": [
                    "Figma",
                    "Claude code",
                    "Antigravity CLI",
                    "Supabase",
                    "Netlify"
                  ]
                },
                {
                  "label": "Platform",
                  "values": [
                    "Mobile-first web application and desktop operations dashboard"
                  ]
                },
                {
                  "label": "Core Scope",
                  "values": [
                    "A multi-role gig platform for job discovery",
                    "applications",
                    "pay negotiation",
                    "shift management",
                    "verification",
                    "and payments."
                  ]
                }
              ]
            },
            {
              "id": "sg-hero-roles",
              "type": "media-grid",
              "title": "Role home screens",
              "columns": 3,
              "aspect": "direct",
              "items": [
                {
                  "image": "images/supergig/hero-seeker-dashboard.png",
                  "title": "Job Seeker",
                  "caption": "Status counters, 40% profile prompt & matched shifts."
                },
                {
                  "image": "images/supergig/hero-creator-dashboard.png",
                  "title": "Job Creator",
                  "caption": "Active (5), pending (2), applicants (9) & hired (8)."
                },
                {
                  "image": "images/supergig/hero-admin-dashboard.png",
                  "title": "Operations Admin",
                  "caption": "Users (6), review queue (2), live jobs (5) & bids (9)."
                }
              ]
            }
          ]
        },
        {
          "id": "problem",
          "navLabel": "2. Problem & Strategy",
          "eyebrow": "02 / PROBLEM & UX STRATEGY",
          "heading": "Making Shift-Based Gig Work Easier to Find, Manage and Trust",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-prob-p",
              "type": "paragraph",
              "text": "Finding temporary work should be straightforward, but shift-based marketplaces introduce challenges for both workers and businesses.\nJob Seekers need to understand whether a shift matches their availability and requirements before applying. Job Creators need a simpler way to publish jobs, review applicants and manage hiring. Operations teams need clear controls to review listings and maintain marketplace quality.\nI focused the design around three core problems:"
            },
            {
              "id": "sg-prob-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "7.7M -> 23.5M",
                  "label": "India Gig Workforce",
                  "context": "2020–21 to 2029–30 growth (NITI Aayog, 2022)."
                },
                {
                  "value": "3 Core Gaps",
                  "label": "Staffing Friction",
                  "context": "Blind bids, opaque pay/KYC, and narrow desktop layout."
                },
                {
                  "value": "3 Roles",
                  "label": "UX Strategy",
                  "context": "Pre-gating, Work Bros, Rate Negotiate & adaptive width."
                }
              ]
            },
            {
              "id": "sg-prob-cards",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "GAP 01 -> PRE-GATING",
                  "title": "Unclear Job Eligibility",
                  "body": "Workers need clear information about job requirements, availability and shift timings before applying. Inconsistent information can create confusion and unsuitable applications."
                },
                {
                  "label": "GAP 02 -> PAY & TRUST",
                  "title": "Fragmented Hiring Workflows",
                  "body": "Creators need a structured way to publish shifts, manage applicants and track hiring without navigating disconnected processes."
                },
                {
                  "label": "GAP 03 -> ADAPTIVE DENSITY",
                  "title": "Limited Operational Visibility",
                  "body": "Marketplace operations require consistent job review, approval and user-management workflows to maintain quality across the platform."
                }
              ]
            },
            {
              "id": "blk-mx9hg7pr-cvcp",
              "type": "subheading",
              "title": "Gig hiring still runs through WhatsApp groups",
              "text": "Many local gig opportunities are shared and coordinated through informal WhatsApp groups. While this makes job discovery accessible, the process lacks structure, transparency, and reliable application tracking."
            },
            {
              "id": "blk-mxak0qmr-oxz2",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "GAP 01 -> PRE-GATING",
                  "title": "Prevent ineligible & double-booked bids",
                  "body": "Traditional boards let seekers apply despite age (<18), gender, height, or IST overlaps. Filtering ineligible and colliding shifts before Apply eliminates no-shows."
                },
                {
                  "label": "GAP 02 -> PAY & TRUST",
                  "title": "Fair pay negotiation & honest copy",
                  "body": "Workers distrust rigid day rates and vague verification, while agencies lack partial-shift pay or cancellation backfill. Work Bros, counter-offers, 24h rules & manual-KYC clarity close the gap."
                },
                {
                  "label": "GAP 03 -> ADAPTIVE DENSITY",
                  "title": "Match width to each user context",
                  "body": "Seekers browse on 390px commutes, while forcing 8-section Creator forms and Admin queues into a mobile shell stalls laptops. V2 separates mobile discovery from desktop split panes."
                }
              ]
            },
            {
              "id": "blk-mx9hkhtj-h2tf",
              "type": "image-showcase",
              "title": "",
              "image": "images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg",
              "frame": "browser",
              "fit": "cover",
              "caption": "Full-width product showcase visual with subtle editorial framing."
            },
            {
              "id": "blk-mxak9sp6-dcdq",
              "type": "subheading",
              "title": "Design Challenge",
              "text": "How might we create one connected marketplace experience that makes shift discovery easier for workers, hiring simpler for businesses and operations more manageable for administrators?"
            },
            {
              "id": "blk-mxakla3t-5ryf",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "GAP 01 -> PRE-GATING",
                  "title": "Prevent ineligible & double-booked bids",
                  "body": "Traditional boards let seekers apply despite age (<18), gender, height, or IST overlaps. Filtering ineligible and colliding shifts before Apply eliminates no-shows."
                },
                {
                  "label": "GAP 02 -> PAY & TRUST",
                  "title": "Fair pay negotiation & honest copy",
                  "body": "Workers distrust rigid day rates and vague verification, while agencies lack partial-shift pay or cancellation backfill. Work Bros, counter-offers, 24h rules & manual-KYC clarity close the gap."
                },
                {
                  "label": "GAP 03 -> ADAPTIVE DENSITY",
                  "title": "Match width to each user context",
                  "body": "Seekers browse on 390px commutes, while forcing 8-section Creator forms and Admin queues into a mobile shell stalls laptops. V2 separates mobile discovery from desktop split panes."
                }
              ]
            }
          ]
        },
        {
          "id": "users",
          "navLabel": "3. Users",
          "eyebrow": "03 / TARGET USERS",
          "heading": "Understanding the Needs of a Three-Sided Marketplace",
          "variant": "callout-band",
          "blocks": [
            {
              "id": "blk-mx97bsnv-j7ka",
              "type": "paragraph",
              "text": "To understand the different needs across SuperGIG, I mapped three personas around the platform’s core roles, workflows, and operational challenges. These scenarios helped shape the experience for workers, hiring teams, and internal operations."
            },
            {
              "id": "sg-personas",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "JOB SEEKER • HYPOTHESIS",
                  "title": "Rohan Sharma, 25 — Event Crew Member, Mumbai",
                  "body": "Rohan looks for flexible weekend shifts while commuting. He needs to quickly identify eligible opportunities, avoid scheduling conflicts, apply with a trusted buddy, negotiate fair rates, and keep track of his earnings."
                },
                {
                  "label": "JOB CREATOR • HYPOTHESIS",
                  "title": "Priya Patel — Agency Founder, Patel Web Solutions",
                  "body": "Priya manages event staffing across multiple locations. She needs a faster way to publish shifts, define crew requirements and pay rates, compare applicants, coordinate hiring, and fill vacant positions when workers drop out."
                },
                {
                  "label": "OPERATIONS ADMIN • HYPOTHESIS",
                  "title": "Moderation Lead — SuperGIG Operations",
                  "body": "The moderation lead oversees marketplace quality and trust. They need a clear view of job submissions, creator details, shift requirements, and payment terms to review listings, provide rejection feedback, and manage account restrictions efficiently."
                }
              ]
            },
            {
              "id": "blk-mxakfc4h-yg69",
              "type": "subheading",
              "title": "Design Implication",
              "text": "Each role requires a focused workspace, while shared patterns and components maintain consistency across the platform."
            }
          ]
        },
        {
          "id": "discovery",
          "navLabel": "4. Audit & Market",
          "eyebrow": "04 / BENCHMARK & UX AUDIT",
          "heading": "Learning from Existing Platforms and Identifying UX Gaps",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-disc-p",
              "type": "paragraph",
              "text": "I benchmarked Awign, Taskmo (Quess), Urban Company, and Apna to understand how existing platforms approach gig discovery, workforce management, verification, and payments. I then audited SuperGIG's existing screens to identify usability, consistency, and responsive-design issues."
            },
            {
              "id": "sg-comp-sub",
              "type": "subheading",
              "title": "COMPETITIVE BENCHMARK",
              "text": "The review helped identify opportunities for SuperGIG to create a more connected shift-based experience."
            },
            {
              "id": "sg-competitor-table",
              "type": "table",
              "columns": [
                "Platform",
                "What works well",
                "Identified gap",
                "Opportunity for SuperGIG"
              ],
              "rows": [
                [
                  "Awign & Taskmo",
                  "Enterprise task fulfilment and milestone-based payments",
                  "Limited flexibility in rate negotiation",
                  "Combine structured shift management with direct rate negotiation and IST conflict prevention"
                ],
                [
                  "Urban Company",
                  "Structured KYC, predictable payout cycles, and insurance",
                  "More involved, centre-based onboarding",
                  "Make verification transparent while keeping crew onboarding simple"
                ],
                [
                  "Apna",
                  "Fast OTP onboarding, regional reach, and easy job posting",
                  "Limited shift-level scheduling and conflict prevention",
                  "Introduce eligibility-based discovery, Work Bros, and shift coordination"
                ]
              ]
            },
            {
              "id": "sg-market-insight",
              "type": "callout",
              "eyebrow": "Key Market Insight",
              "text": "Existing platforms address individual parts of the gig-work journey. SuperGIG's opportunity was to connect shift discovery, worker eligibility, coordination, flexible pay discussions, and payment visibility in one experience."
            },
            {
              "id": "sg-audit-sub",
              "type": "subheading",
              "title": "PRODUCT & UX AUDIT",
              "text": "Five usability and consistency issues identified across existing Figma and product screens."
            },
            {
              "id": "sg-audit-table",
              "type": "table",
              "columns": [
                "Finding",
                "What I observed",
                "Design direction"
              ],
              "rows": [
                [
                  "Inconsistent Measurement Units",
                  "Job cards displayed height in feet (5.5FT–6.5FT), while the rules screen incorrectly displayed centimetres.",
                  "Standardize measurement units and validation copy across the experience."
                ],
                [
                  "Visual Token Inconsistency",
                  "Blue feed CTAs and bright mint badges deviated from the established brand palette.",
                  "Reinforce the Black, Electric Violet, and Acid Lime colour system."
                ],
                [
                  "Poor Mobile Readability",
                  "Badges and table headers used 8–11px text, while the mobile STATUS column was clipped.",
                  "Establish a 13px minimum text size and improve responsive layouts."
                ],
                [
                  "Inefficient Desktop Layouts",
                  "A narrow 430px layout left approximately 66% of desktop space unused. The job creation form also required one long, eight-section scroll.",
                  "Introduce a four-step publishing flow and desktop split-pane layouts."
                ],
                [
                  "Inconsistent Financial Data",
                  "The Payments screen displayed ₹30,000 across five paid gigs, while the Profile overview showed a static ₹24,500.",
                  "Connect financial summaries to a consistent payment data source."
                ]
              ]
            },
            {
              "id": "blk-mxakj7mg-mlo7",
              "type": "paragraph",
              "text": "The audit revealed that improving SuperGIG wasn't just about visual polish. It required stronger consistency, clearer information hierarchy, responsive role-based layouts, and reliable financial communication."
            }
          ]
        },
        {
          "id": "ia",
          "navLabel": "5. IA & Flows",
          "eyebrow": "05 / ARCHITECTURE & FLOWS",
          "heading": "Structuring the Marketplace Around Three User Roles",
          "variant": "default",
          "blocks": [
            {
              "id": "blk-mx97kiz4-nbwg",
              "type": "paragraph",
              "text": "SuperGIG is structured around three interconnected workspaces — Seeker, Creator, and Admin. Each workspace has a distinct purpose, navigation system, and set of permissions, while sharing a unified authentication and marketplace foundation.\n\n01/ Job Seeker - Discover jobs, manage profile information, check eligibility, apply for shifts and track applications.\n02/ Job Creator - Create job postings, manage published jobs, review applicants and track hiring activity.\n03/ Operations Admin - Review job submissions, manage users, monitor marketplace activity and maintain platform standards.\n\nShared Foundation: Authentication, account management, notifications and consistent design patterns support all three workspaces. The information architecture aims to keep navigation focused while allowing users to access the right tools for their role."
            },
            {
              "id": "sg-ia-img",
              "type": "image-showcase",
              "title": "Information Architecture & Role-Based Navigation",
              "image": "images/supergig/ia-diagram.png",
              "frame": "none",
              "fit": "contain",
              "caption": "Users enter through phone OTP (+91) or Google authentication, select their preferred role, and complete a guided profile setup. A role switcher enables movement between Seeker and Creator experiences, while Admin approval ensures every published gig meets platform requirements."
            },
            {
              "id": "blk-mxalj6y0-ft6j",
              "type": "subheading",
              "title": "Connecting Every Step of the Gig Marketplace",
              "text": "I mapped the main user journeys to understand how each role moves through the marketplace and where important decisions take place."
            },
            {
              "id": "sg-ia-zones",
              "type": "step-cards-grid",
              "columns": 2,
              "cards": [
                {
                  "label": "ZONE 01 • ENTRY & ONBOARDING",
                  "title": "A guided entry into the marketplace",
                  "body": "Landing Page → Public Feed Preview → OTP / Google Authentication → Role Selection → Profile Setup (18+ verification, gender, height, location)."
                },
                {
                  "label": "ZONE 02 • SEEKER JOURNEY",
                  "title": "Discover opportunities. Manage applications. Track earnings.",
                  "body": "Sign in → Complete Profile → Discover Jobs → Check Eligibility → View Job Details → Apply → Track Application."
                },
                {
                  "label": "ZONE 03 • JOB CREATOR JOURNEY",
                  "title": "Create gigs. Find talent. Manage hiring.",
                  "body": "Sign in → Create Job → Review Posting → Submit for Approval → Manage Job → Review Applicants → Manage Hiring."
                },
                {
                  "label": "ZONE 04 • OPERATIONS ADMIN JOURNEY",
                  "title": "Maintain quality, trust, and marketplace governance.",
                  "body": "Sign in → Review Pending Jobs → Inspect Job Details → Approve or Reject → Manage Users → Monitor Marketplace Activity."
                }
              ]
            },
            {
              "id": "sg-blueprint-table",
              "type": "table",
              "title": "Service Blueprint — Connecting Experience with System Logic",
              "columns": [
                "Stage",
                "Frontstage Flow",
                "System Rules"
              ],
              "rows": [
                [
                  "Onboarding",
                  "OTP / Google → Role Selection → Profile Setup",
                  "Supabase authentication, phone verification, 18+ eligibility, and dual-role support."
                ],
                [
                  "Publishing",
                  "Create Gig → Define Requirements & Rates → Submit for Approval",
                  "IST scheduling, gender-based pay slots, maximum three tags, and mandatory Admin approval before publishing."
                ],
                [
                  "Hiring",
                  "Discover Gigs → Apply → Confirm Hiring",
                  "Eligibility matching, gender-based slot limits, height requirements, and automatic withdrawal for scheduling conflicts."
                ],
                [
                  "Settlement",
                  "Checkout → Track Payments → Withdraw Earnings",
                  "Two-step withdrawal, transaction ledger, cancellation rules, waitlist handling, and future prorated payouts and replacement hiring."
                ]
              ]
            },
            {
              "id": "blk-mx97u4jc-ch5w",
              "type": "paragraph",
              "text": "Design principle: Keep each role focused on its primary tasks while ensuring the entire marketplace operates through one consistent, connected system.\nException states such as rejected applications, unavailable slots and failed submissions were considered separately within the interaction design."
            }
          ]
        },
        {
          "id": "wireframes",
          "navLabel": "6. Wireframes",
          "eyebrow": "06 / WIREFRAMES & PROTOTYPE",
          "heading": "Exploring Layouts Before Defining the Final Experience",
          "variant": "default",
          "blocks": [
            {
              "id": "blk-mx9emay8-5g56",
              "type": "paragraph",
              "text": "Explored and refined key Seeker screens to improve information hierarchy, simplify gig discovery, and make application tracking easier."
            },
            {
              "id": "sg-wf-grid",
              "type": "media-grid",
              "title": "Wireframe Explorations of four key UI design explorations",
              "columns": 2,
              "aspect": "wide",
              "items": [
                {
                  "image": "images/supergig/wf-job-card-evolution.jpg",
                  "title": "JOB CARD EVOLUTION",
                  "caption": "Explored multiple card layouts to improve content hierarchy, making job details, payment, requirements, availability, and Work Bros easier to scan."
                },
                {
                  "image": "images/supergig/wf-home-discovery.jpg",
                  "title": "HOME & DISCOVERY",
                  "caption": "Designed the home experience around profile completion, recommended opportunities, and quick access to relevant gigs."
                },
                {
                  "image": "images/supergig/wf-gig-browsing-details.jpg",
                  "title": "GIG BROWSING & DETAILS",
                  "caption": "Structured gig listings with clear information on location, schedule, pay, eligibility, required documents, and application actions."
                },
                {
                  "image": "images/supergig/wf-application-tracking.jpg",
                  "title": "APPLICATION TRACKING",
                  "caption": "Designed separate application states for Active, Completed, and Rejected gigs, helping users understand their application progress and access relevant opportunities."
                }
              ]
            },
            {
              "id": "blk-mx9epgr3-tt8u",
              "type": "subheading",
              "title": "Design Focus",
              "text": "These explorations helped establish the layout direction and interaction patterns for the subsequent design work. Not every exploration represents a shipped or implemented feature."
            }
          ]
        },
        {
          "id": "ui-designs",
          "navLabel": "7. Core Screens",
          "eyebrow": "07 / CORE UI SCREENS",
          "heading": "Building a Consistent Design Language Across Three Roles",
          "variant": "default",
          "blocks": [
            {
              "id": "blk-mxalsanr-2y26",
              "type": "paragraph",
              "text": "I developed a shared design system to maintain visual consistency and make the experience easier to scale across the Seeker, Creator and Admin workspaces."
            },
            {
              "id": "sg-ui-group-a",
              "type": "media-grid",
              "title": "Guest Entry, +91 OTP & Role Onboarding (01–04)",
              "columns": 4,
              "aspect": "direct",
              "items": [
                {
                  "image": "images/supergig/ui-01-landing.png",
                  "title": "01 / Landing",
                  "caption": "Role-based entry points for hiring and finding work."
                },
                {
                  "image": "images/supergig/ui-02-public-feed.png",
                  "title": "02 / Public Feed",
                  "caption": "Preview available gigs before signing in."
                },
                {
                  "image": "images/supergig/ui-03-signin.png",
                  "title": "03 / Authentication",
                  "caption": "Phone OTP and Google sign-in."
                },
                {
                  "image": "images/supergig/ui-04-role-picker.png",
                  "title": "04 / Role Selection",
                  "caption": "Choose between Seeker and Creator."
                }
              ]
            },
            {
              "id": "sg-ui-group-b",
              "type": "media-grid",
              "title": "Seeker Profile, Matched Feeds, Negotiation & Payouts (05–10)",
              "columns": 3,
              "aspect": "direct",
              "items": [
                {
                  "image": "images/supergig/ui-05-core-profile.png",
                  "title": "05 / Core Profile",
                  "caption": "Essential details and eligibility setup."
                },
                {
                  "image": "images/supergig/ui-06-male-feed.png",
                  "title": "06 / Male Feed",
                  "caption": "Matched shifts, filters, and Work Bros."
                },
                {
                  "image": "images/supergig/ui-07-female-feed.png",
                  "title": "07 / Female Feed",
                  "caption": "Gender-eligible gig recommendations."
                },
                {
                  "image": "images/supergig/ui-08-gig-detail.png",
                  "title": "08 / Gig Detail",
                  "caption": "Shift information, requirements, and payment details."
                },
                {
                  "image": "images/supergig/ui-09-rate-negotiate.png",
                  "title": "09 / Rate Negotiation",
                  "caption": "In-app pay negotiation with offer guidance."
                },
                {
                  "image": "images/supergig/ui-10-seeker-payouts.png",
                  "title": "10 / Seeker Payments",
                  "caption": "Earnings and payout tracking."
                }
              ]
            },
            {
              "id": "sg-ui-group-c",
              "type": "media-grid",
              "title": "Creator Dashboard, Authoring & Roster (11–14)",
              "columns": 4,
              "aspect": "direct",
              "items": [
                {
                  "image": "images/supergig/ui-11-creator-dashboard.png",
                  "title": "11 / Creator Home",
                  "caption": "Hiring overview and approval status."
                },
                {
                  "image": "images/supergig/ui-12-creator-jobs.png",
                  "title": "12 / My Jobs",
                  "caption": "Manage active and completed postings."
                },
                {
                  "image": "images/supergig/ui-13-creator-post-job.png",
                  "title": "13 / Post Opportunity",
                  "caption": "Structured gig creation with requirement fields."
                },
                {
                  "image": "images/supergig/ui-14-creator-candidates.png",
                  "title": "14 / Roster",
                  "caption": "Review applicants, bids, and hired candidates."
                }
              ]
            },
            {
              "id": "sg-ui-group-d",
              "type": "media-grid",
              "title": "Admin Queue, Rejection & Governance (15–18)",
              "columns": 4,
              "aspect": "direct",
              "items": [
                {
                  "image": "images/supergig/ui-15-admin-queue.png",
                  "title": "15 / Review Queue",
                  "caption": "Review and approve gig submissions."
                },
                {
                  "image": "images/supergig/ui-16-admin-reject.png",
                  "title": "16 / Reject Modal",
                  "caption": "Provide clear rejection reasons."
                },
                {
                  "image": "images/supergig/ui-17-admin-users.png",
                  "title": "17 / User Bans",
                  "caption": "Manage user accounts, suspensions, and bans."
                },
                {
                  "image": "images/supergig/ui-18-admin-ledger.png",
                  "title": "18 / Global Bids",
                  "caption": "Monitor applications and marketplace activity."
                }
              ]
            },
            {
              "id": "blk-mxalssji-npsn",
              "type": "subheading",
              "title": "Design Goal",
              "text": "Create reusable interface patterns that maintain clarity, consistency and predictable behaviour across the marketplace."
            }
          ]
        },
        {
          "id": "decisions",
          "navLabel": "8. Decisions & Edge Cases",
          "eyebrow": "08 / DECISIONS, EDGE CASES & TECH",
          "heading": "Key UX trade-offs, failure recovery and engineering constraints",
          "variant": "default",
          "blocks": [
            {
              "id": "blk-mx9gl5fx-b4ge",
              "type": "paragraph",
              "text": "Six key UX decisions for a more reliable gig marketplace\n\nThe design decisions focused on reducing complexity, improving visibility and making important marketplace actions easier to understand."
            },
            {
              "id": "sg-dec-list",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "DECISION 01 • SWITCHER",
                  "title": "One Account, Multiple Roles",
                  "body": "A shared account with Seeker and Creator role switching avoids the need for separate account experiences while maintaining role-specific workspaces."
                },
                {
                  "label": "DECISION 02 • ONBOARDING",
                  "title": "Profile-First Onboarding",
                  "body": "Essential profile information is collected before job discovery so that eligibility and matching can use relevant user details."
                },
                {
                  "label": "DECISION 03 • SCREENING",
                  "title": "Eligibility Before Application",
                  "body": "Job requirements and scheduling conflicts are considered before users proceed with an application, helping prevent unsuitable applications."
                },
                {
                  "label": "DECISION 04 • TRUST",
                  "title": "Structured Job Creation",
                  "body": "Progressive job-posting steps organise creator inputs into manageable sections and make the process easier to follow."
                },
                {
                  "label": "DECISION 05 • RESPONSIVE",
                  "title": "Responsive Role-Based Layouts",
                  "body": "Mobile and desktop layouts are adapted to the needs of each role instead of forcing one interface pattern across every workspace."
                },
                {
                  "label": "EDGE & GOVERNANCE",
                  "title": "Conflict prevention",
                  "body": "IST-based scheduling prevents overlapping shifts and automatically withdraws conflicting applications."
                }
              ]
            },
            {
              "id": "blk-mxacs33g-tpac",
              "type": "subheading",
              "title": "Balancing user flexibility, operational control and marketplace trust.",
              "text": "Every design decision involved balancing user convenience with platform reliability. These trade-offs shaped how SuperGIG handles onboarding, job discovery, hiring, payments, and shift management."
            },
            {
              "id": "blk-mx9hpl5w-wzn1",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "DECISION 01",
                  "title": "Role Flexibility vs. Navigation Complexity",
                  "body": "One account supports both Seeker and Creator roles through a shared login and role switcher, avoiding duplicate accounts while keeping each workspace task-focused."
                },
                {
                  "label": "DECISION 02",
                  "title": "Faster Onboarding vs. Profile Completeness",
                  "body": "A four-field profile gate reduces initial friction, while profile-completion prompts encourage users to add skills, experience, and other details later."
                },
                {
                  "label": "DECISION 03",
                  "title": "Open Discovery vs. Eligibility Control",
                  "body": "Gender, height, and IST schedule rules filter unsuitable gigs before application, reducing mismatches but limiting unrestricted browsing."
                },
                {
                  "label": "DECISION 04",
                  "title": "Quick Posting vs. Hiring Quality",
                  "body": "A guided four-step job creation flow simplifies posting, while mandatory Admin approval adds a review step before gigs go live."
                },
                {
                  "label": "DECISION 05",
                  "title": "Flexible Negotiation vs. Payment Clarity",
                  "body": "Creator-defined rates and rate negotiation offer flexibility, but require clear pay breakdowns and confirmed rates before hiring."
                },
                {
                  "label": "DECISION 06",
                  "title": "Cancellation Flexibility vs. Marketplace Stability",
                  "body": "A 24-hour cancellation restriction protects confirmed shifts, while waitlists and replacement hiring help maintain staffing continuity."
                }
              ]
            },
            {
              "id": "blk-mx9gy8d2-u2o0",
              "type": "table",
              "title": "Designing for situations where normal journeys break down",
              "columns": [
                "UX Scenario",
                "UX Response"
              ],
              "rows": [
                [
                  "Schedule conflict",
                  "\n\nDetect overlapping shifts and prevent conflicting applications."
                ],
                [
                  "\n\nFull gig capacity",
                  "Replace Apply with Waitlist and communicate availability."
                ],
                [
                  "Incomplete profile",
                  "\n\nHighlight missing details and guide users to profile completion."
                ],
                [
                  "Rejected job posting",
                  "Show Admin feedback and allow the Creator to revise and resubmit."
                ],
                [
                  "Failed or pending payment",
                  "\n\nDisplay Failed or pending payment transaction status and avoid showing unconfirmed payments as completed."
                ],
                [
                  "Manual KYC pending",
                  "\n\nClearly communicate verification status and next steps."
                ],
                [
                  "Empty applications",
                  "\n\nProvide contextual empty states with a route back to Browse."
                ],
                [
                  "Account restriction",
                  "\n\nBlock banned accounts; keep suspended accounts read-only."
                ],
                [
                  "Missing page",
                  "Provide a recovery action that redirects users to available gigs."
                ]
              ],
              "caption": ""
            },
            {
              "id": "sg-tech-callout",
              "type": "callout",
              "eyebrow": "Supporting Tech Context",
              "title": "Technical requirements shaping the experience",
              "text": "\n\n01 / Authentication & Security: Supabase Auth, OTP, Google OAuth, and role-based access.\n02 / Scheduling: IST-based scheduling and shift-conflict prevention.\n03 / Concurrency: Atomic slot allocation and buddy bookings.\n04 / Payments: Cashfree checkout, slot-based rates, and Seeker payouts.\n05 / Notifications: In-app, email, and WhatsApp updates.\n06 / Responsive UI: 390px mobile, 1200px desktop, and accessible layouts."
            },
            {
              "id": "blk-mx9he0pt-3f49",
              "type": "subheading",
              "title": "Design Principle",
              "text": "Every decision balances user convenience with marketplace integrity. The goal is to make gig discovery, hiring, scheduling, and payments predictable—even when things don't go as planned."
            }
          ]
        },
        {
          "id": "outcomes",
          "navLabel": "9. Outcomes",
          "eyebrow": "09 / OUTCOMES & NEXT PLAN",
          "heading": "Bringing Three Marketplace Roles Into One Connected Experience",
          "variant": "default",
          "blocks": [
            {
              "id": "blk-mxam1qzz-qipx",
              "type": "paragraph",
              "text": "The project resulted in a complete three-role Figma design system and interactive demo experience, bringing the core Seeker, Creator and Admin workflows into one connected marketplace."
            },
            {
              "id": "blk-mxadrv7s-cnyx",
              "type": "subheading",
              "title": "Verified Design Deliverables",
              "text": "01 — Three Role-Based Experiences\nDesigned dedicated interfaces for Job Seekers, Job Creators and Operations Admins.\n\n02 — Connected User Journeys\nMapped the primary marketplace workflows, from job discovery and posting to application management and operations review.\n\n03 — Reusable Design System\nEstablished shared visual foundations, reusable components and consistent interface patterns.\n\n04 — Responsive Interface Design\nDesigned mobile-first Seeker screens and wider desktop experiences for Creator and Admin workflows.\n\n05 — Interaction & UX Specifications\nDocumented key interactions, interface states, microcopy and important marketplace edge cases"
            },
            {
              "id": "sg-closing-quote",
              "type": "quote",
              "quote": "A complete, interconnected SuperGIG MVP experience bringing Seeker, Creator and Admin workflows together through a unified design system, consistent interactions, transparent shift management, and trust-focused user journeys—ready for end-to-end product demonstration and usability testing.",
              "attribution": "Abey Paul, UI/UX Product Designer"
            }
          ]
        }
      ],
      "status": "published",
      "updatedAt": "2026-12-05T17:18:46.021Z",
      "revision": 21,
      "attachments": []
    },
    {
      "id": "wowra-ring",
      "title": "Wowra Ring",
      "subtitle": "Biometric wearable companion app turning raw PPG telemetry into daily readiness",
      "category": "HealthTech • Wearable IoT",
      "fullCategory": "Wearable IoT HealthTech & Mobile App",
      "client": "Wowra Technologies Ltd.",
      "year": "2026",
      "country": "Canada",
      "role": "Senior Product Designer & Interaction Specialist",
      "duration": "5 Months (2026)",
      "card": {
        "summary": "Smart wearable biometric companion application translating raw PPG sensor data into intuitive daily Sleep, Recovery, and Readiness metrics for iOS and Android.",
        "image": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
        "imageAlt": "Wowra Ring Biometric Companion Mobile App",
        "urlBar": "wowraring.health/companion",
        "roleLabel": "Senior Interaction Designer",
        "impactLabel": "Retention",
        "impactValue": "94% 30-Day Cohort",
        "stack": [
          "Mobile UI/UX",
          "Biometric Telemetry",
          "Haptic Patterns",
          "Design Systems"
        ],
        "hudType": "ring-biometrics"
      },
      "hero": {
        "layout": "triple-mockup",
        "backdropImage": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
        "accentColor": "#e5c378",
        "urlBar": "wowraring.health/companion",
        "ctaLabel": "Explore Companion UX",
        "ctaUrl": "#solution",
        "frames": [
          {
            "image": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
            "caption": "Sleep Architecture",
            "deviceLabel": "Sleep"
          },
          {
            "image": "images/cdn/69c38391264106c67f216d92_Services_2.jpg",
            "caption": "Circadian Readiness",
            "deviceLabel": "Readiness"
          },
          {
            "image": "images/cdn/69bd734798c067ce7bccf667_Expertise_Img_5.jpg",
            "caption": "Metabolic Recovery",
            "deviceLabel": "Recovery"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "TL;DR",
          "eyebrow": "TL;DR",
          "heading": "Overview",
          "variant": "default",
          "blocks": [
            {
              "id": "wr-ov-p",
              "type": "paragraph",
              "text": "Wowra Ring is an ultra-lightweight smart titanium ring tracking continuous body telemetry: heart-rate variability (HRV), peripheral blood oxygen, skin temperature, and sleep stages for performance athletes, health-conscious professionals, and biohackers."
            },
            {
              "id": "wr-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "Role",
                  "values": [
                    "Senior Product Designer",
                    "Interaction Specialist"
                  ]
                },
                {
                  "label": "Timeline",
                  "values": [
                    "5 Months (2026)"
                  ]
                },
                {
                  "label": "Client",
                  "values": [
                    "Wowra Technologies Ltd.",
                    "Canada"
                  ]
                },
                {
                  "label": "Skills",
                  "values": [
                    "Mobile UI/UX",
                    "iOS & Android",
                    "Biometric Data Viz",
                    "Micro-interactions"
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "problem",
          "navLabel": "Problem",
          "eyebrow": "The Problem",
          "heading": "Traditional wearable health apps bombard users with raw scientific charts and unstructured graphs — causing anxiety and premature abandonment.",
          "variant": "callout-band",
          "blocks": [
            {
              "id": "wr-prob-p",
              "type": "paragraph",
              "text": "How can we translate continuous raw PPG sensor streams into calm, actionable daily guidance that builds trust and achieves over 75% 30-day retention?"
            }
          ]
        },
        {
          "id": "research",
          "navLabel": "Research",
          "eyebrow": "Research",
          "heading": "Card-sorting with 30 wearable users across Apple Watch, Oura, and Whoop cohorts",
          "variant": "default",
          "blocks": [
            {
              "id": "wr-res-grid",
              "type": "media-grid",
              "columns": 3,
              "items": [
                {
                  "image": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
                  "title": "Sensor Log Overload",
                  "caption": "Users struggled to interpret raw millisecond HRV fluctuations without morning context."
                },
                {
                  "image": "images/cdn/69c38391264106c67f216d92_Services_2.jpg",
                  "title": "Actionable Guidance Gap",
                  "caption": "Numbers alone lacked behavioral next steps tailored to recovery readiness."
                },
                {
                  "image": "images/cdn/69bd734798c067ce7bccf667_Expertise_Img_5.jpg",
                  "title": "Bluetooth Pairing Friction",
                  "caption": "Clunky firmware and ring-sizing setup created early drop-off within the first 48 hours."
                }
              ]
            },
            {
              "id": "wr-obj",
              "type": "bullet-list",
              "title": "Design & Product Objectives",
              "style": "numbered",
              "items": [
                "Translate raw PPG biometric data into 3 daily actionable holistic scores: Sleep, Recovery, and Readiness",
                "Design an ultra-smooth iOS and Android companion app with dynamic haptic feedback",
                "Increase 30-day user retention above industry average (target > 75%)"
              ]
            }
          ]
        },
        {
          "id": "solution",
          "navLabel": "Solution",
          "eyebrow": "The Solution",
          "heading": "Three holistic daily scores wrapped in a circadian-adaptive companion experience",
          "variant": "default",
          "blocks": [
            {
              "id": "wr-sol-sub1",
              "type": "subheading",
              "title": "Streamlined 3-Tab Architecture & Circadian Palette",
              "text": "We reduced navigation complexity to three focused destinations — Daily Dashboard -> Trends & Biomarkers -> Profile & Device Status — supported by circadian color palettes shifting smoothly from morning gold to twilight indigo."
            },
            {
              "id": "wr-sol-carousel",
              "type": "carousel",
              "slides": [
                {
                  "image": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
                  "title": "Interactive Sleep Hypnogram",
                  "caption": "Tap-to-inspect REM, Deep, and Light sleep architecture with tactile haptic ticks on mobile.",
                  "frame": "phone"
                },
                {
                  "image": "images/cdn/69c38391264106c67f216d92_Services_2.jpg",
                  "title": "Readiness & Recovery Guidance",
                  "caption": "Plain-language morning briefings turning HRV & skin temperature deltas into daily pacing advice.",
                  "frame": "phone"
                }
              ]
            },
            {
              "id": "wr-challenge-callout",
              "type": "callout",
              "eyebrow": "Interaction Breakthrough",
              "title": "Making Complex Sleep Stages Tactile on Small Screens",
              "text": "Challenge: Communicating REM, Deep, and Light sleep architecture intuitively on compact smartphone displays. Solution: Created interactive hypnogram bar charts with precision tap-to-inspect gestures and subtle haptic alignment feedback."
            }
          ]
        },
        {
          "id": "learnings",
          "navLabel": "Learnings",
          "eyebrow": "Outcomes & Learnings",
          "heading": "94% 30-day retention and pre-orders sold out in 72 hours",
          "variant": "default",
          "blocks": [
            {
              "id": "wr-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "94%",
                  "label": "30-Day Retention",
                  "context": "Active cohort engagement surpassing 75% goal"
                },
                {
                  "value": "4.9 / 5",
                  "label": "App Store Rating",
                  "context": "Launch rating across iOS and Android releases"
                },
                {
                  "value": "72 hrs",
                  "label": "Pre-Order Sellout",
                  "context": "Initial hardware batch sold out across Canada & US"
                }
              ]
            },
            {
              "id": "wr-takeaways",
              "type": "split-two-col",
              "left": {
                "title": "Calm Telemetry Wins Trust",
                "text": "Replacing diagnostic anxiety with three intuitive readiness anchors kept daily habit loops effortless for athletes and everyday professionals alike."
              },
              "right": {
                "title": "Native Guidelines & Haptics",
                "text": "Pairing custom biometric visualizations with platform-native iOS/Android haptics elevated perceived hardware craftsmanship."
              }
            }
          ]
        }
      ],
      "status": "published",
      "updatedAt": "2026-12-05T12:23:06.846Z",
      "revision": 1,
      "attachments": []
    },
    {
      "id": "realistic-green",
      "title": "Realistic Green",
      "subtitle": "Gamified climate-tech and ESG curriculum portal for universities and enterprises",
      "category": "EdTech • Enterprise LMS",
      "fullCategory": "Interactive Enterprise LMS & Knowledge Platform",
      "client": "Realistic Green Education Group",
      "year": "2026",
      "country": "USA",
      "role": "Product Designer & Design Strategist",
      "duration": "3.5 Months (2026)",
      "card": {
        "summary": "Gamified enterprise climate technology and environmental engineering curriculum portal built for universities and corporate ESG compliance teams.",
        "image": "images/cdn/69c76fe56a27450e9081c899_Work_3.jpg",
        "imageAlt": "Realistic Green Enterprise LMS Platform Mockup",
        "urlBar": "realisticgreen.edu/curriculum",
        "roleLabel": "Product Designer & Strategist",
        "impactLabel": "Completion",
        "impactValue": "3.4x Module Finish Rate",
        "stack": [
          "Enterprise UX",
          "Gamification Engine",
          "Component Matrix",
          "Accessibility AA"
        ],
        "hudType": "none"
      },
      "hero": {
        "layout": "browser-frame",
        "backdropImage": "images/cdn/69c76fe56a27450e9081c899_Work_3.jpg",
        "accentColor": "#22c55e",
        "urlBar": "realisticgreen.edu/curriculum",
        "ctaLabel": "View Curriculum System",
        "ctaUrl": "#system",
        "frames": [
          {
            "image": "images/cdn/69c76fe56a27450e9081c899_Work_3.jpg",
            "caption": "Unified Course & Sandbox Lab Portal",
            "deviceLabel": "LMS Web App"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "TL;DR",
          "eyebrow": "TL;DR",
          "heading": "Overview",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-ov-p",
              "type": "paragraph",
              "text": "Realistic Green is an enterprise education portal delivering interactive climate technology, ESG compliance, and environmental engineering courses for university engineering students, corporate sustainability officers, and academic faculty."
            },
            {
              "id": "rg-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "Role",
                  "values": [
                    "Product Designer",
                    "Design Strategist"
                  ]
                },
                {
                  "label": "Timeline",
                  "values": [
                    "3.5 Months (2026)"
                  ]
                },
                {
                  "label": "Client",
                  "values": [
                    "Realistic Green Education Group",
                    "USA"
                  ]
                },
                {
                  "label": "Skills",
                  "values": [
                    "Enterprise UX",
                    "Gamification Mechanics",
                    "Responsive Web",
                    "Design Systems"
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "challenge",
          "navLabel": "Challenge",
          "eyebrow": "The Problem",
          "heading": "Corporate compliance and university LMS platforms suffer from 80%+ dropout rates and passive lecture fatigue.",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-quote",
              "type": "quote",
              "quote": "Students watched hours of static sustainability videos without ever testing real-world emissions or supply-chain models — and educators were stuck grading across disconnected tools.",
              "attribution": "Synthesis from 40 university educator journey mapping sessions"
            },
            {
              "id": "rg-obj",
              "type": "bullet-list",
              "title": "Core Project Objectives",
              "style": "numbered",
              "items": [
                "Transform passive video lectures into interactive sandbox learning simulations",
                "Provide educators with real-time student engagement analytics and automated feedback modules",
                "Create a responsive web platform that performs smoothly even in low-bandwidth university environments"
              ]
            }
          ]
        },
        {
          "id": "discovery",
          "navLabel": "Discovery",
          "eyebrow": "Research",
          "heading": "Auditing Canvas, Coursera, and Blackboard alongside 40 academic faculty",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-pain-cards",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "[1] WORKFLOW",
                  "title": "Disjointed Submissions",
                  "body": "Assignment uploads, rubrics, and educator comments lived in separate tabs, stalling feedback loops."
                },
                {
                  "label": "[2] PEDAGOGY",
                  "title": "Zero Applied Sandboxes",
                  "body": "Lack of real-world problem-solving exercises left ESG compliance trainees disengaged."
                },
                {
                  "label": "[3] ACCESSIBILITY",
                  "title": "Broken Mobile Views",
                  "body": "Non-responsive layouts prevented students on campus transit or low-bandwidth networks from studying."
                }
              ]
            }
          ]
        },
        {
          "id": "system",
          "navLabel": "System & UX",
          "eyebrow": "Architecture & System",
          "heading": "Unified Course Dashboard -> Sandbox Lab -> Verified Credentials Vault",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-split",
              "type": "split-two-col",
              "left": {
                "title": "Eco-Tech Design System",
                "text": "Crafted the Eco-Tech component matrix pairing warm earthy neutrals with crisp WCAG AA accessible typography engineered for low-bandwidth rendering."
              },
              "right": {
                "title": "Gamified Milestone Engine",
                "text": "Designed a milestone badge rewards system and dynamic cohort progress visualization to sustain momentum across multi-week engineering tracks."
              }
            },
            {
              "id": "rg-img",
              "type": "image-showcase",
              "image": "images/cdn/69c76fe56a27450e9081c899_Work_3.jpg",
              "frame": "browser",
              "caption": "Interactive ESG curriculum workspace combining sandbox simulations with live cohort progress."
            }
          ]
        },
        {
          "id": "outcomes",
          "navLabel": "Outcomes",
          "eyebrow": "Verified Impact",
          "heading": "3.4x module completion across 18 North American university departments",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "3.4x",
                  "label": "Module Completion",
                  "context": "Improvement over passive video baseline"
                },
                {
                  "value": "18",
                  "label": "University Depts",
                  "context": "Active adoption across North America"
                },
                {
                  "value": "#1",
                  "label": "Student Usability",
                  "context": "Ranked top platform in ESG Academic Reviews"
                }
              ]
            }
          ]
        }
      ],
      "status": "published",
      "updatedAt": "2026-12-05T12:23:06.864Z",
      "revision": 1,
      "attachments": []
    },
    {
      "id": "ese-agency",
      "title": "Ese Agency",
      "subtitle": "Cinematic digital showroom for a Canadian 3D animation and spatial film studio",
      "category": "Creative Studio • Web",
      "fullCategory": "Creative Studio Platform & Digital Showcase",
      "client": "Ese Creative Studios",
      "year": "2026",
      "country": "Canada",
      "role": "Creative Director & Lead Frontend Designer",
      "duration": "3 Months (2026)",
      "card": {
        "summary": "Cinematic digital showroom and editorial portfolio for a Canadian boutique studio specializing in luxury 3D animation and spatial brand films.",
        "image": "images/cdn/69c0210857a69405e891472b_Work_4.jpg",
        "imageAlt": "Ese Agency Bespoke 3D Portfolio Showcase",
        "urlBar": "ese.agency/showroom",
        "roleLabel": "Creative Director & Lead Frontend",
        "impactLabel": "Performance",
        "impactValue": "98 Lighthouse Score",
        "stack": [
          "Editorial Typography",
          "GSAP Animation",
          "Asset Streaming"
        ],
        "hudType": "none"
      },
      "hero": {
        "layout": "editorial-banner",
        "backdropImage": "images/cdn/69c0210857a69405e891472b_Work_4.jpg",
        "accentColor": "#e5c378",
        "urlBar": "ese.agency/showroom",
        "ctaLabel": "Inspect Motion Architecture",
        "ctaUrl": "#craft",
        "frames": [
          {
            "image": "images/cdn/69c0210857a69405e891472b_Work_4.jpg",
            "caption": "Spatial Brand Film Showroom",
            "deviceLabel": "Showroom"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "Overview",
          "eyebrow": "TL;DR",
          "heading": "Overview",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-ov",
              "type": "paragraph",
              "text": "Ese Agency is an award-winning Canadian boutique studio specializing in 3D architectural animation, spatial brand films, and luxury creative experiences for global brand managers, producers, and architectural developers."
            },
            {
              "id": "ese-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "Role",
                  "values": [
                    "Creative Director",
                    "Lead Frontend Designer"
                  ]
                },
                {
                  "label": "Timeline",
                  "values": [
                    "3 Months (2026)"
                  ]
                },
                {
                  "label": "Client",
                  "values": [
                    "Ese Creative Studios",
                    "Canada"
                  ]
                },
                {
                  "label": "Skills",
                  "values": [
                    "Creative Direction",
                    "GSAP Motion",
                    "Responsive Architecture",
                    "Performance Tuning"
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "brief",
          "navLabel": "Brief",
          "eyebrow": "The Brief",
          "heading": "Their legacy portfolio was sluggish and visually cluttered — failing to reflect the fidelity of their 3D film craft.",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-obj",
              "type": "bullet-list",
              "title": "Project Objectives",
              "style": "numbered",
              "items": [
                "Build a lightning-fast, typography-led digital showroom with 60fps video streaming",
                "Attain a 95+ Google Lighthouse performance score on mobile and desktop",
                "Generate qualified enterprise creative direction inquiries"
              ]
            }
          ]
        },
        {
          "id": "benchmarks",
          "navLabel": "Benchmarks",
          "eyebrow": "Research & Benchmarking",
          "heading": "Analyzing Awwwards Site of the Year showrooms for compression and typographic pacing",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-bench-grid",
              "type": "media-grid",
              "columns": 2,
              "items": [
                {
                  "image": "images/cdn/69c0210857a69405e891472b_Work_4.jpg",
                  "title": "Media Streaming Latency",
                  "caption": "Heavy unbuffered video reels stalled first paint across prospective agency producers."
                },
                {
                  "image": "images/cdn/69c383913b738fa3d035a294_Services_3.jpg",
                  "title": "Editorial Personality",
                  "caption": "Replaced generic agency grids with bold serif hierarchy and disciplined monochrome whitespace."
                }
              ]
            }
          ]
        },
        {
          "id": "craft",
          "navLabel": "Craft",
          "eyebrow": "Architecture & Motion",
          "heading": "Fullscreen Horizontal Reel -> Deep-Dive Project Dossiers -> Consultation Gateway",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-split",
              "type": "split-two-col",
              "left": {
                "title": "Monochrome Luxury System",
                "text": "High-contrast monochrome architecture accented with subtle metallic gold states and fluid viewport choreography."
              },
              "right": {
                "title": "Hardware-Composited Streaming",
                "text": "Implemented progressive lazy image buffers and GPU-composited canvas transitions to eliminate buffering stutters."
              }
            },
            {
              "id": "ese-callout",
              "type": "callout",
              "eyebrow": "Performance Engineering",
              "title": "60fps Full-Bleed Transitions Without Buffering",
              "text": "By decoupling poster frame hydration from stream preloading and constraining animations strictly to transform/opacity layers, the showroom maintained 60fps across mobile and desktop."
            }
          ]
        },
        {
          "id": "results",
          "navLabel": "Results",
          "eyebrow": "Impact",
          "heading": "+130% inbound enterprise leads and 98 Lighthouse performance",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "+130%",
                  "label": "Enterprise Leads",
                  "context": "Increase in inbound creative direction requests"
                },
                {
                  "value": "98",
                  "label": "Lighthouse Score",
                  "context": "Verified performance across mobile & desktop"
                },
                {
                  "value": "SOTD",
                  "label": "Design Recognition",
                  "context": "Featured as Site of the Day internationally"
                }
              ]
            }
          ]
        }
      ],
      "status": "published",
      "updatedAt": "2026-12-05T12:23:06.881Z",
      "revision": 1,
      "attachments": []
    },
    {
      "id": "dark-redone",
      "title": "Dark RedOne",
      "subtitle": "Architectural LED display configurator and B2B procurement engine",
      "category": "Enterprise B2B • Hardware Portal",
      "fullCategory": "Enterprise Hardware Showcase & B2B Portal",
      "client": "RedOne Displays GmbH",
      "year": "2026",
      "country": "Germany",
      "role": "Lead Product Designer",
      "duration": "4 Months (2026)",
      "card": {
        "summary": "Architectural LED display configuration and technical procurement platform enabling architects to calculate power grids, pitch scales, and instant CAD specs.",
        "image": "images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg",
        "imageAlt": "Dark RedOne Enterprise LED Configurator Portal",
        "urlBar": "darkredone.de/configurator",
        "roleLabel": "Lead Product Designer",
        "impactLabel": "Pipeline",
        "impactValue": "€2.4M Qualified Leads",
        "stack": [
          "Product Configurator",
          "B2B Procurement",
          "Data Calculator"
        ],
        "hudType": "none"
      },
      "hero": {
        "layout": "browser-frame",
        "backdropImage": "images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg",
        "accentColor": "#ef4444",
        "urlBar": "darkredone.de/configurator",
        "ctaLabel": "Explore Configurator Flow",
        "ctaUrl": "#configurator",
        "frames": [
          {
            "image": "images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg",
            "caption": "Architectural LED Grid & Power Configurator",
            "deviceLabel": "B2B Configurator"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "TL;DR",
          "eyebrow": "TL;DR",
          "heading": "Overview",
          "variant": "default",
          "blocks": [
            {
              "id": "dr-ov",
              "type": "paragraph",
              "text": "Dark RedOne is a premier German engineering manufacturer of massive architectural LED installations and digital stadium lighting systems built for architects, stadium lighting engineers, stage producers, and corporate procurement directors."
            },
            {
              "id": "dr-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "Role",
                  "values": [
                    "Lead Product Designer"
                  ]
                },
                {
                  "label": "Timeline",
                  "values": [
                    "4 Months (2026)"
                  ]
                },
                {
                  "label": "Client",
                  "values": [
                    "RedOne Displays GmbH",
                    "Germany"
                  ]
                },
                {
                  "label": "Skills",
                  "values": [
                    "B2B Enterprise UX",
                    "Product Configurator",
                    "Technical Data Viz",
                    "Design Tokens"
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "problem",
          "navLabel": "Problem",
          "eyebrow": "The Problem",
          "heading": "Architectural procurement teams struggled with 200-page PDF spec sheets and manual LED wattage calculations.",
          "variant": "callout-band",
          "blocks": [
            {
              "id": "dr-prob-p",
              "type": "paragraph",
              "text": "How might we empower both technical engineers and creative architects to configure stadium-scale LED walls, verify electrical load budgets, and generate bilingual CAD quote packages in minutes?"
            }
          ]
        },
        {
          "id": "field-study",
          "navLabel": "Field Study",
          "eyebrow": "Contextual Inquiries",
          "heading": "Field research across 12 German architectural firms and event production companies",
          "variant": "default",
          "blocks": [
            {
              "id": "dr-pain-cards",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "[01] PROCUREMENT",
                  "title": "Lengthy Email Quote Cycles",
                  "body": "Back-and-forth PDF revisions delayed architectural tender submissions by weeks."
                },
                {
                  "label": "[02] ENGINEERING",
                  "title": "Manual Wattage Errors",
                  "body": "Spreadsheet estimates for LED pitch and power distribution invited costly specification mistakes."
                },
                {
                  "label": "[03] VISUALIZATION",
                  "title": "Scale Blindness",
                  "body": "Teams lacked a visual reference to preview real-world architectural installation scale."
                }
              ]
            },
            {
              "id": "dr-obj",
              "type": "bullet-list",
              "title": "Platform Objectives",
              "style": "numbered",
              "items": [
                "Develop an interactive product configurator allowing architects to customize LED wall dimensions",
                "Automatically generate exportable CAD packages, electrical load budgets, and formal quote requests",
                "Support multi-lingual German and English procurement workflows"
              ]
            }
          ]
        },
        {
          "id": "configurator",
          "navLabel": "Configurator",
          "eyebrow": "The Solution",
          "heading": "Interactive 3D Configurator -> Instant Spec Generator -> Enterprise RFP Gateway",
          "variant": "default",
          "blocks": [
            {
              "id": "dr-img",
              "type": "image-showcase",
              "image": "images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg",
              "frame": "browser",
              "caption": "Real-time LED wall dimension, pixel pitch, and electrical load budget calculator."
            },
            {
              "id": "dr-split",
              "type": "split-two-col",
              "left": {
                "title": "Precision Industrial System",
                "text": "Rigorous industrial design tokens with crisp technical data grids and high-visibility load threshold indicators."
              },
              "right": {
                "title": "Visual Calculator Feedback",
                "text": "Made complex hardware tolerances accessible to both engineers and architects via immediate visual scale feedback."
              }
            }
          ]
        },
        {
          "id": "impact",
          "navLabel": "Impact",
          "eyebrow": "Enterprise Impact",
          "heading": "€2.4M qualified Q1 pipeline and 45% faster technical support",
          "variant": "default",
          "blocks": [
            {
              "id": "dr-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "€2.4M",
                  "label": "Q1 Pipeline",
                  "context": "Qualified enterprise leads generated in Q1"
                },
                {
                  "value": "-45%",
                  "label": "Support Inquiry Time",
                  "context": "Reduction in manual specification tickets"
                },
                {
                  "value": "EU-Wide",
                  "label": "Sales Standard",
                  "context": "Standardized across European sales teams"
                }
              ]
            }
          ]
        }
      ],
      "status": "published",
      "updatedAt": "2026-12-05T12:23:06.901Z",
      "revision": 1,
      "attachments": []
    }
  ]
};
  const CMS_BOOTSTRAP_SEED = {"version":"1.0.0","seedHash":"a9eb202e3fb5","updatedAt":"2026-12-05T17:18:46.025Z","index":{"version":"1.0.0","updatedAt":"2026-12-05T17:18:46.025Z","order":["supergig","wowra-ring","realistic-green","ese-agency","dark-redone"],"studies":{"supergig":{"id":"supergig","title":"SuperGIG","category":"Gig Marketplace • 3-Role Staffing","year":"2026","status":"published","updatedAt":"2026-12-05T17:18:46.021Z","revision":21},"wowra-ring":{"id":"wowra-ring","title":"Wowra Ring","category":"HealthTech • Wearable IoT","year":"2026","status":"published","updatedAt":"2026-12-05T12:23:06.846Z","revision":1},"realistic-green":{"id":"realistic-green","title":"Realistic Green","category":"EdTech • Enterprise LMS","year":"2026","status":"published","updatedAt":"2026-12-05T12:23:06.864Z","revision":1},"ese-agency":{"id":"ese-agency","title":"Ese Agency","category":"Creative Studio • Web","year":"2026","status":"published","updatedAt":"2026-12-05T12:23:06.881Z","revision":1},"dark-redone":{"id":"dark-redone","title":"Dark RedOne","category":"Enterprise B2B • Hardware Portal","year":"2026","status":"published","updatedAt":"2026-12-05T12:23:06.901Z","revision":1}}},"assets":[{"id":"ast-04a236e1f7f0","path":"images/cdn/69bd734798c067ce7bccf662_Pl.svg","filename":"69bd734798c067ce7bccf662_Pl.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":355,"width":20,"height":20,"alt":"69bd734798c067ce7bccf662 Pl","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:20.920Z","updatedAt":"2026-11-24T15:29:20.920Z","usedBy":[],"usageCount":0},{"id":"ast-ddb61889ec3d","path":"images/cdn/69bd734798c067ce7bccf667_Expertise_Img_5.jpg","filename":"69bd734798c067ce7bccf667_Expertise_Img_5.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":78138,"width":375,"height":255,"alt":"69bd734798c067ce7bccf667 Expertise Img 5","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:21.517Z","updatedAt":"2026-11-24T15:29:21.517Z","usedBy":["wowra-ring"],"usageCount":1},{"id":"ast-f8322c541550","path":"images/cdn/69bd734798c067ce7bccf66b_Group_1597884573.svg","filename":"69bd734798c067ce7bccf66b_Group_1597884573.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":22989,"width":120,"height":120,"alt":"69bd734798c067ce7bccf66b Group 1597884573","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:21.720Z","updatedAt":"2026-11-24T15:29:21.720Z","usedBy":[],"usageCount":0},{"id":"ast-81d37f66fbd6","path":"images/cdn/69bd734798c067ce7bccf67d_Aro_d.svg","filename":"69bd734798c067ce7bccf67d_Aro_d.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":2915,"width":24,"height":24,"alt":"69bd734798c067ce7bccf67d Aro d","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:22.338Z","updatedAt":"2026-11-24T15:29:22.338Z","usedBy":[],"usageCount":0},{"id":"ast-8070dc99e947","path":"images/cdn/69bd734798c067ce7bccf67e_x_Bg.jpg","filename":"69bd734798c067ce7bccf67e_x_Bg.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":3018828,"width":2880,"height":1350,"alt":"69bd734798c067ce7bccf67e x Bg","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:23.252Z","updatedAt":"2026-11-24T15:29:23.254Z","usedBy":[],"usageCount":0},{"id":"ast-46c3a6b23f8d","path":"images/cdn/69bd734798c067ce7bccf67f_Border.png","filename":"69bd734798c067ce7bccf67f_Border.png","folder":"images/cdn","kind":"image","mimeType":"image/png","size":304,"width":420,"height":10,"alt":"69bd734798c067ce7bccf67f Border","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:23.358Z","updatedAt":"2026-11-24T15:29:23.358Z","usedBy":[],"usageCount":0},{"id":"ast-f194c5988327","path":"images/cdn/69bf8d1f273121e5d57e8a84_Menue_Author.jpg","filename":"69bf8d1f273121e5d57e8a84_Menue_Author.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":4053,"width":54,"height":54,"alt":"69bf8d1f273121e5d57e8a84 Menue Author","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:23.462Z","updatedAt":"2026-11-24T15:29:23.463Z","usedBy":[],"usageCount":0},{"id":"ast-31693c1f31c7","path":"images/cdn/69c00c7f28e003e2f87c7d0b_Ico_1.svg","filename":"69c00c7f28e003e2f87c7d0b_Ico_1.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":903,"width":80,"height":80,"alt":"69c00c7f28e003e2f87c7d0b Ico 1","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:23.618Z","updatedAt":"2026-11-24T15:29:23.619Z","usedBy":[],"usageCount":0},{"id":"ast-0742a7afbc5e","path":"images/cdn/69c00c7f99dbab006142a497_Ico_3.svg","filename":"69c00c7f99dbab006142a497_Ico_3.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":5347,"width":80,"height":80,"alt":"69c00c7f99dbab006142a497 Ico 3","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:23.713Z","updatedAt":"2026-11-24T15:29:23.713Z","usedBy":[],"usageCount":0},{"id":"ast-3a52799fdab5","path":"images/cdn/69c00c85f6eb1083e1ef57ea_Ico_2.svg","filename":"69c00c85f6eb1083e1ef57ea_Ico_2.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":824,"width":80,"height":80,"alt":"69c00c85f6eb1083e1ef57ea Ico 2","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:23.867Z","updatedAt":"2026-11-24T15:29:23.867Z","usedBy":[],"usageCount":0},{"id":"ast-0f365d53d1af","path":"images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5-p-1080.jpg","filename":"69c01cb2ee5bc0f674a7adbb_Work_5-p-1080.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":99809,"width":1080,"height":712,"alt":"69c01cb2ee5bc0f674a7adbb Work 5 p 1080","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:31.201Z","updatedAt":"2026-11-24T15:29:31.202Z","usedBy":[],"usageCount":0},{"id":"ast-c05f29dc6a57","path":"images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5-p-1600.jpg","filename":"69c01cb2ee5bc0f674a7adbb_Work_5-p-1600.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":181896,"width":1600,"height":1055,"alt":"69c01cb2ee5bc0f674a7adbb Work 5 p 1600","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:31.412Z","updatedAt":"2026-11-24T15:29:31.412Z","usedBy":[],"usageCount":0},{"id":"ast-d74a09738238","path":"images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5-p-500.jpg","filename":"69c01cb2ee5bc0f674a7adbb_Work_5-p-500.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":24383,"width":500,"height":330,"alt":"69c01cb2ee5bc0f674a7adbb Work 5 p 500","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:32.053Z","updatedAt":"2026-11-24T15:29:32.054Z","usedBy":[],"usageCount":0},{"id":"ast-daa55c2849b6","path":"images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5-p-800.jpg","filename":"69c01cb2ee5bc0f674a7adbb_Work_5-p-800.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":59342,"width":800,"height":527,"alt":"69c01cb2ee5bc0f674a7adbb Work 5 p 800","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:32.207Z","updatedAt":"2026-11-24T15:29:32.207Z","usedBy":[],"usageCount":0},{"id":"ast-d9d74e67f201","path":"images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg","filename":"69c01cb2ee5bc0f674a7adbb_Work_5.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":1086473,"width":1760,"height":1160,"alt":"69c01cb2ee5bc0f674a7adbb Work 5","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:32.670Z","updatedAt":"2026-11-24T15:29:32.671Z","usedBy":["dark-redone"],"usageCount":1},{"id":"ast-817ff2a47654","path":"images/cdn/69c0210857a69405e891472b_Work_4-p-1080.jpg","filename":"69c0210857a69405e891472b_Work_4-p-1080.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":48757,"width":1080,"height":712,"alt":"69c0210857a69405e891472b Work 4 p 1080","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:33.157Z","updatedAt":"2026-11-24T15:29:33.158Z","usedBy":[],"usageCount":0},{"id":"ast-61ca4e6ac1b4","path":"images/cdn/69c0210857a69405e891472b_Work_4-p-1600.jpg","filename":"69c0210857a69405e891472b_Work_4-p-1600.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":90524,"width":1600,"height":1055,"alt":"69c0210857a69405e891472b Work 4 p 1600","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:33.282Z","updatedAt":"2026-11-24T15:29:33.283Z","usedBy":[],"usageCount":0},{"id":"ast-108df43b219a","path":"images/cdn/69c0210857a69405e891472b_Work_4-p-500.jpg","filename":"69c0210857a69405e891472b_Work_4-p-500.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":13203,"width":500,"height":330,"alt":"69c0210857a69405e891472b Work 4 p 500","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:33.794Z","updatedAt":"2026-11-24T15:29:33.794Z","usedBy":[],"usageCount":0},{"id":"ast-335e237cdb7f","path":"images/cdn/69c0210857a69405e891472b_Work_4-p-800.jpg","filename":"69c0210857a69405e891472b_Work_4-p-800.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":29433,"width":800,"height":527,"alt":"69c0210857a69405e891472b Work 4 p 800","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:34.128Z","updatedAt":"2026-11-24T15:29:34.129Z","usedBy":[],"usageCount":0},{"id":"ast-84a65db13eff","path":"images/cdn/69c0210857a69405e891472b_Work_4.jpg","filename":"69c0210857a69405e891472b_Work_4.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":723403,"width":1760,"height":1160,"alt":"69c0210857a69405e891472b Work 4","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:34.386Z","updatedAt":"2026-11-24T15:29:34.387Z","usedBy":["ese-agency"],"usageCount":1},{"id":"ast-49be82a108cd","path":"images/cdn/69c38391264106c67f216d92_Services_2-p-500.jpg","filename":"69c38391264106c67f216d92_Services_2-p-500.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":26307,"width":500,"height":340,"alt":"69c38391264106c67f216d92 Services 2 p 500","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:24.357Z","updatedAt":"2026-11-24T15:29:24.358Z","usedBy":[],"usageCount":0},{"id":"ast-10234d3110eb","path":"images/cdn/69c38391264106c67f216d92_Services_2-p-800.jpg","filename":"69c38391264106c67f216d92_Services_2-p-800.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":53804,"width":800,"height":544,"alt":"69c38391264106c67f216d92 Services 2 p 800","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:25.080Z","updatedAt":"2026-11-24T15:29:25.080Z","usedBy":[],"usageCount":0},{"id":"ast-3c0b9ded6f02","path":"images/cdn/69c38391264106c67f216d92_Services_2.jpg","filename":"69c38391264106c67f216d92_Services_2.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":300429,"width":1000,"height":680,"alt":"69c38391264106c67f216d92 Services 2","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:25.733Z","updatedAt":"2026-11-24T15:29:25.733Z","usedBy":["wowra-ring"],"usageCount":1},{"id":"ast-cab82b9927cd","path":"images/cdn/69c383913b738fa3d035a294_Services_3-p-500.jpg","filename":"69c383913b738fa3d035a294_Services_3-p-500.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":22726,"width":500,"height":340,"alt":"69c383913b738fa3d035a294 Services 3 p 500","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:26.268Z","updatedAt":"2026-11-24T15:29:26.268Z","usedBy":[],"usageCount":0},{"id":"ast-a5f730774888","path":"images/cdn/69c383913b738fa3d035a294_Services_3-p-800.jpg","filename":"69c383913b738fa3d035a294_Services_3-p-800.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":47262,"width":800,"height":544,"alt":"69c383913b738fa3d035a294 Services 3 p 800","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:26.787Z","updatedAt":"2026-11-24T15:29:26.788Z","usedBy":[],"usageCount":0},{"id":"ast-1c39ff198748","path":"images/cdn/69c383913b738fa3d035a294_Services_3.jpg","filename":"69c383913b738fa3d035a294_Services_3.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":339133,"width":1000,"height":680,"alt":"69c383913b738fa3d035a294 Services 3","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:27.579Z","updatedAt":"2026-11-24T15:29:27.580Z","usedBy":["ese-agency"],"usageCount":1},{"id":"ast-87ed724550dd","path":"images/cdn/69c38392274fd9935823338b_Services_1-p-500.jpg","filename":"69c38392274fd9935823338b_Services_1-p-500.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":24416,"width":500,"height":340,"alt":"69c38392274fd9935823338b Services 1 p 500","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:28.092Z","updatedAt":"2026-11-24T15:29:28.092Z","usedBy":[],"usageCount":0},{"id":"ast-8aa64e5934d6","path":"images/cdn/69c38392274fd9935823338b_Services_1-p-800.jpg","filename":"69c38392274fd9935823338b_Services_1-p-800.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":51172,"width":800,"height":544,"alt":"69c38392274fd9935823338b Services 1 p 800","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:28.677Z","updatedAt":"2026-11-24T15:29:28.677Z","usedBy":[],"usageCount":0},{"id":"ast-c728732c20b4","path":"images/cdn/69c38392274fd9935823338b_Services_1.jpg","filename":"69c38392274fd9935823338b_Services_1.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":435502,"width":1000,"height":680,"alt":"69c38392274fd9935823338b Services 1","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:29.476Z","updatedAt":"2026-11-24T15:29:29.476Z","usedBy":[],"usageCount":0},{"id":"ast-5c9269909e8e","path":"images/cdn/69c76dc529e24dc02fb53b4b_Icon_6.svg","filename":"69c76dc529e24dc02fb53b4b_Icon_6.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":22644,"width":60,"height":60,"alt":"69c76dc529e24dc02fb53b4b Icon 6","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:29.629Z","updatedAt":"2026-11-24T15:29:29.629Z","usedBy":[],"usageCount":0},{"id":"ast-9c73b794360b","path":"images/cdn/69c76dc59997305a139881f4_Icon_5.svg","filename":"69c76dc59997305a139881f4_Icon_5.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":8112,"width":59,"height":60,"alt":"69c76dc59997305a139881f4 Icon 5","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:29.805Z","updatedAt":"2026-11-24T15:29:29.805Z","usedBy":[],"usageCount":0},{"id":"ast-64829cff4a6f","path":"images/cdn/69c76dc5b1861e43352ae353_Icon_7.svg","filename":"69c76dc5b1861e43352ae353_Icon_7.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":19072,"width":60,"height":60,"alt":"69c76dc5b1861e43352ae353 Icon 7","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:30.579Z","updatedAt":"2026-11-24T15:29:30.580Z","usedBy":[],"usageCount":0},{"id":"ast-4cc4c91d892a","path":"images/cdn/69c76eb56ccd84651b1805a3_Icon_8.svg","filename":"69c76eb56ccd84651b1805a3_Icon_8.svg","folder":"images/cdn","kind":"image","mimeType":"image/svg+xml","size":13517,"width":60,"height":60,"alt":"69c76eb56ccd84651b1805a3 Icon 8","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:30.755Z","updatedAt":"2026-11-24T15:29:30.755Z","usedBy":[],"usageCount":0},{"id":"ast-29190cbc2604","path":"images/cdn/69c76fe56a27450e9081c899_Work_3-p-500.jpg","filename":"69c76fe56a27450e9081c899_Work_3-p-500.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":23974,"width":500,"height":500,"alt":"69c76fe56a27450e9081c899 Work 3 p 500","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:35.358Z","updatedAt":"2026-11-24T15:29:35.358Z","usedBy":[],"usageCount":0},{"id":"ast-92ad7137ddb8","path":"images/cdn/69c76fe56a27450e9081c899_Work_3-p-800.jpg","filename":"69c76fe56a27450e9081c899_Work_3-p-800.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":55328,"width":800,"height":800,"alt":"69c76fe56a27450e9081c899 Work 3 p 800","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:35.464Z","updatedAt":"2026-11-24T15:29:35.466Z","usedBy":[],"usageCount":0},{"id":"ast-24fe0409b5b6","path":"images/cdn/69c76fe56a27450e9081c899_Work_3.jpg","filename":"69c76fe56a27450e9081c899_Work_3.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":309647,"width":870,"height":870,"alt":"69c76fe56a27450e9081c899 Work 3","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:35.651Z","updatedAt":"2026-11-24T15:29:35.651Z","usedBy":["realistic-green"],"usageCount":1},{"id":"ast-dd10bef5f910","path":"images/cdn/69c770d5c2abd7bc03bd4690_Work_1-p-500.jpg","filename":"69c770d5c2abd7bc03bd4690_Work_1-p-500.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":33042,"width":500,"height":500,"alt":"69c770d5c2abd7bc03bd4690 Work 1 p 500","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:36.268Z","updatedAt":"2026-11-24T15:29:36.269Z","usedBy":[],"usageCount":0},{"id":"ast-3ae69ddb34cb","path":"images/cdn/69c770d5c2abd7bc03bd4690_Work_1-p-800.jpg","filename":"69c770d5c2abd7bc03bd4690_Work_1-p-800.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":69177,"width":800,"height":800,"alt":"69c770d5c2abd7bc03bd4690 Work 1 p 800","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:36.409Z","updatedAt":"2026-11-24T15:29:36.409Z","usedBy":[],"usageCount":0},{"id":"ast-212b33652bb3","path":"images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg","filename":"69c770d5c2abd7bc03bd4690_Work_1.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":330093,"width":870,"height":870,"alt":"69c770d5c2abd7bc03bd4690 Work 1","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:36.538Z","updatedAt":"2026-11-24T15:29:36.538Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-28df5b135dd6","path":"images/cdn/69c77127995ee9fc116ac7df_Work_2-p-500.jpg","filename":"69c77127995ee9fc116ac7df_Work_2-p-500.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":37983,"width":500,"height":500,"alt":"69c77127995ee9fc116ac7df Work 2 p 500","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:37.026Z","updatedAt":"2026-11-24T15:29:37.026Z","usedBy":[],"usageCount":0},{"id":"ast-dc3281ed1dd4","path":"images/cdn/69c77127995ee9fc116ac7df_Work_2-p-800.jpg","filename":"69c77127995ee9fc116ac7df_Work_2-p-800.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":80478,"width":800,"height":800,"alt":"69c77127995ee9fc116ac7df Work 2 p 800","tags":[],"isResponsiveVariant":true,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:37.205Z","updatedAt":"2026-11-24T15:29:37.205Z","usedBy":[],"usageCount":0},{"id":"ast-2c3c82447c85","path":"images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg","filename":"69c77127995ee9fc116ac7df_Work_2.jpg","folder":"images/cdn","kind":"image","mimeType":"image/jpeg","size":505461,"width":870,"height":870,"alt":"69c77127995ee9fc116ac7df Work 2","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-24T15:29:37.349Z","updatedAt":"2026-11-24T15:29:37.350Z","usedBy":["wowra-ring"],"usageCount":1},{"id":"ast-2d91ad6e94a8","path":"images/hero-bg.jpg","filename":"hero-bg.jpg","folder":"images","kind":"image","mimeType":"image/jpeg","size":61033,"width":1024,"height":571,"alt":"hero bg","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-18T06:45:32.656Z","updatedAt":"2026-08-02T18:33:32.000Z","usedBy":[],"usageCount":0},{"id":"ast-18e3a18ead95","path":"images/life/beyond-screens.jpg","filename":"beyond-screens.jpg","folder":"images/life","kind":"image","mimeType":"image/jpeg","size":258602,"width":1024,"height":670,"alt":"beyond screens","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-28T14:32:48.938Z","updatedAt":"2026-11-28T14:29:58.735Z","usedBy":[],"usageCount":0},{"id":"ast-5e792352283a","path":"images/life/camera.jpg","filename":"camera.jpg","folder":"images/life","kind":"image","mimeType":"image/jpeg","size":758313,"width":1024,"height":1024,"alt":"camera","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T20:21:49.915Z","updatedAt":"2026-11-27T20:20:16.616Z","usedBy":[],"usageCount":0},{"id":"ast-080405081bba","path":"images/life/crochet.jpg","filename":"crochet.jpg","folder":"images/life","kind":"image","mimeType":"image/jpeg","size":1161657,"width":1024,"height":1024,"alt":"crochet","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T20:21:49.954Z","updatedAt":"2026-11-27T20:20:19.585Z","usedBy":[],"usageCount":0},{"id":"ast-b4a0bbc1bc5b","path":"images/life/friends-cozy.jpg","filename":"friends-cozy.jpg","folder":"images/life","kind":"image","mimeType":"image/jpeg","size":804863,"width":896,"height":1200,"alt":"friends cozy","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T20:21:49.961Z","updatedAt":"2026-11-27T20:20:30.029Z","usedBy":[],"usageCount":0},{"id":"ast-55d7c6456432","path":"images/life/mountains-1.jpg","filename":"mountains-1.jpg","folder":"images/life","kind":"image","mimeType":"image/jpeg","size":726097,"width":1200,"height":896,"alt":"mountains 1","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T20:21:49.948Z","updatedAt":"2026-11-27T20:20:24.822Z","usedBy":[],"usageCount":0},{"id":"ast-039bce24334f","path":"images/life/mountains-2.jpg","filename":"mountains-2.jpg","folder":"images/life","kind":"image","mimeType":"image/jpeg","size":1128107,"width":1200,"height":896,"alt":"mountains 2","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T20:21:49.941Z","updatedAt":"2026-11-27T20:21:00.372Z","usedBy":[],"usageCount":0},{"id":"ast-b56119555a02","path":"images/life/sketchbook.jpg","filename":"sketchbook.jpg","folder":"images/life","kind":"image","mimeType":"image/jpeg","size":918321,"width":1200,"height":896,"alt":"sketchbook","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T20:21:49.928Z","updatedAt":"2026-11-27T20:20:18.438Z","usedBy":[],"usageCount":0},{"id":"ast-0c49881b27b6","path":"images/life/travel-1.jpg","filename":"travel-1.jpg","folder":"images/life","kind":"image","mimeType":"image/jpeg","size":1119557,"width":1024,"height":1024,"alt":"travel 1","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T20:21:49.935Z","updatedAt":"2026-11-27T20:20:21.384Z","usedBy":[],"usageCount":0},{"id":"ast-6354c4496693","path":"images/life/travel-2.jpg","filename":"travel-2.jpg","folder":"images/life","kind":"image","mimeType":"image/jpeg","size":923727,"width":1024,"height":1024,"alt":"travel 2","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T20:21:49.923Z","updatedAt":"2026-11-27T20:20:35.990Z","usedBy":[],"usageCount":0},{"id":"ast-c09383f3c405","path":"images/logos/biarmor.svg","filename":"biarmor.svg","folder":"images/logos","kind":"image","mimeType":"image/svg+xml","size":2945,"width":123,"height":24,"alt":"biarmor","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T19:46:09.360Z","updatedAt":"2026-11-27T19:46:09.360Z","usedBy":[],"usageCount":0},{"id":"ast-95b418064db3","path":"images/logos/cryptorock.svg","filename":"cryptorock.svg","folder":"images/logos","kind":"image","mimeType":"image/svg+xml","size":4685,"width":136,"height":24,"alt":"cryptorock","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T19:46:09.377Z","updatedAt":"2026-11-27T19:46:09.377Z","usedBy":[],"usageCount":0},{"id":"ast-8ec5bcd35261","path":"images/logos/eminent.svg","filename":"eminent.svg","folder":"images/logos","kind":"image","mimeType":"image/svg+xml","size":2600,"width":108,"height":24,"alt":"eminent","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T19:46:09.373Z","updatedAt":"2026-11-27T19:46:09.373Z","usedBy":[],"usageCount":0},{"id":"ast-440a06baee45","path":"images/logos/epicminds.svg","filename":"epicminds.svg","folder":"images/logos","kind":"image","mimeType":"image/svg+xml","size":4065,"width":130,"height":24,"alt":"epicminds","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T19:46:09.371Z","updatedAt":"2026-11-27T19:46:09.371Z","usedBy":[],"usageCount":0},{"id":"ast-59515a928255","path":"images/logos/hyperfin.svg","filename":"hyperfin.svg","folder":"images/logos","kind":"image","mimeType":"image/svg+xml","size":3070,"width":109,"height":24,"alt":"hyperfin","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T19:46:09.367Z","updatedAt":"2026-11-27T19:46:09.367Z","usedBy":[],"usageCount":0},{"id":"ast-28405a973355","path":"images/logos/iit-roorkee.svg","filename":"iit-roorkee.svg","folder":"images/logos","kind":"image","mimeType":"image/svg+xml","size":3548,"width":130,"height":24,"alt":"iit roorkee","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T19:46:09.374Z","updatedAt":"2026-11-27T19:46:09.374Z","usedBy":[],"usageCount":0},{"id":"ast-1a6fb8dbec94","path":"images/logos/internify.svg","filename":"internify.svg","folder":"images/logos","kind":"image","mimeType":"image/svg+xml","size":3109,"width":105,"height":24,"alt":"internify","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-11-27T19:46:09.369Z","updatedAt":"2026-11-27T19:46:09.370Z","usedBy":[],"usageCount":0},{"id":"ast-d7f198d3e5f9","path":"images/logos/supergig.svg","filename":"supergig.svg","folder":"images/logos","kind":"image","mimeType":"image/svg+xml","size":622,"width":118,"height":24,"alt":"supergig","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:30:39.143Z","updatedAt":"2026-12-02T16:30:39.144Z","usedBy":[],"usageCount":0},{"id":"ast-3a0eedef84c7","path":"images/supergig/decision-after-v2.png","filename":"decision-after-v2.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":52593,"width":1160,"height":400,"alt":"decision after v2","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.620Z","updatedAt":"2026-12-02T16:22:47.633Z","usedBy":[],"usageCount":0},{"id":"ast-d492cdefee6c","path":"images/supergig/decision-before-live.png","filename":"decision-before-live.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":52324,"width":1160,"height":400,"alt":"decision before live","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.594Z","updatedAt":"2026-12-02T16:22:47.606Z","usedBy":[],"usageCount":0},{"id":"ast-7afddb8c9d5f","path":"images/supergig/design-system-colors.png","filename":"design-system-colors.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":42450,"width":1168,"height":470,"alt":"design system colors","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.539Z","updatedAt":"2026-12-02T16:22:47.554Z","usedBy":[],"usageCount":0},{"id":"ast-a6c9b03b8ab9","path":"images/supergig/design-system-typography.png","filename":"design-system-typography.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":53259,"width":1160,"height":370,"alt":"design system typography","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.568Z","updatedAt":"2026-12-02T16:22:47.579Z","usedBy":[],"usageCount":0},{"id":"ast-38f6d26b28e3","path":"images/supergig/edge-04-copy-bug.png","filename":"edge-04-copy-bug.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":49770,"width":370,"height":444,"alt":"edge 04 copy bug","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.648Z","updatedAt":"2026-12-02T16:23:55.569Z","usedBy":[],"usageCount":0},{"id":"ast-d38066abc310","path":"images/supergig/edge-05-404.png","filename":"edge-05-404.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":102357,"width":716,"height":1506,"alt":"edge 05 404","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.197Z","updatedAt":"2026-12-02T13:46:42.323Z","usedBy":[],"usageCount":0},{"id":"ast-b963e0f54d75","path":"images/supergig/edge-13-empty-submissions.png","filename":"edge-13-empty-submissions.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":166498,"width":718,"height":1506,"alt":"edge 13 empty submissions","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.276Z","updatedAt":"2026-12-02T13:47:25.775Z","usedBy":[],"usageCount":0},{"id":"ast-d6759ef1f893","path":"images/supergig/edge-15-profile-43.png","filename":"edge-15-profile-43.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":211518,"width":718,"height":1506,"alt":"edge 15 profile 43","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.220Z","updatedAt":"2026-12-02T13:49:19.993Z","usedBy":[],"usageCount":0},{"id":"ast-dd193360a9c2","path":"images/supergig/edge-16-kyc-boundary.png","filename":"edge-16-kyc-boundary.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":188258,"width":716,"height":1506,"alt":"edge 16 kyc boundary","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.200Z","updatedAt":"2026-12-02T13:49:56.685Z","usedBy":[],"usageCount":0},{"id":"ast-611433e41559","path":"images/supergig/edge-22-empty-ledger.png","filename":"edge-22-empty-ledger.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":133284,"width":718,"height":1506,"alt":"edge 22 empty ledger","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.285Z","updatedAt":"2026-12-02T13:50:30.908Z","usedBy":[],"usageCount":0},{"id":"ast-2cf6590e9293","path":"images/supergig/hero-admin-dashboard.png","filename":"hero-admin-dashboard.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":74145,"width":352,"height":716,"alt":"hero admin dashboard","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.209Z","updatedAt":"2026-12-02T13:08:22.095Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-c05e529bab12","path":"images/supergig/hero-creator-dashboard.png","filename":"hero-creator-dashboard.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":85233,"width":352,"height":716,"alt":"hero creator dashboard","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.194Z","updatedAt":"2026-12-02T13:13:41.634Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-0c7df9e5abb9","path":"images/supergig/hero-overview.png","filename":"hero-overview.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":371144,"width":1440,"height":832,"alt":"hero overview","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.377Z","updatedAt":"2026-12-02T16:22:47.427Z","usedBy":[],"usageCount":0},{"id":"ast-2a52c6237d9a","path":"images/supergig/hero-seeker-dashboard.png","filename":"hero-seeker-dashboard.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":88750,"width":352,"height":716,"alt":"hero seeker dashboard","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.279Z","updatedAt":"2026-12-02T13:13:12.950Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-3982a885d93b","path":"images/supergig/ia-diagram.png","filename":"ia-diagram.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":80601,"width":1070,"height":372,"alt":"ia diagram","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.235Z","updatedAt":"2026-12-02T12:39:04.727Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-606f95ac7c2b","path":"images/supergig/prototype-proration-backfill.png","filename":"prototype-proration-backfill.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":122956,"width":2300,"height":830,"alt":"prototype proration backfill","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.473Z","updatedAt":"2026-12-02T16:22:47.522Z","usedBy":[],"usageCount":0},{"id":"ast-a61eb78c90f1","path":"images/supergig/responsive-desktop-admin.png","filename":"responsive-desktop-admin.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":39280,"width":548,"height":380,"alt":"responsive desktop admin","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.273Z","updatedAt":"2026-12-02T12:35:13.435Z","usedBy":[],"usageCount":0},{"id":"ast-832bf6172861","path":"images/supergig/responsive-desktop-landing.png","filename":"responsive-desktop-landing.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":49276,"width":548,"height":380,"alt":"responsive desktop landing","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.237Z","updatedAt":"2026-12-02T12:57:13.492Z","usedBy":[],"usageCount":0},{"id":"ast-3ba0beebf9b8","path":"images/supergig/ui-01-landing.png","filename":"ui-01-landing.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":178371,"width":534,"height":1106,"alt":"ui 01 landing","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.242Z","updatedAt":"2026-12-02T13:18:44.061Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-06438b7672dc","path":"images/supergig/ui-02-public-feed.png","filename":"ui-02-public-feed.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":165735,"width":532,"height":1106,"alt":"ui 02 public feed","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.189Z","updatedAt":"2026-12-02T13:22:13.916Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-9763fe6447db","path":"images/supergig/ui-03-signin.png","filename":"ui-03-signin.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":149795,"width":534,"height":1106,"alt":"ui 03 signin","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.215Z","updatedAt":"2026-12-02T13:22:41.818Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-685c4ba6f9d5","path":"images/supergig/ui-04-role-picker.png","filename":"ui-04-role-picker.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":147183,"width":532,"height":1106,"alt":"ui 04 role picker","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.270Z","updatedAt":"2026-12-02T13:23:14.340Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-3b027c8dd37e","path":"images/supergig/ui-05-core-profile.png","filename":"ui-05-core-profile.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":207013,"width":718,"height":1506,"alt":"ui 05 core profile","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.262Z","updatedAt":"2026-12-02T13:24:12.921Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-9d41702abf39","path":"images/supergig/ui-06-male-feed.png","filename":"ui-06-male-feed.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":213697,"width":716,"height":1506,"alt":"ui 06 male feed","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.206Z","updatedAt":"2026-12-02T13:25:05.988Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-c2dceed8b269","path":"images/supergig/ui-07-female-feed.png","filename":"ui-07-female-feed.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":267762,"width":718,"height":1508,"alt":"ui 07 female feed","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.247Z","updatedAt":"2026-12-02T13:25:34.165Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-a0288f3d5088","path":"images/supergig/ui-08-gig-detail.png","filename":"ui-08-gig-detail.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":218481,"width":718,"height":1506,"alt":"ui 08 gig detail","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.250Z","updatedAt":"2026-12-02T13:27:28.172Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-30686f132ca2","path":"images/supergig/ui-09-rate-negotiate.png","filename":"ui-09-rate-negotiate.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":215464,"width":716,"height":1506,"alt":"ui 09 rate negotiate","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.185Z","updatedAt":"2026-12-02T13:27:55.413Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-a0837de55d23","path":"images/supergig/ui-10-seeker-payouts.png","filename":"ui-10-seeker-payouts.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":269099,"width":718,"height":1506,"alt":"ui 10 seeker payouts","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.283Z","updatedAt":"2026-12-02T13:28:25.431Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-edd889601f8b","path":"images/supergig/ui-11-creator-dashboard.png","filename":"ui-11-creator-dashboard.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":150677,"width":534,"height":1106,"alt":"ui 11 creator dashboard","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.226Z","updatedAt":"2026-12-02T13:28:27.855Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-32f8b44d25c0","path":"images/supergig/ui-12-creator-jobs.png","filename":"ui-12-creator-jobs.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":152845,"width":532,"height":1106,"alt":"ui 12 creator jobs","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.232Z","updatedAt":"2026-12-02T13:30:48.259Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-7b07f199d1ae","path":"images/supergig/ui-13-creator-post-job.png","filename":"ui-13-creator-post-job.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":126739,"width":534,"height":1106,"alt":"ui 13 creator post job","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.229Z","updatedAt":"2026-12-02T13:29:39.129Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-a1a7fa2de201","path":"images/supergig/ui-14-creator-candidates.png","filename":"ui-14-creator-candidates.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":95900,"width":532,"height":1106,"alt":"ui 14 creator candidates","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.223Z","updatedAt":"2026-12-02T13:32:41.828Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-4bc8d877b655","path":"images/supergig/ui-15-admin-queue.png","filename":"ui-15-admin-queue.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":160781,"width":532,"height":1108,"alt":"ui 15 admin queue","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.218Z","updatedAt":"2026-12-02T13:33:46.749Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-0bc65704f0c3","path":"images/supergig/ui-16-admin-reject.png","filename":"ui-16-admin-reject.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":118619,"width":534,"height":1108,"alt":"ui 16 admin reject","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.258Z","updatedAt":"2026-12-02T13:34:25.887Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-28f77b3f77bf","path":"images/supergig/ui-17-admin-users.png","filename":"ui-17-admin-users.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":161911,"width":532,"height":1108,"alt":"ui 17 admin users","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.244Z","updatedAt":"2026-12-02T13:34:58.990Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-4757a1a52253","path":"images/supergig/ui-18-admin-ledger.png","filename":"ui-18-admin-ledger.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":181289,"width":532,"height":1108,"alt":"ui 18 admin ledger","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.255Z","updatedAt":"2026-12-02T13:42:50.556Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-a56a03b7f78a","path":"images/supergig/wf-a-card-tags.png","filename":"wf-a-card-tags.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":25006,"width":506,"height":278,"alt":"wf a card tags","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.266Z","updatedAt":"2026-12-02T12:42:37.339Z","usedBy":[],"usageCount":0},{"id":"ast-f6f9f2878c25","path":"images/supergig/wf-application-tracking.jpg","filename":"wf-application-tracking.jpg","folder":"images/supergig","kind":"image","mimeType":"image/jpeg","size":112338,"width":1024,"height":601,"alt":"wf application tracking","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-04T20:30:15.577Z","updatedAt":"2026-12-04T20:27:56.600Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-5ca35c2e5e85","path":"images/supergig/wf-b-4step-wizard.png","filename":"wf-b-4step-wizard.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":22347,"width":506,"height":278,"alt":"wf b 4step wizard","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.193Z","updatedAt":"2026-12-02T12:32:10.352Z","usedBy":[],"usageCount":0},{"id":"ast-8820900e9fb9","path":"images/supergig/wf-c-admin-split.png","filename":"wf-c-admin-split.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":22895,"width":506,"height":278,"alt":"wf c admin split","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.203Z","updatedAt":"2026-12-02T12:47:28.104Z","usedBy":[],"usageCount":0},{"id":"ast-d7ef690cc284","path":"images/supergig/wf-d-partial-backfill.png","filename":"wf-d-partial-backfill.png","folder":"images/supergig","kind":"image","mimeType":"image/png","size":34751,"width":506,"height":278,"alt":"wf d partial backfill","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-02T16:22:47.213Z","updatedAt":"2026-12-02T12:51:48.029Z","usedBy":[],"usageCount":0},{"id":"ast-522a86af23a9","path":"images/supergig/wf-gig-browsing-details.jpg","filename":"wf-gig-browsing-details.jpg","folder":"images/supergig","kind":"image","mimeType":"image/jpeg","size":110189,"width":1024,"height":519,"alt":"wf gig browsing details","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-04T20:30:15.575Z","updatedAt":"2026-12-04T20:27:56.602Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-3760e9d4a0d8","path":"images/supergig/wf-home-discovery.jpg","filename":"wf-home-discovery.jpg","folder":"images/supergig","kind":"image","mimeType":"image/jpeg","size":70172,"width":1024,"height":390,"alt":"wf home discovery","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-04T20:30:15.574Z","updatedAt":"2026-12-04T20:27:56.604Z","usedBy":["supergig"],"usageCount":1},{"id":"ast-97d25527af3c","path":"images/supergig/wf-job-card-evolution.jpg","filename":"wf-job-card-evolution.jpg","folder":"images/supergig","kind":"image","mimeType":"image/jpeg","size":49921,"width":1024,"height":321,"alt":"wf job card evolution","tags":[],"isResponsiveVariant":false,"uploaded":false,"existsOnDisk":true,"createdAt":"2026-12-04T20:30:15.571Z","updatedAt":"2026-12-04T20:27:56.598Z","usedBy":["supergig"],"usageCount":1}],"missingReferences":[]};

  /* =========================================================================
     LAYERS 02-05: ISOLATED SELF-CONTAINED SECTION CONTROLLERS
     ========================================================================= */
  // [HEADER / NAVIGATION] Site Header & Global Controls
  const Section_header = (() => {
/* [SECTION: header | HEADER / NAVIGATION] Self-Contained Controller */
const meta = {
  id: 'header',
  anchor: 'navbar',
  layerId: 'layer-02-navigation',
  title: 'Site Header & Global Controls',
  label: 'HEADER / NAVIGATION'
};
function mount(headerEl, ctx) {
  if (!headerEl) return;

  const trigger = headerEl.querySelector('#mobile-menu-trigger');
  const menu = headerEl.querySelector('#nav-menu');
  const links = headerEl.querySelectorAll('.nav-anchor');

  const onScroll = () => {
    headerEl.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function openMenu() {
    trigger.setAttribute('aria-expanded', 'true');
    trigger.classList.add('active');
    menu.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.classList.remove('active');
    menu.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (trigger && menu) {
    trigger.addEventListener('click', () => {
      const isExp = trigger.getAttribute('aria-expanded') === 'true';
      if (isExp) closeMenu(); else openMenu();
      ctx.audio?.click();
    });

    links.forEach((l) => l.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('active')) {
        closeMenu();
        trigger.focus();
      }
    });
  }

  // Adaptive ScrollSpy automatically tracks whichever sections are mounted in <main> plus footer contact
  const pageSections = document.querySelectorAll('main section[id], #footer-contact');
  if ('IntersectionObserver' in window && pageSections.length > 0) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          links.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    pageSections.forEach((s) => spy.observe(s));
  }

  ctx.registerSection(meta, headerEl, () => window.removeEventListener('scroll', onScroll));
}
return { meta, mount };
})();

  // [01 / HERO & AVAILABILITY] Hero & Positioning
  const Section_hero = (() => {
/* [SECTION: hero | 01 / HERO & AVAILABILITY] Self-Contained Controller */
const meta = {
  id: 'hero',
  anchor: 'hero',
  layerId: 'layer-03-content',
  title: 'Hero & Positioning',
  label: '01 / HERO & AVAILABILITY'
};

/**
 * Mounts an InfiniteSlider loop mirroring the React/Motion InfiniteSlider spec:
 * - Renders two identical half-tracks ({children}{children})
 * - Measures live size + gap via ResizeObserver
 * - Supports horizontal/vertical direction, reverse direction, and smooth hover duration transitions
 */
function mountInfiniteSlider(sliderEl) {
  const track = sliderEl.querySelector('[data-marquee-track]');
  if (!track) return () => {};

  const defaultGap = Number(sliderEl.getAttribute('data-gap')) || 42;
  const duration = Math.max(1, Number(sliderEl.getAttribute('data-duration')) || 80);
  const durationOnHoverAttr = sliderEl.getAttribute('data-duration-hover');
  const durationOnHover = durationOnHoverAttr ? Math.max(1, Number(durationOnHoverAttr)) : null;
  const direction = sliderEl.getAttribute('data-direction') === 'vertical' ? 'vertical' : 'horizontal';
  const reverse = sliderEl.getAttribute('data-reverse') === 'true';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Ensure the track contains {children}{children} by duplicating initial set once
  if (!track.dataset.cloned) {
    const initialItems = Array.from(track.children);
    const fragment = document.createDocumentFragment();
    initialItems.forEach((node) => {
      const clone = node.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      if (clone.tagName === 'IMG') clone.setAttribute('alt', '');
      clone.setAttribute('data-marquee-clone', 'true');
      fragment.appendChild(clone);
    });
    track.appendChild(fragment);
    track.dataset.cloned = 'true';
  }

  let halfSize = 0;
  let translation = 0;
  let initialized = false;
  let currentDuration = duration;
  let targetDuration = duration;
  let rafId = null;
  let lastTimestamp = null;

  function getLiveGap() {
    const style = window.getComputedStyle(track);
    const raw = direction === 'horizontal' ? (style.columnGap || style.gap) : (style.rowGap || style.gap);
    const parsed = parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : defaultGap;
  }

  function measure() {
    const prevHalf = halfSize;
    const rect = track.getBoundingClientRect();
    const rawSize = direction === 'horizontal' ? rect.width : rect.height;
    if (rawSize <= 0) return;

    const gap = getLiveGap();
    const contentSize = rawSize + gap;
    const nextHalf = contentSize / 2;
    if (nextHalf <= 0) return;

    if (!initialized) {
      translation = reverse ? -nextHalf : 0;
      initialized = true;
    } else if (prevHalf > 0) {
      // Preserve relative phase across responsive resize
      translation = (translation / prevHalf) * nextHalf;
    }

    halfSize = nextHalf;
    applyTransform();
  }

  function applyTransform() {
    if (direction === 'horizontal') {
      track.style.transform = `translate3d(${translation.toFixed(3)}px, 0, 0)`;
    } else {
      track.style.transform = `translate3d(0, ${translation.toFixed(3)}px, 0)`;
    }
  }

  function tick(timestamp) {
    if (reducedMotionQuery.matches) {
      rafId = null;
      lastTimestamp = null;
      track.style.transform = '';
      return;
    }

    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
    }
    const dt = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;

    if (halfSize > 0 && dt > 0) {
      // Smoothly interpolate duration toward targetDuration on hover enter/leave
      const easeRate = 1 - Math.exp(-dt * 8);
      currentDuration += (targetDuration - currentDuration) * easeRate;

      const velocity = halfSize / Math.max(0.5, currentDuration);
      const delta = (reverse ? 1 : -1) * velocity * dt;
      translation += delta;

      if (reverse) {
        while (translation >= 0) translation -= halfSize;
        while (translation < -halfSize) translation += halfSize;
      } else {
        while (translation <= -halfSize) translation += halfSize;
        while (translation > 0) translation -= halfSize;
      }

      applyTransform();
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (reducedMotionQuery.matches) {
      track.style.transform = '';
      return;
    }
    if (rafId === null) {
      lastTimestamp = null;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTimestamp = null;
  }

  const onHoverStart = () => {
    if (durationOnHover) targetDuration = durationOnHover;
  };
  const onHoverEnd = () => {
    targetDuration = duration;
  };

  if (durationOnHover) {
    sliderEl.addEventListener('pointerenter', onHoverStart);
    sliderEl.addEventListener('pointerleave', onHoverEnd);
  }

  const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
  if (ro) {
    ro.observe(track);
    ro.observe(sliderEl);
  }
  window.addEventListener('resize', measure, { passive: true });

  // Re-measure as SVG images finish decoding
  track.querySelectorAll('img').forEach((img) => {
    if (!img.complete) {
      img.addEventListener('load', measure, { once: true });
    }
  });

  const onReducedMotionChange = () => {
    if (reducedMotionQuery.matches) stopLoop();
    else {
      measure();
      startLoop();
    }
  };
  reducedMotionQuery.addEventListener('change', onReducedMotionChange);

  measure();
  startLoop();

  return () => {
    stopLoop();
    if (ro) ro.disconnect();
    window.removeEventListener('resize', measure);
    if (durationOnHover) {
      sliderEl.removeEventListener('pointerenter', onHoverStart);
      sliderEl.removeEventListener('pointerleave', onHoverEnd);
    }
    reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
  };
}
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const cleanups = [];

  // Subtle portrait parallax (pointer devices & non-reduced motion only)
  const heroPortrait = sectionEl.querySelector('.hero-portrait-img');
  const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroPortrait && !isTouchOnly && !prefersReducedMotion) {
    const onMouseMove = (e) => {
      const xShift = (e.clientX / window.innerWidth - 0.5) * 10;
      const yShift = (e.clientY / window.innerHeight - 0.5) * 10;
      heroPortrait.style.transform = `scale(1.06) translate3d(${xShift.toFixed(2)}px, ${yShift.toFixed(2)}px, 0)`;
    };
    const onMouseLeave = () => {
      heroPortrait.style.transform = '';
    };
    sectionEl.addEventListener('mousemove', onMouseMove, { passive: true });
    sectionEl.addEventListener('mouseleave', onMouseLeave, { passive: true });
    cleanups.push(() => {
      sectionEl.removeEventListener('mousemove', onMouseMove);
      sectionEl.removeEventListener('mouseleave', onMouseLeave);
    });
  }

  // Mount responsive infinite logo marquee
  sectionEl.querySelectorAll('[data-marquee-slider]').forEach((sliderEl) => {
    cleanups.push(mountInfiniteSlider(sliderEl));
  });

  ctx.registerSection(meta, sectionEl, () => {
    cleanups.forEach((fn) => fn());
  });
}
return { meta, mount };
})();

  // [02 / DESIGN PHILOSOPHY] Design Philosophy & Principles
  const Section_philosophy = (() => {
/* [SECTION: philosophy | 02 / DESIGN PHILOSOPHY] Self-Contained Controller */
const meta = {
  id: 'philosophy',
  anchor: 'philosophy',
  layerId: 'layer-03-content',
  title: 'Design Philosophy & Principles',
  label: '02 / DESIGN PHILOSOPHY'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [03 / SIGNATURE CASE STUDIES] Featured Case Studies
  const Section_projects = (() => {
/* [SECTION: projects | 03 / SIGNATURE CASE STUDIES] Sticky Horizontal Case Studies Gallery Controller */
const meta = {
  id: 'projects',
  anchor: 'work',
  layerId: 'layer-03-content',
  title: 'Featured Case Studies',
  label: '03 / SIGNATURE CASE STUDIES'
};

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const stickyParentEl = sectionEl.querySelector('[data-projects-sticky-parent]');
  const stickyEl = sectionEl.querySelector('[data-projects-sticky]');
  const viewportEl = sectionEl.querySelector('[data-projects-viewport]');
  const trackEl = sectionEl.querySelector('[data-projects-track]');
  const listEl = sectionEl.querySelector('#projects-cards-list');
  const dotsEl = sectionEl.querySelector('[data-projects-dots]');
  const counterEl = sectionEl.querySelector('[data-projects-counter]');
  const progressEl = sectionEl.querySelector('[data-projects-progress]');
  const prevBtn = sectionEl.querySelector('[data-projects-prev]');
  const nextBtn = sectionEl.querySelector('[data-projects-next]');
  const bridgeBtn = sectionEl.querySelector('[data-projects-to-about]');

  const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const shortViewportQuery = window.matchMedia ? window.matchMedia('(max-height: 560px)') : null;

  let maxTranslateX = 0;
  let verticalTravel = 0;
  let cardStops = [];
  let lastProgress = -1;
  let activeCardIndex = 0;
  let rafId = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isHorizontalDisabled() {
    return Boolean((reducedMotionQuery && reducedMotionQuery.matches) || (shortViewportQuery && shortViewportQuery.matches));
  }

  function renderHudControls(hudType) {
    if (hudType === 'ring-biometrics') {
      return `
        <div class="mockup-controls-row">
          <button type="button" class="pill-badge mockup-switch-btn active" data-ring-metric="sleep">Sleep</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-ring-metric="recovery">Recovery</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-ring-metric="readiness">Readiness</button>
        </div>
      `;
    }
    return '';
  }

  function renderHudOverlay(hudType) {
    if (hudType === 'ring-biometrics') {
      return `
        <div class="mockup-hud-pill mono hud-bottom-right">
          <div class="hud-sublabel">CIRCADIAN READINESS:</div>
          <div class="hud-score-row">
            <span id="ring-score-val" class="hud-score-big">92</span>
            <span class="hud-score-denom">/ 100</span>
          </div>
          <div id="ring-score-desc" class="hud-score-desc">Optimal Sleep Quality: 8h 12m</div>
        </div>
      `;
    }
    return '';
  }

  function renderMockupPlaceholder(cs, card) {
    const label = card.placeholderLabel || `${cs.title} presentation mockup`;
    const note = card.placeholderNote || 'Add a custom showcase mockup here (1740 × 960 px). Live MVP screens, flows, and V2 designs open inside the case study.';
    return `
      <div class="mockup-placeholder-slot" role="region" aria-label="Reserved mockup slot for ${esc(cs.title)}">
        <div class="mockup-placeholder-kicker mono">Mockup slot &bull; Reserved</div>
        <div class="mockup-placeholder-title">${esc(label)}</div>
        <p class="mockup-placeholder-desc">${esc(note)}</p>
        <span class="mockup-placeholder-spec mono">Placeholder &bull; No generated mockup</span>
      </div>
    `;
  }

  function getCards() {
    return listEl ? Array.from(listEl.querySelectorAll('.project-editorial-card')) : [];
  }

  function syncStepDots() {
    if (!dotsEl) return;
    const cards = getCards();
    dotsEl.innerHTML = cards.map((card, idx) => {
      const title = card.querySelector('.project-title-editorial')?.textContent?.trim() || `Case Study ${idx + 1}`;
      const num = String(idx + 1).padStart(2, '0');
      const isActive = idx === activeCardIndex;
      return `<button type="button" class="projects-step-dot mono ${isActive ? 'is-active' : ''}" data-project-step="${idx}" role="tab" aria-selected="${isActive ? 'true' : 'false'}" aria-label="Jump to Case Study ${num}: ${esc(title)}">${num}</button>`;
    }).join('');
  }

  function measureAndLayout() {
    if (!stickyParentEl || !stickyEl || !viewportEl || !trackEl) return;

    const viewportW = viewportEl.clientWidth;
    if (viewportW > 0) {
      stickyEl.style.setProperty('--projects-viewport-w', `${viewportW}px`);
    }

    if (isHorizontalDisabled()) {
      maxTranslateX = 0;
      verticalTravel = 0;
      cardStops = [];
      stickyParentEl.style.height = 'auto';
      trackEl.style.transform = '';
      if (progressEl) progressEl.style.transform = 'scaleX(0)';
      return;
    }

    const trackW = trackEl.scrollWidth;
    const stickyHeight = stickyEl.offsetHeight;
    maxTranslateX = Math.max(0, trackW - viewportW);

    if (maxTranslateX <= 1) {
      verticalTravel = 0;
      stickyParentEl.style.height = 'auto';
      trackEl.style.transform = 'translate3d(0, 0, 0)';
    } else {
      const speedRatio = window.innerWidth < 1024 ? 1.15 : 0.92;
      verticalTravel = Math.max(1, Math.round(maxTranslateX * speedRatio));
      stickyParentEl.style.height = `${stickyHeight + verticalTravel}px`;
    }

    const cards = getCards();
    const trackPadLeft = parseFloat(getComputedStyle(trackEl).paddingLeft) || 0;
    cardStops = cards.map((card, idx) => {
      if (idx === 0 || maxTranslateX <= 0) return 0;
      return Math.min(maxTranslateX, Math.max(0, card.offsetLeft - trackPadLeft));
    });

    updateFromScroll(true);
  }

  function updateHudState(nextIdx, progress) {
    const cards = getCards();
    if (cards.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(cards.length - 1, nextIdx));
    activeCardIndex = clampedIdx;

    cards.forEach((card, idx) => {
      card.classList.toggle('is-active', idx === clampedIdx);
    });

    if (dotsEl) {
      dotsEl.querySelectorAll('[data-project-step]').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-project-step'));
        const isMatch = idx === clampedIdx;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      });
    }

    if (counterEl) {
      const num = String(clampedIdx + 1).padStart(2, '0');
      const total = String(cards.length).padStart(2, '0');
      const title = cards[clampedIdx]?.querySelector('.project-title-editorial')?.textContent?.trim() || 'SELECTED WORKS';
      counterEl.textContent = `${num} / ${total} • ${title.toUpperCase()}`;
    }

    if (prevBtn) {
      prevBtn.disabled = clampedIdx === 0 && progress < 0.02;
    }
    if (nextBtn) {
      const atEnd = clampedIdx === cards.length - 1 && progress > 0.96;
      nextBtn.setAttribute('aria-label', atEnd ? 'Continue to 04 / About Me' : 'Next case study');
    }
  }

  function updateFromScroll(force = false) {
    if (!stickyParentEl || !stickyEl || !trackEl || !viewportEl) return;
    if (isHorizontalDisabled() || verticalTravel <= 0) return;

    const stickyTop = parseFloat(getComputedStyle(stickyEl).top) || 0;
    const parentRect = stickyParentEl.getBoundingClientRect();
    const scrolled = stickyTop - parentRect.top;
    const progress = clamp01(scrolled / verticalTravel);

    if (!force && Math.abs(progress - lastProgress) < 0.0002) return;
    lastProgress = progress;

    const translateX = progress * maxTranslateX;
    trackEl.style.transform = `translate3d(${(-translateX).toFixed(2)}px, 0, 0)`;

    if (progressEl) {
      progressEl.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    const viewportW = viewportEl.clientWidth;
    const focalX = translateX + viewportW * 0.35;
    let nextIdx = 0;
    for (let i = 0; i < cardStops.length; i++) {
      if (cardStops[i] <= focalX) nextIdx = i;
    }
    updateHudState(nextIdx, progress);
  }

  function scheduleUpdate() {
    updateFromScroll(false);
    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        rafId = null;
      });
    }
  }

  function scrollToAbout() {
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      ctx.audio?.click();
      aboutEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function scrollToCard(index, behavior = 'smooth') {
    const cards = getCards();
    if (cards.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(cards.length - 1, index));

    if (isHorizontalDisabled() || verticalTravel <= 0 || maxTranslateX <= 0) {
      cards[clampedIdx].scrollIntoView({ behavior, block: 'center' });
      return;
    }

    const stickyTop = parseFloat(getComputedStyle(stickyEl).top) || 0;
    const parentDocTop = stickyParentEl.getBoundingClientRect().top + window.scrollY;
    const targetProgress = clamp01((cardStops[clampedIdx] || 0) / maxTranslateX);
    const targetY = Math.max(0, parentDocTop - stickyTop + targetProgress * verticalTravel);
    window.scrollTo({ top: targetY, behavior });
  }

  function renderCardsFromStore() {
    if (!listEl || !ctx.caseStudies) return;
    const studies = typeof ctx.caseStudies.getPublishedForGallery === 'function'
      ? ctx.caseStudies.getPublishedForGallery()
      : ctx.caseStudies.getAll();

    listEl.innerHTML = studies.map((cs, idx) => {
      const card = cs.card || {};
      const reverseCls = idx % 2 === 1 ? 'reverse-grid' : '';
      const activeCls = idx === 0 ? 'is-active' : '';
      const rawCardImg = card.mockupPlaceholder ? '' : (card.image || cs.hero?.frames?.[0]?.image || '');
      const imgUrl = rawCardImg ? ctx.caseStudies.resolveAssetUrl(rawCardImg) : '';
      const stackHtml = (card.stack || []).map((tag) => `<span class="stack-tag-badge">${esc(tag)}</span>`).join('');

      return `
        <article class="project-editorial-card surface-card ${reverseCls} ${activeCls}" data-cursor="${esc(cs.title.toUpperCase())}" data-case-id="${esc(cs.id)}">
          <div class="project-visual-col">
            <div class="mockup-browser-frame">
              <div class="mockup-browser-header">
                <div class="mockup-window-dots" aria-hidden="true">
                  <span class="mockup-dot red"></span>
                  <span class="mockup-dot yellow"></span>
                  <span class="mockup-dot green"></span>
                </div>
                <div class="mockup-url-bar mono">${esc(card.urlBar || `${cs.id}.app`)}</div>
                ${renderHudControls(card.hudType)}
              </div>
              <div class="mockup-browser-body">
                ${imgUrl
                  ? `<img src="${esc(imgUrl)}" data-raw-src="${esc(rawCardImg)}" alt="${esc(card.imageAlt || cs.title)}" class="mockup-project-img" loading="eager" decoding="async" width="870" height="480" />`
                  : renderMockupPlaceholder(cs, card)}
                ${renderHudOverlay(card.hudType)}
              </div>
            </div>
          </div>

          <div class="project-info-col">
            <div class="project-meta-pill-strip">
              <span class="pill-badge">${esc(cs.category)}</span>
              <span class="project-year-pill mono">${esc(cs.year)}</span>
            </div>
            <h3 class="project-title-editorial display-font">${esc(cs.title)}</h3>
            <p class="project-summary-copy">${esc(card.summary || cs.subtitle)}</p>
            <div class="project-details-grid">
              <div class="detail-cell">
                <div class="detail-unit-title mono">My Role</div>
                <div class="detail-unit-val">${esc(card.roleLabel || cs.role)}</div>
              </div>
              <div class="detail-cell">
                <div class="detail-unit-title mono">${esc(card.impactLabel || 'Impact')}</div>
                <div class="detail-unit-val">${esc(card.impactValue || 'Case Study')}</div>
              </div>
            </div>
            <div class="project-stack-tags">${stackHtml}</div>
            <button type="button" class="btn-open-case-study" data-case-trigger="${esc(cs.id)}" aria-label="Open ${esc(cs.title)} Case Study">
              <span>View Case Study</span>
              <svg class="btn-dot-arrow" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="3" cy="12" r="1.4"/><circle cx="7" cy="12" r="1.4"/><circle cx="11" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/><circle cx="15" cy="8" r="1.4"/><circle cx="17" cy="10" r="1.4"/><circle cx="17" cy="14" r="1.4"/><circle cx="15" cy="16" r="1.4"/>
              </svg>
            </button>
          </div>
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('img[data-raw-src]').forEach((img) => {
      const raw = img.getAttribute('data-raw-src');
      img.addEventListener('error', () => ctx.caseStudies?.reportBrokenUrl(raw, true));
      img.addEventListener('load', () => ctx.caseStudies?.reportBrokenUrl(raw, false));
    });

    bindCardInteractions();
    syncStepDots();
    measureAndLayout();
    ctx.cursor?.rebind();
  }

  function bindCardInteractions() {
    // 1. Live Mockup: Wowra Ring Biometric Switcher
    const ringModes = sectionEl.querySelectorAll('[data-ring-metric]');
    const ringScore = sectionEl.querySelector('#ring-score-val');
    const ringDesc = sectionEl.querySelector('#ring-score-desc');
    const ringData = {
      sleep: { val: '92', text: 'Optimal Sleep Quality: 8h 12m' },
      recovery: { val: '88', text: 'Metabolic Recovery: Ready for Peak Activity' },
      readiness: { val: '95', text: 'High Circadian Alignment Score' }
    };

    ringModes.forEach((modeBtn) => {
      modeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        ringModes.forEach((b) => b.classList.remove('active'));
        modeBtn.classList.add('active');
        const m = modeBtn.getAttribute('data-ring-metric');
        if (ringScore && ringDesc && ringData[m]) {
          ringScore.textContent = ringData[m].val;
          ringDesc.textContent = ringData[m].text;
        }
        ctx.audio?.click();
      });
    });

    // 3. Open Case Study via button OR clicking anywhere on the card
    sectionEl.querySelectorAll('[data-case-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = trigger.getAttribute('data-case-trigger');
        ctx.events.emit('case-study:open', { id, returnFocusEl: trigger });
      });
    });

    sectionEl.querySelectorAll('.project-editorial-card[data-case-id]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button, a, .mockup-controls-row')) return;
        const id = card.getAttribute('data-case-id');
        const trigger = card.querySelector('[data-case-trigger]') || card;
        ctx.events.emit('case-study:open', { id, returnFocusEl: trigger });
      });
    });
  }

  // Step dots, arrow controls & bridge navigation
  const onDotsClick = (e) => {
    const dotBtn = e.target.closest('[data-project-step]');
    if (!dotBtn) return;
    const idx = Number(dotBtn.getAttribute('data-project-step'));
    if (!Number.isNaN(idx)) {
      ctx.audio?.click();
      scrollToCard(idx);
    }
  };
  dotsEl?.addEventListener('click', onDotsClick);

  const onPrevClick = () => {
    ctx.audio?.click();
    scrollToCard(Math.max(0, activeCardIndex - 1));
  };
  const onNextClick = () => {
    const cards = getCards();
    if (activeCardIndex >= cards.length - 1 && lastProgress > 0.92) {
      scrollToAbout();
      return;
    }
    ctx.audio?.click();
    scrollToCard(Math.min(cards.length - 1, activeCardIndex + 1));
  };
  prevBtn?.addEventListener('click', onPrevClick);
  nextBtn?.addEventListener('click', onNextClick);

  const onBridgeClick = (e) => {
    e.preventDefault();
    scrollToAbout();
  };
  bridgeBtn?.addEventListener('click', onBridgeClick);

  // Keep keyboard-focused cards visible inside the horizontal viewport
  const onFocusIn = (e) => {
    if (!viewportEl || isHorizontalDisabled() || maxTranslateX <= 0) return;
    viewportEl.scrollLeft = 0;
    const focusedCard = e.target.closest('.project-editorial-card');
    if (focusedCard) {
      const idx = getCards().indexOf(focusedCard);
      if (idx !== -1) {
        const currentX = clamp01(lastProgress) * maxTranslateX;
        const cardStart = focusedCard.offsetLeft;
        const cardEnd = cardStart + focusedCard.offsetWidth;
        if (cardStart < currentX || cardEnd > currentX + viewportEl.clientWidth) {
          scrollToCard(idx, 'auto');
        }
      }
    }
  };
  viewportEl?.addEventListener('focusin', onFocusIn);

  // Studio launcher buttons in section header
  sectionEl.querySelectorAll('[data-studio-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = btn.getAttribute('data-studio-open') || 'library';
      ctx.audio?.click();
      ctx.events.emit('case-study:studio', { tab, returnFocusEl: btn });
    });
  });

  if (ctx.caseStudies?.isCustomized()) {
    renderCardsFromStore();
  } else {
    bindCardInteractions();
    syncStepDots();
  }

  const unsubscribeStore = ctx.events.on('case-studies:change', (payload = {}) => {
    if (payload.reason === 'hydrate' && !ctx.caseStudies?.isCustomized() && !ctx.caseStudies?.isServerConnected()) return;
    renderCardsFromStore();
  });

  const onResizeOrReady = () => measureAndLayout();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', onResizeOrReady, { passive: true });
  window.addEventListener('load', onResizeOrReady);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(onResizeOrReady).catch(() => {});
  }
  if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener('change', onResizeOrReady);
  }
  if (shortViewportQuery && shortViewportQuery.addEventListener) {
    shortViewportQuery.addEventListener('change', onResizeOrReady);
  }

  let resizeObserver = null;
  if ('ResizeObserver' in window && viewportEl && trackEl) {
    resizeObserver = new ResizeObserver(() => measureAndLayout());
    resizeObserver.observe(viewportEl);
    resizeObserver.observe(trackEl);
  }

  measureAndLayout();

  ctx.registerSection(meta, sectionEl, () => {
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', onResizeOrReady);
    window.removeEventListener('load', onResizeOrReady);
    dotsEl?.removeEventListener('click', onDotsClick);
    prevBtn?.removeEventListener('click', onPrevClick);
    nextBtn?.removeEventListener('click', onNextClick);
    bridgeBtn?.removeEventListener('click', onBridgeClick);
    viewportEl?.removeEventListener('focusin', onFocusIn);
    if (reducedMotionQuery && reducedMotionQuery.removeEventListener) {
      reducedMotionQuery.removeEventListener('change', onResizeOrReady);
    }
    if (shortViewportQuery && shortViewportQuery.removeEventListener) {
      shortViewportQuery.removeEventListener('change', onResizeOrReady);
    }
    if (resizeObserver) resizeObserver.disconnect();
    if (typeof unsubscribeStore === 'function') unsubscribeStore();
    if (rafId !== null) cancelAnimationFrame(rafId);
  });
}
return { meta, mount };
})();

  // [04 / ABOUT THE DESIGNER] About Abey Paul
  const Section_about = (() => {
/* [SECTION: about | 04 / ABOUT THE DESIGNER] Self-Contained Controller */
const meta = {
  id: 'about',
  anchor: 'about',
  layerId: 'layer-03-content',
  title: 'About Abey Paul',
  label: '04 / ABOUT THE DESIGNER'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [04B / BEYOND THE SCREENS] Life Beyond Figma, Pixels, and Prototypes
  const Section_life_beyond = (() => {
/* [SECTION: life-beyond | 04B / BEYOND THE SCREENS] Collage Lightbox Controller */
const meta = {
  id: 'life-beyond',
  anchor: 'life-beyond',
  layerId: 'layer-03-content',
  title: 'Life Beyond Figma, Pixels, and Prototypes',
  label: '04B / BEYOND THE SCREENS'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const cleanups = [];
  const trigger = sectionEl.querySelector('#life-collage-trigger');
  const collageImg = sectionEl.querySelector('#life-collage-img');
  const lightbox = sectionEl.querySelector('#life-lightbox');
  const lbImg = sectionEl.querySelector('#life-lb-img');
  const lbClose = sectionEl.querySelector('#life-lb-close');

  function openLightbox() {
    if (!lightbox || !lbImg || !collageImg) return;
    lbImg.src = collageImg.currentSrc || collageImg.src;
    lbImg.alt = collageImg.alt || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    ctx.audio?.click();
    lbClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    ctx.audio?.click();
    trigger?.focus();
  }

  if (trigger) {
    trigger.addEventListener('click', openLightbox);
    cleanups.push(() => trigger.removeEventListener('click', openLightbox));
  }

  sectionEl.querySelectorAll('[data-life-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
    cleanups.push(() => el.removeEventListener('click', closeLightbox));
  });

  if (lbClose) {
    lbClose.addEventListener('click', closeLightbox);
    cleanups.push(() => lbClose.removeEventListener('click', closeLightbox));
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && lightbox?.classList.contains('open')) {
      closeLightbox();
    }
  };
  document.addEventListener('keydown', onKeyDown);
  cleanups.push(() => document.removeEventListener('keydown', onKeyDown));

  ctx.registerSection(meta, sectionEl, () => cleanups.forEach((fn) => fn()));
}
return { meta, mount };
})();

  // [05 / DESIGN PROCESS] Design Process & Methodology
  const Section_process = (() => {
/* [SECTION: process | 05 / DESIGN PROCESS] Self-Contained Controller */
const meta = {
  id: 'process',
  anchor: 'process',
  layerId: 'layer-03-content',
  title: 'Design Process & Methodology',
  label: '05 / DESIGN PROCESS'
};

// Scroll keyframes: brief dwell plateaus at each step (90deg, 0deg, -90deg, -180deg)
const STEP_ANGLES = [90, 0, -90, -180];
const DWELL_RANGES = [
  [0.0, 0.08],
  [0.30, 0.40],
  [0.62, 0.72],
  [0.92, 1.0]
];
const STEP_TARGETS = [0.02, 0.35, 0.67, 0.96];

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function computeProcessState(progress) {
  // Determine wheel angle & per-card opacity / y-offset along the 4-stage track
  let angle = STEP_ANGLES[0];
  let activeIndex = 0;
  const opacities = [0, 0, 0, 0];
  const offsetsY = [14, 14, 14, 14];

  if (progress <= DWELL_RANGES[0][1]) {
    angle = STEP_ANGLES[0];
    activeIndex = 0;
    opacities[0] = 1;
    offsetsY[0] = 0;
    return { angle, activeIndex, opacities, offsetsY };
  }

  if (progress >= DWELL_RANGES[3][0]) {
    angle = STEP_ANGLES[3];
    activeIndex = 3;
    opacities[3] = 1;
    offsetsY[3] = 0;
    return { angle, activeIndex, opacities, offsetsY };
  }

  for (let i = 0; i < 3; i++) {
    const [, dwellEnd] = DWELL_RANGES[i];
    const [nextStart, nextEnd] = DWELL_RANGES[i + 1];

    if (progress > dwellEnd && progress < nextStart) {
      const rawT = (progress - dwellEnd) / (nextStart - dwellEnd);
      const eased = easeInOutCubic(rawT);
      angle = STEP_ANGLES[i] + (STEP_ANGLES[i + 1] - STEP_ANGLES[i]) * eased;
      activeIndex = rawT < 0.5 ? i : i + 1;

      if (rawT <= 0.44) {
        const outT = easeInOutCubic(rawT / 0.44);
        opacities[i] = 1 - outT;
        offsetsY[i] = -12 * outT;
      } else if (rawT >= 0.56) {
        const inT = easeInOutCubic((rawT - 0.56) / 0.44);
        opacities[i + 1] = inT;
        offsetsY[i + 1] = 14 * (1 - inT);
      }

      return { angle, activeIndex, opacities, offsetsY };
    }

    if (progress >= nextStart && progress <= nextEnd) {
      angle = STEP_ANGLES[i + 1];
      activeIndex = i + 1;
      opacities[i + 1] = 1;
      offsetsY[i + 1] = 0;
      return { angle, activeIndex, opacities, offsetsY };
    }
  }

  return { angle, activeIndex, opacities, offsetsY };
}
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  // Ensure ancestor body uses overflow-x: clip so position: sticky works across browsers
  if (getComputedStyle(document.body).overflowY === 'auto') {
    document.body.style.overflowX = 'clip';
  }

  const trackEl = sectionEl.querySelector('[data-process-track]');
  const stickyEl = sectionEl.querySelector('[data-process-sticky]');
  const wheelEl = sectionEl.querySelector('[data-process-wheel]');
  const nodes = Array.from(sectionEl.querySelectorAll('[data-process-node]'));
  const cards = Array.from(sectionEl.querySelectorAll('[data-process-card]'));
  const stepButtons = Array.from(sectionEl.querySelectorAll('[data-process-step-btn]'));
  const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  if (!trackEl || !stickyEl || !wheelEl || cards.length !== 4) {
    ctx.registerSection(meta, sectionEl);
    return;
  }

  let rafId = null;
  let lastActiveIndex = -1;
  let lastProgress = -1;

  function applyVisualState(progress) {
    const isReduced = reducedMotionQuery && reducedMotionQuery.matches;
    if (isReduced) {
      wheelEl.style.transform = '';
      cards.forEach((card) => {
        card.style.opacity = '';
        card.style.transform = '';
        card.setAttribute('aria-hidden', 'false');
      });
      return;
    }

    const { angle, activeIndex, opacities, offsetsY } = computeProcessState(progress);
    wheelEl.style.transform = `rotate(${angle.toFixed(3)}deg)`;

    cards.forEach((card, idx) => {
      const op = opacities[idx];
      const y = offsetsY[idx];
      card.style.opacity = op.toFixed(4);
      card.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      card.classList.toggle('is-active', idx === activeIndex && op > 0.05);
      card.setAttribute('aria-hidden', idx === activeIndex ? 'false' : 'true');
    });

    if (activeIndex !== lastActiveIndex) {
      lastActiveIndex = activeIndex;
      nodes.forEach((node, idx) => {
        node.classList.toggle('is-active', idx === activeIndex);
      });
      stepButtons.forEach((btn) => {
        const targetIdx = Number(btn.getAttribute('data-process-step-btn'));
        const isMatch = targetIdx === activeIndex;
        btn.classList.toggle('is-active', isMatch);
        if (btn.getAttribute('role') === 'tab') {
          btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        }
        if (isMatch) {
          btn.setAttribute('aria-current', 'step');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    }
  }

  function updateFromScroll(force = false) {
    const stickyHeight = stickyEl.offsetHeight;
    const maxScroll = Math.max(1, trackEl.offsetHeight - stickyHeight);
    const stickyTop = parseFloat(getComputedStyle(stickyEl).top) || 0;
    const trackRect = trackEl.getBoundingClientRect();
    const scrolled = stickyTop - trackRect.top;
    const progress = clamp01(scrolled / maxScroll);
    if (!force && Math.abs(progress - lastProgress) < 0.0001) return;
    lastProgress = progress;
    applyVisualState(progress);
  }

  function scheduleUpdate() {
    updateFromScroll(false);
    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        rafId = null;
      });
    }
  }

  function scrollToStep(stepIdx) {
    const clampedIdx = Math.max(0, Math.min(3, stepIdx));
    const isReduced = reducedMotionQuery && reducedMotionQuery.matches;

    ctx.audio?.click();

    if (isReduced) {
      const card = cards[clampedIdx];
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const stickyHeight = stickyEl.offsetHeight;
    const maxScroll = Math.max(1, trackEl.offsetHeight - stickyHeight);
    const stickyTop = parseFloat(getComputedStyle(stickyEl).top) || 0;
    const trackDocTop = trackEl.getBoundingClientRect().top + window.scrollY;
    const targetY = Math.max(0, trackDocTop - stickyTop + STEP_TARGETS[clampedIdx] * maxScroll);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  const buttonHandlers = stepButtons.map((btn) => {
    const handler = () => {
      const idx = Number(btn.getAttribute('data-process-step-btn'));
      if (!Number.isNaN(idx)) scrollToStep(idx);
    };
    btn.addEventListener('click', handler);
    return { btn, handler };
  });

  const onResizeOrMotion = () => updateFromScroll(true);

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', onResizeOrMotion, { passive: true });
  window.addEventListener('load', onResizeOrMotion);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(onResizeOrMotion).catch(() => {});
  }
  if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener('change', onResizeOrMotion);
  }

  updateFromScroll(true);

  ctx.registerSection(meta, sectionEl, () => {
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', onResizeOrMotion);
    window.removeEventListener('load', onResizeOrMotion);
    if (reducedMotionQuery && reducedMotionQuery.removeEventListener) {
      reducedMotionQuery.removeEventListener('change', onResizeOrMotion);
    }
    if (rafId !== null) cancelAnimationFrame(rafId);
    buttonHandlers.forEach(({ btn, handler }) => btn.removeEventListener('click', handler));
  });
}
return { meta, mount };
})();

  // [06 / SKILLS & TOOLCHAINS] Technical Skills & Toolchains
  const Section_skills = (() => {
/* [SECTION: skills | 06 / SKILLS & TOOLCHAINS] Self-Contained Controller */
const meta = {
  id: 'skills',
  anchor: 'skills',
  layerId: 'layer-03-content',
  title: 'Technical Skills & Toolchains',
  label: '06 / SKILLS & TOOLCHAINS'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [07 / PROFESSIONAL EXPERIENCE] Professional Experience Timeline
  const Section_experience = (() => {
/* [SECTION: experience | 07 / PROFESSIONAL EXPERIENCE] Self-Contained Controller */
const meta = {
  id: 'experience',
  anchor: 'experience',
  layerId: 'layer-03-content',
  title: 'Professional Experience Timeline',
  label: '07 / PROFESSIONAL EXPERIENCE'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [08 / EDUCATION & CERTIFICATIONS] Education & Certifications
  const Section_education = (() => {
/* [SECTION: education | 08 / EDUCATION & CERTIFICATIONS] Self-Contained Controller */
const meta = {
  id: 'education',
  anchor: 'education',
  layerId: 'layer-03-content',
  title: 'Education & Certifications',
  label: '08 / EDUCATION & CERTIFICATIONS'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [OVERLAY / CASE STUDY MODAL] Interactive Case Study Reader
  const Section_case_study_modal = (() => {
/* [SECTION: case-study-modal | OVERLAY / CASE STUDY MODAL] Interactive Case Study Reader & Inline CMS Editor */
const meta = {
  id: 'case-study-modal',
  anchor: 'case-study-modal',
  layerId: 'layer-04-overlays',
  title: 'Interactive Case Study Reader',
  label: 'OVERLAY / CASE STUDY MODAL'
};
function mount(modalOverlay, ctx) {
  if (!modalOverlay) return;

  const shell = modalOverlay.querySelector('#cs-shell');
  const readerScroll = modalOverlay.querySelector('#cs-reader-scroll');
  const modalContent = modalOverlay.querySelector('#modal-content-area');
  const studioDrawer = modalOverlay.querySelector('#cs-studio-drawer');
  const lightbox = modalOverlay.querySelector('#cs-lightbox');
  const lightboxImg = modalOverlay.querySelector('#cs-lightbox-img');
  const lightboxTitle = modalOverlay.querySelector('#cs-lightbox-title');
  const lightboxCap = modalOverlay.querySelector('#cs-lightbox-caption');
  const lightboxClose = modalOverlay.querySelector('#cs-lightbox-close');

  if (!modalContent || !readerScroll) return;

  const baseDocTitle = document.title;
  let activeStudyId = null;
  let studioOpen = false;
  let inlineEditing = false;
  let isTypingInline = false;
  let lastFocusedEl = null;
  let scrollSpyCleanup = null;
  let pendingTargetSection = null;
  let userManuallyScrolled = false;
  const carouselIndexMap = new Map();

  function blurFocusedDescendant(container) {
    if (!container) return;
    const active = document.activeElement;
    if (active && container.contains(active) && typeof active.blur === 'function') {
      active.blur();
    }
  }

  function updateModalDocumentTitle(study, secId = null) {
    if (!study) {
      document.title = baseDocTitle;
      return;
    }
    const sec = secId ? (study.sections || []).find((s) => s.id === secId) : null;
    const secLabel = sec ? (sec.navLabel || sec.eyebrow || '').replace(/^\d+\.\s*/, '').trim() : '';
    document.title = secLabel
      ? `${study.title} — ${secLabel} | Abey Paul`
      : `${study.title} | Abey Paul`;
  }

  function scrollToSectionInstant(secId) {
    if (!secId) {
      readerScroll.scrollTop = 0;
      return false;
    }
    const targetEl = modalContent.querySelector(`[data-cs-section-id="${CSS.escape(secId)}"]`);
    if (!targetEl) {
      readerScroll.scrollTop = 0;
      return false;
    }
    const topOffset = targetEl.getBoundingClientRect().top - readerScroll.getBoundingClientRect().top + readerScroll.scrollTop;
    const prevBehavior = readerScroll.style.scrollBehavior;
    readerScroll.style.scrollBehavior = 'auto';
    readerScroll.scrollTop = Math.max(0, topOffset - 24);
    readerScroll.style.scrollBehavior = prevBehavior;
    return true;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveImg(src) {
    return ctx.caseStudies?.resolveAssetUrl(src) || src || '';
  }

  function renderImgTag(rawSrc, alt, extraAttrs = '') {
    const resolved = resolveImg(rawSrc);
    if (!rawSrc) {
      return `<div class="cs-missing-asset"><span>No image assigned</span></div>`;
    }
    const assetMeta = ctx.caseStudies?.getAssetMeta?.(rawSrc);
    const dimAttrs = (assetMeta?.width && assetMeta?.height && !/\bwidth=/.test(extraAttrs))
      ? `width="${assetMeta.width}" height="${assetMeta.height}" `
      : '';
    return `<img src="${esc(resolved)}" data-raw-src="${esc(rawSrc)}" alt="${esc(alt)}" ${dimAttrs}${extraAttrs} />`;
  }

  const studio = typeof ctx.createStudio === 'function'
    ? ctx.createStudio(ctx, {
        onMutate(studyId) {
          if (studyId === activeStudyId && !isTypingInline) {
            renderCaseStudyView(activeStudyId, { preserveScroll: true });
          }
        },
        onSwitchStudy(nextStudyId) {
          if (!nextStudyId) return;
          openCaseStudy(nextStudyId, { studioTab: null, keepStudio: true });
        },
        onClose() {
          setStudioOpen(false);
        },
        isInlineEditing() {
          return inlineEditing;
        },
        onToggleInline(val) {
          setInlineEditing(val);
        },
        onJumpToBlock(secId, blkId) {
          const target = blkId
            ? modalContent.querySelector(`[data-cs-blk-id="${CSS.escape(blkId)}"]`)
            : modalContent.querySelector(`[data-cs-section-id="${CSS.escape(secId || '')}"]`);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            target.classList.add('cs-flash-highlight');
            setTimeout(() => target.classList.remove('cs-flash-highlight'), 1400);
          }
        }
      })
    : null;

  function setStudioOpen(open, tab = null) {
    studioOpen = Boolean(open);
    if (!studioOpen) blurFocusedDescendant(studioDrawer);
    shell?.classList.toggle('has-studio', studioOpen);
    studioDrawer?.setAttribute('aria-hidden', studioOpen ? 'false' : 'true');
    if (studioOpen && studio && activeStudyId) {
      if (tab) studio.setTab(tab);
      studio.render(studioDrawer, activeStudyId, tab);
    }
    modalContent.querySelectorAll('[data-cs-toggle-studio]').forEach((btn) => {
      btn.classList.toggle('is-active', studioOpen);
    });
  }

  function setInlineEditing(val) {
    inlineEditing = Boolean(val);
    modalOverlay.classList.toggle('is-inline-editing', inlineEditing);
    if (activeStudyId) {
      renderCaseStudyView(activeStudyId, { preserveScroll: true });
    }
  }

  function renderHeroStage(study) {
    const hero = study.hero || {};
    const frames = Array.isArray(hero.frames) && hero.frames.length
      ? hero.frames
      : [{ image: study.card?.image || '', caption: study.title, deviceLabel: 'Preview' }];
    const layout = hero.layout || 'browser-frame';

    if (layout === 'mockup-placeholder' || (!frames[0]?.image && !study.card?.image)) {
      const sectionCount = Array.isArray(study.sections) ? study.sections.length : 0;
      const specText = hero.slotDimensions || '1740 × 960 px (16:9)';
      const countLabel = hero.captureSummary || (sectionCount ? `${sectionCount} chapters below` : 'Case study below');
      return `
        <div class="cs-hero-mockup-slot" role="region" aria-label="Reserved mockup slot">
          <div class="cs-mockup-slot-corners" aria-hidden="true"></div>
          <div class="cs-mockup-slot-kicker">Presentation mockup slot &bull; Reserved</div>
          <div class="cs-mockup-slot-title">${esc(hero.placeholderTitle || `${study.title} presentation mockup`)}</div>
          <p class="cs-mockup-slot-desc">${esc(hero.placeholderNote || 'Space reserved for a custom presentation mockup. Add an asset in Customize Studio to display it here. Live product screens, flows, and V2 explorations appear below.')}</p>
          <div class="cs-mockup-slot-specs">
            <span>${esc(specText)}</span>
            <span>No generated mockup</span>
            <span>${esc(countLabel)}</span>
          </div>
        </div>
      `;
    }

    if (layout === 'triple-mockup') {
      const displayFrames = frames.length >= 3 ? frames.slice(0, 3) : [frames[0], frames[1] || frames[0], frames[2] || frames[0]];
      const frameCls = study.id === 'supergig' ? 'cs-hero-direct-item' : 'cs-phone-mockup';
      return `
        <div class="cs-hero-triple">
          ${displayFrames.map((f) => `
            <div class="${frameCls}" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}">
              ${renderImgTag(f.image, f.caption || f.deviceLabel || study.title)}
            </div>
          `).join('')}
        </div>
      `;
    }

    if (layout === 'single-frame') {
      const f = frames[0];
      return `
        <div class="cs-hero-single" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}">
          ${renderImgTag(f.image, f.caption || study.title)}
        </div>
      `;
    }

    if (layout === 'editorial-banner') {
      const f = frames[0];
      return `
        <div class="cs-hero-banner" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}">
          ${renderImgTag(f.image, f.caption || study.title)}
        </div>
      `;
    }

    const f = frames[0];
    return `
      <div class="cs-hero-browser">
        <div class="cs-browser-bar">
          <div class="cs-browser-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="cs-browser-url">${esc(hero.urlBar || study.card?.urlBar || `${study.id}.app`)}</div>
        </div>
        ${renderImgTag(f.image, f.caption || study.title, `data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}"`)}
      </div>
    `;
  }

  function inlineAttr(pathSpec) {
    if (!inlineEditing) return '';
    return `contenteditable="true" data-inline-path="${esc(pathSpec)}"`;
  }

  function renderBlock(blk, sIdx, bIdx, totalBlocks) {
    if (!blk || !blk.type) return '';

    let innerHtml = '';
    switch (blk.type) {
      case 'paragraph':
        innerHtml = `<p class="cs-paragraph" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.text`)}>${esc(blk.text)}</p>`;
        break;

      case 'subheading':
        innerHtml = `
          <div class="cs-subheading-block">
            ${(blk.title || inlineEditing) ? `<h3 class="cs-lead-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</h3>` : ''}
            ${(blk.text || inlineEditing) ? `<p class="cs-paragraph" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.text`)}>${esc(blk.text)}</p>` : ''}
          </div>
        `;
        break;

      case 'metadata-grid':
        innerHtml = `
          <div class="cs-metadata-grid">
            ${(blk.items || []).map((item) => `
              <div class="cs-meta-col">
                <div class="cs-meta-key">${esc(item.label)}</div>
                <div>
                  ${(item.values || []).map((v) => `<div class="cs-meta-val">${esc(v)}</div>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        `;
        break;

      case 'callout':
        innerHtml = `
          <div class="cs-callout-box">
            ${(blk.eyebrow || inlineEditing) ? `<div class="cs-callout-eyebrow" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.eyebrow`)}>${esc(blk.eyebrow)}</div>` : ''}
            ${(blk.title || inlineEditing) ? `<h3 class="cs-callout-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</h3>` : ''}
            ${(blk.text || inlineEditing) ? `<p class="cs-callout-text" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.text`)}>${esc(blk.text)}</p>` : ''}
          </div>
        `;
        break;

      case 'step-cards-grid': {
        const cols = Number(blk.columns) === 2 ? 2 : 3;
        innerHtml = `
          <div class="cs-step-grid" style="--cols:${cols}">
            ${(blk.cards || []).map((card, cIdx) => `
              <div class="cs-step-item">
                ${(card.label || inlineEditing) ? `<div class="cs-step-label" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.cards.${cIdx}.label`)}>${esc(card.label)}</div>` : ''}
                <div class="cs-step-card">
                  ${(card.title || inlineEditing) ? `<div class="cs-step-card-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.cards.${cIdx}.title`)}>${esc(card.title)}</div>` : ''}
                  ${(card.body || inlineEditing) ? `<p class="cs-step-card-body" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.cards.${cIdx}.body`)}>${esc(card.body)}</p>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        `;
        break;
      }

      case 'media-grid': {
        const cols = Math.min(4, Math.max(1, Number(blk.columns) || 3));
        const isDirect = blk.aspect === 'direct' || (activeStudyId === 'supergig' && blk.aspect === 'phone');
        const aspectCls = isDirect ? 'is-direct' : blk.aspect === 'phone' ? 'is-phone' : blk.aspect === 'wide' ? 'is-wide' : '';
        const gridCls = (blk.aspect === 'phone' || isDirect) ? 'is-phone-grid' : '';
        innerHtml = `
          <div class="cs-media-block">
            ${(blk.title || inlineEditing) ? `<div class="cs-media-group-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
            <div class="cs-media-grid ${gridCls}" style="--cols:${cols}">
              ${(blk.items || []).map((item, mIdx) => `
                <figure class="cs-media-card">
                  <div class="cs-media-thumb ${aspectCls}" data-zoom-src="${esc(resolveImg(item.image))}" data-zoom-title="${esc(item.title || '')}" data-zoom-cap="${esc(item.caption || '')}">
                    ${renderImgTag(item.image, item.title || item.caption || 'Case study visual', 'loading="lazy"')}
                  </div>
                  ${(item.title || inlineEditing) ? `<div class="cs-media-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.items.${mIdx}.title`)}>${esc(item.title)}</div>` : ''}
                  ${(item.caption || inlineEditing) ? `<figcaption class="cs-media-caption" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.items.${mIdx}.caption`)}>${esc(item.caption)}</figcaption>` : ''}
                </figure>
              `).join('')}
            </div>
          </div>
        `;
        break;
      }

      case 'carousel': {
        const slides = Array.isArray(blk.slides) ? blk.slides : [];
        if (slides.length === 0) return '';
        const cid = blk.id || `car-${sIdx}-${bIdx}`;
        const currIdx = Math.min(slides.length - 1, carouselIndexMap.get(cid) || 0);
        innerHtml = `
          <div class="cs-carousel" data-carousel-id="${esc(cid)}" data-slide-count="${slides.length}">
            <div class="cs-carousel-viewport">
              <div class="cs-carousel-track" style="transform:translateX(-${currIdx * 100}%)">
                ${slides.map((sl, slIdx) => {
                  const rawFrame = (activeStudyId === 'supergig' && sl.frame === 'phone') ? 'none' : sl.frame;
                  const frameClass = rawFrame === 'phone' ? 'is-phone' : rawFrame === 'none' ? 'is-none' : 'is-browser';
                  return `
                    <div class="cs-carousel-slide">
                      <div class="cs-slide-frame ${frameClass}" data-zoom-src="${esc(resolveImg(sl.image))}" data-zoom-title="${esc(sl.title || '')}" data-zoom-cap="${esc(sl.caption || '')}">
                        ${renderImgTag(sl.image, sl.title || sl.caption || 'Carousel slide')}
                      </div>
                      <div class="cs-slide-meta">
                        ${(sl.title || inlineEditing) ? `<div class="cs-slide-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.slides.${slIdx}.title`)}>${esc(sl.title)}</div>` : ''}
                        ${(sl.caption || inlineEditing) ? `<p class="cs-slide-caption" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.slides.${slIdx}.caption`)}>${esc(sl.caption)}</p>` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
            ${slides.length > 1 ? `
              <div class="cs-carousel-controls">
                <div class="cs-carousel-arrows">
                  <button type="button" class="cs-carousel-arrow" data-car-prev="${esc(cid)}" aria-label="Previous slide">&#8592;</button>
                  <button type="button" class="cs-carousel-arrow" data-car-next="${esc(cid)}" aria-label="Next slide">&#8594;</button>
                </div>
                <div class="cs-carousel-dots" role="tablist" aria-label="Carousel slides">
                  ${slides.map((_, i) => `
                    <button type="button" class="cs-carousel-dot ${i === currIdx ? 'is-active' : ''}" data-car-dot="${esc(cid)}" data-slide-idx="${i}" aria-label="Slide ${i + 1}"></button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        `;
        break;
      }

      case 'image-showcase': {
        const containCls = blk.fit === 'contain' ? 'is-contain' : '';
        innerHtml = `
          <figure class="cs-image-showcase">
            ${(blk.title || inlineEditing) ? `<div class="cs-image-showcase-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
            <div class="cs-image-wrap ${containCls}" data-zoom-src="${esc(resolveImg(blk.image))}" data-zoom-title="${esc(blk.title || '')}" data-zoom-cap="${esc(blk.caption || '')}">
              ${renderImgTag(blk.image, blk.caption || blk.title || 'Showcase visual', 'loading="lazy"')}
            </div>
            ${(blk.caption || inlineEditing) ? `<figcaption class="cs-image-caption" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.caption`)}>${esc(blk.caption)}</figcaption>` : ''}
          </figure>
        `;
        break;
      }

      case 'attachments': {
        const items = (blk.items || []).filter((it) => it && (it.url || inlineEditing));
        if (items.length === 0 && !inlineEditing) return '';
        innerHtml = `
          <div class="cs-attachments-block">
            ${(blk.title || inlineEditing) ? `<div class="cs-table-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title || 'Supporting Documents')}</div>` : ''}
            <div class="cs-attachments-grid">
              ${items.map((att) => {
                const resolved = resolveImg(att.url);
                const ext = (att.url || '').split('?')[0].split('.').pop()?.toUpperCase() || 'LINK';
                const isSafe = ctx.cmsValidator ? ctx.cmsValidator.isSafeUrl(resolved) : true;
                return `
                  <div class="cs-attachment-card">
                    <div class="cs-attachment-ext">${esc(ext.slice(0, 5))}</div>
                    <div class="cs-attachment-info">
                      <div class="cs-attachment-title">${esc(att.title || 'Document')}</div>
                      ${att.caption ? `<div class="cs-attachment-caption">${esc(att.caption)}</div>` : ''}
                    </div>
                    ${resolved && isSafe ? `<a href="${esc(resolved)}" target="_blank" rel="noopener noreferrer" class="cs-attachment-link">Open &nearr;</a>` : `<span class="cs-attachment-missing">No file linked</span>`}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
        break;
      }

      case 'bullet-list': {
        const tag = blk.style === 'numbered' ? 'ol' : 'ul';
        innerHtml = `
          <div class="cs-list-wrap">
            ${(blk.title || inlineEditing) ? `<div class="cs-list-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
            <${tag} class="cs-editorial-list ${blk.style === 'numbered' ? 'is-numbered' : ''}">
              ${(blk.items || []).map((it) => `<li>${esc(it)}</li>`).join('')}
            </${tag}>
          </div>
        `;
        break;
      }

      case 'metrics-row':
        innerHtml = `
          <div class="cs-metrics-grid">
            ${(blk.metrics || []).map((m, mIdx) => `
              <div class="cs-metric-card">
                <div class="cs-metric-val" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.metrics.${mIdx}.value`)}>${esc(m.value)}</div>
                <div class="cs-metric-label" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.metrics.${mIdx}.label`)}>${esc(m.label)}</div>
                ${(m.context || inlineEditing) ? `<p class="cs-metric-ctx" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.metrics.${mIdx}.context`)}>${esc(m.context)}</p>` : ''}
              </div>
            `).join('')}
          </div>
        `;
        break;

      case 'quote':
        innerHtml = `
          <blockquote class="cs-quote-card">
            <p class="cs-quote-text" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.quote`)}>${esc(blk.quote)}</p>
            ${(blk.attribution || inlineEditing) ? `<footer class="cs-quote-attr" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.attribution`)}>${esc(blk.attribution)}</footer>` : ''}
          </blockquote>
        `;
        break;

      case 'split-two-col':
        innerHtml = `
          <div class="cs-split-grid">
            <div class="cs-split-col">
              ${(blk.left?.title || inlineEditing) ? `<h3 class="cs-split-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.left.title`)}>${esc(blk.left?.title)}</h3>` : ''}
              ${(blk.left?.text || inlineEditing) ? `<p class="cs-split-text" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.left.text`)}>${esc(blk.left?.text)}</p>` : ''}
            </div>
            <div class="cs-split-col">
              ${(blk.right?.title || inlineEditing) ? `<h3 class="cs-split-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.right.title`)}>${esc(blk.right?.title)}</h3>` : ''}
              ${(blk.right?.text || inlineEditing) ? `<p class="cs-split-text" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.right.text`)}>${esc(blk.right?.text)}</p>` : ''}
            </div>
          </div>
        `;
        break;

      case 'table': {
        const cols = Array.isArray(blk.columns) ? blk.columns : [];
        const rows = Array.isArray(blk.rows) ? blk.rows : [];
        innerHtml = `
          <div class="cs-table-block">
            ${(blk.title || inlineEditing) ? `<div class="cs-table-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
            <div class="cs-table-wrap">
              <table class="cs-table">
                ${cols.length ? `
                  <thead>
                    <tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>
                  </thead>
                ` : ''}
                <tbody>
                  ${rows.map((row) => `
                    <tr>${(Array.isArray(row) ? row : []).map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            ${(blk.caption || inlineEditing) ? `<div class="cs-table-caption" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.caption`)}>${esc(blk.caption)}</div>` : ''}
          </div>
        `;
        break;
      }

      default:
        return '';
    }

    if (!inlineEditing) {
      return `<div class="cs-block-shell" data-cs-blk-id="${esc(blk.id)}">${innerHtml}</div>`;
    }

    return `
      <div class="cs-block-shell is-editable" data-cs-blk-id="${esc(blk.id)}">
        <div class="cs-inline-blk-bar">
          <span class="cs-inline-blk-type">${esc(blk.type)}</span>
          <div class="cs-inline-blk-btns">
            <button type="button" data-inline-blk="edit" data-s="${sIdx}" data-b="${bIdx}">Edit in Studio</button>
            <button type="button" data-inline-blk="up" data-s="${sIdx}" data-b="${bIdx}" ${bIdx === 0 ? 'disabled' : ''}>&uarr;</button>
            <button type="button" data-inline-blk="down" data-s="${sIdx}" data-b="${bIdx}" ${bIdx === totalBlocks - 1 ? 'disabled' : ''}>&darr;</button>
            <button type="button" data-inline-blk="dup" data-s="${sIdx}" data-b="${bIdx}">Dup</button>
            <button type="button" data-inline-blk="del" data-s="${sIdx}" data-b="${bIdx}" class="danger">&times;</button>
          </div>
        </div>
        ${innerHtml}
      </div>
    `;
  }

  function setupScrollSpy(study, initialSectionId = null) {
    if (scrollSpyCleanup) {
      scrollSpyCleanup();
      scrollSpyCleanup = null;
    }

    const sections = Array.from(modalContent.querySelectorAll('[data-cs-section-id]'));
    const tocButtons = Array.from(modalContent.querySelectorAll('[data-toc-target]'));
    if (sections.length === 0 || tocButtons.length === 0) return;

    function setActiveSection(secId) {
      tocButtons.forEach((btn) => {
        const isMatch = btn.getAttribute('data-toc-target') === secId;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-current', isMatch ? 'true' : 'false');
      });
      if (study && modalOverlay.classList.contains('open')) {
        updateModalDocumentTitle(study, secId);
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.getAttribute('data-cs-section-id'));
        }
      },
      { root: readerScroll, rootMargin: '-18% 0px -65% 0px', threshold: 0.01 }
    );

    sections.forEach((s) => observer.observe(s));
    const initialMatch = initialSectionId && sections.some((s) => s.getAttribute('data-cs-section-id') === initialSectionId)
      ? initialSectionId
      : sections[0].getAttribute('data-cs-section-id');
    setActiveSection(initialMatch);

    scrollSpyCleanup = () => observer.disconnect();
  }

  function updateCarouselDom(cid, nextIdx) {
    const carEl = modalContent.querySelector(`[data-carousel-id="${CSS.escape(cid)}"]`);
    if (!carEl) return;
    const total = Number(carEl.getAttribute('data-slide-count')) || 1;
    const clamped = ((nextIdx % total) + total) % total;
    carouselIndexMap.set(cid, clamped);
    const track = carEl.querySelector('.cs-carousel-track');
    if (track) track.style.transform = `translateX(-${clamped * 100}%)`;
    carEl.querySelectorAll('[data-car-dot]').forEach((dot) => {
      dot.classList.toggle('is-active', Number(dot.getAttribute('data-slide-idx')) === clamped);
    });
  }

  function renderCaseStudyView(id, { preserveScroll = false, targetSection = null } = {}) {
    const study = ctx.caseStudies?.getById(id) || ctx.caseStudies?.getAll()[0];
    if (!study) return;
    activeStudyId = study.id;

    const prevScroll = preserveScroll ? readerScroll.scrollTop : 0;
    const nextStudy = ctx.caseStudies?.getNext(study.id);
    const sections = study.sections || [];
    const backdropImg = (study.hero?.layout === 'mockup-placeholder' && !study.hero?.backdropImage)
      ? ''
      : resolveImg(study.hero?.backdropImage || study.card?.image);
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    const ctaUrl = study.hero?.ctaUrl || '#';
    const ctaIsHash = ctaUrl.startsWith('#');

    const tocLinksHtml = sections.map((sec, idx) => `
      <button type="button" class="cs-toc-link ${idx === 0 ? 'is-active' : ''}" data-toc-target="${esc(sec.id)}">
        <span>${esc(sec.navLabel || sec.eyebrow || `Section ${idx + 1}`)}</span>
      </button>
    `).join('');

    const mobilePillsHtml = sections.map((sec, idx) => `
      <button type="button" class="cs-mobile-pill ${idx === 0 ? 'is-active' : ''}" data-toc-target="${esc(sec.id)}">
        ${esc(sec.navLabel || sec.eyebrow || `Section ${idx + 1}`)}
      </button>
    `).join('');

    const sectionsHtml = sections.map((sec, sIdx) => {
      const bandClass = sec.variant === 'callout-band' ? 'cs-section--callout-band' : '';
      const blocks = sec.blocks || [];
      const blocksHtml = blocks.map((b, bIdx) => renderBlock(b, sIdx, bIdx, blocks.length)).join('');
      return `
        <section class="cs-section ${bandClass}" id="cs-sec-${esc(sec.id)}" data-cs-section-id="${esc(sec.id)}">
          <header class="cs-section-head">
            ${(sec.eyebrow || inlineEditing) ? `<div class="cs-eyebrow" ${inlineAttr(`sec:${sIdx}.eyebrow`)}>${esc(sec.eyebrow)}</div>` : ''}
            ${(sec.heading || inlineEditing) ? `<h2 class="cs-section-heading" ${inlineAttr(`sec:${sIdx}.heading`)}>${esc(sec.heading)}</h2>` : ''}
          </header>
          <div class="cs-section-blocks">${blocksHtml}</div>
          ${inlineEditing ? `
            <div class="cs-inline-sec-add">
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="paragraph">+ Paragraph</button>
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="subheading">+ Subheading</button>
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="image-showcase">+ Image</button>
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="callout">+ Callout</button>
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="table">+ Table</button>
            </div>
          ` : ''}
        </section>
      `;
    }).join('');

    const studyAttachments = (study.attachments || []).filter((a) => a && a.url);
    const studyAttachmentsHtml = studyAttachments.length > 0 ? `
      <section class="cs-section cs-attachments-section">
        <header class="cs-section-head">
          <div class="cs-eyebrow">RESOURCES &amp; DELIVERABLES</div>
          <h2 class="cs-section-heading">Attached Specifications &amp; Artifacts</h2>
        </header>
        <div class="cs-attachments-grid">
          ${studyAttachments.map((att) => {
            const resolved = resolveImg(att.url);
            const ext = (att.url || '').split('?')[0].split('.').pop()?.toUpperCase() || 'FILE';
            return `
              <div class="cs-attachment-card">
                <div class="cs-attachment-ext">${esc(ext.slice(0, 5))}</div>
                <div class="cs-attachment-info">
                  <div class="cs-attachment-title">${esc(att.title)}</div>
                  ${att.caption ? `<div class="cs-attachment-caption">${esc(att.caption)}</div>` : ''}
                </div>
                ${resolved ? `<a href="${esc(resolved)}" target="_blank" rel="noopener noreferrer" class="cs-attachment-link">Open &nearr;</a>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </section>
    ` : '';

    const inlineBanner = inlineEditing ? `
      <div class="cs-inline-edit-banner">
        <span><strong>Inline Edit Mode Active</strong> &mdash; Click any heading, paragraph, callout, metric, or caption to edit directly. Changes autosave automatically.</span>
        <button type="button" class="cs-topbar-btn" data-cs-toggle-inline>Done Editing</button>
      </div>
    ` : '';

    modalContent.innerHTML = `
      <div class="cs-hero">
        <div class="cs-topbar">
          <div class="cs-topbar-left">
            <button type="button" class="cs-topbar-btn" data-cs-close aria-label="Back to Selected Work">
              <span>&larr;</span>
              <span>Back to Work</span>
            </button>
            <span class="cs-topbar-brand">${esc(study.title)}</span>
          </div>
          <div class="cs-topbar-right">
            <button type="button" class="cs-topbar-btn" data-cs-theme-swap="${nextTheme}" title="Switch Light / Dark Editorial Paper Mode">
              <span>${currentTheme === 'light' ? 'Dark Mode' : 'Paper Light'}</span>
            </button>
            <button type="button" class="cs-topbar-btn ${inlineEditing ? 'is-active' : ''}" data-cs-toggle-inline title="Toggle Inline Editing on this Page">
              <span>${inlineEditing ? 'Inline: ON' : 'Inline Edit'}</span>
            </button>
            <button type="button" class="cs-topbar-btn ${studioOpen ? 'is-active' : ''}" data-cs-toggle-studio>
              <span>Studio CMS</span>
            </button>
            <button type="button" class="cs-topbar-btn" data-cs-close aria-label="Close Case Study">
              <span>ESC &times;</span>
            </button>
          </div>
        </div>

        <div class="cs-hero-backdrop" aria-hidden="true">
          ${backdropImg ? `<img src="${esc(backdropImg)}" alt="" />` : ''}
        </div>
        <div class="cs-hero-scrim" aria-hidden="true"></div>

        <div class="cs-hero-stage">${renderHeroStage(study)}</div>
      </div>

      ${inlineBanner}

      <div class="cs-mobile-sticky-bar">
        <div class="cs-mobile-bar-top">
          <button type="button" class="cs-mobile-back" data-cs-close>&larr; Back</button>
          <div class="cs-mobile-title">${esc(study.title)}</div>
          <button type="button" class="cs-mobile-back" data-cs-toggle-studio>CMS</button>
        </div>
        <div class="cs-mobile-pills" role="navigation" aria-label="Case Study Chapters">
          ${mobilePillsHtml}
        </div>
      </div>

      <div class="cs-body-shell">
        <aside class="cs-sidebar" aria-label="Case Study Navigation">
          <button type="button" class="cs-back-link" data-cs-close>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
              <path d="M13 7H1M1 7L6.5 1.5M1 7L6.5 12.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>BACK</span>
          </button>

          <div class="cs-sidebar-header">
            <h1 class="cs-sidebar-title">${esc(study.title)}</h1>
            <div class="cs-sidebar-meta">${esc(study.category)} &bull; ${esc(study.year)}</div>
          </div>

          <nav class="cs-toc-nav" aria-label="Section Jump Links">
            ${tocLinksHtml}
          </nav>

          <div class="cs-sidebar-actions">
            ${study.hero?.ctaLabel ? (
              ctaIsHash
                ? `<button type="button" class="cs-sidebar-cta" data-toc-target="${esc(ctaUrl.replace(/^#/, ''))}">${esc(study.hero.ctaLabel)}</button>`
                : `<a href="${esc(ctaUrl)}" target="_blank" rel="noopener noreferrer" class="cs-sidebar-cta">${esc(study.hero.ctaLabel)} &nearr;</a>`
            ) : ''}
            <button type="button" class="cs-sidebar-edit-btn" data-cs-toggle-studio>
              <span>Open Case Study CMS</span>
            </button>
          </div>
        </aside>

        <article class="cs-content-col">
          ${sectionsHtml}
          ${studyAttachmentsHtml}

          ${nextStudy && nextStudy.id !== study.id ? `
            <div class="cs-next-row">
              <button type="button" class="cs-next-btn" data-cs-next="${esc(nextStudy.id)}">
                <span>${esc(nextStudy.title)}: ${esc(nextStudy.category.split('•')[0].trim())}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <path d="M1 7H13M13 7L7.5 1.5M13 7L7.5 12.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          ` : ''}
        </article>
      </div>

      <footer class="cs-reader-footer">
        <div class="cs-reader-footer-inner">
          <div class="cs-footer-statement">Making digital products intuitive, scalable, and memorable.</div>
          <div class="cs-footer-cols">
            <div>
              <div class="cs-footer-col-label">Navigate</div>
              <div class="cs-footer-links">
                <button type="button" class="cs-footer-link" data-cs-close>All Case Studies</button>
                <button type="button" class="cs-footer-link" data-cs-toggle-studio>Open Case Study CMS</button>
              </div>
            </div>
            <div>
              <div class="cs-footer-col-label">Connect</div>
              <div class="cs-footer-links">
                <a href="mailto:Abeypaul13@gmail.com" class="cs-footer-link">Email Abey Paul</a>
                <a href="https://www.linkedin.com/in/abeypaul" target="_blank" rel="noopener noreferrer" class="cs-footer-link">LinkedIn</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    `;

    bindViewInteractions(study);
    setupScrollSpy(study, targetSection);
    updateModalDocumentTitle(study, targetSection);

    if (preserveScroll) {
      readerScroll.scrollTop = prevScroll;
    } else if (targetSection) {
      scrollToSectionInstant(targetSection);
    } else {
      readerScroll.scrollTop = 0;
    }
  }

  function applyInlinePathValue(studyId, pathSpec, newVal) {
    const parts = pathSpec.split('.');
    ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
      const sPart = parts[0];
      const sIdx = Number(sPart.replace('sec:', ''));
      const sec = cs.sections?.[sIdx];
      if (!sec) return cs;

      if (parts.length === 2) {
        sec[parts[1]] = newVal;
        return cs;
      }

      const bIdx = Number(parts[1].replace('blk:', ''));
      const blk = sec.blocks?.[bIdx];
      if (!blk) return cs;

      if (parts.length === 3) {
        blk[parts[2]] = newVal;
      } else if (parts.length === 4) {
        blk[parts[2]] = blk[parts[2]] || {};
        blk[parts[2]][parts[3]] = newVal;
      } else if (parts.length === 5) {
        const arr = blk[parts[2]];
        const itemIdx = Number(parts[3]);
        if (arr?.[itemIdx]) arr[itemIdx][parts[4]] = newVal;
      }
      return cs;
    }, { coalesceUndo: true, reason: 'inline-edit' });
  }

  function bindViewInteractions(study) {
    modalContent.querySelectorAll('[data-cs-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal());
    });

    modalContent.querySelectorAll('[data-cs-toggle-studio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.audio?.click();
        setStudioOpen(!studioOpen);
      });
    });

    modalContent.querySelectorAll('[data-cs-toggle-inline]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.audio?.click();
        setInlineEditing(!inlineEditing);
        if (studioOpen && studio) studio.render(studioDrawer, activeStudyId);
      });
    });

    modalContent.querySelectorAll('[data-cs-theme-swap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextPref = btn.getAttribute('data-cs-theme-swap');
        ctx.theme?.applyTheme(nextPref, true);
        ctx.audio?.click();
        renderCaseStudyView(activeStudyId, { preserveScroll: true });
      });
    });

    modalContent.querySelectorAll('[data-toc-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const secId = btn.getAttribute('data-toc-target');
        const target = modalContent.querySelector(`[data-cs-section-id="${CSS.escape(secId)}"]`);
        if (target) {
          userManuallyScrolled = true;
          pendingTargetSection = null;
          ctx.audio?.click();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          updateModalDocumentTitle(study, secId);
          try {
            history.replaceState(null, '', `#case/${study.id}/${secId}`);
          } catch (_) {}
        }
      });
    });

    modalContent.querySelectorAll('[data-cs-next]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.getAttribute('data-cs-next');
        ctx.audio?.chime(true);
        openCaseStudy(nextId, { keepStudio: studioOpen });
      });
    });

    modalContent.querySelectorAll('[data-car-prev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-car-prev');
        ctx.audio?.click();
        updateCarouselDom(cid, (carouselIndexMap.get(cid) || 0) - 1);
      });
    });

    modalContent.querySelectorAll('[data-car-next]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-car-next');
        ctx.audio?.click();
        updateCarouselDom(cid, (carouselIndexMap.get(cid) || 0) + 1);
      });
    });

    modalContent.querySelectorAll('[data-car-dot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-car-dot');
        const idx = Number(btn.getAttribute('data-slide-idx')) || 0;
        ctx.audio?.click();
        updateCarouselDom(cid, idx);
      });
    });

    // Broken image detection & graceful placeholder
    modalContent.querySelectorAll('img[data-raw-src]').forEach((img) => {
      const rawSrc = img.getAttribute('data-raw-src');
      img.addEventListener('load', () => {
        ctx.caseStudies?.reportBrokenUrl(rawSrc, false);
      });
      img.addEventListener('error', () => {
        ctx.caseStudies?.reportBrokenUrl(rawSrc, true);
        const parent = img.parentElement;
        if (!parent || parent.querySelector('.cs-missing-asset')) return;
        img.style.display = 'none';
        const fallback = document.createElement('div');
        fallback.className = 'cs-missing-asset';
        fallback.innerHTML = `<span>Missing file: ${esc(rawSrc)}</span><button type="button" class="cs-missing-fix-btn">Fix in Studio Assets</button>`;
        fallback.querySelector('.cs-missing-fix-btn')?.addEventListener('click', (e) => {
          e.stopPropagation();
          setStudioOpen(true, 'assets');
        });
        parent.appendChild(fallback);
      });
    });

    modalContent.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (inlineEditing && e.target.closest('[contenteditable="true"], .cs-inline-blk-bar')) return;
        const src = el.getAttribute('data-zoom-src');
        const title = el.getAttribute('data-zoom-title') || '';
        const cap = el.getAttribute('data-zoom-cap') || '';
        if (!src || !lightbox || !lightboxImg) return;
        lightboxImg.src = src;
        lightboxImg.alt = title || cap;
        if (lightboxTitle) lightboxTitle.textContent = title;
        if (lightboxCap) lightboxCap.textContent = (cap && cap !== title) ? cap : '';
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
      });
    });

    // Inline Editing Bindings
    if (inlineEditing) {
      modalContent.querySelectorAll('[data-inline-path]').forEach((el) => {
        el.addEventListener('focus', () => {
          isTypingInline = true;
        });
        el.addEventListener('input', () => {
          isTypingInline = true;
          const pathSpec = el.getAttribute('data-inline-path');
          applyInlinePathValue(study.id, pathSpec, el.innerText.replace(/\r\n/g, '\n'));
        });
        el.addEventListener('blur', () => {
          isTypingInline = false;
          if (studioOpen && studio) studio.render(studioDrawer, activeStudyId);
        });
      });

      modalContent.querySelectorAll('[data-inline-blk]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const act = btn.getAttribute('data-inline-blk');
          const sIdx = Number(btn.getAttribute('data-s'));
          const bIdx = Number(btn.getAttribute('data-b'));
          if (act === 'edit') {
            setStudioOpen(true, 'sections');
            studio?.focusBlock(sIdx, studioDrawer, activeStudyId);
          } else if (act === 'up') {
            ctx.caseStudies.moveBlock(study.id, sIdx, bIdx, -1);
            if (studioOpen && studio) studio.render(studioDrawer, activeStudyId);
          } else if (act === 'down') {
            ctx.caseStudies.moveBlock(study.id, sIdx, bIdx, 1);
            if (studioOpen && studio) studio.render(studioDrawer, activeStudyId);
          } else if (act === 'dup') {
            ctx.caseStudies.duplicateBlock(study.id, sIdx, bIdx);
            if (studioOpen && studio) studio.render(studioDrawer, activeStudyId);
          } else if (act === 'del') {
            ctx.caseStudies.removeBlock(study.id, sIdx, bIdx);
            if (studioOpen && studio) studio.render(studioDrawer, activeStudyId);
          }
        });
      });

      modalContent.querySelectorAll('[data-inline-add-blk]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sIdx = Number(btn.getAttribute('data-inline-add-blk'));
          const blkType = btn.getAttribute('data-blk-type') || 'paragraph';
          ctx.caseStudies.addBlock(study.id, sIdx, blkType);
          if (studioOpen && studio) studio.render(studioDrawer, activeStudyId);
        });
      });
    }
  }

  function closeLightbox() {
    if (!lightbox) return;
    blurFocusedDescendant(lightbox);
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg?.removeAttribute('src');
  }

  function openCaseStudy(id, options = {}) {
    const first = ctx.caseStudies?.getAll()[0];
    const targetId = id || first?.id;
    if (!targetId) return;

    lastFocusedEl = options.returnFocusEl || lastFocusedEl || document.activeElement;
    pendingTargetSection = options.targetSection || null;
    userManuallyScrolled = false;

    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    renderCaseStudyView(targetId, { targetSection: pendingTargetSection });

    if (pendingTargetSection) {
      requestAnimationFrame(() => {
        if (!userManuallyScrolled && pendingTargetSection) {
          scrollToSectionInstant(pendingTargetSection);
        }
      });
    }

    if (options.openStudio || options.keepStudio) {
      setStudioOpen(true, options.studioTab || null);
    } else {
      setStudioOpen(false);
    }

    try {
      const hash = options.targetSection ? `#case/${targetId}/${options.targetSection}` : `#case/${targetId}`;
      if (window.location.hash !== hash) history.replaceState(null, '', hash);
    } catch (_) {}

    ctx.audio?.chime(true);
    if (!pendingTargetSection) readerScroll.focus();
    else readerScroll.focus({ preventScroll: true });
    ctx.cursor?.rebind();
  }

  function closeModal() {
    if (!modalOverlay.classList.contains('open')) return;
    closeLightbox();
    setStudioOpen(false);
    inlineEditing = false;
    pendingTargetSection = null;
    blurFocusedDescendant(modalOverlay);
    modalOverlay.classList.remove('is-inline-editing');
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.title = baseDocTitle;
    if (scrollSpyCleanup) {
      scrollSpyCleanup();
      scrollSpyCleanup = null;
    }
    try {
      if (window.location.hash.startsWith('#case/')) history.replaceState(null, '', '#work');
    } catch (_) {}
    ctx.audio?.chime(false);
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
    lastFocusedEl = null;
  }

  // Event Bus Subscriptions
  ctx.events.on('case-study:open', (payload = {}) => {
    openCaseStudy(payload.id, payload);
  });

  ctx.events.on('case-study:studio', (payload = {}) => {
    const first = ctx.caseStudies?.getAll()[0];
    openCaseStudy(payload.id || activeStudyId || first?.id, {
      openStudio: true,
      studioTab: payload.tab || 'library',
      returnFocusEl: payload.returnFocusEl
    });
  });

  ctx.events.on('case-studies:change', (payload = {}) => {
    if (modalOverlay.classList.contains('open') && activeStudyId && !isTypingInline) {
      const skipReasons = new Set(['update-case-study', 'update-section', 'update-block', 'inline-edit', 'update-asset-ref']);
      if (!skipReasons.has(payload.reason) || !studioOpen) {
        const useTarget = payload.reason === 'hydrate' && pendingTargetSection && !userManuallyScrolled;
        renderCaseStudyView(activeStudyId, useTarget ? { targetSection: pendingTargetSection } : { preserveScroll: true });
        if (useTarget) {
          requestAnimationFrame(() => {
            if (!userManuallyScrolled && pendingTargetSection) {
              scrollToSectionInstant(pendingTargetSection);
            }
          });
        }
      }
      if (studioOpen && studio && payload.reason === 'hydrate') {
        studio.render(studioDrawer, activeStudyId);
      }
    }
  });

  readerScroll.addEventListener('wheel', () => { userManuallyScrolled = true; }, { passive: true });
  readerScroll.addEventListener('touchstart', () => { userManuallyScrolled = true; }, { passive: true });

  ctx.events.on('theme:change', () => {
    if (modalOverlay.classList.contains('open') && activeStudyId) {
      renderCaseStudyView(activeStudyId, { preserveScroll: true });
    }
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox?.classList.contains('is-open')) {
        closeLightbox();
      } else if (modalOverlay.classList.contains('open')) {
        closeModal();
      }
    }
  });

  function checkHashRoute() {
    const h = window.location.hash || '';
    if (h.startsWith('#case/')) {
      const parts = h.slice('#case/'.length).split('/').filter(Boolean);
      if (parts[0]) openCaseStudy(parts[0], { targetSection: parts[1] || null });
    }
  }
  window.addEventListener('hashchange', checkHashRoute);
  setTimeout(checkHashRoute, 30);

  ctx.registerSection(meta, modalOverlay);
}
return { meta, mount };
})();

  // [FOOTER / SITE INDEX] Site Footer & Colophon
  const Section_footer = (() => {
/* [SECTION: footer | FOOTER / SITE INDEX] Self-Contained Controller */
const meta = {
  id: 'footer',
  anchor: 'site-footer',
  layerId: 'layer-05-footer',
  title: 'Site Footer & Colophon',
  label: 'FOOTER / SITE INDEX'
};
function mount(footerEl, ctx) {
  if (!footerEl) return;

  const btn = footerEl.querySelector('#back-to-top');
  btn?.addEventListener('click', (e) => {
    e.preventDefault();
    ctx.audio?.click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  ctx.registerSection(meta, footerEl);
}
return { meta, mount };
})();

  // [FOOTER / INTERACTIVE STAGE] Interactive Critters Stage
  const Section_footer_critters = (() => {
/* [SECTION: footer-critters | FOOTER / INTERACTIVE STAGE] Self-Contained WebGL Critter Physics & Wordmark Controller */
const meta = {
  id: 'footer-critters',
  anchor: 'footer-critters',
  layerId: 'layer-05-footer',
  title: 'Interactive Critters Stage',
  label: 'FOOTER / INTERACTIVE STAGE'
};

const DEFAULT_CRITTERS = [
  { shape: 'cloud', colors: ['#f0bc14', '#ffdc64'], eyes: 'dashes', size: 1.08 },
  { shape: 'flower', colors: ['#e26a9d', '#ffbdd9'], eyes: 'short', size: 0.86 },
  { shape: 'cube', colors: ['#2e7ed6', '#b3e0ff'], eyes: 'pills', size: 1.22 },
  { shape: 'triangle', colors: ['#fc3b2f', '#ffa89c'], eyes: 'short', size: 1.05 },
  { shape: 'bean', colors: ['#32b763', '#baf3ca'], eyes: 'big', size: 0.96 },
  { shape: 'puff', colors: ['#a88cf0', '#e6dcff'], eyes: 'pills', size: 0.95 }
];

// #region physics
// Screen-space 2D bodies in stage pixels: x right, y up from the stage bottom.

function unitFor(w) {
  return Math.max(40, Math.min(150, w < 640 ? w / 8.8 : w / 9.4));
}

function floorFor(unit) {
  return 10 + unit * 0.16;
}

function makeBody(r, wall = r) {
  return { x: 0, y: -9999, vx: 0, vy: 0, a: 0, va: 0, r, wall, live: false, held: false, onFloor: false };
}

function dropStart(b, i, n, world, rnd) {
  const lane = (i + 0.5 + (rnd() - 0.5) * 0.6) / n;
  b.live = true;
  b.held = false;
  b.onFloor = false;
  b.x = Math.min(world.w - b.wall, Math.max(b.wall, lane * world.w));
  b.y = world.h + b.r + 40 + rnd() * 160;
  b.vx = (rnd() - 0.5) * 140;
  b.vy = -60 - rnd() * 120;
  b.a = (rnd() - 0.5) * 1.2;
  b.va = (rnd() - 0.5) * 3;
}

function restInRow(bodies, world) {
  const gap = world.w / (bodies.length + 1);
  bodies.forEach((b, i) => {
    b.live = true;
    b.x = gap * (i + 1);
    b.y = world.floor + b.r;
    b.vx = b.vy = b.a = b.va = 0;
    b.onFloor = true;
  });
}

function stepBodies(bodies, world, dt, hand) {
  const impacts = [];
  const e = Math.max(0, Math.min(0.9, world.bounce));
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    impacts[i] = 0;
    if (!b.live) continue;
    if (b.held && hand) {
      // a stiff spring to the hand, kept inside the stage
      const tx = Math.min(world.w - b.wall, Math.max(b.wall, hand.x));
      const ty = Math.min(world.h - b.r * 0.6, Math.max(world.floor + b.r, hand.y));
      b.vx = (tx - b.x) * 18;
      b.vy = (ty - b.y) * 18;
      b.va += (-b.vx * 0.00025 - b.va) * 4 * dt;
    } else {
      b.vy -= world.gravity * dt;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += b.va * dt;
    b.onFloor = false;
    if (b.y - b.r < world.floor) {
      b.y = world.floor + b.r;
      if (b.vy < -80) impacts[i] = Math.min(1, -b.vy / 1400);
      b.vy = -b.vy * e;
      if (Math.abs(b.vy) < 60) b.vy = 0;
      b.onFloor = true;
      b.vx *= 1 - 3 * dt;
      // rolling: spin follows the ground speed
      b.va += (-b.vx / b.r - b.va) * Math.min(1, 3 * dt);
    }
    if (b.x - b.wall < 0) {
      b.x = b.wall;
      b.vx = Math.abs(b.vx) * e;
    }
    if (b.x + b.wall > world.w) {
      b.x = world.w - b.wall;
      b.vx = -Math.abs(b.vx) * e;
    }
    b.va *= 1 - 0.6 * dt;
    if (b.onFloor) {
      // sit back up: a spring toward upright on the shortest way round
      const tilt = Math.atan2(Math.sin(b.a), Math.cos(b.a));
      b.va += -tilt * 38 * dt;
      b.va *= 1 - 4 * dt;
    }
  }
  // soft discs: overlap pushed apart half each, closing speed reflected
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const p = bodies[i];
      const q = bodies[j];
      if (!p.live || !q.live) continue;
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const d = Math.hypot(dx, dy);
      const min = (p.r + q.r) * 0.92;
      if (d <= 0 || d >= min) continue;
      const nx = dx / d;
      const ny = dy / d;
      const half = (min - d) / 2;
      p.x -= nx * half;
      p.y -= ny * half;
      q.x += nx * half;
      q.y += ny * half;
      const closing = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (closing < 0) {
        const jn = (-(1 + e) * closing) / 2;
        p.vx -= jn * nx;
        p.vy -= jn * ny;
        q.vx += jn * nx;
        q.vy += jn * ny;
        const slide = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx;
        p.va += slide * 0.002;
        q.va -= slide * 0.002;
      }
    }
  }
  // a crowded row can shove a body back past a wall or into the floor: those have the last word
  for (const b of bodies) {
    if (!b.live) continue;
    if (b.x - b.wall < 0) b.x = b.wall;
    if (b.x + b.wall > world.w) b.x = world.w - b.wall;
    if (b.y - b.r < world.floor) {
      b.y = world.floor + b.r;
      if (b.vy < 0) b.vy = 0;
    }
    // a held body can't be shoved up out of the stage by the crowd it's dragged into
    if (b.held && hand && b.y > world.h - b.r * 0.6) b.y = world.h - b.r * 0.6;
  }
  return impacts;
}

function bodyAt(bodies, x, y) {
  for (let i = bodies.length - 1; i >= 0; i--) {
    const b = bodies[i];
    if (b.live && Math.hypot(b.x - x, b.y - y) < b.r * 0.95) return i;
  }
  return -1;
}

function arcFor(i, n, w) {
  const c = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
  return { x: w * 0.14 * c, y: w * 0.2 * c * c, deg: w * 13 * c };
}

function bendFor(top, height, viewport) {
  const seen = (viewport - top) / Math.max(1, height);
  return 1 - Math.min(1, Math.max(0, seen));
}
// #endregion

// ---------- creatures ----------

const FUR_VERT =
  'attribute vec3 aRoot;attribute vec3 aNrm;attribute vec4 aHair;' +
  'uniform float uTime,uWind,uJolt,uStroke;uniform vec3 uHand;' +
  'varying float vS;varying float vTint;varying vec3 vN;' +
  'void main(){' +
  'float s=position.y;float s2=s*s;vec3 n=normalize(aNrm);' +
  'vec3 ref=abs(n.y)<0.9?vec3(0.,1.,0.):vec3(1.,0.,0.);' +
  'vec3 u=normalize(cross(n,ref));vec3 v=cross(n,u);' +
  'float cs=cos(aHair.x),sn=sin(aHair.x);vec3 side=u*cs+v*sn;vec3 lean=v*cs-u*sn;' +
  'float len=aHair.y;' +
  'vec3 p=aRoot+side*position.x+n*s*len+lean*aHair.z*s2*len;' +
  'float sway=0.7*sin(uTime*1.1+dot(aRoot,vec3(1.6,1.2,1.4)))+0.3*sin(uTime*1.7+dot(aRoot,vec3(-2.,2.5,.6)));' +
  'vec3 wd=normalize(vec3(1.,0.,.45));wd-=n*dot(wd,n);' +
  'p+=wd*(sway*uWind*s2*len*.55);' +
  'p+=side*(sin(uTime*32.+aHair.w*40.)*uJolt*s2*len*.45);' +
  'vec3 off=aRoot-uHand;float f=uStroke*smoothstep(.42,0.,length(off));' +
  'vec3 tang=off-n*dot(off,n);tang=length(tang)>1e-4?normalize(tang):side;' +
  'p+=tang*(f*s2*len*1.5)-n*(f*s*len*.35);' +
  'vS=s;vTint=aHair.w;vN=normalize(mat3(modelMatrix)*n);' +
  'gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';

const FUR_FRAG =
  'uniform vec3 uRoot,uMid,uTip,uSun;varying float vS;varying float vTint;varying vec3 vN;' +
  'void main(){' +
  'vec3 c=mix(uRoot,uMid,smoothstep(0.,.45,vS));c=mix(c,uTip,smoothstep(.5,1.,vS));' +
  'c*=.94+vTint*.12;' +
  'float lit=max(dot(normalize(vN),normalize(uSun)),0.)*.32+.8;' +
  'c*=lit*mix(.86,1.,smoothstep(0.,.5,vS));' +
  'gl_FragColor=vec4(c,1.);}';

const EYES = {
  pills: [0.055, 0.11, 0, 0.13],
  short: [0.04, 0.06, 0, 0.1],
  dashes: [0.038, 0.13, 1.2, 0.15],
  big: [0.068, 0.11, 0, 0.115]
};

const EYE_LINE = {
  cloud: 0.05,
  flower: 0.05,
  cube: 0.05,
  triangle: -0.16,
  bean: 0.02,
  puff: -0.03
};

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function strandCard() {
  const segs = 5;
  const pos = [];
  const idx = [];
  for (let k = 0; k <= segs; k++) {
    const t = k / segs;
    const half = 0.019 * Math.pow(1 - t, 0.85) + 0.0008;
    pos.push(-half, t, 0, half, t, 0);
  }
  for (let k = 0; k < segs; k++) {
    const a = k * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return { pos, idx };
}

function initWordmark(sectionEl) {
  const frameEl = sectionEl.querySelector('.fcf-frame');
  const word = sectionEl.querySelector('.fcf-word');
  const haze = sectionEl.querySelector('.fcf-haze');
  if (!frameEl || !word) return () => {};

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glyphs = Array.from(word.querySelectorAll('.fcf-ch'));

  const syncHaze = () => {
    if (!haze) return;
    haze.style.top = '0px';
    haze.style.height = Math.max(40, Math.min(140, word.offsetTop - 4)) + 'px';
  };

  const fit = () => {
    word.style.fontSize = '100px';
    const natural = word.scrollWidth;
    if (natural > 0) {
      word.style.fontSize = Math.max(40, (100 * frameEl.clientWidth * 0.965) / natural) + 'px';
    }
    syncHaze();
  };

  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(frameEl);
  let alive = true;
  document.fonts?.ready.then(() => {
    if (alive) fit();
  }).catch(() => {});

  if (reduced) {
    return () => {
      alive = false;
      ro.disconnect();
    };
  }

  let bend = 1;
  let raf = 0;
  const aim = () => {
    const r = frameEl.getBoundingClientRect();
    return bendFor(r.top, r.height, window.innerHeight);
  };
  const paint = (w) => {
    glyphs.forEach((g, i) => {
      const a = arcFor(i, glyphs.length, w);
      g.style.transform =
        w < 1e-3
          ? ''
          : 'translate(' + a.x.toFixed(4) + 'em,' + a.y.toFixed(4) + 'em) rotate(' + a.deg.toFixed(2) + 'deg)';
    });
  };
  const tick = () => {
    raf = 0;
    const goal = aim();
    bend += (goal - bend) * 0.14;
    if (Math.abs(goal - bend) < 1e-3) bend = goal;
    paint(bend);
    if (bend !== goal) raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  bend = aim();
  paint(bend);
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);

  return () => {
    alive = false;
    ro.disconnect();
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', kick);
    window.removeEventListener('resize', kick);
    glyphs.forEach((g) => (g.style.transform = ''));
  };
}

function initFuzzyCritters(sectionEl, deps, options = {}) {
  const {
    critters = DEFAULT_CRITTERS,
    gravity = 2600,
    bounce = 0.32,
    wind = 1,
    density = 1,
    sound = true,
    volume = 0.4,
    curve = true,
    idleHops = true
  } = options;

  const THREE = deps;
  const { RoundedBoxGeometry, MeshSurfaceSampler, mergeVertices } = deps;

  const frameEl = sectionEl.querySelector('.fcf-frame');
  const word = sectionEl.querySelector('.fcf-word');
  const stage = sectionEl.querySelector('.fcf-stage');
  const haze = sectionEl.querySelector('.fcf-haze');
  if (!frameEl || !stage) return () => {};

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl;
  try {
    gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return () => {}; // no WebGL: degrade cleanly without interrupting the page
  }

  gl.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  gl.setClearColor(0x000000, 0);
  gl.domElement.className = 'fcf-canvas';
  stage.appendChild(gl.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 1, 0, -2000, 2000);
  cam.position.z = 1000;

  const world = { w: 1, h: 1, floor: 10, gravity, bounce };
  let unit = 100;

  const place = () => {
    if (haze) {
      haze.style.top = '0px';
      haze.style.height = Math.max(40, Math.min(140, (word ? word.offsetTop : 110) - 4)) + 'px';
    }
    world.w = Math.max(1, stage.clientWidth);
    world.h = Math.max(1, stage.clientHeight);
    gl.setSize(world.w, world.h, false);
    cam.right = world.w;
    cam.top = world.h;
    cam.updateProjectionMatrix();
    unit = unitFor(world.w);
    world.floor = floorFor(unit);
  };
  place();

  function darker(hex, k) {
    const s = { r: 0, g: 0, b: 0 };
    new THREE.Color(hex).getRGB(s, THREE.SRGBColorSpace);
    return new THREE.Color().setRGB(s.r * (1 - k), s.g * (1 - k), s.b * (1 - k), THREE.SRGBColorSpace);
  }

  function smooth(g) {
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    const m = mergeVertices(g, 1e-3);
    m.computeVertexNormals();
    g.dispose();
    return m;
  }

  function puffUp(outline) {
    const g = new THREE.ExtrudeGeometry(outline, {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.1,
      bevelSegments: 6,
      curveSegments: 24
    });
    g.center();
    return smooth(g);
  }

  function polar(radius, sx = 1, sy = 1, steps = 180) {
    const s = new THREE.Shape();
    for (let k = 0; k <= steps; k++) {
      const t = (k / steps) * Math.PI * 2;
      const r = radius(t);
      const x = Math.cos(t + Math.PI / 2) * r * sx;
      const y = Math.sin(t + Math.PI / 2) * r * sy;
      if (k) s.lineTo(x, y);
      else s.moveTo(x, y);
    }
    return s;
  }

  function bodyGeometry(shape) {
    if (shape === 'cube') return new RoundedBoxGeometry(1, 1, 1, 8, 0.24);
    if (shape === 'cloud') {
      return puffUp(polar((t) => 0.5 + 0.055 * Math.cos(5 * t + 0.6) + 0.03 * Math.cos(3 * t + 1.4)));
    }
    if (shape === 'flower') {
      return puffUp(polar((t) => 0.47 + 0.15 * Math.cos(5 * t)));
    }
    if (shape === 'puff') {
      const s = new THREE.Shape();
      for (let k = 0; k <= 200; k++) {
        const t = (k / 200) * Math.PI * 2;
        const top = Math.min(1, Math.max(0, Math.sin(t) * 1.6)); // bumps only along the top
        const r = 0.46 + 0.08 * Math.cos(6 * t + Math.PI) * top;
        const x = Math.cos(t) * r * 1.32;
        const y = Math.sin(t) * r * 0.82;
        if (k) s.lineTo(x, y);
        else s.moveTo(x, y);
      }
      return puffUp(s);
    }
    if (shape === 'bean') {
      const s = new THREE.Shape();
      const half = 0.64;
      const rad = 0.36;
      s.moveTo(-half + rad, -rad);
      s.lineTo(half - rad, -rad * 0.92);
      s.absarc(half - rad, 0, rad * 0.97, -Math.PI / 2, Math.PI / 2, false);
      s.lineTo(-half + rad, rad);
      s.absarc(-half + rad, 0, rad, Math.PI / 2, (Math.PI * 3) / 2, false);
      return puffUp(s);
    }
    // rounded triangle: each corner replaced by a quadratic through the vertex
    const pts = [[0, 0.6], [-0.66, -0.46], [0.66, -0.46]];
    const cut = 0.16;
    const s = new THREE.Shape();
    pts.forEach((p, k) => {
      const prev = pts[(k + 2) % 3];
      const next = pts[(k + 1) % 3];
      const lp = Math.hypot(prev[0] - p[0], prev[1] - p[1]);
      const ln = Math.hypot(next[0] - p[0], next[1] - p[1]);
      const a = [p[0] + ((prev[0] - p[0]) * cut) / lp, p[1] + ((prev[1] - p[1]) * cut) / lp];
      const b = [p[0] + ((next[0] - p[0]) * cut) / ln, p[1] + ((next[1] - p[1]) * cut) / ln];
      if (k) s.lineTo(a[0], a[1]);
      else s.moveTo(a[0], a[1]);
      s.quadraticCurveTo(p[0], p[1], b[0], b[1]);
    });
    s.closePath();
    return puffUp(s);
  }

  function halfWidth(geo, tilt, yaw) {
    const pos = geo.getAttribute('position');
    const v = new THREE.Vector3();
    const turn = new THREE.Euler(tilt, yaw, 0);
    let m = 0;
    for (let k = 0; k < pos.count; k++) {
      m = Math.max(m, Math.abs(v.fromBufferAttribute(pos, k).applyEuler(turn).x));
    }
    return m;
  }

  const clock = { value: 0 };
  const windU = { value: reduced ? 0 : wind };
  const sun = { value: new THREE.Vector3(0.4, 1, 0.8) };
  const blob = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    if (x) {
      const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
      g.addColorStop(0, 'rgba(20,20,30,0.34)');
      g.addColorStop(0.5, 'rgba(20,20,30,0.14)');
      g.addColorStop(1, 'rgba(20,20,30,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    }
    return new THREE.CanvasTexture(c);
  })();

  const card = strandCard();
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const strands = Math.round(10000 * Math.max(0.2, density) * (world.w < 640 ? 0.6 : 1));

  const bodies = [];
  const rigs = critters.map((spec, i) => {
    const k = Math.max(0.5, Math.min(1.8, spec.size ?? 1));
    const geo = bodyGeometry(spec.shape);
    geo.computeBoundingBox();
    const front = geo.boundingBox ? geo.boundingBox.max.z : 0.3;
    const yaw = -0.22 + hash(i * 3.3) * 0.3;
    const reach = halfWidth(geo, 0.16, yaw) + 0.24;
    const core = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(spec.colors[0]) }));
    const [er, el, tilt, gap] = EYES[spec.eyes];
    const eyeY = EYE_LINE[spec.shape];
    const clear = er + el / 2 + 0.09;

    // fur roots sampled over the body; strands near the eyes are trimmed so the eyes sit in a dip
    const sampler = new MeshSurfaceSampler(core).build();
    const roots = new Float32Array(strands * 3);
    const nrms = new Float32Array(strands * 3);
    const hair = new Float32Array(strands * 4);
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let s = 0; s < strands; s++) {
      const seed = s * 7.13 + i * 97;
      sampler.sample(p, n);
      n.normalize();
      let len = 0.15 * (0.86 + hash(seed + 3.1) * 0.28);
      if (n.z > 0.4 && p.z > front - 0.2) {
        const d = Math.min(Math.hypot(p.x - gap, p.y - eyeY), Math.hypot(p.x + gap, p.y - eyeY));
        if (d < clear) len *= 0.08 + 0.92 * (d / clear) ** 2;
      }
      const bend =
        n.z > 0.55
          ? (0.42 + hash(seed + 7.9) * 0.36) * Math.min(1, len / 0.12)
          : (hash(seed + 7.9) - 0.5) * 0.38;
      roots.set([p.x, p.y, p.z], s * 3);
      nrms.set([n.x, n.y, n.z], s * 3);
      hair.set([hash(seed + 5.3) * Math.PI * 2, len, bend, hash(seed + 9.2)], s * 4);
    }

    const fg = new THREE.InstancedBufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(card.pos, 3));
    fg.setIndex(card.idx);
    fg.setAttribute('aRoot', new THREE.InstancedBufferAttribute(roots, 3));
    fg.setAttribute('aNrm', new THREE.InstancedBufferAttribute(nrms, 3));
    fg.setAttribute('aHair', new THREE.InstancedBufferAttribute(hair, 4));
    fg.instanceCount = strands;

    const u = { uJolt: { value: 0 }, uStroke: { value: 0 }, uHand: { value: new THREE.Vector3(9, 9, 9) } };
    const disp = (c) => c.clone().convertLinearToSRGB();
    const fur = new THREE.Mesh(
      fg,
      new THREE.ShaderMaterial({
        vertexShader: FUR_VERT,
        fragmentShader: FUR_FRAG,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: clock,
          uWind: windU,
          uSun: sun,
          uRoot: { value: disp(darker(spec.colors[0], 0.2)) },
          uMid: { value: disp(new THREE.Color(spec.colors[0])) },
          uTip: { value: disp(new THREE.Color(spec.colors[1])) },
          ...u
        }
      })
    );
    fur.frustumCulled = false;

    const face = new THREE.Group();
    face.position.set(0, eyeY, front + 0.13);
    const pill = new THREE.CapsuleGeometry(er, el, 6, 16);
    const eyes = [];
    const pupils = [];
    for (const side of [-1, 1]) {
      const lid = new THREE.Group();
      lid.position.x = side * gap;
      const m = new THREE.Mesh(pill, white);
      m.rotation.z = -tilt;
      m.scale.z = 0.45;
      lid.add(m);
      face.add(lid);
      eyes.push(lid);
      pupils.push(m);
    }

    const inner = new THREE.Group();
    inner.add(core, fur, face);
    inner.rotation.set(0.16, yaw, 0);

    const outer = new THREE.Group();
    outer.add(inner);
    outer.scale.setScalar(unit * k);
    scene.add(outer);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })
    );
    shadow.position.z = -900;
    shadow.visible = false;
    scene.add(shadow);

    bodies.push(makeBody(unit * 0.68 * k, unit * reach * k));
    return {
      shape: spec.shape,
      reach,
      outer,
      inner,
      eyes,
      pupils,
      shadow,
      u,
      k,
      yaw,
      spin: 0,
      spinV: 0,
      sq: 0,
      sqV: 0,
      jx: 0,
      jy: 0,
      jvx: 0,
      jvy: 0,
      blinkAt: 1 + hash(i * 5.5) * 4,
      blink: -1,
      lastThud: 0
    };
  });

  // ---- sound: tiny synthesised blips, only after a gesture ----
  let audio = null;
  const wake = () => {
    if (!sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audio && AudioCtx) audio = new AudioCtx();
      if (audio && audio.state === 'suspended') void audio.resume();
    } catch {
      audio = null;
    }
  };
  const blip = (from, to, dur, gain, type = 'sine') => {
    if (!audio || audio.state !== 'running' || !sound) return;
    const t = audio.currentTime;
    const o = audio.createOscillator();
    const g = audio.createGain();
    const peak = Math.max(0, Math.min(1, volume)) * gain;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  };

  const timers = [];
  const later = (ms, fn) => {
    timers.push(window.setTimeout(fn, ms));
  };

  // ---- dropping in ----
  const leaving = bodies.map(() => 0);
  const dropIn = (i) => {
    leaving[i] = 0;
    dropStart(bodies[i], i, bodies.length, world, Math.random);
    const r = rigs[i];
    r.spin = (Math.random() - 0.5) * 2;
    r.spinV = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 4);
    r.sq = r.sqV = 0;
  };

  const drop = () => {
    timers.forEach(clearTimeout);
    timers.length = 0;
    if (reduced) {
      restInRow(bodies, world);
      return;
    }
    const start = performance.now();
    bodies.forEach((b, i) => {
      const at = i * 260 + Math.random() * 120;
      if (!b.live) {
        b.y = -9999;
        later(at, () => dropIn(i));
        return;
      }
      later(i * 70, () => {
        if (held === i) release();
        b.onFloor = false;
        b.vy = 1.25 * Math.sqrt(2 * world.gravity * Math.max(0, world.h - b.y + b.r * 1.5 + 60));
        b.vx += (Math.random() - 0.5) * 120;
        b.va += (Math.random() - 0.5) * 6;
        leaving[i] = start + 520 + at;
      });
    });
  };

  let dropped = false;
  const watch = () => {
    if (dropped) return;
    const r = frameEl.getBoundingClientRect();
    if (r.height <= 0) return;
    if (bendFor(r.top, r.height, window.innerHeight) <= 0.15 || r.bottom <= window.innerHeight + 24) {
      dropped = true;
      later(curve && !reduced ? 260 : 0, drop);
    }
  };
  window.addEventListener('scroll', watch, { passive: true });
  window.addEventListener('resize', watch);

  // ---- pointer: gaze, brushing, grab, throw, click-to-hop ----
  let hx = -1e4;
  let hy = -1e4;
  let hvx = 0;
  let hvy = 0;
  let lastMove = 0;
  let held = -1;
  let grabAt = { x: 0, y: 0 };
  let moved = false;
  let onScreen = false;

  const local = (e) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: r.bottom - e.clientY };
  };

  const track = (e) => {
    if (!onScreen && held < 0) return;
    const p = local(e);
    const now = performance.now();
    const dt = Math.max(8, now - lastMove) / 1000;
    hvx = (p.x - hx) / dt;
    hvy = (p.y - hy) / dt;
    hx = p.x;
    hy = p.y;
    lastMove = now;
    if (Math.abs(hvx) > 4000 || Math.abs(hvy) > 4000) hvx = hvy = 0;
    if (held < 0) {
      const inStage = p.x >= 0 && p.x <= world.w && p.y >= 0 && p.y <= world.h;
      frameEl.classList.toggle('fcf-over', inStage && bodyAt(bodies, p.x, p.y) >= 0);
    }
  };

  const leave = () => {
    hx = hy = -1e4;
    frameEl.classList.remove('fcf-over');
  };

  const dragMove = (e) => {
    track(e);
    if (Math.hypot(hx - grabAt.x, hy - grabAt.y) > 6) moved = true;
  };

  const release = () => {
    window.removeEventListener('pointermove', dragMove);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    window.removeEventListener('blur', release);
    frameEl.classList.remove('fcf-grab');
    const i = held;
    held = -1;
    if (i < 0) return;
    const b = bodies[i];
    b.held = false;
    if (!moved) {
      b.vy = 950 + Math.random() * 250;
      b.vx += (Math.random() - 0.5) * 300;
      b.va += (Math.random() - 0.5) * 9;
      b.onFloor = false;
      blip(220, 520, 0.12, 0.35);
      later(90, () => blip(520, 240, 0.18, 0.25));
    } else {
      const v = Math.hypot(b.vx, b.vy);
      const cap = 2600;
      if (v > cap) {
        b.vx *= cap / v;
        b.vy *= cap / v;
      }
    }
  };

  const grab = (e) => {
    if (reduced || e.target?.closest?.('.footer-bottom-row')) return;
    const p = local(e);
    const i = bodyAt(bodies, p.x, p.y);
    if (i < 0) return;
    e.preventDefault();
    wake();
    blip(520, 980, 0.07, 0.35);
    held = i;
    bodies[i].held = true;
    grabAt = p;
    moved = false;
    hx = p.x;
    hy = p.y;
    frameEl.classList.add('fcf-grab');
    window.addEventListener('pointermove', dragMove);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
  };

  window.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('mouseleave', leave);
  frameEl.addEventListener('pointerdown', grab);

  const ro = new ResizeObserver(() => {
    place();
    bodies.forEach((b, i) => {
      b.r = unit * 0.68 * rigs[i].k;
      b.wall = unit * rigs[i].reach * rigs[i].k;
      b.x = Math.min(world.w - b.wall, Math.max(b.wall, b.x));
      if (b.live && b.y - b.r < world.floor) b.y = world.floor + b.r;
    });
    if (reduced && dropped) restInRow(bodies, world);
  });
  ro.observe(stage);
  ro.observe(frameEl);

  // ---- frame loop, paused off screen ----
  let raf = 0;
  let last = performance.now();
  let time = 0;
  let nextHop = 4;
  const handLocal = new THREE.Vector3();

  const frame = (now) => {
    raf = 0;
    if (!onScreen) return;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    time += dt;
    clock.value = time;

    if (!reduced) {
      const hand = held >= 0 ? { x: hx, y: hy } : null;
      for (let s = 0; s < 3; s++) {
        const hits = stepBodies(bodies, world, dt / 3, hand);
        hits.forEach((h, i) => {
          if (h <= 0) return;
          const r = rigs[i];
          r.u.uJolt.value = h;
          r.sqV -= h * 9;
          r.jvy -= h * 2.4;
          const t = performance.now();
          if (h >= 0.12 && t - r.lastThud > 140) {
            r.lastThud = t;
            blip(150 - r.k * 30, 60, 0.16, 0.5 * h, 'triangle');
          }
        });
      }
      leaving.forEach((at, i) => {
        const b = bodies[i];
        if (at <= 0 || !b.live) return;
        if (b.y - b.r * 1.5 > world.h || now > at + 400) {
          b.live = false;
          b.y = -9999;
          b.vx = b.vy = 0;
          leaving[i] = -1;
          later(Math.max(0, at - now), () => dropIn(i));
        }
      });
    }

    const aware = hx > -1000;
    const insideStage = aware && hx >= 0 && hx <= world.w && hy >= 0 && hy <= world.h;

    bodies.forEach((b, i) => {
      const r = rigs[i];
      r.shadow.visible = b.live;
      r.outer.visible = b.live;
      if (!b.live) return;
      if (!reduced) {
        if (held < 0 && insideStage && Math.hypot(b.x - hx, b.y - hy) < b.r * 1.05) {
          b.vx += hvx * 0.06;
          if (hvy > 0) b.vy += hvy * 0.05;
          b.va -= hvx * 0.0006;
          r.inner.worldToLocal(handLocal.set(hx, hy, unit * 0.5));
          r.u.uHand.value.copy(handLocal);
          r.u.uStroke.value = Math.min(1, r.u.uStroke.value + 0.2);
        }
        r.u.uStroke.value *= Math.pow(0.05, dt);
        r.u.uJolt.value *= Math.pow(0.03, dt);

        if (r.blink < 0 && time > r.blinkAt) r.blink = 0;
        let lid = 1;
        if (r.blink >= 0) {
          r.blink += dt / 0.15;
          lid = 1 - Math.sin(Math.min(1, r.blink) * Math.PI) * 0.9;
          if (r.blink >= 1) {
            r.blink = -1;
            r.blinkAt = time + 2 + Math.random() * 4;
          }
        }
        r.eyes.forEach((g) => (g.scale.y = lid));

        const dx = aware ? hx - b.x : 0;
        const dy = aware ? hy - b.y : 0;
        const dist = Math.hypot(dx, dy) || 1;
        const reach = aware ? Math.min(1, dist / 220) : 0;
        const ca = Math.cos(-b.a);
        const sa = Math.sin(-b.a);
        const gx = ((dx / dist) * ca - (dy / dist) * sa) * reach;
        const gy = ((dx / dist) * sa + (dy / dist) * ca) * reach;

        r.jvx += (-r.jx * 140 - r.jvx * 7 - b.vx * 0.0009) * dt;
        r.jvy += (-r.jy * 140 - r.jvy * 7 - b.vy * 0.0009) * dt;
        r.jx += r.jvx * dt;
        r.jy += r.jvy * dt;

        const range = 0.035;
        r.pupils.forEach((m) => {
          let tx = gx * range + r.jx * range * 3;
          let ty = gy * range + r.jy * range * 3;
          const l = Math.hypot(tx, ty);
          if (l > range) {
            tx *= range / l;
            ty *= range / l;
          }
          m.position.x += (tx - m.position.x) * Math.min(1, dt * 14);
          m.position.y += (ty - m.position.y) * Math.min(1, dt * 14);
        });

        r.inner.rotation.x = 0.16 - gy * 0.12;
        r.inner.rotation.y = r.yaw + r.spin + gx * 0.18;
        if (b.onFloor || b.y - b.r < world.floor + 3) r.spinV += (-r.spin * 60 - r.spinV * 9) * dt;
        else r.spinV *= 1 - 0.3 * dt;
        r.spin += r.spinV * dt;

        const target = b.onFloor ? 0 : Math.min(0.14, Math.abs(b.vy) / 6000);
        r.sqV += ((target - r.sq) * 220 - r.sqV * 11) * dt;
        r.sq += r.sqV * dt;
      }

      const breath = reduced ? 1 : 1 + Math.sin(time * 2 + b.r) * 0.015;
      const sy = breath * (1 + r.sq);
      const sx = (2 - breath) * (1 - r.sq * 0.55);
      r.outer.position.set(b.x, b.y - (1 - sy) * b.r * 0.55, 0);
      r.outer.rotation.z = b.a;
      r.outer.scale.set(unit * r.k * sx, unit * r.k * sy, unit * r.k);

      const lift = Math.max(0, b.y - b.r - world.floor);
      r.shadow.position.set(b.x, world.floor - 1, -900);
      r.shadow.scale.set(b.r * 2.1 * (1 - Math.min(0.55, lift / 500)), b.r * 0.42, 1);
      r.shadow.material.opacity = 0.9 - Math.min(0.75, lift / 420);
    });

    hvx *= 0.6;
    hvy *= 0.6;

    if (idleHops && !reduced && time > nextHop) {
      nextHop = time + 3.5 + Math.random() * 3;
      const resting = bodies.filter((b) => b.live && b.onFloor && !b.held);
      const b = resting[Math.floor(Math.random() * resting.length)];
      if (b) {
        b.vy = 650 + Math.random() * 300;
        b.va += (Math.random() - 0.5) * 5;
      }
    }

    gl.render(scene, cam);
    raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(
    ([en]) => {
      onScreen = en.isIntersecting;
      if (onScreen) watch();
      if (onScreen && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    },
    { threshold: [0, 0.2, 0.4] }
  );
  io.observe(frameEl);
  watch();
  stage.classList.add('fcf-ready');

  return () => {
    timers.forEach(clearTimeout);
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('scroll', watch);
    window.removeEventListener('resize', watch);
    window.removeEventListener('pointermove', track);
    document.removeEventListener('mouseleave', leave);
    frameEl.removeEventListener('pointerdown', grab);
    window.removeEventListener('pointermove', dragMove);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    window.removeEventListener('blur', release);
    frameEl.classList.remove('fcf-over', 'fcf-grab');
    stage.classList.remove('fcf-ready');
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mat = o.material;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else if (mat) mat.dispose();
    });
    blob.dispose();
    gl.dispose();
    gl.forceContextLoss();
    gl.domElement.remove();
    if (audio) void audio.close();
  };
}
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  let disposed = false;
  const cleanupWordmark = initWordmark(sectionEl);
  let cleanupCritters = () => {};

  const cleanup = () => {
    disposed = true;
    cleanupWordmark();
    cleanupCritters();
  };

  ctx.registerSection(meta, sectionEl, cleanup);

  import('./three-critters-deps.mjs')
    .then((deps) => {
      if (disposed) return;
      cleanupCritters = initFuzzyCritters(sectionEl, deps);
    })
    .catch((err) => {
      console.warn('[FuzzyCritters] Could not initialize WebGL critter stage:', err);
    });
}
return { meta, mount };
})();

  /* =========================================================================
     BOOT ORCHESTRATOR
     ========================================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    const ctx = RegistryModule.createPortfolioContext();
    ctx.manifest = {"layers":[{"id":"layer-01-foundations","title":"Global Design Foundations & Runtime","label":"LAYER 01 / FOUNDATIONS"},{"id":"layer-02-navigation","title":"Persistent Site Header & Navigation","label":"LAYER 02 / NAVIGATION"},{"id":"layer-03-content","title":"Editorial Story & Portfolio Sections","label":"LAYER 03 / PAGE SECTIONS"},{"id":"layer-04-overlays","title":"Interactive Overlays & Dialogs","label":"LAYER 04 / OVERLAYS"},{"id":"layer-05-footer","title":"Site Footer & Colophon","label":"LAYER 05 / FOOTER"}],"sections":[{"id":"header","anchor":"navbar","layerId":"layer-02-navigation","title":"Site Header & Global Controls","label":"HEADER / NAVIGATION"},{"id":"hero","anchor":"hero","layerId":"layer-03-content","title":"Hero & Positioning","label":"01 / HERO & AVAILABILITY"},{"id":"philosophy","anchor":"philosophy","layerId":"layer-03-content","title":"Design Philosophy & Principles","label":"02 / DESIGN PHILOSOPHY"},{"id":"projects","anchor":"work","layerId":"layer-03-content","title":"Featured Case Studies","label":"03 / SIGNATURE CASE STUDIES"},{"id":"about","anchor":"about","layerId":"layer-03-content","title":"About Abey Paul","label":"04 / ABOUT THE DESIGNER"},{"id":"life-beyond","anchor":"life-beyond","layerId":"layer-03-content","title":"Life Beyond Figma, Pixels, and Prototypes","label":"04B / BEYOND THE SCREENS"},{"id":"process","anchor":"process","layerId":"layer-03-content","title":"Design Process & Methodology","label":"05 / DESIGN PROCESS"},{"id":"skills","anchor":"skills","layerId":"layer-03-content","title":"Technical Skills & Toolchains","label":"06 / SKILLS & TOOLCHAINS"},{"id":"experience","anchor":"experience","layerId":"layer-03-content","title":"Professional Experience Timeline","label":"07 / PROFESSIONAL EXPERIENCE"},{"id":"education","anchor":"education","layerId":"layer-03-content","title":"Education & Certifications","label":"08 / EDUCATION & CERTIFICATIONS"},{"id":"case-study-modal","anchor":"case-study-modal","layerId":"layer-04-overlays","title":"Interactive Case Study Reader","label":"OVERLAY / CASE STUDY MODAL"},{"id":"footer","anchor":"site-footer","layerId":"layer-05-footer","title":"Site Footer & Colophon","label":"FOOTER / SITE INDEX"},{"id":"footer-critters","anchor":"footer-critters","layerId":"layer-05-footer","title":"Interactive Critters Stage","label":"FOOTER / INTERACTIVE STAGE"}]};
    ctx.audio = AudioModule.initSoundSystem();
    ctx.theme = ThemeModule.initThemeEngine(ctx);
    ctx.cursor = CursorModule.initCustomCursor(ctx.audio);
    ctx.cmsValidator = CmsValidatorModule.createCmsValidator();
    ctx.cmsStorage = CmsStorageModule.createCmsStorage();
    ctx.caseStudies = CaseStudiesStoreModule.initCaseStudiesStore(ctx, CASE_STUDIES_SEED, CMS_BOOTSTRAP_SEED);
    ctx.createStudio = CaseStudyStudioModule.initCaseStudyStudio;
    MotionModule.initGlobalMotion();

    // Mount all enabled section controllers independently
    Section_header.mount(document.getElementById('navbar'), ctx);
    Section_hero.mount(document.getElementById('hero'), ctx);
    Section_philosophy.mount(document.getElementById('philosophy'), ctx);
    Section_projects.mount(document.getElementById('work'), ctx);
    Section_about.mount(document.getElementById('about'), ctx);
    Section_life_beyond.mount(document.getElementById('life-beyond'), ctx);
    Section_process.mount(document.getElementById('process'), ctx);
    Section_skills.mount(document.getElementById('skills'), ctx);
    Section_experience.mount(document.getElementById('experience'), ctx);
    Section_education.mount(document.getElementById('education'), ctx);
    Section_case_study_modal.mount(document.getElementById('case-study-modal'), ctx);
    Section_footer.mount(document.getElementById('site-footer'), ctx);
    Section_footer_critters.mount(document.getElementById('footer-critters'), ctx);

    // Expose read-only architecture inspector for debugging & editing
    window.StacureArchitecture = {
      layers: ctx.manifest.layers,
      sections: ctx.inspect(),
      getSection: (id) => document.querySelector(`[data-section-id="${id}"]`),
      events: ctx.events,
      caseStudies: ctx.caseStudies
    };
  });
})();
