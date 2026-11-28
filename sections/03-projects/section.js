/* [SECTION: projects | 03 / SIGNATURE CASE STUDIES] Sticky Horizontal Case Studies Gallery Controller */
export const meta = {
  id: 'projects',
  anchor: 'work',
  layerId: 'layer-03-content',
  title: 'Featured Case Studies',
  label: '03 / SIGNATURE CASE STUDIES'
};

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

export function mount(sectionEl, ctx) {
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
    const studies = ctx.caseStudies.getAll();

    listEl.innerHTML = studies.map((cs, idx) => {
      const card = cs.card || {};
      const reverseCls = idx % 2 === 1 ? 'reverse-grid' : '';
      const activeCls = idx === 0 ? 'is-active' : '';
      const imgUrl = ctx.caseStudies.resolveAssetUrl(card.image || cs.hero?.frames?.[0]?.image || '');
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
                ${imgUrl ? `<img src="${esc(imgUrl)}" alt="${esc(card.imageAlt || cs.title)}" class="mockup-project-img" loading="eager" decoding="async" width="870" height="480" />` : ''}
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
    syncStepDots();
    measureAndLayout();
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

  const unsubscribeStore = ctx.events.on('case-studies:change', () => {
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
