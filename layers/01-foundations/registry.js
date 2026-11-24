/* [LAYER 01] Modular Section Registry & Inter-Layer Event Bus */
export function createPortfolioContext() {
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
