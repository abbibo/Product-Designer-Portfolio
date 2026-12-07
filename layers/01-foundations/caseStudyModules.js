/* [LAYER 01] Isolated Case Study Module Registry & Lifecycle Manager */
export function createCaseStudyModuleRegistry(ctx = {}) {
  const modules = new Map();
  const loaders = new Map();
  const hudPlugins = new Map();

  function register(mod) {
    if (!mod || typeof mod !== 'object') return null;
    const id = mod.meta?.id || mod.id;
    if (!id) return null;

    const normalizedMod = {
      id,
      meta: { id, title: id, isolated: true, ...(mod.meta || {}) },
      presentation: mod.presentation || {},
      renderCardControls: typeof mod.renderCardControls === 'function' ? mod.renderCardControls : null,
      renderCardOverlay: typeof mod.renderCardOverlay === 'function' ? mod.renderCardOverlay : null,
      mountCard: typeof mod.mountCard === 'function' ? mod.mountCard : null,
      mountReader: typeof mod.mountReader === 'function' ? mod.mountReader : null,
      customHeroLayouts: mod.customHeroLayouts && typeof mod.customHeroLayouts === 'object' ? mod.customHeroLayouts : {},
      customBlocks: mod.customBlocks && typeof mod.customBlocks === 'object' ? mod.customBlocks : {},
      cardHuds: Array.isArray(mod.cardHuds) ? mod.cardHuds : []
    };

    modules.set(id, normalizedMod);

    for (const hud of normalizedMod.cardHuds) {
      if (hud && hud.id) {
        hudPlugins.set(hud.id, {
          id: hud.id,
          label: hud.label || hud.id,
          ownerId: id,
          renderControls: typeof hud.renderControls === 'function' ? hud.renderControls : null,
          renderOverlay: typeof hud.renderOverlay === 'function' ? hud.renderOverlay : null,
          mountCard: typeof hud.mountCard === 'function' ? hud.mountCard : null
        });
      }
    }

    return normalizedMod;
  }

  function registerLoader(id, loaderFn) {
    if (!id || typeof loaderFn !== 'function') return;
    loaders.set(id, loaderFn);
  }

  async function ensureLoaded(id) {
    if (!id) return null;
    if (modules.has(id)) return modules.get(id);
    const loader = loaders.get(id);
    if (!loader) return null;
    try {
      const loaded = await loader();
      return register(loaded?.default || loaded);
    } catch (err) {
      console.warn(`[CaseStudyModules] Failed to load isolated module "${id}":`, err);
      return null;
    }
  }

  function get(id) {
    return id ? (modules.get(id) || null) : null;
  }

  function getAll() {
    return Array.from(modules.values());
  }

  function getHud(hudType) {
    if (!hudType || hudType === 'none') return null;
    return hudPlugins.get(hudType) || null;
  }

  function getHudOptions() {
    const opts = [{ id: 'none', label: 'None (Clean Visual)' }];
    for (const hud of hudPlugins.values()) {
      opts.push({ id: hud.id, label: hud.label });
    }
    return opts;
  }

  function mountCard(cardEl, study, runtimeCtx = ctx) {
    if (!cardEl || !study?.id) return () => {};
    const cleanups = [];
    const mod = get(study.id);
    const hudType = study.card?.hudType;
    const hud = getHud(hudType);

    if (mod?.mountCard) {
      const fn = mod.mountCard(cardEl, study, runtimeCtx);
      if (typeof fn === 'function') cleanups.push(fn);
    }
    if (hud?.mountCard && (!mod?.mountCard || hud.ownerId !== study.id)) {
      const fn = hud.mountCard(cardEl, study, runtimeCtx);
      if (typeof fn === 'function') cleanups.push(fn);
    }

    return () => {
      cleanups.forEach((fn) => {
        try { fn(); } catch (_) {}
      });
    };
  }

  function mountReader(readerEl, study, runtimeCtx = ctx) {
    if (!readerEl || !study?.id) return () => {};
    const mod = get(study.id);
    if (!mod?.mountReader) return () => {};
    const cleanup = mod.mountReader(readerEl, study, runtimeCtx);
    return typeof cleanup === 'function' ? cleanup : () => {};
  }

  return {
    register,
    registerLoader,
    ensureLoaded,
    get,
    getAll,
    getHud,
    getHudOptions,
    mountCard,
    mountReader
  };
}
