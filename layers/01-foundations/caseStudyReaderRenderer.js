/* [LAYER 01] Modular Case Study Reader Renderer (Zero Study-Specific Hardcoding) */
export function createCaseStudyRenderer() {
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inlineAttr(inlineEditing, pathSpec) {
    if (!inlineEditing) return '';
    return `contenteditable="true" data-inline-path="${esc(pathSpec)}"`;
  }

  function renderHeroStage(study, helpers) {
    const { resolveImg, renderImgTag, studyModule } = helpers;
    const hero = study.hero || {};
    const frames = Array.isArray(hero.frames) && hero.frames.length
      ? hero.frames
      : [{ image: study.card?.image || '', caption: study.title, deviceLabel: 'Preview' }];
    const layout = hero.layout || 'browser-frame';

    if (studyModule?.customHeroLayouts?.[layout]) {
      return studyModule.customHeroLayouts[layout](study, { esc, resolveImg, renderImgTag });
    }

    if (layout === 'mockup-placeholder' || (!frames[0]?.image && !study.card?.image)) {
      const sectionCount = Array.isArray(study.sections)
        ? study.sections.length
        : (Number(study.sectionCount) || 0);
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
      const displayFrames = frames.length >= 3
        ? frames.slice(0, 3)
        : [frames[0], frames[1] || frames[0], frames[2] || frames[0]];
      const frameCls = hero.frameStyle === 'direct'
        ? 'cs-hero-direct-item'
        : (studyModule?.presentation?.heroTripleFrameClass || 'cs-phone-mockup');
      return `
        <div class="cs-hero-triple">
          ${displayFrames.map((f) => `
            <div class="${esc(frameCls)}" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}">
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

  function renderBlock(blk, context, helpers) {
    if (!blk || !blk.type) return '';
    const { sIdx, bIdx, totalBlocks, inlineEditing, carouselIndexMap, study } = context;
    const { resolveImg, renderImgTag, isSafeUrl, studyModule } = helpers;
    const inline = (p) => inlineAttr(inlineEditing, p);

    let innerHtml = '';

    if (studyModule?.customBlocks?.[blk.type]) {
      innerHtml = studyModule.customBlocks[blk.type](blk, context, { esc, inline, resolveImg, renderImgTag, isSafeUrl });
      if (!innerHtml) return '';
    } else {
      switch (blk.type) {
        case 'paragraph':
          innerHtml = `<p class="cs-paragraph" ${inline(`sec:${sIdx}.blk:${bIdx}.text`)}>${esc(blk.text)}</p>`;
          break;

        case 'subheading':
          innerHtml = `
            <div class="cs-subheading-block">
              ${(blk.title || inlineEditing) ? `<h3 class="cs-lead-title" ${inline(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</h3>` : ''}
              ${(blk.text || inlineEditing) ? `<p class="cs-paragraph" ${inline(`sec:${sIdx}.blk:${bIdx}.text`)}>${esc(blk.text)}</p>` : ''}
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
              ${(blk.eyebrow || inlineEditing) ? `<div class="cs-callout-eyebrow" ${inline(`sec:${sIdx}.blk:${bIdx}.eyebrow`)}>${esc(blk.eyebrow)}</div>` : ''}
              ${(blk.title || inlineEditing) ? `<h3 class="cs-callout-title" ${inline(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</h3>` : ''}
              ${(blk.text || inlineEditing) ? `<p class="cs-callout-text" ${inline(`sec:${sIdx}.blk:${bIdx}.text`)}>${esc(blk.text)}</p>` : ''}
            </div>
          `;
          break;

        case 'step-cards-grid': {
          const cols = Number(blk.columns) === 2 ? 2 : 3;
          innerHtml = `
            <div class="cs-step-grid" style="--cols:${cols}">
              ${(blk.cards || []).map((card, cIdx) => `
                <div class="cs-step-item">
                  ${(card.label || inlineEditing) ? `<div class="cs-step-label" ${inline(`sec:${sIdx}.blk:${bIdx}.cards.${cIdx}.label`)}>${esc(card.label)}</div>` : ''}
                  <div class="cs-step-card">
                    ${(card.title || inlineEditing) ? `<div class="cs-step-card-title" ${inline(`sec:${sIdx}.blk:${bIdx}.cards.${cIdx}.title`)}>${esc(card.title)}</div>` : ''}
                    ${(card.body || inlineEditing) ? `<p class="cs-step-card-body" ${inline(`sec:${sIdx}.blk:${bIdx}.cards.${cIdx}.body`)}>${esc(card.body)}</p>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          `;
          break;
        }

        case 'media-grid': {
          const cols = Math.min(4, Math.max(1, Number(blk.columns) || 3));
          const effectiveAspect = studyModule?.presentation?.mediaGridAspectOverrides?.[blk.aspect] || blk.aspect;
          const isDirect = effectiveAspect === 'direct';
          const aspectCls = isDirect ? 'is-direct' : effectiveAspect === 'phone' ? 'is-phone' : effectiveAspect === 'wide' ? 'is-wide' : '';
          const gridCls = (effectiveAspect === 'phone' || isDirect) ? 'is-phone-grid' : '';
          innerHtml = `
            <div class="cs-media-block">
              ${(blk.title || inlineEditing) ? `<div class="cs-media-group-title" ${inline(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
              <div class="cs-media-grid ${gridCls}" style="--cols:${cols}">
                ${(blk.items || []).map((item, mIdx) => `
                  <figure class="cs-media-card">
                    <div class="cs-media-thumb ${aspectCls}" data-zoom-src="${esc(resolveImg(item.image))}" data-zoom-title="${esc(item.title || '')}" data-zoom-cap="${esc(item.caption || '')}">
                      ${renderImgTag(item.image, item.title || item.caption || 'Case study visual', 'loading="lazy"')}
                    </div>
                    ${(item.title || inlineEditing) ? `<div class="cs-media-title" ${inline(`sec:${sIdx}.blk:${bIdx}.items.${mIdx}.title`)}>${esc(item.title)}</div>` : ''}
                    ${(item.caption || inlineEditing) ? `<figcaption class="cs-media-caption" ${inline(`sec:${sIdx}.blk:${bIdx}.items.${mIdx}.caption`)}>${esc(item.caption)}</figcaption>` : ''}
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
          const currIdx = Math.min(slides.length - 1, carouselIndexMap?.get(cid) || 0);
          innerHtml = `
            <div class="cs-carousel" data-carousel-id="${esc(cid)}" data-slide-count="${slides.length}">
              <div class="cs-carousel-viewport">
                <div class="cs-carousel-track" style="transform:translateX(-${currIdx * 100}%)">
                  ${slides.map((sl, slIdx) => {
                    const rawFrame = studyModule?.presentation?.carouselFrameOverrides?.[sl.frame] || sl.frame;
                    const frameClass = rawFrame === 'phone' ? 'is-phone' : rawFrame === 'none' ? 'is-none' : 'is-browser';
                    return `
                      <div class="cs-carousel-slide">
                        <div class="cs-slide-frame ${frameClass}" data-zoom-src="${esc(resolveImg(sl.image))}" data-zoom-title="${esc(sl.title || '')}" data-zoom-cap="${esc(sl.caption || '')}">
                          ${renderImgTag(sl.image, sl.title || sl.caption || 'Carousel slide')}
                        </div>
                        <div class="cs-slide-meta">
                          ${(sl.title || inlineEditing) ? `<div class="cs-slide-title" ${inline(`sec:${sIdx}.blk:${bIdx}.slides.${slIdx}.title`)}>${esc(sl.title)}</div>` : ''}
                          ${(sl.caption || inlineEditing) ? `<p class="cs-slide-caption" ${inline(`sec:${sIdx}.blk:${bIdx}.slides.${slIdx}.caption`)}>${esc(sl.caption)}</p>` : ''}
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
              ${(blk.title || inlineEditing) ? `<div class="cs-image-showcase-title" ${inline(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
              <div class="cs-image-wrap ${containCls}" data-zoom-src="${esc(resolveImg(blk.image))}" data-zoom-title="${esc(blk.title || '')}" data-zoom-cap="${esc(blk.caption || '')}">
                ${renderImgTag(blk.image, blk.caption || blk.title || 'Showcase visual', 'loading="lazy"')}
              </div>
              ${(blk.caption || inlineEditing) ? `<figcaption class="cs-image-caption" ${inline(`sec:${sIdx}.blk:${bIdx}.caption`)}>${esc(blk.caption)}</figcaption>` : ''}
            </figure>
          `;
          break;
        }

        case 'attachments': {
          const items = (blk.items || []).filter((it) => it && (it.url || inlineEditing));
          if (items.length === 0 && !inlineEditing) return '';
          innerHtml = `
            <div class="cs-attachments-block">
              ${(blk.title || inlineEditing) ? `<div class="cs-table-title" ${inline(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title || 'Supporting Documents')}</div>` : ''}
              <div class="cs-attachments-grid">
                ${items.map((att) => {
                  const resolved = resolveImg(att.url);
                  const ext = (att.url || '').split('?')[0].split('.').pop()?.toUpperCase() || 'LINK';
                  const safe = isSafeUrl ? isSafeUrl(resolved) : true;
                  return `
                    <div class="cs-attachment-card">
                      <div class="cs-attachment-ext">${esc(ext.slice(0, 5))}</div>
                      <div class="cs-attachment-info">
                        <div class="cs-attachment-title">${esc(att.title || 'Document')}</div>
                        ${att.caption ? `<div class="cs-attachment-caption">${esc(att.caption)}</div>` : ''}
                      </div>
                      ${resolved && safe ? `<a href="${esc(resolved)}" target="_blank" rel="noopener noreferrer" class="cs-attachment-link">Open &nearr;</a>` : `<span class="cs-attachment-missing">No file linked</span>`}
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
              ${(blk.title || inlineEditing) ? `<div class="cs-list-title" ${inline(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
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
                  <div class="cs-metric-val" ${inline(`sec:${sIdx}.blk:${bIdx}.metrics.${mIdx}.value`)}>${esc(m.value)}</div>
                  <div class="cs-metric-label" ${inline(`sec:${sIdx}.blk:${bIdx}.metrics.${mIdx}.label`)}>${esc(m.label)}</div>
                  ${(m.context || inlineEditing) ? `<p class="cs-metric-ctx" ${inline(`sec:${sIdx}.blk:${bIdx}.metrics.${mIdx}.context`)}>${esc(m.context)}</p>` : ''}
                </div>
              `).join('')}
            </div>
          `;
          break;

        case 'quote':
          innerHtml = `
            <blockquote class="cs-quote-card">
              <p class="cs-quote-text" ${inline(`sec:${sIdx}.blk:${bIdx}.quote`)}>${esc(blk.quote)}</p>
              ${(blk.attribution || inlineEditing) ? `<footer class="cs-quote-attr" ${inline(`sec:${sIdx}.blk:${bIdx}.attribution`)}>${esc(blk.attribution)}</footer>` : ''}
            </blockquote>
          `;
          break;

        case 'split-two-col':
          innerHtml = `
            <div class="cs-split-grid">
              <div class="cs-split-col">
                ${(blk.left?.title || inlineEditing) ? `<h3 class="cs-split-title" ${inline(`sec:${sIdx}.blk:${bIdx}.left.title`)}>${esc(blk.left?.title)}</h3>` : ''}
                ${(blk.left?.text || inlineEditing) ? `<p class="cs-split-text" ${inline(`sec:${sIdx}.blk:${bIdx}.left.text`)}>${esc(blk.left?.text)}</p>` : ''}
              </div>
              <div class="cs-split-col">
                ${(blk.right?.title || inlineEditing) ? `<h3 class="cs-split-title" ${inline(`sec:${sIdx}.blk:${bIdx}.right.title`)}>${esc(blk.right?.title)}</h3>` : ''}
                ${(blk.right?.text || inlineEditing) ? `<p class="cs-split-text" ${inline(`sec:${sIdx}.blk:${bIdx}.right.text`)}>${esc(blk.right?.text)}</p>` : ''}
              </div>
            </div>
          `;
          break;

        case 'table': {
          const cols = Array.isArray(blk.columns) ? blk.columns : [];
          const rows = Array.isArray(blk.rows) ? blk.rows : [];
          innerHtml = `
            <div class="cs-table-block">
              ${(blk.title || inlineEditing) ? `<div class="cs-table-title" ${inline(`sec:${sIdx}.blk:${bIdx}.title`)}>${esc(blk.title)}</div>` : ''}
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
              ${(blk.caption || inlineEditing) ? `<div class="cs-table-caption" ${inline(`sec:${sIdx}.blk:${bIdx}.caption`)}>${esc(blk.caption)}</div>` : ''}
            </div>
          `;
          break;
        }

        default:
          return '';
      }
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

  function renderCaseStudyDocument(study, state, helpers) {
    const {
      nextStudy,
      currentTheme = 'light',
      inlineEditing = false,
      studioOpen = false,
      editingEnabled = false,
      carouselIndexMap
    } = state;
    const { resolveImg } = helpers;

    const sections = study.sections || [];
    const backdropImg = (study.hero?.layout === 'mockup-placeholder' && !study.hero?.backdropImage)
      ? ''
      : resolveImg(study.hero?.backdropImage || study.card?.image);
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

    const activeInlineEditing = Boolean(editingEnabled && inlineEditing);
    const activeStudioOpen = Boolean(editingEnabled && studioOpen);

    const sectionsHtml = sections.map((sec, sIdx) => {
      const bandClass = sec.variant === 'callout-band' ? 'cs-section--callout-band' : '';
      const blocks = sec.blocks || [];
      const blocksHtml = blocks.map((b, bIdx) => renderBlock(b, {
        sIdx,
        bIdx,
        totalBlocks: blocks.length,
        inlineEditing: activeInlineEditing,
        carouselIndexMap,
        study
      }, helpers)).join('');
      const inline = (p) => inlineAttr(activeInlineEditing, p);

      return `
        <section class="cs-section ${bandClass}" id="cs-sec-${esc(sec.id)}" data-cs-section-id="${esc(sec.id)}">
          <header class="cs-section-head">
            ${(sec.eyebrow || activeInlineEditing) ? `<div class="cs-eyebrow" ${inline(`sec:${sIdx}.eyebrow`)}>${esc(sec.eyebrow)}</div>` : ''}
            ${(sec.heading || activeInlineEditing) ? `<h2 class="cs-section-heading" ${inline(`sec:${sIdx}.heading`)}>${esc(sec.heading)}</h2>` : ''}
          </header>
          <div class="cs-section-blocks">${blocksHtml}</div>
          ${activeInlineEditing ? `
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

    const inlineBanner = activeInlineEditing ? `
      <div class="cs-inline-edit-banner">
        <span><strong>Inline Edit Mode Active</strong> &mdash; Click any heading, paragraph, callout, metric, or caption to edit directly. Changes autosave automatically.</span>
        <button type="button" class="cs-topbar-btn" data-cs-toggle-inline>Done Editing</button>
      </div>
    ` : '';

    return `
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
            ${editingEnabled ? `
              <button type="button" class="cs-topbar-btn ${activeInlineEditing ? 'is-active' : ''}" data-cs-toggle-inline title="Toggle Inline Editing on this Page">
                <span>${activeInlineEditing ? 'Inline: ON' : 'Inline Edit'}</span>
              </button>
              <button type="button" class="cs-topbar-btn ${activeStudioOpen ? 'is-active' : ''}" data-cs-toggle-studio>
                <span>Studio CMS</span>
              </button>
            ` : ''}
            <button type="button" class="cs-topbar-btn" data-cs-close aria-label="Close Case Study">
              <span>ESC &times;</span>
            </button>
          </div>
        </div>

        <div class="cs-hero-backdrop" aria-hidden="true">
          ${backdropImg ? `<img src="${esc(backdropImg)}" alt="" />` : ''}
        </div>
        <div class="cs-hero-scrim" aria-hidden="true"></div>

        <div class="cs-hero-stage">${renderHeroStage(study, helpers)}</div>
      </div>

      ${inlineBanner}

      <div class="cs-mobile-sticky-bar">
        <div class="cs-mobile-bar-top">
          <button type="button" class="cs-mobile-back" data-cs-close>&larr; Back</button>
          <div class="cs-mobile-title">${esc(study.title)}</div>
          ${editingEnabled ? `<button type="button" class="cs-mobile-back" data-cs-toggle-studio>CMS</button>` : ''}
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
            ${editingEnabled ? `
              <button type="button" class="cs-sidebar-edit-btn" data-cs-toggle-studio>
                <span>Open Case Study CMS</span>
              </button>
            ` : ''}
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
                ${editingEnabled ? `<button type="button" class="cs-footer-link" data-cs-toggle-studio>Open Case Study CMS</button>` : ''}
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
  }

  return {
    esc,
    renderHeroStage,
    renderBlock,
    renderCaseStudyDocument
  };
}
