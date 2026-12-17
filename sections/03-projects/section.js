/* [SECTION: projects | 03 / SIGNATURE CASE STUDIES] Dual-Axis Case Studies Carousel Controller */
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

  const viewportEl = sectionEl.querySelector('[data-projects-viewport]');
  const trackEl = sectionEl.querySelector('[data-projects-track]');
  const listEl = sectionEl.querySelector('#projects-cards-list');
  const bridgeEl = sectionEl.querySelector('.projects-next-bridge');
  const dotsEl = sectionEl.querySelector('[data-projects-dots]');
  const counterEl = sectionEl.querySelector('[data-projects-counter]');
  const progressEl = sectionEl.querySelector('[data-projects-progress]');
  const prevBtn = sectionEl.querySelector('[data-projects-prev]');
  const nextBtn = sectionEl.querySelector('[data-projects-next]');
  const bridgeBtn = sectionEl.querySelector('[data-projects-to-about]');

  const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const shortViewportQuery = window.matchMedia ? window.matchMedia('(max-height: 560px)') : null;

  const DRAG_THRESHOLD = 6;
  const FLICK_VELOCITY = 0.35;
  const DRAG_ADVANCE_RATIO = 0.16;

  let maxScrollLeft = 0;
  let cardStops = [];
  let activeCardIndex = 0;
  let lastProgress = -1;
  let lastViewportW = -1;
  let scrollRafId = null;
  let snapClearTimer = null;
  let suppressClickTimer = null;
  let suppressNextClick = false;
  let dragState = null;
  let cardCleanups = [];
  let infoResizeObserver = null;

  function cleanupCardInteractions() {
    if (infoResizeObserver) {
      infoResizeObserver.disconnect();
      infoResizeObserver = null;
    }
    while (cardCleanups.length > 0) {
      const fn = cardCleanups.pop();
      try {
        if (typeof fn === 'function') fn();
      } catch (_) {}
    }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isVerticalStackMode() {
    return Boolean(shortViewportQuery && shortViewportQuery.matches);
  }

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function getScrollBehavior(requested = 'smooth') {
    return prefersReducedMotion() ? 'auto' : requested;
  }

  function getCards() {
    return listEl ? Array.from(listEl.querySelectorAll('.project-editorial-card')) : [];
  }

  function isBridgeVisible() {
    if (!bridgeEl) return false;
    return getComputedStyle(bridgeEl).display !== 'none';
  }

  function getMaxScrollLeft() {
    if (!viewportEl) return 0;
    return Math.max(0, viewportEl.scrollWidth - viewportEl.clientWidth);
  }

  function getTrackPaddingLeft() {
    if (!viewportEl || !trackEl) return 0;
    return parseFloat(getComputedStyle(viewportEl).scrollPaddingLeft)
      || parseFloat(getComputedStyle(trackEl).paddingLeft)
      || 0;
  }

  function getCardScrollLeft(card, idx, total) {
    if (!viewportEl || !card) return 0;
    const localMax = getMaxScrollLeft();
    if (localMax <= 0) return 0;
    if (!isBridgeVisible() && idx === total - 1) return localMax;
    const viewportRect = viewportEl.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const padLeft = getTrackPaddingLeft();
    const rawTarget = viewportEl.scrollLeft + (cardRect.left - viewportRect.left) - padLeft;
    return Math.min(localMax, Math.max(0, rawTarget));
  }

  function getSnapStops() {
    const stops = [...cardStops];
    if (isBridgeVisible() && stops.length > 0 && maxScrollLeft - stops[stops.length - 1] > 16) {
      stops.push(maxScrollLeft);
    }
    return stops;
  }

  function cancelPendingSnap() {
    if (snapClearTimer !== null) {
      clearTimeout(snapClearTimer);
      snapClearTimer = null;
    }
    viewportEl?.classList.remove('is-snapping');
  }

  function smoothScrollToLeft(targetLeft, behavior = 'smooth') {
    if (!viewportEl) return;
    const clampedTarget = Math.min(getMaxScrollLeft(), Math.max(0, targetLeft));
    const resolvedBehavior = getScrollBehavior(behavior);
    cancelPendingSnap();

    if (resolvedBehavior === 'auto' || Math.abs(clampedTarget - viewportEl.scrollLeft) < 1) {
      viewportEl.scrollLeft = clampedTarget;
      updateFromScroll(true);
      return;
    }

    viewportEl.classList.add('is-snapping');
    viewportEl.scrollTo({ left: clampedTarget, behavior: 'smooth' });
    snapClearTimer = window.setTimeout(() => {
      snapClearTimer = null;
      viewportEl?.classList.remove('is-snapping');
    }, 850);
  }

  function isPointerOnScrollbar(el, clientX) {
    if (!el || el.scrollHeight <= el.clientHeight + 1) return false;
    const rect = el.getBoundingClientRect();
    const scrollbarLeft = rect.left + el.clientLeft + el.clientWidth;
    return clientX >= scrollbarLeft && clientX <= rect.right + 2;
  }

  function syncInfoColScrollState(infoCol, cardTitle = 'Case study') {
    if (!infoCol) return;
    if (isVerticalStackMode()) {
      infoCol.removeAttribute('data-scrollable-y');
      infoCol.removeAttribute('data-can-scroll-up');
      infoCol.removeAttribute('data-can-scroll-down');
      infoCol.removeAttribute('tabindex');
      infoCol.removeAttribute('role');
      infoCol.removeAttribute('aria-label');
      return;
    }

    const overflowY = infoCol.scrollHeight - infoCol.clientHeight;
    const isScrollable = overflowY > 2;
    infoCol.setAttribute('data-scrollable-y', isScrollable ? 'true' : 'false');

    if (isScrollable) {
      infoCol.setAttribute('data-can-scroll-up', infoCol.scrollTop > 2 ? 'true' : 'false');
      infoCol.setAttribute('data-can-scroll-down', infoCol.scrollTop < overflowY - 2 ? 'true' : 'false');
      if (infoCol.getAttribute('tabindex') !== '0') infoCol.setAttribute('tabindex', '0');
      if (infoCol.getAttribute('role') !== 'region') infoCol.setAttribute('role', 'region');
      const label = `${cardTitle} details`;
      if (infoCol.getAttribute('aria-label') !== label) infoCol.setAttribute('aria-label', label);
    } else {
      infoCol.removeAttribute('data-can-scroll-up');
      infoCol.removeAttribute('data-can-scroll-down');
      infoCol.removeAttribute('tabindex');
      infoCol.removeAttribute('role');
      infoCol.removeAttribute('aria-label');
    }
  }

  function syncAllCardScrollStates() {
    getCards().forEach((card) => {
      const infoCol = card.querySelector('.project-info-col');
      const title = card.querySelector('.project-title-editorial')?.textContent?.trim() || 'Case study';
      syncInfoColScrollState(infoCol, title);
    });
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
    if (!viewportEl || !trackEl) return;

    const viewportW = viewportEl.clientWidth;
    if (viewportW > 0 && viewportW !== lastViewportW) {
      lastViewportW = viewportW;
      sectionEl.style.setProperty('--projects-viewport-w', `${viewportW}px`);
    }

    if (isVerticalStackMode()) {
      maxScrollLeft = 0;
      cardStops = [];
      viewportEl.scrollLeft = 0;
      if (progressEl) progressEl.style.transform = 'scaleX(0)';
      syncAllCardScrollStates();
      return;
    }

    maxScrollLeft = getMaxScrollLeft();
    const cards = getCards();
    cardStops = cards.map((card, idx) => getCardScrollLeft(card, idx, cards.length));

    syncAllCardScrollStates();
    updateFromScroll(true);
  }

  function updateHudState(nextIdx, progress, scrollLeft, localMax) {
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

    const atStart = scrollLeft <= 2 || localMax <= 1;
    const atEnd = localMax <= 1 || scrollLeft >= localMax - 4;

    if (prevBtn) {
      prevBtn.disabled = atStart;
    }
    if (nextBtn) {
      if (isBridgeVisible()) {
        nextBtn.disabled = false;
        const label = atEnd
          ? 'Continue to 04 / About Me'
          : (clampedIdx === cards.length - 1 ? 'Scroll to next chapter' : 'Next case study');
        nextBtn.setAttribute('aria-label', label);
      } else {
        nextBtn.disabled = atEnd && clampedIdx === cards.length - 1;
        nextBtn.setAttribute('aria-label', 'Next case study');
      }
    }

    if (progressEl && Number.isFinite(progress)) {
      progressEl.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
  }

  function updateFromScroll(force = false) {
    if (!viewportEl || isVerticalStackMode()) return;

    const localMax = getMaxScrollLeft();
    maxScrollLeft = localMax;
    const scrollLeft = Math.min(localMax, Math.max(0, viewportEl.scrollLeft));
    const progress = localMax > 0 ? clamp01(scrollLeft / localMax) : 0;

    if (!force && Math.abs(progress - lastProgress) < 0.0001) return;
    lastProgress = progress;

    let nextIdx = 0;
    if (cardStops.length > 0) {
      if (localMax > 1 && scrollLeft >= localMax - 4) {
        nextIdx = cardStops.length - 1;
      } else {
        let bestDist = Infinity;
        for (let i = 0; i < cardStops.length; i++) {
          const dist = Math.abs(cardStops[i] - scrollLeft);
          if (dist < bestDist) {
            bestDist = dist;
            nextIdx = i;
          }
        }
      }
    }

    updateHudState(nextIdx, progress, scrollLeft, localMax);
  }

  function scheduleScrollUpdate() {
    if (scrollRafId !== null) return;
    scrollRafId = requestAnimationFrame(() => {
      scrollRafId = null;
      updateFromScroll(false);
    });
  }

  function scrollToAbout() {
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      ctx.audio?.click();
      aboutEl.scrollIntoView({ behavior: getScrollBehavior('smooth'), block: 'start' });
    }
  }

  function scrollToCard(index, behavior = 'smooth') {
    const cards = getCards();
    if (cards.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(cards.length - 1, index));

    if (isVerticalStackMode() || !viewportEl) {
      cards[clampedIdx].scrollIntoView({ behavior: getScrollBehavior(behavior), block: 'center' });
      return;
    }

    maxScrollLeft = getMaxScrollLeft();
    const targetX = getCardScrollLeft(cards[clampedIdx], clampedIdx, cards.length);
    smoothScrollToLeft(targetX, behavior);
  }

  function renderCardsFromStore() {
    if (!listEl || !ctx.caseStudies) return;
    const studies = typeof ctx.caseStudies.getPublishedForGallery === 'function'
      ? ctx.caseStudies.getPublishedForGallery()
      : ctx.caseStudies.getAll();

    if (ctx.cardRenderer) {
      listEl.innerHTML = ctx.cardRenderer.renderProjectsCardsHtml(studies, {
        resolveAssetUrl: (u) => ctx.caseStudies.resolveAssetUrl(u),
        getModule: (id) => ctx.caseStudyModules?.get(id),
        getHud: (hudType) => ctx.caseStudyModules?.getHud(hudType),
        activeIdx: activeCardIndex
      });
    }

    if (counterEl) {
      const clampedIdx = Math.min(activeCardIndex, Math.max(0, studies.length - 1));
      const num = String(clampedIdx + 1).padStart(2, '0');
      const total = String(studies.length).padStart(2, '0');
      const title = studies[clampedIdx]?.title ? studies[clampedIdx].title.toUpperCase() : 'SELECTED WORKS';
      counterEl.textContent = `${num} / ${total} • ${title}`;
    }

    listEl.querySelectorAll('img[data-raw-src]').forEach((img) => {
      const raw = img.getAttribute('data-raw-src');
      img.addEventListener('error', () => ctx.caseStudies?.reportBrokenUrl(raw, true));
      img.addEventListener('load', () => {
        ctx.caseStudies?.reportBrokenUrl(raw, false);
        measureAndLayout();
      });
    });

    bindCardInteractions();
    syncStepDots();
    measureAndLayout();
    ctx.cursor?.rebind();
  }

  function bindCardInteractions() {
    cleanupCardInteractions();

    const cards = getCards();
    if ('ResizeObserver' in window) {
      infoResizeObserver = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          const infoCol = entry.target;
          const card = infoCol.closest('.project-editorial-card');
          const title = card?.querySelector('.project-title-editorial')?.textContent?.trim() || 'Case study';
          syncInfoColScrollState(infoCol, title);
        });
      });
    }

    cards.forEach((card, idx) => {
      const id = card.getAttribute('data-case-id');
      const study = ctx.caseStudies?.getById(id) || { id, card: {} };
      const title = card.querySelector('.project-title-editorial')?.textContent?.trim() || `Case Study ${idx + 1}`;

      card.setAttribute('role', 'group');
      card.setAttribute('aria-roledescription', 'slide');
      card.setAttribute('aria-label', `${idx + 1} of ${cards.length}: ${title}`);

      if (ctx.caseStudyModules?.mountCard) {
        const modCleanup = ctx.caseStudyModules.mountCard(card, study, ctx);
        if (typeof modCleanup === 'function') cardCleanups.push(modCleanup);
      }

      const infoCol = card.querySelector('.project-info-col');
      if (infoCol) {
        let infoRafId = null;
        const onInfoScroll = () => {
          if (infoRafId !== null) return;
          infoRafId = requestAnimationFrame(() => {
            infoRafId = null;
            syncInfoColScrollState(infoCol, title);
          });
        };
        infoCol.addEventListener('scroll', onInfoScroll, { passive: true });
        if (infoResizeObserver) infoResizeObserver.observe(infoCol);
        cardCleanups.push(() => {
          infoCol.removeEventListener('scroll', onInfoScroll);
          if (infoRafId !== null) cancelAnimationFrame(infoRafId);
        });
        syncInfoColScrollState(infoCol, title);
      }

      const triggerPrefetch = () => {
        if (id && typeof ctx.caseStudies?.prefetchStudy === 'function') {
          ctx.caseStudies.prefetchStudy(id);
        }
        if (id && typeof ctx.caseStudyModules?.ensureLoaded === 'function') {
          ctx.caseStudyModules.ensureLoaded(id);
        }
      };

      const triggerBtn = card.querySelector('[data-case-trigger]');
      if (triggerBtn) {
        const onTriggerClick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          ctx.events.emit('case-study:open', { id, returnFocusEl: triggerBtn });
        };
        triggerBtn.addEventListener('click', onTriggerClick);
        cardCleanups.push(() => triggerBtn.removeEventListener('click', onTriggerClick));
      }

      const onCardClick = (e) => {
        if (e.target.closest('button, a, [data-card-interactive], .mockup-controls-row')) return;
        const clickedInfoCol = e.target.closest('.project-info-col');
        if (clickedInfoCol && isPointerOnScrollbar(clickedInfoCol, e.clientX)) return;
        ctx.events.emit('case-study:open', { id, returnFocusEl: triggerBtn || card });
      };

      card.addEventListener('click', onCardClick);
      card.addEventListener('pointerenter', triggerPrefetch, { passive: true });
      card.addEventListener('focusin', triggerPrefetch, { passive: true });
      cardCleanups.push(() => {
        card.removeEventListener('click', onCardClick);
        card.removeEventListener('pointerenter', triggerPrefetch);
        card.removeEventListener('focusin', triggerPrefetch);
      });
    });
  }

  // Native horizontal scroll sync & snap lifecycle
  const onViewportScroll = () => scheduleScrollUpdate();
  const onViewportScrollEnd = () => {
    if (snapClearTimer !== null) {
      clearTimeout(snapClearTimer);
      snapClearTimer = null;
    }
    viewportEl?.classList.remove('is-snapping');
    updateFromScroll(true);
  };
  const onUserScrollInterrupt = () => {
    if (viewportEl?.classList.contains('is-snapping')) {
      cancelPendingSnap();
    }
  };
  viewportEl?.addEventListener('scroll', onViewportScroll, { passive: true });
  viewportEl?.addEventListener('scrollend', onViewportScrollEnd, { passive: true });
  viewportEl?.addEventListener('wheel', onUserScrollInterrupt, { passive: true });
  viewportEl?.addEventListener('touchstart', onUserScrollInterrupt, { passive: true });

  // Desktop mouse click-and-drag horizontal carousel interaction (does not hijack touch/pen or vertical gestures)
  const onPointerDown = (e) => {
    if (!viewportEl || isVerticalStackMode()) return;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('button, a, input, select, textarea, label, [data-card-interactive], .mockup-controls-row')) return;

    const infoCol = e.target.closest('.project-info-col');
    if (infoCol && isPointerOnScrollbar(infoCol, e.clientX)) return;

    cancelPendingSnap();
    dragState = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startScrollLeft: viewportEl.scrollLeft,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      lockedAxis: null,
      active: false
    };
  };

  const onPointerMove = (e) => {
    if (!viewportEl || !dragState || e.pointerId !== dragState.pointerId) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;

    if (!dragState.lockedAxis) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        dragState.lockedAxis = 'x';
        dragState.active = true;
        viewportEl.classList.add('is-dragging');
        try {
          viewportEl.setPointerCapture(e.pointerId);
        } catch (_) {}
      } else {
        dragState.lockedAxis = 'y';
        dragState = null;
        return;
      }
    }

    if (dragState.active) {
      e.preventDefault();
      const now = performance.now();
      const dt = Math.max(1, now - dragState.lastTime);
      dragState.velocity = (e.clientX - dragState.lastX) / dt;
      dragState.lastX = e.clientX;
      dragState.lastTime = now;
      viewportEl.scrollLeft = dragState.startScrollLeft - dx;
      scheduleScrollUpdate();
    }
  };

  const finishPointerDrag = (e, cancelled = false) => {
    if (!viewportEl || !dragState || e.pointerId !== dragState.pointerId) return;
    const state = dragState;
    dragState = null;

    if (!state.active) return;

    viewportEl.classList.remove('is-dragging');
    try {
      viewportEl.releasePointerCapture(state.pointerId);
    } catch (_) {}

    suppressNextClick = true;
    if (suppressClickTimer !== null) clearTimeout(suppressClickTimer);
    suppressClickTimer = window.setTimeout(() => {
      suppressClickTimer = null;
      suppressNextClick = false;
    }, 60);

    const snapStops = getSnapStops();
    if (snapStops.length === 0) return;

    // Locate starting stop index nearest to where the drag began
    let startStopIdx = 0;
    let bestStartDist = Infinity;
    for (let i = 0; i < snapStops.length; i++) {
      const dist = Math.abs(snapStops[i] - state.startScrollLeft);
      if (dist < bestStartDist) {
        bestStartDist = dist;
        startStopIdx = i;
      }
    }

    // Locate nearest stop to where the drag ended
    const currentScrollLeft = viewportEl.scrollLeft;
    let nearestIdx = 0;
    let bestEndDist = Infinity;
    for (let i = 0; i < snapStops.length; i++) {
      const dist = Math.abs(snapStops[i] - currentScrollLeft);
      if (dist < bestEndDist) {
        bestEndDist = dist;
        nearestIdx = i;
      }
    }

    let targetStopIdx = nearestIdx;
    if (!cancelled && targetStopIdx === startStopIdx) {
      const dragDelta = currentScrollLeft - state.startScrollLeft;
      const cards = getCards();
      const refCardW = cards[0]?.offsetWidth || viewportEl.clientWidth * 0.75;
      const advanceDist = Math.min(180, refCardW * DRAG_ADVANCE_RATIO);
      if (state.velocity < -FLICK_VELOCITY || dragDelta > advanceDist) {
        targetStopIdx = Math.min(snapStops.length - 1, startStopIdx + 1);
      } else if (state.velocity > FLICK_VELOCITY || dragDelta < -advanceDist) {
        targetStopIdx = Math.max(0, startStopIdx - 1);
      }
    }

    smoothScrollToLeft(snapStops[targetStopIdx], 'smooth');
  };

  const onPointerUp = (e) => finishPointerDrag(e, false);
  const onPointerCancel = (e) => finishPointerDrag(e, true);
  const onViewportClickCapture = (e) => {
    if (suppressNextClick) {
      e.preventDefault();
      e.stopPropagation();
      suppressNextClick = false;
      if (suppressClickTimer !== null) {
        clearTimeout(suppressClickTimer);
        suppressClickTimer = null;
      }
    }
  };
  const onDragStart = (e) => {
    if (e.target.closest('img')) e.preventDefault();
  };

  viewportEl?.addEventListener('pointerdown', onPointerDown);
  viewportEl?.addEventListener('pointermove', onPointerMove);
  viewportEl?.addEventListener('pointerup', onPointerUp);
  viewportEl?.addEventListener('pointercancel', onPointerCancel);
  viewportEl?.addEventListener('click', onViewportClickCapture, true);
  viewportEl?.addEventListener('dragstart', onDragStart);

  // Keyboard navigation for horizontal carousel (never overrides ArrowUp/ArrowDown inside scrollable card info)
  const onViewportKeyDown = (e) => {
    if (isVerticalStackMode()) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    const cards = getCards();
    if (cards.length === 0) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      ctx.audio?.click();
      scrollToCard(Math.min(cards.length - 1, activeCardIndex + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      ctx.audio?.click();
      scrollToCard(Math.max(0, activeCardIndex - 1));
    } else if (e.key === 'Home' && e.target === viewportEl) {
      e.preventDefault();
      ctx.audio?.click();
      scrollToCard(0);
    } else if (e.key === 'End' && e.target === viewportEl) {
      e.preventDefault();
      ctx.audio?.click();
      scrollToCard(cards.length - 1);
    }
  };
  viewportEl?.addEventListener('keydown', onViewportKeyDown);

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
    if (!viewportEl) return;
    const localMax = getMaxScrollLeft();
    const lastCardStop = cardStops[cardStops.length - 1] ?? 0;
    ctx.audio?.click();
    if (isBridgeVisible() && viewportEl.scrollLeft - lastCardStop > 16 && localMax > lastCardStop + 16) {
      scrollToCard(Math.max(0, cardStops.length - 1));
      return;
    }
    scrollToCard(Math.max(0, activeCardIndex - 1));
  };

  const onNextClick = () => {
    if (!viewportEl) return;
    const cards = getCards();
    const localMax = getMaxScrollLeft();
    const atEnd = localMax <= 1 || viewportEl.scrollLeft >= localMax - 4;
    if (activeCardIndex >= cards.length - 1) {
      if (isBridgeVisible()) {
        if (!atEnd) {
          ctx.audio?.click();
          smoothScrollToLeft(localMax, 'smooth');
        } else {
          scrollToAbout();
        }
      }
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

  // Keep keyboard-focused cards horizontally visible inside the carousel viewport
  const onFocusIn = (e) => {
    if (!viewportEl || isVerticalStackMode()) return;
    const focusedCard = e.target.closest('.project-editorial-card');
    if (!focusedCard) return;
    const cards = getCards();
    const idx = cards.indexOf(focusedCard);
    if (idx === -1) return;

    const viewportRect = viewportEl.getBoundingClientRect();
    const cardRect = focusedCard.getBoundingClientRect();
    const pad = getTrackPaddingLeft();
    if (cardRect.left < viewportRect.left + pad - 4 || cardRect.right > viewportRect.right - pad + 4) {
      scrollToCard(idx, 'smooth');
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

  if (ctx.caseStudies?.isCustomized() || (listEl && !listEl.querySelector('.project-editorial-card'))) {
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
    cleanupCardInteractions();
    cancelPendingSnap();
    if (suppressClickTimer !== null) {
      clearTimeout(suppressClickTimer);
      suppressClickTimer = null;
    }
    window.removeEventListener('resize', onResizeOrReady);
    window.removeEventListener('load', onResizeOrReady);
    viewportEl?.removeEventListener('scroll', onViewportScroll);
    viewportEl?.removeEventListener('scrollend', onViewportScrollEnd);
    viewportEl?.removeEventListener('wheel', onUserScrollInterrupt);
    viewportEl?.removeEventListener('touchstart', onUserScrollInterrupt);
    viewportEl?.removeEventListener('pointerdown', onPointerDown);
    viewportEl?.removeEventListener('pointermove', onPointerMove);
    viewportEl?.removeEventListener('pointerup', onPointerUp);
    viewportEl?.removeEventListener('pointercancel', onPointerCancel);
    viewportEl?.removeEventListener('click', onViewportClickCapture, true);
    viewportEl?.removeEventListener('dragstart', onDragStart);
    viewportEl?.removeEventListener('keydown', onViewportKeyDown);
    viewportEl?.removeEventListener('focusin', onFocusIn);
    dotsEl?.removeEventListener('click', onDotsClick);
    prevBtn?.removeEventListener('click', onPrevClick);
    nextBtn?.removeEventListener('click', onNextClick);
    bridgeBtn?.removeEventListener('click', onBridgeClick);
    if (reducedMotionQuery && reducedMotionQuery.removeEventListener) {
      reducedMotionQuery.removeEventListener('change', onResizeOrReady);
    }
    if (shortViewportQuery && shortViewportQuery.removeEventListener) {
      shortViewportQuery.removeEventListener('change', onResizeOrReady);
    }
    if (resizeObserver) resizeObserver.disconnect();
    if (typeof unsubscribeStore === 'function') unsubscribeStore();
    if (scrollRafId !== null) cancelAnimationFrame(scrollRafId);
  });
}
