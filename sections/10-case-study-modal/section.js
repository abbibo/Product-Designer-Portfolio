/* [SECTION: case-study-modal | OVERLAY / CASE STUDY MODAL] Interactive Case Study Reader & Inline CMS Editor */
export const meta = {
  id: 'case-study-modal',
  anchor: 'case-study-modal',
  layerId: 'layer-04-overlays',
  title: 'Interactive Case Study Reader',
  label: 'OVERLAY / CASE STUDY MODAL'
};

export function mount(modalOverlay, ctx) {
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

  const CMS_EDITING_ENABLED = false;
  const baseDocTitle = document.title;
  let activeStudyId = null;
  let studioOpen = false;
  let inlineEditing = false;
  let isTypingInline = false;
  let lastFocusedEl = null;
  let scrollSpyCleanup = null;
  let activeReaderCleanup = null;
  let lastRenderedHash = null;
  let openRequestSeq = 0;
  let pendingTargetSection = null;
  let userManuallyScrolled = false;
  const carouselIndexMap = new Map();

  function cleanupReaderModule() {
    if (typeof activeReaderCleanup === 'function') {
      try {
        activeReaderCleanup();
      } catch (_) {}
    }
    activeReaderCleanup = null;
  }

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

  function scrollReaderToTopInstant() {
    const prevBehavior = readerScroll.style.scrollBehavior;
    readerScroll.style.scrollBehavior = 'auto';
    readerScroll.scrollTop = 0;
    if (shell) shell.scrollTop = 0;
    modalOverlay.scrollTop = 0;
    readerScroll.style.scrollBehavior = prevBehavior;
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
    const stickyBar = modalContent.querySelector('.cs-mobile-sticky-bar');
    const stickyH = stickyBar && getComputedStyle(stickyBar).display !== 'none' ? stickyBar.offsetHeight : 0;
    const offsetPad = stickyH > 0 ? stickyH + 16 : 24;
    const prevBehavior = readerScroll.style.scrollBehavior;
    readerScroll.style.scrollBehavior = 'auto';
    readerScroll.scrollTop = Math.max(0, topOffset - offsetPad);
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

  const studio = (CMS_EDITING_ENABLED && typeof ctx.createStudio === 'function')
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
    studioOpen = CMS_EDITING_ENABLED ? Boolean(open) : false;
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
    inlineEditing = CMS_EDITING_ENABLED ? Boolean(val) : false;
    modalOverlay.classList.toggle('is-inline-editing', inlineEditing);
    if (activeStudyId) {
      renderCaseStudyView(activeStudyId, { preserveScroll: true });
    }
  }

  function setupScrollSpy(study, initialSectionId = null) {
    if (scrollSpyCleanup) {
      scrollSpyCleanup();
      scrollSpyCleanup = null;
    }

    const sections = Array.from(modalContent.querySelectorAll('[data-cs-section-id]'));
    const tocButtons = Array.from(modalContent.querySelectorAll('[data-toc-target]'));
    if (sections.length === 0 || tocButtons.length === 0) return;

    const mobilePillsWrap = modalContent.querySelector('.cs-mobile-pills');

    function setActiveSection(secId) {
      let activeMobilePill = null;
      tocButtons.forEach((btn) => {
        const isMatch = btn.getAttribute('data-toc-target') === secId;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-current', isMatch ? 'true' : 'false');
        if (isMatch && btn.classList.contains('cs-mobile-pill')) {
          activeMobilePill = btn;
        }
      });
      if (activeMobilePill && mobilePillsWrap) {
        const targetLeft = activeMobilePill.offsetLeft - (mobilePillsWrap.clientWidth - activeMobilePill.offsetWidth) / 2;
        mobilePillsWrap.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      }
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
    if (!study || !ctx.caseStudyRenderer) return;
    activeStudyId = study.id;

    modalOverlay.setAttribute('data-case-study', study.id);
    modalContent.setAttribute('data-case-study', study.id);
    cleanupReaderModule();

    const prevScroll = preserveScroll ? readerScroll.scrollTop : 0;
    if (!preserveScroll && !targetSection) {
      scrollReaderToTopInstant();
    }
    const nextStudy = ctx.caseStudies?.getNext(study.id);
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const studyModule = ctx.caseStudyModules?.get(study.id) || null;

    modalContent.innerHTML = ctx.caseStudyRenderer.renderCaseStudyDocument(
      study,
      {
        nextStudy,
        currentTheme,
        inlineEditing,
        studioOpen,
        editingEnabled: CMS_EDITING_ENABLED,
        carouselIndexMap
      },
      {
        resolveImg,
        renderImgTag,
        isSafeUrl: (u) => (ctx.cmsValidator ? ctx.cmsValidator.isSafeUrl(u) : true),
        studyModule
      }
    );

    lastRenderedHash = ctx.cmsValidator?.computeStudyContentHash
      ? ctx.cmsValidator.computeStudyContentHash(study)
      : (ctx.cmsValidator?.computeHash?.(study) || null);

    bindViewInteractions(study);
    setupScrollSpy(study, targetSection);
    updateModalDocumentTitle(study, targetSection);

    if (ctx.caseStudyModules?.mountReader) {
      activeReaderCleanup = ctx.caseStudyModules.mountReader(modalContent, study, ctx);
    }

    if (preserveScroll) {
      readerScroll.scrollTop = prevScroll;
    } else if (targetSection) {
      scrollToSectionInstant(targetSection);
    } else {
      scrollReaderToTopInstant();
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
        scrollReaderToTopInstant();
        openCaseStudy(nextId, { keepStudio: studioOpen, targetSection: null });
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

  async function openCaseStudy(id, options = {}) {
    const seq = ++openRequestSeq;
    const first = ctx.caseStudies?.getAll()[0];
    const targetId = id || first?.id;
    if (!targetId) return;

    lastFocusedEl = options.returnFocusEl || lastFocusedEl || document.activeElement;
    pendingTargetSection = options.targetSection || null;
    userManuallyScrolled = false;
    if (!pendingTargetSection) {
      scrollReaderToTopInstant();
    }

    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    modalOverlay.setAttribute('data-case-study', targetId);
    modalContent.setAttribute('data-case-study', targetId);
    document.body.style.overflow = 'hidden';

    const needsStudioAll = CMS_EDITING_ENABLED && Boolean(options.openStudio || options.keepStudio);
    const initialStudy = ctx.caseStudies?.getById(targetId);
    const hasLoadedStudy = Boolean(initialStudy && !initialStudy._partial);
    const hasLoadedMod = Boolean(!ctx.caseStudyModules || ctx.caseStudyModules.get(targetId));

    if (initialStudy) {
      renderCaseStudyView(targetId, { targetSection: pendingTargetSection });
    }

    if (!hasLoadedStudy && typeof ctx.caseStudies?.ensureStudyLoaded === 'function') {
      await ctx.caseStudies.ensureStudyLoaded(targetId);
    }
    if (!hasLoadedMod && typeof ctx.caseStudyModules?.ensureLoaded === 'function') {
      await ctx.caseStudyModules.ensureLoaded(targetId);
    }
    if (needsStudioAll && typeof ctx.caseStudies?.ensureAllLoaded === 'function') {
      await ctx.caseStudies.ensureAllLoaded();
    }
    if (seq !== openRequestSeq || !modalOverlay.classList.contains('open')) return;

    const latestStudy = ctx.caseStudies?.getById(targetId);
    const latestHash = latestStudy && ctx.cmsValidator?.computeStudyContentHash
      ? ctx.cmsValidator.computeStudyContentHash(latestStudy)
      : null;

    if (!initialStudy || !hasLoadedStudy || !hasLoadedMod || (latestHash && latestHash !== lastRenderedHash)) {
      renderCaseStudyView(targetId, { targetSection: pendingTargetSection });
    }

    if (pendingTargetSection) {
      requestAnimationFrame(() => {
        if (!userManuallyScrolled && pendingTargetSection) {
          scrollToSectionInstant(pendingTargetSection);
        }
      });
    } else {
      scrollReaderToTopInstant();
      requestAnimationFrame(() => {
        if (!userManuallyScrolled && !pendingTargetSection) {
          scrollReaderToTopInstant();
        }
      });
    }

    if (needsStudioAll) {
      setStudioOpen(true, options.studioTab || null);
    } else {
      setStudioOpen(false);
    }

    try {
      const hash = options.targetSection ? `#case/${targetId}/${options.targetSection}` : `#case/${targetId}`;
      if (window.location.hash !== hash) history.replaceState(null, '', hash);
    } catch (_) {}

    ctx.audio?.chime(true);
    readerScroll.focus({ preventScroll: true });
    ctx.cursor?.rebind();
  }

  function closeModal() {
    if (!modalOverlay.classList.contains('open')) return;
    openRequestSeq++;
    closeLightbox();
    setStudioOpen(false);
    cleanupReaderModule();
    inlineEditing = false;
    pendingTargetSection = null;
    activeStudyId = null;
    lastRenderedHash = null;
    blurFocusedDescendant(modalOverlay);
    modalOverlay.classList.remove('is-inline-editing');
    modalOverlay.classList.remove('open');
    modalOverlay.removeAttribute('data-case-study');
    modalContent.removeAttribute('data-case-study');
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
    if (!CMS_EDITING_ENABLED) return;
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
      const affectsActive = !payload.studyId || payload.studyId === activeStudyId || payload.reason === 'reorder' || payload.reason === 'delete';

      if (affectsActive && (!skipReasons.has(payload.reason) || !studioOpen)) {
        const curStudy = ctx.caseStudies?.getById(activeStudyId);
        const curHash = curStudy && ctx.cmsValidator?.computeStudyContentHash
          ? ctx.cmsValidator.computeStudyContentHash(curStudy)
          : null;
        const hashChanged = !curHash || curHash !== lastRenderedHash;
        if (payload.reason !== 'hydrate' || hashChanged) {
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
