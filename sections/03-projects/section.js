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

  function isHorizontalDisabled() {
    return Boolean((reducedMotionQuery && reducedMotionQuery.matches) || (shortViewportQuery && shortViewportQuery.matches));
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

    if (ctx.cardRenderer) {
      listEl.innerHTML = ctx.cardRenderer.renderProjectsCardsHtml(studies, {
        resolveAssetUrl: (u) => ctx.caseStudies.resolveAssetUrl(u),
        getModule: (id) => ctx.caseStudyModules?.get(id),
        getHud: (hudType) => ctx.caseStudyModules?.getHud(hudType),
        activeIdx: 0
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
      img.addEventListener('load', () => ctx.caseStudies?.reportBrokenUrl(raw, false));
    });

    bindCardInteractions();
    syncStepDots();
    measureAndLayout();
    ctx.cursor?.rebind();
  }

  function bindCardInteractions() {
    cleanupCardInteractions();

    sectionEl.querySelectorAll('.project-editorial-card[data-case-id]').forEach((card) => {
      const id = card.getAttribute('data-case-id');
      const study = ctx.caseStudies?.getById(id) || { id, card: {} };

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
    cleanupCardInteractions();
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
