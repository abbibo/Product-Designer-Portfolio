/* [LAYER 01] Canonical Case Studies Store, Draft/Publish State Machine, Asset Library & Revision Engine */
export function initCaseStudiesStore(ctx, seedPayload = { caseStudies: [] }, bootstrapSeed = {}) {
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
  const studySeedHashes = { ...(bootstrapSeed?.studyHashes || {}) };
  defaultStudies.forEach((s) => {
    if (!s._partial && !studySeedHashes[s.id]) {
      studySeedHashes[s.id] = computeHash(s);
    }
  });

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
  const inFlightLoads = new Map();
  let hydratePromise = null;
  let hasAppliedLocalDrafts = false;

  // Undo / Redo Stacks
  const undoStack = [];
  const redoStack = [];
  let lastUndoTimestamp = 0;
  let lastUndoStudyId = null;

  let autosaveTimer = null;
  let lastAutoSnapshotAt = 0;

  function pushUndoSnapshot(studyId, label = 'Edit', coalesce = false, scope = null) {
    const now = Date.now();
    const resolvedScope = scope || (studyId ? 'study' : 'workspace');

    if (
      coalesce &&
      undoStack.length > 0 &&
      lastUndoStudyId === studyId &&
      undoStack[undoStack.length - 1]?.scope === resolvedScope &&
      now - lastUndoTimestamp < 900
    ) {
      lastUndoTimestamp = now;
      return;
    }

    if (resolvedScope === 'study' && studyId) {
      const target = studies.find((s) => s.id === studyId);
      if (!target) return;
      undoStack.push({
        scope: 'study',
        studyId,
        snapshot: clone(target),
        label,
        timestamp: now
      });
    } else {
      undoStack.push({
        scope: 'workspace',
        studies: clone(studies),
        studyId,
        label,
        timestamp: now
      });
    }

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
            studySeedHash: studySeedHashes[s.id] || computeHash(pub || s),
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
          if (norm) norm._partial = false;
          const pub = pubById.get(id);
          const expectedStudyHash = studySeedHashes[id] || '';
          const matchesStudySeed = rec.studySeedHash
            ? Boolean(expectedStudyHash && rec.studySeedHash === expectedStudyHash)
            : (rec.seedHash === seedHash);
          if (matchesStudySeed && norm) {
            // Matching per-study deployment seed: auto-apply editor draft seamlessly without cross-study invalidation
            const idx = studies.findIndex((s) => s.id === id);
            if (idx !== -1) studies[idx] = norm;
            else studies.push(norm);
            appliedCurrentSeedDrafts = true;
            hasAppliedLocalDrafts = true;
          } else if (
            norm && (
              !pub ||
              computeHash({ ...pub, revision: 0, updatedAt: '', _partial: undefined }) !== computeHash({ ...norm, revision: 0, updatedAt: '', _partial: undefined })
            )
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
          if (reordered.length === studies.length) {
            studies = reordered;
            hasAppliedLocalDrafts = true;
          }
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
    hydratePromise = new Promise((resolve) => {
      setTimeout(() => {
        hydrateAsync().finally(resolve);
      }, 0);
    });
    window.addEventListener('beforeunload', (e) => {
      if (autosaveTimer !== null || saveState.status === 'saving') {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  async function ensureStudyLoaded(id) {
    if (hydratePromise) await hydratePromise;
    const idx = studies.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    if (!studies[idx]._partial) return clone(studies[idx]);

    if (inFlightLoads.has(id)) {
      return inFlightLoads.get(id);
    }

    const url = studies[idx].contentUrl || `data/cms/studies/${encodeURIComponent(id)}.json`;
    const loadPromise = (async () => {
      try {
        if (typeof fetch !== 'function') return clone(studies[idx]);
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const raw = await res.json();
        const full = normalizeStudy(raw, studies[idx].status || 'published');
        if (!full) return clone(studies[idx]);
        full._partial = false;
        if (!studySeedHashes[full.id]) {
          studySeedHashes[full.id] = computeHash(full);
        }

        const pubIdx = publishedStudies.findIndex((s) => s.id === id);
        if (pubIdx !== -1) publishedStudies[pubIdx] = clone(full);
        else publishedStudies.push(clone(full));

        const curIdx = studies.findIndex((s) => s.id === id);
        if (curIdx !== -1 && studies[curIdx]._partial) {
          studies[curIdx] = clone(full);
        }
        return getById(id);
      } catch (err) {
        console.warn(`[CaseStudiesStore] Could not lazy-load study "${id}" from ${url}:`, err);
        return getById(id);
      } finally {
        inFlightLoads.delete(id);
      }
    })();

    inFlightLoads.set(id, loadPromise);
    return loadPromise;
  }

  async function ensureAllLoaded() {
    if (hydratePromise) await hydratePromise;
    const partialIds = studies.filter((s) => s._partial).map((s) => s.id);
    if (partialIds.length > 0) {
      await Promise.all(partialIds.map((id) => ensureStudyLoaded(id)));
    }
    return getAll();
  }

  function prefetchStudy(id) {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return;
    const target = studies.find((s) => s.id === id);
    if (target?._partial && !inFlightLoads.has(id)) {
      ensureStudyLoaded(id).catch(() => {});
    }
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
    pushUndoSnapshot(id, `Recover draft for ${rec.title}`, false, 'workspace');
    const existingIdx = studies.findIndex((s) => s.id === id);
    const recovered = clone(rec.study);
    recovered._partial = false;
    if (existingIdx !== -1) studies[existingIdx] = recovered;
    else studies.push(recovered);
    pendingRecoveries.splice(matchIdx, 1);
    if (rec.source === 'legacy-browser-storage' && pendingRecoveries.every((r) => r.source !== 'legacy-browser-storage')) {
      storage?.clearLegacyLocalStorage();
    }
    scheduleAutosave('recover-draft', id);
    ctx?.events?.emit('cms:recovery-updated', { pendingRecoveries: getPendingRecoveries() });
    return clone(recovered);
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
    pushUndoSnapshot(null, 'Create case study', false, 'workspace');
    const newStudy = buildTemplateStudy(preset, overrides);
    newStudy._partial = false;
    if (overrides.position === 'start') {
      studies.unshift(newStudy);
    } else {
      studies.push(newStudy);
    }
    scheduleAutosave('create-case-study', newStudy.id);
    return clone(newStudy);
  }

  function updateCaseStudy(id, updater, { coalesceUndo = true, reason = 'update-case-study' } = {}) {
    const idx = studies.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    pushUndoSnapshot(id, reason, coalesceUndo, 'study');
    const current = clone(studies[idx]);
    const updatedRaw = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
    if (!updatedRaw.id) updatedRaw.id = current.id;
    updatedRaw.updatedAt = new Date().toISOString();
    const norm = normalizeStudy(updatedRaw, current.status || 'published');
    if (norm && Array.isArray(norm.sections)) norm._partial = false;
    studies[idx] = norm;
    scheduleAutosave(reason, studies[idx].id);
    return clone(studies[idx]);
  }

  function duplicateCaseStudy(id) {
    const src = studies.find((c) => c.id === id);
    if (!src) return null;
    pushUndoSnapshot(id, `Duplicate ${src.title}`, false, 'workspace');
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

    pushUndoSnapshot(id, `Delete ${target.title}`, false, 'workspace');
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
    pushUndoSnapshot(studies[fromIdx]?.id, 'Reorder case studies', false, 'workspace');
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
  // UNDO / REDO (Per-study scoped for content edits, workspace scoped for list changes)
  // -------------------------------------------------------------------------
  function undo() {
    if (undoStack.length === 0) return null;
    const snap = undoStack.pop();
    if (snap.scope === 'study' && snap.studyId) {
      const idx = studies.findIndex((s) => s.id === snap.studyId);
      redoStack.push({
        scope: 'study',
        studyId: snap.studyId,
        snapshot: idx !== -1 ? clone(studies[idx]) : null,
        label: snap.label,
        timestamp: Date.now()
      });
      if (idx !== -1 && snap.snapshot) {
        studies[idx] = clone(snap.snapshot);
      }
    } else {
      redoStack.push({
        scope: 'workspace',
        studies: clone(studies),
        studyId: snap.studyId,
        label: snap.label,
        timestamp: Date.now()
      });
      studies = clone(snap.studies);
    }
    scheduleAutosave('undo', snap.studyId);
    return snap;
  }

  function redo() {
    if (redoStack.length === 0) return null;
    const snap = redoStack.pop();
    if (snap.scope === 'study' && snap.studyId) {
      const idx = studies.findIndex((s) => s.id === snap.studyId);
      undoStack.push({
        scope: 'study',
        studyId: snap.studyId,
        snapshot: idx !== -1 ? clone(studies[idx]) : null,
        label: snap.label,
        timestamp: Date.now()
      });
      if (idx !== -1 && snap.snapshot) {
        studies[idx] = clone(snap.snapshot);
      }
    } else {
      undoStack.push({
        scope: 'workspace',
        studies: clone(studies),
        studyId: snap.studyId,
        label: snap.label,
        timestamp: Date.now()
      });
      studies = clone(snap.studies);
    }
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
    await ensureStudyLoaded(studyId);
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
      studySeedHash: studySeedHashes[studyId] || computeHash(prevPub || candidate),
      savedAt: candidate.updatedAt,
      baseRevision: candidate.revision,
      contentHash: computeHash(candidate),
      study: candidate
    });
    hasAppliedLocalDrafts = true;
    saveState.lastPublishedAt = candidate.updatedAt;
    saveState.lastSavedAt = candidate.updatedAt;
    saveState.status = 'published';
    emitChange('publish-local', { studyId });
    return { ok: true, savedToDisk: false, study: getById(studyId) };
  }

  async function publishAll(summary = 'Published all case studies') {
    await ensureAllLoaded();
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
          studySeedHash: studySeedHashes[s.id] || computeHash(defaultById.get(s.id) || s),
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

    pushUndoSnapshot(studyId, `Restore version ${revId}`, false, studyId === '_workspace' ? 'workspace' : 'study');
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
    const loadedIds = new Set(studies.filter((s) => !s._partial).map((s) => s.id));
    for (const a of assetRecords.values()) {
      if (Array.isArray(a.usedBy)) {
        a.usedBy.forEach((sid) => {
          if (!loadedIds.has(sid)) {
            if (!usageMap.has(a.path)) usageMap.set(a.path, new Set());
            usageMap.get(a.path).add(sid);
          }
        });
      }
    }
    for (const s of studies) {
      if (s._partial) continue;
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
          'X-Asset-Alt': encodeURIComponent(meta.alt || ''),
          ...(meta.studyId ? { 'X-Study-Id': encodeURIComponent(meta.studyId) } : {})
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
      if (s._partial && Array.isArray(missingReferences)) {
        missingReferences.filter((m) => m.studyId === s.id).forEach((m) => issues.push({ ...m }));
      }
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

    pushUndoSnapshot(null, 'Import JSON workspace', false, 'workspace');
    await createSnapshot('_workspace', 'Backup before JSON import', 'pre-import');
    studies = normalized.map((s) => ({ ...s, _partial: false }));
    scheduleAutosave('import-json');
    return getAll();
  }

  async function saveToProjectDisk() {
    return publishAll('Synced from Studio');
  }

  async function resetToDefaults() {
    pushUndoSnapshot(null, 'Reset to defaults', false, 'workspace');
    await createSnapshot('_workspace', 'Backup before resetting to built-in defaults', 'pre-reset');
    studies = clone(defaultStudies);
    hasAppliedLocalDrafts = false;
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
    return dirtyIds.length > 0 || orderDirty || hasAppliedLocalDrafts;
  }

  return {
    // Core readers
    getAll,
    getPublishedForGallery,
    getById,
    getNext,
    ensureStudyLoaded,
    ensureAllLoaded,
    prefetchStudy,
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
