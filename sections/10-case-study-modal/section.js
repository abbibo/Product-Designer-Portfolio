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

  const baseDocTitle = document.title;
  let activeStudyId = null;
  let studioOpen = false;
  let inlineEditing = false;
  let isTypingInline = false;
  let lastFocusedEl = null;
  let scrollSpyCleanup = null;
  let pendingTargetSection = null;
  let userManuallyScrolled = false;
  const carouselIndexMap = new Map();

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
    const prevBehavior = readerScroll.style.scrollBehavior;
    readerScroll.style.scrollBehavior = 'auto';
    readerScroll.scrollTop = Math.max(0, topOffset - 24);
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

  const studio = typeof ctx.createStudio === 'function'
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
    studioOpen = Boolean(open);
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
    inlineEditing = Boolean(val);
    modalOverlay.classList.toggle('is-inline-editing', inlineEditing);
    if (activeStudyId) {
      renderCaseStudyView(activeStudyId, { preserveScroll: true });
    }
  }

  function renderHeroStage(study) {
    const hero = study.hero || {};
    const frames = Array.isArray(hero.frames) && hero.frames.length
      ? hero.frames
      : [{ image: study.card?.image || '', caption: study.title, deviceLabel: 'Preview' }];
    const layout = hero.layout || 'browser-frame';

    if (layout === 'mockup-placeholder' || (!frames[0]?.image && !study.card?.image)) {
      const sectionCount = Array.isArray(study.sections) ? study.sections.length : 0;
      const specText = hero.slotDimensions || '1740 × 960 px (16:9)';
      const countLabel = hero.captureSummary || (sectionCount ? `${sectionCount} chapters below` : 'Case study below');
      return `
        <div class="cs-hero-mockup-slot" role="region" aria-label="Reserved mockup slot">
          <div class="cs-mockup-slot-corners" aria-hidden="true"></div>
          <div class="cs-mockup-slot-kicker">Presentation mockup slot &bull; Reserved</div>
          <div class="cs-mockup-slot-title">${esc(hero.placeholderTitle || `${study.title} presentation mockup`)}</div>
          <p class="cs-mockup-slot-desc">${esc(hero.placeholderNote || 'Space reserved for a custom presentation mockup. Add an asset in Customize Studio to display it here. Live product screens, flows, and V2 explorations appear below.')}</p>
          <div class="cs-mockup-slot-specs">
            <span>${esc(specText)}</span>
            <span>No generated mockup</span>
            <span>${esc(countLabel)}</span>
          </div>
        </div>
      `;
    }

    if (layout === 'triple-mockup') {
      const displayFrames = frames.length >= 3 ? frames.slice(0, 3) : [frames[0], frames[1] || frames[0], frames[2] || frames[0]];
      const frameCls = study.id === 'supergig' ? 'cs-hero-direct-item' : 'cs-phone-mockup';
      return `
        <div class="cs-hero-triple">
          ${displayFrames.map((f) => `
            <div class="${frameCls}" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}">
              ${renderImgTag(f.image, f.caption || f.deviceLabel || study.title)}
            </div>
          `).join('')}
        </div>
      `;
    }

    if (layout === 'single-frame') {
      const f = frames[0];
      return `
        <div class="cs-hero-single" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}">
          ${renderImgTag(f.image, f.caption || study.title)}
        </div>
      `;
    }

    if (layout === 'editorial-banner') {
      const f = frames[0];
      return `
        <div class="cs-hero-banner" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}">
          ${renderImgTag(f.image, f.caption || study.title)}
        </div>
      `;
    }

    const f = frames[0];
    return `
      <div class="cs-hero-browser">
        <div class="cs-browser-bar">
          <div class="cs-browser-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="cs-browser-url">${esc(hero.urlBar || study.card?.urlBar || `${study.id}.app`)}</div>
        </div>
        ${renderImgTag(f.image, f.caption || study.title, `data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}"`)}
      </div>
    `;
  }

  function inlineAttr(pathSpec) {
    if (!inlineEditing) return '';
    return `contenteditable="true" data-inline-path="${esc(pathSpec)}"`;
  }

  function renderBlock(blk, sIdx, bIdx, totalBlocks) {
    if (!blk || !blk.type) return '';

    let innerHtml = '';
    switch (blk.type) {
      case 'paragraph':
        innerHtml = `<p class="cs-paragraph" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.text`)}>${esc(blk.text)}</p>`;
        break;

      case 'subheading':
        innerHtml = `
          <div class="cs-subheading-block">
            ${(blk.title || inlineEditing) ? `<h3 class="cs-lead-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</h3>` : ''}
            ${(blk.text || inlineEditing) ? `<p class="cs-paragraph" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.text`)}>${esc(blk.text)}</p>` : ''}
          </div>
        `;
        break;

      case 'metadata-grid':
        innerHtml = `
          <div class="cs-metadata-grid">
            ${(blk.items || []).map((item) => `
              <div class="cs-meta-col">
                <div class="cs-meta-key">${esc(item.label)}</div>
                <div>
                  ${(item.values || []).map((v) => `<div class="cs-meta-val">${esc(v)}</div>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        `;
        break;

      case 'callout':
        innerHtml = `
          <div class="cs-callout-box">
            ${(blk.eyebrow || inlineEditing) ? `<div class="cs-callout-eyebrow" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.eyebrow`)}>${esc(blk.eyebrow)}</div>` : ''}
            ${(blk.title || inlineEditing) ? `<h3 class="cs-callout-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</h3>` : ''}
            ${(blk.text || inlineEditing) ? `<p class="cs-callout-text" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.text`)}>${esc(blk.text)}</p>` : ''}
          </div>
        `;
        break;

      case 'step-cards-grid': {
        const cols = Number(blk.columns) === 2 ? 2 : 3;
        innerHtml = `
          <div class="cs-step-grid" style="--cols:${cols}">
            ${(blk.cards || []).map((card, cIdx) => `
              <div class="cs-step-item">
                ${(card.label || inlineEditing) ? `<div class="cs-step-label" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.cards.${cIdx}.label`)}>${esc(card.label)}</div>` : ''}
                <div class="cs-step-card">
                  ${(card.title || inlineEditing) ? `<div class="cs-step-card-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.cards.${cIdx}.title`)}>${esc(card.title)}</div>` : ''}
                  ${(card.body || inlineEditing) ? `<p class="cs-step-card-body" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.cards.${cIdx}.body`)}>${esc(card.body)}</p>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        `;
        break;
      }

      case 'media-grid': {
        const cols = Math.min(4, Math.max(1, Number(blk.columns) || 3));
        const isDirect = blk.aspect === 'direct' || (activeStudyId === 'supergig' && blk.aspect === 'phone');
        const aspectCls = isDirect ? 'is-direct' : blk.aspect === 'phone' ? 'is-phone' : blk.aspect === 'wide' ? 'is-wide' : '';
        const gridCls = (blk.aspect === 'phone' || isDirect) ? 'is-phone-grid' : '';
        innerHtml = `
          <div class="cs-media-block">
            ${(blk.title || inlineEditing) ? `<div class="cs-media-group-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
            <div class="cs-media-grid ${gridCls}" style="--cols:${cols}">
              ${(blk.items || []).map((item, mIdx) => `
                <figure class="cs-media-card">
                  <div class="cs-media-thumb ${aspectCls}" data-zoom-src="${esc(resolveImg(item.image))}" data-zoom-title="${esc(item.title || '')}" data-zoom-cap="${esc(item.caption || '')}">
                    ${renderImgTag(item.image, item.title || item.caption || 'Case study visual', 'loading="lazy"')}
                  </div>
                  ${(item.title || inlineEditing) ? `<div class="cs-media-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.items.${mIdx}.title`)}>${esc(item.title)}</div>` : ''}
                  ${(item.caption || inlineEditing) ? `<figcaption class="cs-media-caption" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.items.${mIdx}.caption`)}>${esc(item.caption)}</figcaption>` : ''}
                </figure>
              `).join('')}
            </div>
          </div>
        `;
        break;
      }

      case 'carousel': {
        const slides = Array.isArray(blk.slides) ? blk.slides : [];
        if (slides.length === 0) return '';
        const cid = blk.id || `car-${sIdx}-${bIdx}`;
        const currIdx = Math.min(slides.length - 1, carouselIndexMap.get(cid) || 0);
        innerHtml = `
          <div class="cs-carousel" data-carousel-id="${esc(cid)}" data-slide-count="${slides.length}">
            <div class="cs-carousel-viewport">
              <div class="cs-carousel-track" style="transform:translateX(-${currIdx * 100}%)">
                ${slides.map((sl, slIdx) => {
                  const rawFrame = (activeStudyId === 'supergig' && sl.frame === 'phone') ? 'none' : sl.frame;
                  const frameClass = rawFrame === 'phone' ? 'is-phone' : rawFrame === 'none' ? 'is-none' : 'is-browser';
                  return `
                    <div class="cs-carousel-slide">
                      <div class="cs-slide-frame ${frameClass}" data-zoom-src="${esc(resolveImg(sl.image))}" data-zoom-title="${esc(sl.title || '')}" data-zoom-cap="${esc(sl.caption || '')}">
                        ${renderImgTag(sl.image, sl.title || sl.caption || 'Carousel slide')}
                      </div>
                      <div class="cs-slide-meta">
                        ${(sl.title || inlineEditing) ? `<div class="cs-slide-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.slides.${slIdx}.title`)}>${esc(sl.title)}</div>` : ''}
                        ${(sl.caption || inlineEditing) ? `<p class="cs-slide-caption" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.slides.${slIdx}.caption`)}>${esc(sl.caption)}</p>` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
            ${slides.length > 1 ? `
              <div class="cs-carousel-controls">
                <div class="cs-carousel-arrows">
                  <button type="button" class="cs-carousel-arrow" data-car-prev="${esc(cid)}" aria-label="Previous slide">&#8592;</button>
                  <button type="button" class="cs-carousel-arrow" data-car-next="${esc(cid)}" aria-label="Next slide">&#8594;</button>
                </div>
                <div class="cs-carousel-dots" role="tablist" aria-label="Carousel slides">
                  ${slides.map((_, i) => `
                    <button type="button" class="cs-carousel-dot ${i === currIdx ? 'is-active' : ''}" data-car-dot="${esc(cid)}" data-slide-idx="${i}" aria-label="Slide ${i + 1}"></button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        `;
        break;
      }

      case 'image-showcase': {
        const containCls = blk.fit === 'contain' ? 'is-contain' : '';
        innerHtml = `
          <figure class="cs-image-showcase">
            ${(blk.title || inlineEditing) ? `<div class="cs-image-showcase-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
            <div class="cs-image-wrap ${containCls}" data-zoom-src="${esc(resolveImg(blk.image))}" data-zoom-title="${esc(blk.title || '')}" data-zoom-cap="${esc(blk.caption || '')}">
              ${renderImgTag(blk.image, blk.caption || blk.title || 'Showcase visual', 'loading="lazy"')}
            </div>
            ${(blk.caption || inlineEditing) ? `<figcaption class="cs-image-caption" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.caption`)}>${esc(blk.caption)}</figcaption>` : ''}
          </figure>
        `;
        break;
      }

      case 'attachments': {
        const items = (blk.items || []).filter((it) => it && (it.url || inlineEditing));
        if (items.length === 0 && !inlineEditing) return '';
        innerHtml = `
          <div class="cs-attachments-block">
            ${(blk.title || inlineEditing) ? `<div class="cs-table-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title || 'Supporting Documents')}</div>` : ''}
            <div class="cs-attachments-grid">
              ${items.map((att) => {
                const resolved = resolveImg(att.url);
                const ext = (att.url || '').split('?')[0].split('.').pop()?.toUpperCase() || 'LINK';
                const isSafe = ctx.cmsValidator ? ctx.cmsValidator.isSafeUrl(resolved) : true;
                return `
                  <div class="cs-attachment-card">
                    <div class="cs-attachment-ext">${esc(ext.slice(0, 5))}</div>
                    <div class="cs-attachment-info">
                      <div class="cs-attachment-title">${esc(att.title || 'Document')}</div>
                      ${att.caption ? `<div class="cs-attachment-caption">${esc(att.caption)}</div>` : ''}
                    </div>
                    ${resolved && isSafe ? `<a href="${esc(resolved)}" target="_blank" rel="noopener noreferrer" class="cs-attachment-link">Open &nearr;</a>` : `<span class="cs-attachment-missing">No file linked</span>`}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
        break;
      }

      case 'bullet-list': {
        const tag = blk.style === 'numbered' ? 'ol' : 'ul';
        innerHtml = `
          <div class="cs-list-wrap">
            ${(blk.title || inlineEditing) ? `<div class="cs-list-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
            <${tag} class="cs-editorial-list ${blk.style === 'numbered' ? 'is-numbered' : ''}">
              ${(blk.items || []).map((it) => `<li>${esc(it)}</li>`).join('')}
            </${tag}>
          </div>
        `;
        break;
      }

      case 'metrics-row':
        innerHtml = `
          <div class="cs-metrics-grid">
            ${(blk.metrics || []).map((m, mIdx) => `
              <div class="cs-metric-card">
                <div class="cs-metric-val" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.metrics.${mIdx}.value`)}>${esc(m.value)}</div>
                <div class="cs-metric-label" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.metrics.${mIdx}.label`)}>${esc(m.label)}</div>
                ${(m.context || inlineEditing) ? `<p class="cs-metric-ctx" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.metrics.${mIdx}.context`)}>${esc(m.context)}</p>` : ''}
              </div>
            `).join('')}
          </div>
        `;
        break;

      case 'quote':
        innerHtml = `
          <blockquote class="cs-quote-card">
            <p class="cs-quote-text" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.quote`)}>${esc(blk.quote)}</p>
            ${(blk.attribution || inlineEditing) ? `<footer class="cs-quote-attr" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.attribution`)}>${esc(blk.attribution)}</footer>` : ''}
          </blockquote>
        `;
        break;

      case 'split-two-col':
        innerHtml = `
          <div class="cs-split-grid">
            <div class="cs-split-col">
              ${(blk.left?.title || inlineEditing) ? `<h3 class="cs-split-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.left.title`)}>${esc(blk.left?.title)}</h3>` : ''}
              ${(blk.left?.text || inlineEditing) ? `<p class="cs-split-text" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.left.text`)}>${esc(blk.left?.text)}</p>` : ''}
            </div>
            <div class="cs-split-col">
              ${(blk.right?.title || inlineEditing) ? `<h3 class="cs-split-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.right.title`)}>${esc(blk.right?.title)}</h3>` : ''}
              ${(blk.right?.text || inlineEditing) ? `<p class="cs-split-text" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.right.text`)}>${esc(blk.right?.text)}</p>` : ''}
            </div>
          </div>
        `;
        break;

      case 'table': {
        const cols = Array.isArray(blk.columns) ? blk.columns : [];
        const rows = Array.isArray(blk.rows) ? blk.rows : [];
        innerHtml = `
          <div class="cs-table-block">
            ${(blk.title || inlineEditing) ? `<div class="cs-table-title" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
            <div class="cs-table-wrap">
              <table class="cs-table">
                ${cols.length ? `
                  <thead>
                    <tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>
                  </thead>
                ` : ''}
                <tbody>
                  ${rows.map((row) => `
                    <tr>${(Array.isArray(row) ? row : []).map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            ${(blk.caption || inlineEditing) ? `<div class="cs-table-caption" ${inlineAttr(`sec:${sIdx}.blk:${bIdx}.caption`)}>${esc(blk.caption)}</div>` : ''}
          </div>
        `;
        break;
      }

      default:
        return '';
    }

    if (!inlineEditing) {
      return `<div class="cs-block-shell" data-cs-blk-id="${esc(blk.id)}">${innerHtml}</div>`;
    }

    return `
      <div class="cs-block-shell is-editable" data-cs-blk-id="${esc(blk.id)}">
        <div class="cs-inline-blk-bar">
          <span class="cs-inline-blk-type">${esc(blk.type)}</span>
          <div class="cs-inline-blk-btns">
            <button type="button" data-inline-blk="edit" data-s="${sIdx}" data-b="${bIdx}">Edit in Studio</button>
            <button type="button" data-inline-blk="up" data-s="${sIdx}" data-b="${bIdx}" ${bIdx === 0 ? 'disabled' : ''}>&uarr;</button>
            <button type="button" data-inline-blk="down" data-s="${sIdx}" data-b="${bIdx}" ${bIdx === totalBlocks - 1 ? 'disabled' : ''}>&darr;</button>
            <button type="button" data-inline-blk="dup" data-s="${sIdx}" data-b="${bIdx}">Dup</button>
            <button type="button" data-inline-blk="del" data-s="${sIdx}" data-b="${bIdx}" class="danger">&times;</button>
          </div>
        </div>
        ${innerHtml}
      </div>
    `;
  }

  function setupScrollSpy(study, initialSectionId = null) {
    if (scrollSpyCleanup) {
      scrollSpyCleanup();
      scrollSpyCleanup = null;
    }

    const sections = Array.from(modalContent.querySelectorAll('[data-cs-section-id]'));
    const tocButtons = Array.from(modalContent.querySelectorAll('[data-toc-target]'));
    if (sections.length === 0 || tocButtons.length === 0) return;

    function setActiveSection(secId) {
      tocButtons.forEach((btn) => {
        const isMatch = btn.getAttribute('data-toc-target') === secId;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-current', isMatch ? 'true' : 'false');
      });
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
    if (!study) return;
    activeStudyId = study.id;

    const prevScroll = preserveScroll ? readerScroll.scrollTop : 0;
    const nextStudy = ctx.caseStudies?.getNext(study.id);
    const sections = study.sections || [];
    const backdropImg = (study.hero?.layout === 'mockup-placeholder' && !study.hero?.backdropImage)
      ? ''
      : resolveImg(study.hero?.backdropImage || study.card?.image);
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    const ctaUrl = study.hero?.ctaUrl || '#';
    const ctaIsHash = ctaUrl.startsWith('#');

    const tocLinksHtml = sections.map((sec, idx) => `
      <button type="button" class="cs-toc-link ${idx === 0 ? 'is-active' : ''}" data-toc-target="${esc(sec.id)}">
        <span>${esc(sec.navLabel || sec.eyebrow || `Section ${idx + 1}`)}</span>
      </button>
    `).join('');

    const mobilePillsHtml = sections.map((sec, idx) => `
      <button type="button" class="cs-mobile-pill ${idx === 0 ? 'is-active' : ''}" data-toc-target="${esc(sec.id)}">
        ${esc(sec.navLabel || sec.eyebrow || `Section ${idx + 1}`)}
      </button>
    `).join('');

    const sectionsHtml = sections.map((sec, sIdx) => {
      const bandClass = sec.variant === 'callout-band' ? 'cs-section--callout-band' : '';
      const blocks = sec.blocks || [];
      const blocksHtml = blocks.map((b, bIdx) => renderBlock(b, sIdx, bIdx, blocks.length)).join('');
      return `
        <section class="cs-section ${bandClass}" id="cs-sec-${esc(sec.id)}" data-cs-section-id="${esc(sec.id)}">
          <header class="cs-section-head">
            ${(sec.eyebrow || inlineEditing) ? `<div class="cs-eyebrow" ${inlineAttr(`sec:${sIdx}.eyebrow`)}>${esc(sec.eyebrow)}</div>` : ''}
            ${(sec.heading || inlineEditing) ? `<h2 class="cs-section-heading" ${inlineAttr(`sec:${sIdx}.heading`)}>${esc(sec.heading)}</h2>` : ''}
          </header>
          <div class="cs-section-blocks">${blocksHtml}</div>
          ${inlineEditing ? `
            <div class="cs-inline-sec-add">
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="paragraph">+ Paragraph</button>
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="subheading">+ Subheading</button>
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="image-showcase">+ Image</button>
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="callout">+ Callout</button>
              <button type="button" class="cs-inline-add-btn" data-inline-add-blk="${sIdx}" data-blk-type="table">+ Table</button>
            </div>
          ` : ''}
        </section>
      `;
    }).join('');

    const studyAttachments = (study.attachments || []).filter((a) => a && a.url);
    const studyAttachmentsHtml = studyAttachments.length > 0 ? `
      <section class="cs-section cs-attachments-section">
        <header class="cs-section-head">
          <div class="cs-eyebrow">RESOURCES &amp; DELIVERABLES</div>
          <h2 class="cs-section-heading">Attached Specifications &amp; Artifacts</h2>
        </header>
        <div class="cs-attachments-grid">
          ${studyAttachments.map((att) => {
            const resolved = resolveImg(att.url);
            const ext = (att.url || '').split('?')[0].split('.').pop()?.toUpperCase() || 'FILE';
            return `
              <div class="cs-attachment-card">
                <div class="cs-attachment-ext">${esc(ext.slice(0, 5))}</div>
                <div class="cs-attachment-info">
                  <div class="cs-attachment-title">${esc(att.title)}</div>
                  ${att.caption ? `<div class="cs-attachment-caption">${esc(att.caption)}</div>` : ''}
                </div>
                ${resolved ? `<a href="${esc(resolved)}" target="_blank" rel="noopener noreferrer" class="cs-attachment-link">Open &nearr;</a>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </section>
    ` : '';

    const inlineBanner = inlineEditing ? `
      <div class="cs-inline-edit-banner">
        <span><strong>Inline Edit Mode Active</strong> &mdash; Click any heading, paragraph, callout, metric, or caption to edit directly. Changes autosave automatically.</span>
        <button type="button" class="cs-topbar-btn" data-cs-toggle-inline>Done Editing</button>
      </div>
    ` : '';

    modalContent.innerHTML = `
      <div class="cs-hero">
        <div class="cs-topbar">
          <div class="cs-topbar-left">
            <button type="button" class="cs-topbar-btn" data-cs-close aria-label="Back to Selected Work">
              <span>&larr;</span>
              <span>Back to Work</span>
            </button>
            <span class="cs-topbar-brand">${esc(study.title)}</span>
          </div>
          <div class="cs-topbar-right">
            <button type="button" class="cs-topbar-btn" data-cs-theme-swap="${nextTheme}" title="Switch Light / Dark Editorial Paper Mode">
              <span>${currentTheme === 'light' ? 'Dark Mode' : 'Paper Light'}</span>
            </button>
            <button type="button" class="cs-topbar-btn ${inlineEditing ? 'is-active' : ''}" data-cs-toggle-inline title="Toggle Inline Editing on this Page">
              <span>${inlineEditing ? 'Inline: ON' : 'Inline Edit'}</span>
            </button>
            <button type="button" class="cs-topbar-btn ${studioOpen ? 'is-active' : ''}" data-cs-toggle-studio>
              <span>Studio CMS</span>
            </button>
            <button type="button" class="cs-topbar-btn" data-cs-close aria-label="Close Case Study">
              <span>ESC &times;</span>
            </button>
          </div>
        </div>

        <div class="cs-hero-backdrop" aria-hidden="true">
          ${backdropImg ? `<img src="${esc(backdropImg)}" alt="" />` : ''}
        </div>
        <div class="cs-hero-scrim" aria-hidden="true"></div>

        <div class="cs-hero-stage">${renderHeroStage(study)}</div>
      </div>

      ${inlineBanner}

      <div class="cs-mobile-sticky-bar">
        <div class="cs-mobile-bar-top">
          <button type="button" class="cs-mobile-back" data-cs-close>&larr; Back</button>
          <div class="cs-mobile-title">${esc(study.title)}</div>
          <button type="button" class="cs-mobile-back" data-cs-toggle-studio>CMS</button>
        </div>
        <div class="cs-mobile-pills" role="navigation" aria-label="Case Study Chapters">
          ${mobilePillsHtml}
        </div>
      </div>

      <div class="cs-body-shell">
        <aside class="cs-sidebar" aria-label="Case Study Navigation">
          <button type="button" class="cs-back-link" data-cs-close>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
              <path d="M13 7H1M1 7L6.5 1.5M1 7L6.5 12.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>BACK</span>
          </button>

          <div class="cs-sidebar-header">
            <h1 class="cs-sidebar-title">${esc(study.title)}</h1>
            <div class="cs-sidebar-meta">${esc(study.category)} &bull; ${esc(study.year)}</div>
          </div>

          <nav class="cs-toc-nav" aria-label="Section Jump Links">
            ${tocLinksHtml}
          </nav>

          <div class="cs-sidebar-actions">
            ${study.hero?.ctaLabel ? (
              ctaIsHash
                ? `<button type="button" class="cs-sidebar-cta" data-toc-target="${esc(ctaUrl.replace(/^#/, ''))}">${esc(study.hero.ctaLabel)}</button>`
                : `<a href="${esc(ctaUrl)}" target="_blank" rel="noopener noreferrer" class="cs-sidebar-cta">${esc(study.hero.ctaLabel)} &nearr;</a>`
            ) : ''}
            <button type="button" class="cs-sidebar-edit-btn" data-cs-toggle-studio>
              <span>Open Case Study CMS</span>
            </button>
          </div>
        </aside>

        <article class="cs-content-col">
          ${sectionsHtml}
          ${studyAttachmentsHtml}

          ${nextStudy && nextStudy.id !== study.id ? `
            <div class="cs-next-row">
              <button type="button" class="cs-next-btn" data-cs-next="${esc(nextStudy.id)}">
                <span>${esc(nextStudy.title)}: ${esc(nextStudy.category.split('•')[0].trim())}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <path d="M1 7H13M13 7L7.5 1.5M13 7L7.5 12.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          ` : ''}
        </article>
      </div>

      <footer class="cs-reader-footer">
        <div class="cs-reader-footer-inner">
          <div class="cs-footer-statement">Making digital products intuitive, scalable, and memorable.</div>
          <div class="cs-footer-cols">
            <div>
              <div class="cs-footer-col-label">Navigate</div>
              <div class="cs-footer-links">
                <button type="button" class="cs-footer-link" data-cs-close>All Case Studies</button>
                <button type="button" class="cs-footer-link" data-cs-toggle-studio>Open Case Study CMS</button>
              </div>
            </div>
            <div>
              <div class="cs-footer-col-label">Connect</div>
              <div class="cs-footer-links">
                <a href="mailto:Abeypaul13@gmail.com" class="cs-footer-link">Email Abey Paul</a>
                <a href="https://www.linkedin.com/in/abeypaul" target="_blank" rel="noopener noreferrer" class="cs-footer-link">LinkedIn</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    `;

    bindViewInteractions(study);
    setupScrollSpy(study, targetSection);
    updateModalDocumentTitle(study, targetSection);

    if (preserveScroll) {
      readerScroll.scrollTop = prevScroll;
    } else if (targetSection) {
      scrollToSectionInstant(targetSection);
    } else {
      readerScroll.scrollTop = 0;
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
        openCaseStudy(nextId, { keepStudio: studioOpen });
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

  function openCaseStudy(id, options = {}) {
    const first = ctx.caseStudies?.getAll()[0];
    const targetId = id || first?.id;
    if (!targetId) return;

    lastFocusedEl = options.returnFocusEl || lastFocusedEl || document.activeElement;
    pendingTargetSection = options.targetSection || null;
    userManuallyScrolled = false;

    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    renderCaseStudyView(targetId, { targetSection: pendingTargetSection });

    if (pendingTargetSection) {
      requestAnimationFrame(() => {
        if (!userManuallyScrolled && pendingTargetSection) {
          scrollToSectionInstant(pendingTargetSection);
        }
      });
    }

    if (options.openStudio || options.keepStudio) {
      setStudioOpen(true, options.studioTab || null);
    } else {
      setStudioOpen(false);
    }

    try {
      const hash = options.targetSection ? `#case/${targetId}/${options.targetSection}` : `#case/${targetId}`;
      if (window.location.hash !== hash) history.replaceState(null, '', hash);
    } catch (_) {}

    ctx.audio?.chime(true);
    if (!pendingTargetSection) readerScroll.focus();
    else readerScroll.focus({ preventScroll: true });
    ctx.cursor?.rebind();
  }

  function closeModal() {
    if (!modalOverlay.classList.contains('open')) return;
    closeLightbox();
    setStudioOpen(false);
    inlineEditing = false;
    pendingTargetSection = null;
    blurFocusedDescendant(modalOverlay);
    modalOverlay.classList.remove('is-inline-editing');
    modalOverlay.classList.remove('open');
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
      if (!skipReasons.has(payload.reason) || !studioOpen) {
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
