/* [SECTION: projects | 03 / SIGNATURE CASE STUDIES] Dynamic Portfolio Gallery Controller */
export const meta = {
  id: 'projects',
  anchor: 'work',
  layerId: 'layer-03-content',
  title: 'Featured Case Studies',
  label: '03 / SIGNATURE CASE STUDIES'
};

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const listEl = sectionEl.querySelector('#projects-cards-list');

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderHudControls(hudType) {
    if (hudType === 'crypto-ticker') {
      return `
        <div class="mockup-controls-row">
          <button type="button" class="pill-badge mockup-switch-btn active" data-crypto-tf="1H">1H</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-crypto-tf="1D">1D</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-crypto-tf="1W">1W</button>
        </div>
      `;
    }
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
    if (hudType === 'crypto-ticker') {
      return `
        <div class="mockup-hud-pill mono hud-bottom-left">
          <span class="hud-label">BTC/USD:</span>
          <span id="crypto-live-price" class="hud-value">$68,420.50</span>
          <span id="crypto-live-change" class="hud-delta">+1.45%</span>
        </div>
      `;
    }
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

  function renderCardsFromStore() {
    if (!listEl || !ctx.caseStudies) return;
    const studies = ctx.caseStudies.getAll();

    listEl.innerHTML = studies.map((cs, idx) => {
      const card = cs.card || {};
      const reverseCls = idx % 2 === 1 ? 'reverse-grid' : '';
      const imgUrl = ctx.caseStudies.resolveAssetUrl(card.image || cs.hero?.frames?.[0]?.image || '');
      const stackHtml = (card.stack || []).map((tag) => `<span class="stack-tag-badge">${esc(tag)}</span>`).join('');

      return `
        <article class="project-editorial-card surface-card reveal-init revealed ${reverseCls}" data-cursor="${esc(cs.title.toUpperCase())}" data-case-id="${esc(cs.id)}">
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
                ${imgUrl ? `<img src="${esc(imgUrl)}" alt="${esc(card.imageAlt || cs.title)}" class="mockup-project-img" loading="lazy" width="870" height="480" />` : ''}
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

    bindCardInteractions();
    ctx.cursor?.rebind();
  }

  function bindCardInteractions() {
    // 1. Live Mockup: Crypto Rock Timeframe Switcher
    const tfButtons = sectionEl.querySelectorAll('[data-crypto-tf]');
    const cryptoPrice = sectionEl.querySelector('#crypto-live-price');
    const cryptoChange = sectionEl.querySelector('#crypto-live-change');
    const tfData = {
      '1H': { price: '$68,420.50', change: '+1.45%' },
      '1D': { price: '$69,850.12', change: '+3.82%' },
      '1W': { price: '$72,110.80', change: '+8.65%' }
    };

    tfButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        tfButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const tf = btn.getAttribute('data-crypto-tf');
        if (cryptoPrice && cryptoChange && tfData[tf]) {
          cryptoPrice.textContent = tfData[tf].price;
          cryptoChange.textContent = tfData[tf].change;
        }
        ctx.audio?.click();
      });
    });

    // 2. Live Mockup: Wowra Ring Biometric Switcher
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
  }

  ctx.events.on('case-studies:change', () => {
    renderCardsFromStore();
  });

  ctx.registerSection(meta, sectionEl);
}
