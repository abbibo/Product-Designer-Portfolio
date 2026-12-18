/* [SECTION: projects | 03 / SIGNATURE CASE STUDIES] Desktop Sticky Gallery + Mobile/Tablet Horizontal Swipe Carousel */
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

  const mobileCarouselQuery = window.matchMedia ? window.matchMedia('(max-width: 1023px)') : null;
  const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const shortViewportQuery = window.matchMedia ? window.matchMedia('(max-height: 560px)') : null;

  const DRAG_THRESHOLD = 7;
  const HORIZONTAL_LOCK_RATIO = 1.25;
  const FLICK_VELOCITY = 0.32;
  const DRAG_ADVANCE_RATIO = 0.16;
  const TOUCH_THRESHOLD = 10;
  const TOUCH_ASSIST_DIST = 56;
  const TOUCH_ASSIST_VELOCITY = 0.28;

  let maxTranslateX = 0;
  let verticalTravel = 0;
  let maxScrollLeft = 0;
  let cardStops = [];
  let lastProgress = -1;
  let lastViewportW = -1;
  let activeCardIndex = 0;
  let rafId = null;
  let mobileScrollRafId = null;
  let snapClearTimer = null;
  let suppressClickTimer = null;
  let suppressNextClick = false;
  let dragState = null;
  let touchAssist = null;
  let activeMode = null; // 'desktop' | 'mobile'
  let cardCleanups = [];

  function cleanupCardInteractions() {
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

  function isMobileMode() {
    return mobileCarouselQuery ? mobileCarouselQuery.matches : window.innerWidth <= 1023;
  }

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function isDesktopHorizontalDisabled() {
    return Boolean((reducedMotionQuery && reducedMotionQuery.matches) || (shortViewportQuery && shortViewportQuery.matches));
  }

  function getMobileScrollBehavior(requested = 'smooth') {
    return prefersReducedMotion() ? 'auto' : requested;
  }

  function getCards() {
    return listEl ? Array.from(listEl.querySelectorAll('.project-editorial-card')) : [];
  }

  function getNearestStopIndex(scrollX, stops) {
    if (stops.length === 0) return 0;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < stops.length; i++) {
      const dist = Math.abs(stops[i] - scrollX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function getTrackPaddingLeft() {
    if (!viewportEl || !trackEl) return 0;
    return parseFloat(getComputedStyle(viewportEl).scrollPaddingLeft)
      || parseFloat(getComputedStyle(trackEl).paddingLeft)
      || 0;
  }

  function getMaxScrollLeft() {
    if (!viewportEl) return 0;
    return Math.max(0, viewportEl.scrollWidth - viewportEl.clientWidth);
  }

  function getMobileCardScrollLeft(card, idx, total) {
    if (!viewportEl || !card) return 0;
    const localMax = getMaxScrollLeft();
    if (localMax <= 0) return 0;
    if (idx === total - 1) return localMax;
    const viewportRect = viewportEl.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const padLeft = getTrackPaddingLeft();
    const rawTarget = viewportEl.scrollLeft + (cardRect.left - viewportRect.left) - padLeft;
    return Math.min(localMax, Math.max(0, rawTarget));
  }

  function cancelPendingSnap() {
    if (snapClearTimer !== null) {
      clearTimeout(snapClearTimer);
      snapClearTimer = null;
    }
    viewportEl?.classList.remove('is-snapping');
  }

  function clearDragState() {
    touchAssist = null;
    if (dragState && dragState.active) {
      try {
        viewportEl?.releasePointerCapture(dragState.pointerId);
      } catch (_) {}
    }
    dragState = null;
    viewportEl?.classList.remove('is-dragging');
    if (suppressClickTimer !== null) {
      clearTimeout(suppressClickTimer);
      suppressClickTimer = null;
    }
    suppressNextClick = false;
  }

  function smoothScrollToLeftMobile(targetLeft, behavior = 'smooth') {
    if (!viewportEl || !isMobileMode()) return;
    const clampedTarget = Math.min(getMaxScrollLeft(), Math.max(0, targetLeft));
    const resolvedBehavior = getMobileScrollBehavior(behavior);
    cancelPendingSnap();

    if (resolvedBehavior === 'auto' || Math.abs(clampedTarget - viewportEl.scrollLeft) < 1) {
      viewportEl.scrollLeft = clampedTarget;
      updateFromMobileScroll(true);
      return;
    }

    viewportEl.classList.add('is-snapping');
    viewportEl.scrollTo({ left: clampedTarget, behavior: 'smooth' });
    snapClearTimer = window.setTimeout(() => {
      snapClearTimer = null;
      viewportEl?.classList.remove('is-snapping');
    }, 850);
  }

  function syncViewportA11y(mobile) {
    if (!viewportEl) return;
    if (mobile) {
      viewportEl.setAttribute('role', 'region');
      viewportEl.setAttribute('aria-roledescription', 'carousel');
      viewportEl.setAttribute('aria-label', 'Signature case studies carousel');
      viewportEl.setAttribute('tabindex', '0');
    } else {
      viewportEl.removeAttribute('role');
      viewportEl.removeAttribute('aria-roledescription');
      viewportEl.removeAttribute('aria-label');
      viewportEl.removeAttribute('tabindex');
    }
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

  function updateHudStateDesktop(nextIdx, progress) {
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
      nextBtn.disabled = false;
      const atEnd = clampedIdx === cards.length - 1 && progress > 0.96;
      nextBtn.setAttribute('aria-label', atEnd ? 'Continue to 04 / About Me' : 'Next case study');
    }
  }

  function updateHudStateMobile(nextIdx, progress, scrollLeft, localMax) {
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
      prevBtn.disabled = scrollLeft <= 2 || localMax <= 1;
    }
    if (nextBtn) {
      const atEnd = localMax <= 1 || scrollLeft >= localMax - 4;
      nextBtn.disabled = atEnd && clampedIdx === cards.length - 1;
      nextBtn.setAttribute('aria-label', 'Next case study');
    }

    if (progressEl && Number.isFinite(progress)) {
      progressEl.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
  }

  // Desktop vertical-scroll -> horizontal translate3d (exact original fa8bf03 behavior)
  function updateFromPageScroll(force = false) {
    if (isMobileMode()) return;
    if (!stickyParentEl || !stickyEl || !trackEl || !viewportEl) return;
    if (isDesktopHorizontalDisabled() || verticalTravel <= 0) return;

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
    updateHudStateDesktop(nextIdx, progress);
  }

  // Mobile/Tablet native horizontal scroll sync
  function updateFromMobileScroll(force = false) {
    if (!isMobileMode() || !viewportEl) return;

    const localMax = getMaxScrollLeft();
    maxScrollLeft = localMax;
    const scrollLeft = Math.min(localMax, Math.max(0, viewportEl.scrollLeft));
    const progress = localMax > 0 ? clamp01(scrollLeft / localMax) : 0;

    if (!force && Math.abs(progress - lastProgress) < 0.0001) return;
    lastProgress = progress;

    let nextIdx = 0;
    if (cardStops.length > 0) {
      nextIdx = (localMax > 1 && scrollLeft >= localMax - 4)
        ? cardStops.length - 1
        : getNearestStopIndex(scrollLeft, cardStops);
    }

    updateHudStateMobile(nextIdx, progress, scrollLeft, localMax);
  }

  function schedulePageScrollUpdate() {
    if (isMobileMode()) return;
    updateFromPageScroll(false);
    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        rafId = null;
      });
    }
  }

  function scheduleMobileScrollUpdate() {
    if (!isMobileMode() || mobileScrollRafId !== null) return;
    mobileScrollRafId = requestAnimationFrame(() => {
      mobileScrollRafId = null;
      updateFromMobileScroll(false);
    });
  }

  function measureAndLayout() {
    if (!stickyParentEl || !stickyEl || !viewportEl || !trackEl) return;

    const mobile = isMobileMode();
    const modeChanged = activeMode !== (mobile ? 'mobile' : 'desktop');
    activeMode = mobile ? 'mobile' : 'desktop';

    if (modeChanged) {
      cancelPendingSnap();
      clearDragState();
      lastProgress = -1;
      syncViewportA11y(mobile);
    }

    const viewportW = viewportEl.clientWidth;
    if (viewportW > 0 && viewportW !== lastViewportW) {
      lastViewportW = viewportW;
      stickyEl.style.setProperty('--projects-viewport-w', `${viewportW}px`);
    }

    if (mobile) {
      // Mobile / Tablet: native horizontal carousel + normal vertical page scroll
      maxTranslateX = 0;
      verticalTravel = 0;
      stickyParentEl.style.height = 'auto';
      trackEl.style.transform = '';

      maxScrollLeft = getMaxScrollLeft();
      const cards = getCards();
      cardStops = cards.map((card, idx) => getMobileCardScrollLeft(card, idx, cards.length));
      updateFromMobileScroll(true);
      return;
    }

    // Desktop (>= 1024px): exact original sticky vertical-scroll-to-horizontal-translate effect
    if (viewportEl.scrollLeft !== 0) {
      viewportEl.scrollLeft = 0;
    }

    if (isDesktopHorizontalDisabled()) {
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
      verticalTravel = Math.max(1, Math.round(maxTranslateX * 0.92));
      stickyParentEl.style.height = `${stickyHeight + verticalTravel}px`;
    }

    const cards = getCards();
    const trackPadLeft = parseFloat(getComputedStyle(trackEl).paddingLeft) || 0;
    cardStops = cards.map((card, idx) => {
      if (idx === 0 || maxTranslateX <= 0) return 0;
      return Math.min(maxTranslateX, Math.max(0, card.offsetLeft - trackPadLeft));
    });

    updateFromPageScroll(true);
  }

  function scrollToAbout() {
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      ctx.audio?.click();
      aboutEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function scrollToCard(index, behavior = 'smooth') {
    const cards = getCards();
    if (cards.length === 0 || !viewportEl) return;
    const clampedIdx = Math.max(0, Math.min(cards.length - 1, index));

    if (isMobileMode()) {
      maxScrollLeft = getMaxScrollLeft();
      const targetX = getMobileCardScrollLeft(cards[clampedIdx], clampedIdx, cards.length);
      smoothScrollToLeftMobile(targetX, behavior);
      return;
    }

    if (isDesktopHorizontalDisabled() || verticalTravel <= 0 || maxTranslateX <= 0) {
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

  // Mobile/Tablet ONLY horizontal carousel listeners (strictly gated on isMobileMode())
  const onViewportScroll = () => {
    if (!isMobileMode()) {
      if (viewportEl && viewportEl.scrollLeft !== 0) viewportEl.scrollLeft = 0;
      return;
    }
    scheduleMobileScrollUpdate();
  };

  const onViewportScrollEnd = () => {
    if (!isMobileMode()) return;
    if (snapClearTimer !== null) {
      clearTimeout(snapClearTimer);
      snapClearTimer = null;
    }
    viewportEl?.classList.remove('is-snapping');
    updateFromMobileScroll(true);
  };

  const onWheelInterrupt = () => {
    if (!isMobileMode()) return;
    if (viewportEl?.classList.contains('is-snapping')) {
      cancelPendingSnap();
    }
  };

  const onTouchStart = (e) => {
    if (!isMobileMode() || !viewportEl || !e.touches || e.touches.length !== 1) return;
    if (e.target.closest('input, textarea, select')) return;

    const t = e.touches[0];
    const now = performance.now();
    touchAssist = {
      startX: t.clientX,
      startY: t.clientY,
      startScrollLeft: viewportEl.scrollLeft,
      lastX: t.clientX,
      lastTime: now,
      velocity: 0,
      lockedAxis: null
    };
  };

  const onTouchMove = (e) => {
    if (!isMobileMode() || !touchAssist || !e.touches || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - touchAssist.startX;
    const dy = t.clientY - touchAssist.startY;

    if (!touchAssist.lockedAxis) {
      if (Math.hypot(dx, dy) < TOUCH_THRESHOLD) return;
      if (Math.abs(dx) > Math.abs(dy) * HORIZONTAL_LOCK_RATIO) {
        touchAssist.lockedAxis = 'x';
      } else {
        touchAssist.lockedAxis = 'y';
        touchAssist = null;
        return;
      }
    }

    const now = performance.now();
    const dt = Math.max(1, now - touchAssist.lastTime);
    const instantV = (t.clientX - touchAssist.lastX) / dt;
    touchAssist.velocity = dt > 90 ? 0 : (instantV * 0.65 + touchAssist.velocity * 0.35);
    touchAssist.lastX = t.clientX;
    touchAssist.lastTime = now;
  };

  const onTouchEnd = () => {
    if (!isMobileMode() || !viewportEl || !touchAssist) {
      touchAssist = null;
      return;
    }
    const state = touchAssist;
    touchAssist = null;

    if (state.lockedAxis !== 'x') return;

    const dx = state.lastX - state.startX;
    const idleMs = performance.now() - state.lastTime;
    const velocity = idleMs > 90 ? 0 : state.velocity;

    const localMax = getMaxScrollLeft();
    if (localMax <= 1) return;

    const startStopIdx = getNearestStopIndex(state.startScrollLeft, cardStops);
    const currentStopIdx = getNearestStopIndex(viewportEl.scrollLeft, cardStops);
    if (currentStopIdx !== startStopIdx) return;

    const isStrongLeftSwipe = dx <= -TOUCH_ASSIST_DIST || (dx < -24 && velocity <= -TOUCH_ASSIST_VELOCITY);
    const isStrongRightSwipe = dx >= TOUCH_ASSIST_DIST || (dx > 24 && velocity >= TOUCH_ASSIST_VELOCITY);

    if (isStrongLeftSwipe && startStopIdx < cardStops.length - 1) {
      smoothScrollToLeftMobile(cardStops[startStopIdx + 1], 'smooth');
    } else if (isStrongRightSwipe && startStopIdx > 0) {
      smoothScrollToLeftMobile(cardStops[startStopIdx - 1], 'smooth');
    }
  };

  const onTouchCancel = () => {
    touchAssist = null;
  };

  // Stylus / narrow-viewport mouse drag ONLY in mobile mode (<= 1023px); desktop has zero horizontal drag
  const onPointerDown = (e) => {
    if (!isMobileMode() || !viewportEl) return;
    if ((e.pointerType !== 'mouse' && e.pointerType !== 'pen') || e.button !== 0) return;
    if (e.target.closest('button, a, input, select, textarea, label, [data-card-interactive], .mockup-controls-row')) return;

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
    if (!isMobileMode() || !viewportEl || !dragState || e.pointerId !== dragState.pointerId) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;

    if (!dragState.lockedAxis) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      if (Math.abs(dx) > Math.abs(dy) * HORIZONTAL_LOCK_RATIO) {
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
      const instantV = (e.clientX - dragState.lastX) / dt;
      dragState.velocity = dt > 90 ? 0 : (instantV * 0.65 + dragState.velocity * 0.35);
      dragState.lastX = e.clientX;
      dragState.lastTime = now;
      viewportEl.scrollLeft = dragState.startScrollLeft - dx;
      scheduleMobileScrollUpdate();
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

    if (!isMobileMode()) return;

    suppressNextClick = true;
    if (suppressClickTimer !== null) clearTimeout(suppressClickTimer);
    suppressClickTimer = window.setTimeout(() => {
      suppressClickTimer = null;
      suppressNextClick = false;
    }, 60);

    if (cardStops.length === 0) return;

    const startStopIdx = getNearestStopIndex(state.startScrollLeft, cardStops);
    const currentScrollLeft = viewportEl.scrollLeft;
    const nearestIdx = getNearestStopIndex(currentScrollLeft, cardStops);
    const velocity = (performance.now() - state.lastTime) > 90 ? 0 : state.velocity;

    let targetStopIdx = nearestIdx;
    if (!cancelled && targetStopIdx === startStopIdx) {
      const dragDelta = currentScrollLeft - state.startScrollLeft;
      const cards = getCards();
      const refCardW = cards[0]?.offsetWidth || viewportEl.clientWidth * 0.75;
      const advanceDist = Math.min(180, refCardW * DRAG_ADVANCE_RATIO);
      if (velocity < -FLICK_VELOCITY || dragDelta > advanceDist) {
        targetStopIdx = Math.min(cardStops.length - 1, startStopIdx + 1);
      } else if (velocity > FLICK_VELOCITY || dragDelta < -advanceDist) {
        targetStopIdx = Math.max(0, startStopIdx - 1);
      }
    }

    smoothScrollToLeftMobile(cardStops[targetStopIdx], 'smooth');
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
    if (isMobileMode() && e.target.closest('img')) e.preventDefault();
  };

  const onViewportKeyDown = (e) => {
    if (!isMobileMode()) return;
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

  viewportEl?.addEventListener('scroll', onViewportScroll, { passive: true });
  viewportEl?.addEventListener('scrollend', onViewportScrollEnd, { passive: true });
  viewportEl?.addEventListener('wheel', onWheelInterrupt, { passive: true });
  viewportEl?.addEventListener('touchstart', onTouchStart, { passive: true });
  viewportEl?.addEventListener('touchmove', onTouchMove, { passive: true });
  viewportEl?.addEventListener('touchend', onTouchEnd, { passive: true });
  viewportEl?.addEventListener('touchcancel', onTouchCancel, { passive: true });
  viewportEl?.addEventListener('pointerdown', onPointerDown);
  viewportEl?.addEventListener('pointermove', onPointerMove);
  viewportEl?.addEventListener('pointerup', onPointerUp);
  viewportEl?.addEventListener('pointercancel', onPointerCancel);
  viewportEl?.addEventListener('click', onViewportClickCapture, true);
  viewportEl?.addEventListener('dragstart', onDragStart);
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
    ctx.audio?.click();
    scrollToCard(Math.max(0, activeCardIndex - 1));
  };
  const onNextClick = () => {
    const cards = getCards();
    if (!isMobileMode()) {
      if (activeCardIndex >= cards.length - 1 && lastProgress > 0.92) {
        scrollToAbout();
        return;
      }
    } else if (activeCardIndex >= cards.length - 1) {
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

  // Keep keyboard-focused cards visible inside the viewport in both modes
  const onFocusIn = (e) => {
    if (!viewportEl) return;
    const focusedCard = e.target.closest('.project-editorial-card');
    if (!focusedCard) return;
    const cards = getCards();
    const idx = cards.indexOf(focusedCard);
    if (idx === -1) return;

    if (isMobileMode()) {
      const viewportRect = viewportEl.getBoundingClientRect();
      const cardRect = focusedCard.getBoundingClientRect();
      const pad = getTrackPaddingLeft();
      if (cardRect.left < viewportRect.left + pad - 4 || cardRect.right > viewportRect.right - pad + 4) {
        scrollToCard(idx, 'smooth');
      }
      return;
    }

    if (isDesktopHorizontalDisabled() || maxTranslateX <= 0) return;
    viewportEl.scrollLeft = 0;
    const currentX = clamp01(lastProgress) * maxTranslateX;
    const cardStart = focusedCard.offsetLeft;
    const cardEnd = cardStart + focusedCard.offsetWidth;
    if (cardStart < currentX || cardEnd > currentX + viewportEl.clientWidth) {
      scrollToCard(idx, 'auto');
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
  window.addEventListener('scroll', schedulePageScrollUpdate, { passive: true });
  window.addEventListener('resize', onResizeOrReady, { passive: true });
  window.addEventListener('load', onResizeOrReady);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(onResizeOrReady).catch(() => {});
  }
  if (mobileCarouselQuery && mobileCarouselQuery.addEventListener) {
    mobileCarouselQuery.addEventListener('change', onResizeOrReady);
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
    clearDragState();
    window.removeEventListener('scroll', schedulePageScrollUpdate);
    window.removeEventListener('resize', onResizeOrReady);
    window.removeEventListener('load', onResizeOrReady);
    viewportEl?.removeEventListener('scroll', onViewportScroll);
    viewportEl?.removeEventListener('scrollend', onViewportScrollEnd);
    viewportEl?.removeEventListener('wheel', onWheelInterrupt);
    viewportEl?.removeEventListener('touchstart', onTouchStart);
    viewportEl?.removeEventListener('touchmove', onTouchMove);
    viewportEl?.removeEventListener('touchend', onTouchEnd);
    viewportEl?.removeEventListener('touchcancel', onTouchCancel);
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
    if (mobileCarouselQuery && mobileCarouselQuery.removeEventListener) {
      mobileCarouselQuery.removeEventListener('change', onResizeOrReady);
    }
    if (reducedMotionQuery && reducedMotionQuery.removeEventListener) {
      reducedMotionQuery.removeEventListener('change', onResizeOrReady);
    }
    if (shortViewportQuery && shortViewportQuery.removeEventListener) {
      shortViewportQuery.removeEventListener('change', onResizeOrReady);
    }
    if (resizeObserver) resizeObserver.disconnect();
    if (typeof unsubscribeStore === 'function') unsubscribeStore();
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (mobileScrollRafId !== null) cancelAnimationFrame(mobileScrollRafId);
  });
}
