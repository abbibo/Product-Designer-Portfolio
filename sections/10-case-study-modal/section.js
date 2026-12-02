/* [SECTION: case-study-modal | OVERLAY / CASE STUDY MODAL] Reference-Inspired Case Study Detail Reader */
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
  const lightboxCap = modalOverlay.querySelector('#cs-lightbox-caption');
  const lightboxClose = modalOverlay.querySelector('#cs-lightbox-close');

  if (!modalContent || !readerScroll) return;

  let activeStudyId = null;
  let studioOpen = false;
  let lastFocusedEl = null;
  let scrollSpyCleanup = null;
  const carouselIndexMap = new Map();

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

  const studio = typeof ctx.createStudio === 'function'
    ? ctx.createStudio(ctx, {
        onMutate(studyId) {
          if (studyId === activeStudyId) {
            renderCaseStudyView(activeStudyId, { preserveScroll: true });
          }
        },
        onSwitchStudy(nextStudyId) {
          if (!nextStudyId) return;
          openCaseStudy(nextStudyId, { studioTab: null, keepStudio: true });
        },
        onClose() {
          setStudioOpen(false);
        }
      })
    : null;

  function setStudioOpen(open, tab = null) {
    studioOpen = Boolean(open);
    shell?.classList.toggle('has-studio', studioOpen);
    studioDrawer?.setAttribute('aria-hidden', studioOpen ? 'false' : 'true');
    if (studioOpen && studio && activeStudyId) {
      if (tab) studio.setTab(tab);
      studio.render(studioDrawer, activeStudyId, tab);
    }
    const toggleBtn = modalContent.querySelector('[data-cs-toggle-studio]');
    if (toggleBtn) toggleBtn.classList.toggle('is-active', studioOpen);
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
      return `
        <div class="cs-hero-triple">
          ${displayFrames.map((f) => `
            <div class="cs-phone-mockup" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-cap="${esc(f.caption || study.title)}">
              <img src="${esc(resolveImg(f.image))}" alt="${esc(f.caption || study.title)}" />
            </div>
          `).join('')}
        </div>
      `;
    }

    if (layout === 'single-frame') {
      const f = frames[0];
      return `
        <div class="cs-hero-single" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-cap="${esc(f.caption || study.title)}">
          <img src="${esc(resolveImg(f.image))}" alt="${esc(f.caption || study.title)}" />
        </div>
      `;
    }

    if (layout === 'editorial-banner') {
      const f = frames[0];
      return `
        <div class="cs-hero-banner" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-cap="${esc(f.caption || study.title)}">
          <img src="${esc(resolveImg(f.image))}" alt="${esc(f.caption || study.title)}" />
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
        <img src="${esc(resolveImg(f.image))}" alt="${esc(f.caption || study.title)}" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-cap="${esc(f.caption || study.title)}" />
      </div>
    `;
  }

  function renderBlock(blk) {
    if (!blk || !blk.type) return '';

    switch (blk.type) {
      case 'paragraph':
        return `<p class="cs-paragraph">${esc(blk.text)}</p>`;

      case 'subheading':
        return `
          <div class="cs-subheading-block">
            ${blk.title ? `<h3 class="cs-lead-title">${esc(blk.title)}</h3>` : ''}
            ${blk.text ? `<p class="cs-paragraph">${esc(blk.text)}</p>` : ''}
          </div>
        `;

      case 'metadata-grid':
        return `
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

      case 'callout':
        return `
          <div class="cs-callout-box">
            ${blk.eyebrow ? `<div class="cs-callout-eyebrow">${esc(blk.eyebrow)}</div>` : ''}
            ${blk.title ? `<h3 class="cs-callout-title">${esc(blk.title)}</h3>` : ''}
            ${blk.text ? `<p class="cs-callout-text">${esc(blk.text)}</p>` : ''}
          </div>
        `;

      case 'step-cards-grid': {
        const cols = Number(blk.columns) === 2 ? 2 : 3;
        return `
          <div class="cs-step-grid" style="--cols:${cols}">
            ${(blk.cards || []).map((card) => `
              <div class="cs-step-item">
                ${card.label ? `<div class="cs-step-label">${esc(card.label)}</div>` : ''}
                <div class="cs-step-card">
                  ${card.title ? `<div class="cs-step-card-title">${esc(card.title)}</div>` : ''}
                  ${card.body ? `<p class="cs-step-card-body">${esc(card.body)}</p>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }

      case 'media-grid': {
        const cols = Math.min(4, Math.max(1, Number(blk.columns) || 3));
        const aspectCls = blk.aspect === 'phone' ? 'is-phone' : blk.aspect === 'wide' ? 'is-wide' : '';
        const gridCls = blk.aspect === 'phone' ? 'is-phone-grid' : '';
        return `
          <div class="cs-media-block">
            ${blk.title ? `<div class="cs-media-group-title">${esc(blk.title)}</div>` : ''}
            <div class="cs-media-grid ${gridCls}" style="--cols:${cols}">
              ${(blk.items || []).map((item) => `
                <figure class="cs-media-card">
                  <div class="cs-media-thumb ${aspectCls}" data-zoom-src="${esc(resolveImg(item.image))}" data-zoom-cap="${esc(item.caption || item.title)}">
                    <img src="${esc(resolveImg(item.image))}" alt="${esc(item.title || item.caption || 'Case study visual')}" loading="lazy" />
                  </div>
                  ${item.title ? `<div class="cs-media-title">${esc(item.title)}</div>` : ''}
                  ${item.caption ? `<figcaption class="cs-media-caption">${esc(item.caption)}</figcaption>` : ''}
                </figure>
              `).join('')}
            </div>
          </div>
        `;
      }

      case 'carousel': {
        const slides = Array.isArray(blk.slides) ? blk.slides : [];
        if (slides.length === 0) return '';
        const cid = blk.id || `car-${Math.random().toString(36).slice(2, 7)}`;
        const currIdx = Math.min(slides.length - 1, carouselIndexMap.get(cid) || 0);
        return `
          <div class="cs-carousel" data-carousel-id="${esc(cid)}" data-slide-count="${slides.length}">
            <div class="cs-carousel-viewport">
              <div class="cs-carousel-track" style="transform:translateX(-${currIdx * 100}%)">
                ${slides.map((sl) => {
                  const frameClass = sl.frame === 'phone' ? 'is-phone' : sl.frame === 'none' ? 'is-none' : 'is-browser';
                  return `
                    <div class="cs-carousel-slide">
                      <div class="cs-slide-frame ${frameClass}" data-zoom-src="${esc(resolveImg(sl.image))}" data-zoom-cap="${esc(sl.caption || sl.title)}">
                        <img src="${esc(resolveImg(sl.image))}" alt="${esc(sl.title || sl.caption || 'Carousel slide')}" />
                      </div>
                      <div class="cs-slide-meta">
                        ${sl.title ? `<div class="cs-slide-title">${esc(sl.title)}</div>` : ''}
                        ${sl.caption ? `<p class="cs-slide-caption">${esc(sl.caption)}</p>` : ''}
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
      }

      case 'image-showcase': {
        const containCls = blk.fit === 'contain' ? 'is-contain' : '';
        return `
          <figure class="cs-image-showcase">
            ${blk.title ? `<div class="cs-image-showcase-title">${esc(blk.title)}</div>` : ''}
            <div class="cs-image-wrap ${containCls}" data-zoom-src="${esc(resolveImg(blk.image))}" data-zoom-cap="${esc(blk.caption || blk.title)}">
              <img src="${esc(resolveImg(blk.image))}" alt="${esc(blk.caption || blk.title || 'Showcase visual')}" loading="lazy" />
            </div>
            ${blk.caption ? `<figcaption class="cs-image-caption">${esc(blk.caption)}</figcaption>` : ''}
          </figure>
        `;
      }

      case 'bullet-list': {
        const tag = blk.style === 'numbered' ? 'ol' : 'ul';
        return `
          <div class="cs-list-wrap">
            ${blk.title ? `<div class="cs-list-title">${esc(blk.title)}</div>` : ''}
            <${tag} class="cs-editorial-list ${blk.style === 'numbered' ? 'is-numbered' : ''}">
              ${(blk.items || []).map((it) => `<li>${esc(it)}</li>`).join('')}
            </${tag}>
          </div>
        `;
      }

      case 'metrics-row':
        return `
          <div class="cs-metrics-grid">
            ${(blk.metrics || []).map((m) => `
              <div class="cs-metric-card">
                <div class="cs-metric-val">${esc(m.value)}</div>
                <div class="cs-metric-label">${esc(m.label)}</div>
                ${m.context ? `<p class="cs-metric-ctx">${esc(m.context)}</p>` : ''}
              </div>
            `).join('')}
          </div>
        `;

      case 'quote':
        return `
          <blockquote class="cs-quote-card">
            <p class="cs-quote-text">&ldquo;${esc(blk.quote)}&rdquo;</p>
            ${blk.attribution ? `<footer class="cs-quote-attr">&mdash; ${esc(blk.attribution)}</footer>` : ''}
          </blockquote>
        `;

      case 'split-two-col':
        return `
          <div class="cs-split-grid">
            <div class="cs-split-col">
              ${blk.left?.title ? `<h3 class="cs-split-title">${esc(blk.left.title)}</h3>` : ''}
              ${blk.left?.text ? `<p class="cs-split-text">${esc(blk.left.text)}</p>` : ''}
            </div>
            <div class="cs-split-col">
              ${blk.right?.title ? `<h3 class="cs-split-title">${esc(blk.right.title)}</h3>` : ''}
              ${blk.right?.text ? `<p class="cs-split-text">${esc(blk.right.text)}</p>` : ''}
            </div>
          </div>
        `;

      case 'table': {
        const cols = Array.isArray(blk.columns) ? blk.columns : [];
        const rows = Array.isArray(blk.rows) ? blk.rows : [];
        return `
          <div class="cs-table-block">
            ${blk.title ? `<div class="cs-table-title">${esc(blk.title)}</div>` : ''}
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
            ${blk.caption ? `<div class="cs-table-caption">${esc(blk.caption)}</div>` : ''}
          </div>
        `;
      }

      default:
        return '';
    }
  }

  function setupScrollSpy() {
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
    setActiveSection(sections[0].getAttribute('data-cs-section-id'));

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

    const sectionsHtml = sections.map((sec) => {
      const bandClass = sec.variant === 'callout-band' ? 'cs-section--callout-band' : '';
      const blocksHtml = (sec.blocks || []).map(renderBlock).join('');
      return `
        <section class="cs-section ${bandClass}" id="cs-sec-${esc(sec.id)}" data-cs-section-id="${esc(sec.id)}">
          <header class="cs-section-head">
            ${sec.eyebrow ? `<div class="cs-eyebrow">${esc(sec.eyebrow)}</div>` : ''}
            ${sec.heading ? `<h2 class="cs-section-heading">${esc(sec.heading)}</h2>` : ''}
          </header>
          <div class="cs-section-blocks">${blocksHtml}</div>
        </section>
      `;
    }).join('');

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
            <button type="button" class="cs-topbar-btn ${studioOpen ? 'is-active' : ''}" data-cs-toggle-studio>
              <span>Customize</span>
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

      <div class="cs-mobile-sticky-bar">
        <div class="cs-mobile-bar-top">
          <button type="button" class="cs-mobile-back" data-cs-close>&larr; Back</button>
          <div class="cs-mobile-title">${esc(study.title)}</div>
          <button type="button" class="cs-mobile-back" data-cs-toggle-studio>Edit</button>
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
              <span>Customize Layout &amp; Blocks</span>
            </button>
          </div>
        </aside>

        <article class="cs-content-col">
          ${sectionsHtml}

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
                <button type="button" class="cs-footer-link" data-cs-toggle-studio>Customize Case Study</button>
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
    setupScrollSpy();

    if (preserveScroll) {
      readerScroll.scrollTop = prevScroll;
    } else if (targetSection) {
      const targetEl = modalContent.querySelector(`[data-cs-section-id="${CSS.escape(targetSection)}"]`);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      else readerScroll.scrollTop = 0;
    } else {
      readerScroll.scrollTop = 0;
    }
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
          ctx.audio?.click();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

    modalContent.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', () => {
        const src = el.getAttribute('data-zoom-src');
        const cap = el.getAttribute('data-zoom-cap') || '';
        if (!src || !lightbox || !lightboxImg) return;
        lightboxImg.src = src;
        lightboxImg.alt = cap;
        if (lightboxCap) lightboxCap.textContent = cap;
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
      });
    });
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg?.removeAttribute('src');
  }

  function openCaseStudy(id, options = {}) {
    const first = ctx.caseStudies?.getAll()[0];
    const targetId = id || first?.id;
    if (!targetId) return;

    lastFocusedEl = options.returnFocusEl || lastFocusedEl || document.activeElement;
    renderCaseStudyView(targetId, { targetSection: options.targetSection || null });

    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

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
    readerScroll.focus();
    ctx.cursor?.rebind();
  }

  function closeModal() {
    if (!modalOverlay.classList.contains('open')) return;
    closeLightbox();
    setStudioOpen(false);
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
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
