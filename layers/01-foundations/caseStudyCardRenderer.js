/* [LAYER 01] Isomorphic Case Study Gallery Card Renderer (Shared by Build SSR & Browser Runtime) */
export function createCaseStudyCardRenderer() {
  const DOT_ARROW_SVG = `<svg class="btn-dot-arrow" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="3" cy="12" r="1.4"/><circle cx="7" cy="12" r="1.4"/><circle cx="11" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/><circle cx="15" cy="8" r="1.4"/><circle cx="17" cy="10" r="1.4"/><circle cx="17" cy="14" r="1.4"/><circle cx="15" cy="16" r="1.4"/></svg>`;

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderMockupPlaceholder(cs, card) {
    const label = card.placeholderLabel || `${cs.title} presentation mockup`;
    const note = card.placeholderNote || 'Add a custom showcase mockup here (1740 × 960 px). Live screens, flows, and V2 explorations open inside the case study.';
    return `
                    <div class="mockup-placeholder-slot" role="region" aria-label="Reserved mockup slot for ${escHtml(cs.title)}">
                      <div class="mockup-placeholder-kicker mono">Mockup slot &bull; Reserved</div>
                      <div class="mockup-placeholder-title">${escHtml(label)}</div>
                      <p class="mockup-placeholder-desc">${escHtml(note)}</p>
                      <span class="mockup-placeholder-spec mono">Placeholder &bull; No generated mockup</span>
                    </div>`;
  }

  function renderProjectCard(cs, idx, options = {}) {
    const {
      isActive = idx === 0,
      resolveAssetUrl = (u) => u || '',
      existingImageSet = null,
      getModule = null,
      getHud = null
    } = options;

    const card = cs.card || {};
    const mod = typeof getModule === 'function' ? getModule(cs.id) : null;
    const hud = (card.hudType && card.hudType !== 'none' && typeof getHud === 'function')
      ? getHud(card.hudType)
      : null;

    const layoutPref = card.layout || mod?.presentation?.cardLayout || 'auto';
    const isReversed = layoutPref === 'reverse' || (layoutPref === 'auto' && idx % 2 === 1);
    const reverseCls = isReversed ? ' reverse-grid' : '';
    const activeCls = isActive ? ' is-active' : '';

    const rawImg = card.mockupPlaceholder ? '' : (card.image || cs.hero?.frames?.[0]?.image || '');
    const normImg = String(rawImg || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
    const isRemoteOrSpecial = /^(https?:|data:|blob:|idb:)/i.test(rawImg);

    let resolvedImg = '';
    if (rawImg) {
      if (existingImageSet) {
        if (isRemoteOrSpecial || existingImageSet.has(normImg)) {
          resolvedImg = rawImg;
        }
      } else {
        resolvedImg = resolveAssetUrl(rawImg);
      }
    }

    const helpers = { escHtml, resolveAssetUrl };
    const hudControls = mod?.renderCardControls
      ? mod.renderCardControls(cs, helpers)
      : (hud?.renderControls ? hud.renderControls(cs, helpers) : '');

    const hudOverlay = mod?.renderCardOverlay
      ? mod.renderCardOverlay(cs, helpers)
      : (hud?.renderOverlay ? hud.renderOverlay(cs, helpers) : '');

    const rawSrcAttr = !existingImageSet && rawImg ? ` data-raw-src="${escHtml(rawImg)}"` : '';
    const bodyHtml = resolvedImg
      ? `<img src="${escHtml(resolvedImg)}"${rawSrcAttr} alt="${escHtml(card.imageAlt || cs.title)}" class="mockup-project-img" loading="eager" decoding="async" width="870" height="480" />${hudOverlay}`
      : `${renderMockupPlaceholder(cs, card)}${hudOverlay}`;

    const stackHtml = (card.stack || []).map((tag) => `<span class="stack-tag-badge">${escHtml(tag)}</span>`).join('\n                  ');
    const hudAttr = card.hudType && card.hudType !== 'none' ? ` data-hud-type="${escHtml(card.hudType)}"` : '';

    return `            <!-- Project ${idx + 1}: ${escHtml(cs.title)} -->
            <article class="project-editorial-card surface-card${reverseCls}${activeCls}" data-cursor="${escHtml(cs.title.toUpperCase())}" data-case-id="${escHtml(cs.id)}" data-case-card="${escHtml(cs.id)}">
              <div class="project-visual-col">
                <div class="mockup-browser-frame"${hudAttr}>
                  <div class="mockup-browser-header">
                    <div class="mockup-window-dots" aria-hidden="true">
                      <span class="mockup-dot red"></span>
                      <span class="mockup-dot yellow"></span>
                      <span class="mockup-dot green"></span>
                    </div>
                    <div class="mockup-url-bar mono">${escHtml(card.urlBar || `${cs.id}.app`)}</div>${hudControls}
                  </div>
                  <div class="mockup-browser-body">
                    ${bodyHtml}
                  </div>
                </div>
              </div>

              <div class="project-info-col">
                <div class="project-meta-pill-strip">
                  <span class="pill-badge">${escHtml(cs.category)}</span>
                  <span class="project-year-pill mono">${escHtml(cs.year)}</span>
                </div>
                <h3 class="project-title-editorial display-font">${escHtml(cs.title)}</h3>
                <p class="project-summary-copy">
                  ${escHtml(card.summary || cs.subtitle)}
                </p>
                <div class="project-details-grid">
                  <div class="detail-cell">
                    <div class="detail-unit-title mono">My Role</div>
                    <div class="detail-unit-val">${escHtml(card.roleLabel || cs.role)}</div>
                  </div>
                  <div class="detail-cell">
                    <div class="detail-unit-title mono">${escHtml(card.impactLabel || 'Impact')}</div>
                    <div class="detail-unit-val">${escHtml(card.impactValue || 'Case Study')}</div>
                  </div>
                </div>
                <div class="project-stack-tags">
                  ${stackHtml}
                </div>
                <button type="button" class="btn-open-case-study" data-case-trigger="${escHtml(cs.id)}" aria-label="Open ${escHtml(cs.title)} Case Study">
                  <span>View Case Study</span>
                  ${DOT_ARROW_SVG}
                </button>
              </div>
            </article>`;
  }

  function renderProjectsCardsHtml(studies = [], options = {}) {
    return studies.map((cs, idx) => renderProjectCard(cs, idx, {
      ...options,
      isActive: idx === (options.activeIdx ?? 0)
    })).join('\n\n');
  }

  function renderStepDotsHtml(studies = [], activeIdx = 0) {
    return studies.map((cs, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const isActive = idx === activeIdx;
      return `                <button type="button" class="projects-step-dot mono${isActive ? ' is-active' : ''}" data-project-step="${idx}" role="tab" aria-selected="${isActive ? 'true' : 'false'}" aria-label="Jump to Case Study ${num}: ${escHtml(cs.title)}">${num}</button>`;
    }).join('\n');
  }

  function renderCounterHtml(studies = [], activeIdx = 0) {
    const total = String(studies.length).padStart(2, '0');
    const num = String(Math.min(Math.max(activeIdx, 0), Math.max(0, studies.length - 1)) + 1).padStart(2, '0');
    const title = studies[activeIdx]?.title ? studies[activeIdx].title.toUpperCase() : 'SELECTED WORKS';
    return `                <div class="works-count-tag mono" data-projects-counter>${num} / ${total} &bull; ${escHtml(title)}</div>`;
  }

  return {
    escHtml,
    renderProjectCard,
    renderProjectsCardsHtml,
    renderStepDotsHtml,
    renderCounterHtml
  };
}
