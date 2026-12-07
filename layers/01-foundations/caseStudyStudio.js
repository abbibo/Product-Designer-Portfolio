/* [LAYER 01] Redesigned Modular Case Study CMS Studio Controller */
export function initCaseStudyStudio(ctx, callbacks = {}) {
  const BLOCK_CATALOG = ctx.cmsValidator?.BLOCK_CATALOG || [
    { type: 'paragraph', category: 'text', label: 'Paragraph', hint: 'Editorial prose block' },
    { type: 'subheading', category: 'text', label: 'Subheading + Copy', hint: 'Step or feature narrative' },
    { type: 'callout', category: 'text', label: 'Insight Callout', hint: 'Highlighted insight card' },
    { type: 'quote', category: 'text', label: 'Pull Quote', hint: 'Research or user quote' },
    { type: 'bullet-list', category: 'text', label: 'Editorial List', hint: 'Numbered or bulleted list' },
    { type: 'split-two-col', category: 'text', label: '2-Column Split', hint: 'Takeaways or comparison' },
    { type: 'image-showcase', category: 'media', label: 'Image Showcase', hint: 'Full-width framed visual' },
    { type: 'media-grid', category: 'media', label: 'Media Gallery Grid', hint: '1-4 col image + caption cards' },
    { type: 'carousel', category: 'media', label: 'Interactive Carousel', hint: 'Swipeable slides + dots' },
    { type: 'attachments', category: 'media', label: 'Documents & Links', hint: 'PDFs, decks & specs' },
    { type: 'metadata-grid', category: 'data', label: 'Metadata Grid', hint: 'Role, Timeline, Team, Skills' },
    { type: 'step-cards-grid', category: 'data', label: 'Journey / Step Cards', hint: 'Numbered 2-3 col cards' },
    { type: 'metrics-row', category: 'data', label: 'Impact Metrics', hint: 'KPI results grid' },
    { type: 'table', category: 'data', label: 'Comparison Table', hint: 'Structured matrix with editable cells' }
  ];

  let activeTab = 'sections'; // 'sections' | 'meta' | 'assets' | 'library' | 'history'
  let expandedSections = new Set([0]);
  let wideMode = false;
  let statusNotice = '';
  let statusKind = 'info';
  let assetPickerTarget = null; // { label, kind, apply(newUrl, asset) }
  let assetFilter = 'all'; // 'all' | 'image' | 'document' | 'uploads' | 'used' | 'unused' | 'missing'
  let assetSearch = '';
  let studySearch = '';
  let historyScope = 'study'; // 'study' | '_workspace'
  let historyCache = [];
  let historyLoadedFor = null;
  let previewedRevId = null;
  let pendingConfirm = null; // { title, message, confirmLabel, danger, onConfirm }
  let openBlockMenuSection = null;
  let lastRenderEl = null;
  let lastRenderStudyId = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDateTime(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return String(iso);
    }
  }

  function setStatus(msg, kind = 'info') {
    statusNotice = msg;
    statusKind = kind;
  }

  function isPathMissing(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    const clean = rawUrl.trim().replace(/^\.\//, '');
    if (!clean || clean.startsWith('data:') || clean.startsWith('blob:')) return false;
    if (clean.startsWith('idb://')) {
      return !ctx.caseStudies.resolveAssetUrl(clean);
    }
    const assets = ctx.caseStudies.getAssets();
    const rec = assets.find((a) => a.path === clean);
    if (rec) return rec.existsOnDisk === false;
    const issues = ctx.caseStudies.scanMissingAssets();
    return issues.some((i) => i.path === clean);
  }

  function getSaveBadgeHtml(studyId) {
    const st = ctx.caseStudies.getSaveState();
    const studyDirty = st.dirtyStudyIds.includes(studyId) || st.orderDirty;
    if (st.status === 'saving') {
      return `<span class="studio-save-pill is-saving"><span class="studio-dot-pulse"></span>Autosaving&hellip;</span>`;
    }
    if (st.status === 'error') {
      return `<span class="studio-save-pill is-error" title="${esc(st.lastError || 'Save failed')}">Save Error</span>`;
    }
    if (studyDirty || st.status === 'draft') {
      const savedTime = st.lastSavedAt ? ` &bull; ${formatDateTime(st.lastSavedAt)}` : '';
      return `<span class="studio-save-pill is-draft" title="Draft autosaved locally; publish to commit">Draft Saved${savedTime}</span>`;
    }
    const modeLabel = st.serverConnected ? 'Published to Disk' : 'Browser Only (Local)';
    return `<span class="studio-save-pill is-published" title="${st.serverConnected ? 'Synced with local repository files' : 'Saved only in this browser — Export JSON or use local dev server to push to GitHub'}">&#10003; ${modeLabel}</span>`;
  }

  function updateSaveStatusInDom(drawerEl, studyId) {
    if (!drawerEl) return;
    const slot = drawerEl.querySelector('[data-studio-save-slot]');
    if (slot) slot.innerHTML = getSaveBadgeHtml(studyId);

    const st = ctx.caseStudies.getSaveState();
    const pubBtn = drawerEl.querySelector('[data-act="study-publish"]');
    if (pubBtn) {
      const dirty = st.dirtyStudyIds.includes(studyId) || st.orderDirty;
      pubBtn.classList.toggle('is-dirty', dirty);
      pubBtn.textContent = st.serverConnected
        ? (dirty ? 'Save & Publish' : 'Published ✓')
        : (dirty ? 'Save Browser Copy' : 'Saved in Browser ✓');
    }

    const undoBtn = drawerEl.querySelector('[data-act="studio-undo"]');
    const redoBtn = drawerEl.querySelector('[data-act="studio-redo"]');
    if (undoBtn) undoBtn.disabled = !ctx.caseStudies.canUndo();
    if (redoBtn) redoBtn.disabled = !ctx.caseStudies.canRedo();
  }

  // Subscribe to store save-status updates so pill always reflects live autosave
  if (ctx?.events?.on) {
    ctx.events.on('cms:save-status', () => {
      if (lastRenderEl && lastRenderStudyId) {
        updateSaveStatusInDom(lastRenderEl, lastRenderStudyId);
      }
    });
    ctx.events.on('cms:recovery-updated', () => {
      if (lastRenderEl && lastRenderStudyId && lastRenderEl.closest('.cs-shell.has-studio')) {
        render(lastRenderEl, lastRenderStudyId);
      }
    });
  }

  // -------------------------------------------------------------------------
  // REUSABLE IMAGE / DOCUMENT PICKER WITH LIVE PREVIEW & MISSING DETECTION
  // -------------------------------------------------------------------------
  function renderMediaPickerField(label, value, targetDescriptor, { kind = 'image', placeholder = 'images/uploads/... or https://...' } = {}) {
    const resolved = value ? ctx.caseStudies.resolveAssetUrl(value) : '';
    const missing = value ? isPathMissing(value) : false;
    const assets = ctx.caseStudies.getAssets().filter((a) => kind === 'any' ? true : a.kind === kind);
    const thumbHtml = value
      ? (kind === 'image' && resolved && !missing
          ? `<img src="${esc(resolved)}" alt="" class="studio-picker-thumb" loading="lazy" />`
          : `<span class="studio-picker-doc-badge">${missing ? '!' : (kind === 'document' ? 'DOC' : 'IMG')}</span>`)
      : `<span class="studio-picker-empty-thumb">Empty</span>`;

    const quickOptions = assets
      .slice(0, 60)
      .map((a) => `<option value="${esc(a.path)}" ${a.path === value ? 'selected' : ''}>${esc(a.filename)} (${esc(a.folder)})</option>`)
      .join('');

    return `
      <div class="studio-field studio-media-picker ${missing ? 'is-missing-ref' : ''}">
        <div class="studio-field-head">
          <label class="studio-label">${esc(label)}</label>
          ${missing ? `<span class="studio-missing-badge">Missing file</span>` : ''}
        </div>
        <div class="studio-picker-box">
          <div class="studio-picker-preview">${thumbHtml}</div>
          <div class="studio-picker-controls">
            <div class="studio-img-row">
              <input type="text" class="studio-input" ${targetDescriptor.attrStr} value="${esc(value || '')}" placeholder="${esc(placeholder)}" />
              <button type="button" class="studio-btn studio-btn-xs" data-act="open-asset-picker" data-picker-kind="${esc(kind)}" data-picker-label="${esc(label)}" ${targetDescriptor.attrStr} title="Choose from Asset Library">Library</button>
              <label class="studio-btn studio-btn-xs studio-upload-btn" title="Upload file directly">
                Upload
                <input type="file" accept="${kind === 'document' ? '.pdf,.doc,.docx,.md,.txt,.csv,.json,.zip,.pptx,.xlsx' : 'image/*'}" class="studio-file-input" ${targetDescriptor.attrStr} hidden />
              </label>
              ${value ? `<button type="button" class="studio-icon-btn danger" data-act="clear-media" ${targetDescriptor.attrStr} title="Clear asset">&times;</button>` : ''}
            </div>
            <select class="studio-select studio-asset-preset" ${targetDescriptor.attrStr}>
              <option value="">Quick-pick from ${assets.length} registered ${kind === 'document' ? 'documents' : 'images'}...</option>
              ${quickOptions}
            </select>
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // MODULAR BLOCK EDITORS (ALL 14 TYPES INCLUDING VISUAL TABLE & ATTACHMENTS)
  // -------------------------------------------------------------------------
  function renderBlockEditor(studyId, secIdx, blk, blkIdx, totalBlocks) {
    const typeInfo = BLOCK_CATALOG.find((c) => c.type === blk.type);
    const typeLabel = typeInfo?.label || blk.type;
    const prefix = `data-s="${secIdx}" data-b="${blkIdx}"`;
    let fieldsHtml = '';

    if (blk.type === 'paragraph') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Body Copy</label>
          <textarea class="studio-textarea" rows="4" data-blk-field="text" ${prefix}>${esc(blk.text)}</textarea>
        </div>
      `;
    } else if (blk.type === 'subheading') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Subheading Title</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
        </div>
        <div class="studio-field">
          <label class="studio-label">Supporting Copy</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="text" ${prefix}>${esc(blk.text)}</textarea>
        </div>
      `;
    } else if (blk.type === 'callout') {
      fieldsHtml = `
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">Eyebrow</label>
            <input type="text" class="studio-input" data-blk-field="eyebrow" ${prefix} value="${esc(blk.eyebrow)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Callout Title</label>
            <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
          </div>
        </div>
        <div class="studio-field">
          <label class="studio-label">Callout Message</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="text" ${prefix}>${esc(blk.text)}</textarea>
        </div>
      `;
    } else if (blk.type === 'quote') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Quote Text</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="quote" ${prefix}>${esc(blk.quote)}</textarea>
        </div>
        <div class="studio-field">
          <label class="studio-label">Attribution</label>
          <input type="text" class="studio-input" data-blk-field="attribution" ${prefix} value="${esc(blk.attribution)}" />
        </div>
      `;
    } else if (blk.type === 'image-showcase') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Visual Heading (Optional)</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" placeholder="e.g. Information Architecture & Role Switcher" />
        </div>
        ${renderMediaPickerField('Showcase Image', blk.image, { attrStr: `data-blk-field="image" ${prefix}` }, { kind: 'image' })}
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">Frame Style</label>
            <select class="studio-select" data-blk-field="frame" ${prefix}>
              <option value="browser" ${blk.frame === 'browser' ? 'selected' : ''}>Browser Frame</option>
              <option value="phone" ${blk.frame === 'phone' ? 'selected' : ''}>Phone Device Frame</option>
              <option value="none" ${blk.frame === 'none' || !blk.frame ? 'selected' : ''}>Clean Editorial Image</option>
            </select>
          </div>
          <div class="studio-field">
            <label class="studio-label">Image Fit</label>
            <select class="studio-select" data-blk-field="fit" ${prefix}>
              <option value="cover" ${blk.fit !== 'contain' ? 'selected' : ''}>Cover (Edge-to-Edge)</option>
              <option value="contain" ${blk.fit === 'contain' ? 'selected' : ''}>Contain (Full Diagram / Uncropped)</option>
            </select>
          </div>
        </div>
        <div class="studio-field">
          <label class="studio-label">Caption</label>
          <input type="text" class="studio-input" data-blk-field="caption" ${prefix} value="${esc(blk.caption)}" />
        </div>
      `;
    } else if (blk.type === 'bullet-list') {
      fieldsHtml = `
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">List Heading (Optional)</label>
            <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">List Style</label>
            <select class="studio-select" data-blk-field="style" ${prefix}>
              <option value="numbered" ${blk.style === 'numbered' ? 'selected' : ''}>Numbered (01, 02...)</option>
              <option value="bullets" ${blk.style !== 'numbered' ? 'selected' : ''}>Editorial Bullets</option>
            </select>
          </div>
        </div>
        <div class="studio-field">
          <label class="studio-label">Items (one per line)</label>
          <textarea class="studio-textarea" rows="4" data-blk-lines="items" ${prefix}>${esc((blk.items || []).join('\n'))}</textarea>
        </div>
      `;
    } else if (blk.type === 'split-two-col') {
      fieldsHtml = `
        <div class="studio-grid-2">
          <div>
            <div class="studio-field">
              <label class="studio-label">Left Column Title</label>
              <input type="text" class="studio-input" data-blk-nested="left.title" ${prefix} value="${esc(blk.left?.title)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Left Column Text</label>
              <textarea class="studio-textarea" rows="4" data-blk-nested="left.text" ${prefix}>${esc(blk.left?.text)}</textarea>
            </div>
          </div>
          <div>
            <div class="studio-field">
              <label class="studio-label">Right Column Title</label>
              <input type="text" class="studio-input" data-blk-nested="right.title" ${prefix} value="${esc(blk.right?.title)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Right Column Text</label>
              <textarea class="studio-textarea" rows="4" data-blk-nested="right.text" ${prefix}>${esc(blk.right?.text)}</textarea>
            </div>
          </div>
        </div>
      `;
    } else if (blk.type === 'metadata-grid') {
      const itemsHtml = (blk.items || []).map((it, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="items" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="label" ${prefix} value="${esc(it.label)}" placeholder="Label (e.g. Role)" />
            <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="items" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''} title="Move Up">&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="items" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''} title="Move Down">&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''} title="Remove">&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="values" ${prefix} value="${esc((it.values || []).join(', '))}" placeholder="Comma-separated values" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-sublist">${itemsHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${prefix}>+ Add Metadata Field</button>
      `;
    } else if (blk.type === 'step-cards-grid') {
      const cardsHtml = (blk.cards || []).map((c, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="cards" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <input type="text" class="studio-input" data-arr="cards" data-idx="${i}" data-k="label" ${prefix} value="${esc(c.label)}" placeholder="[01] LABEL" />
            <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="cards" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''}>&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="cards" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="cards" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''} title="Remove">&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="cards" data-idx="${i}" data-k="title" ${prefix} value="${esc(c.title)}" placeholder="Card Title" />
          <textarea class="studio-textarea" rows="2" data-arr="cards" data-idx="${i}" data-k="body" ${prefix} placeholder="Card body copy">${esc(c.body)}</textarea>
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Columns</label>
          <select class="studio-select" data-blk-num="columns" ${prefix}>
            <option value="2" ${Number(blk.columns) === 2 ? 'selected' : ''}>2 Columns</option>
            <option value="3" ${Number(blk.columns) !== 2 ? 'selected' : ''}>3 Columns</option>
          </select>
        </div>
        <div class="studio-sublist">${cardsHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="cards" ${prefix}>+ Add Journey Card</button>
      `;
    } else if (blk.type === 'media-grid') {
      const mediaHtml = (blk.items || []).map((m, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="items" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <strong>Card ${i + 1}</strong>
            <div class="studio-actions-row">
              <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="items" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''}>&uarr;</button>
              <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="items" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
              <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''} title="Remove">&times;</button>
            </div>
          </div>
          ${renderMediaPickerField('Image', m.image, { attrStr: `data-arr="items" data-idx="${i}" data-k="image" ${prefix}` }, { kind: 'image' })}
          <div class="studio-field">
            <label class="studio-label">Screen / Card Title</label>
            <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="title" ${prefix} value="${esc(m.title)}" placeholder="Screen / Card title" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Caption</label>
            <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="caption" ${prefix} value="${esc(m.caption)}" placeholder="Caption" />
          </div>
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Group Heading (Optional)</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" placeholder="e.g. Role home screens" />
        </div>
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">Columns</label>
            <select class="studio-select" data-blk-num="columns" ${prefix}>
              <option value="1" ${Number(blk.columns) === 1 ? 'selected' : ''}>1 Column</option>
              <option value="2" ${Number(blk.columns) === 2 ? 'selected' : ''}>2 Columns</option>
              <option value="3" ${Number(blk.columns) === 3 || !blk.columns ? 'selected' : ''}>3 Columns</option>
              <option value="4" ${Number(blk.columns) === 4 ? 'selected' : ''}>4 Columns</option>
            </select>
          </div>
          <div class="studio-field">
            <label class="studio-label">Aspect Ratio</label>
            <select class="studio-select" data-blk-field="aspect" ${prefix}>
              <option value="default" ${!blk.aspect || blk.aspect === 'default' ? 'selected' : ''}>Editorial 4:3</option>
              <option value="direct" ${blk.aspect === 'direct' ? 'selected' : ''}>Direct Screenshot (No Device Frame)</option>
              <option value="phone" ${blk.aspect === 'phone' ? 'selected' : ''}>Mobile Screen (9:18.8)</option>
              <option value="wide" ${blk.aspect === 'wide' ? 'selected' : ''}>Wide Desktop (16:10)</option>
            </select>
          </div>
        </div>
        <div class="studio-sublist">${mediaHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${prefix}>+ Add Media Card</button>
      `;
    } else if (blk.type === 'carousel') {
      const slidesHtml = (blk.slides || []).map((sl, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="slides" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <strong>Slide ${i + 1}</strong>
            <div class="studio-actions-row">
              <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="slides" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''}>&uarr;</button>
              <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="slides" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
              <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="slides" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''}>&times;</button>
            </div>
          </div>
          ${renderMediaPickerField('Slide Visual', sl.image, { attrStr: `data-arr="slides" data-idx="${i}" data-k="image" ${prefix}` }, { kind: 'image' })}
          <div class="studio-grid-2">
            <input type="text" class="studio-input" data-arr="slides" data-idx="${i}" data-k="title" ${prefix} value="${esc(sl.title)}" placeholder="Slide Title" />
            <select class="studio-select" data-arr="slides" data-idx="${i}" data-k="frame" ${prefix}>
              <option value="browser" ${sl.frame === 'browser' ? 'selected' : ''}>Browser Frame</option>
              <option value="phone" ${sl.frame === 'phone' ? 'selected' : ''}>Phone Frame</option>
              <option value="none" ${sl.frame === 'none' ? 'selected' : ''}>No Frame</option>
            </select>
          </div>
          <input type="text" class="studio-input" data-arr="slides" data-idx="${i}" data-k="caption" ${prefix} value="${esc(sl.caption)}" placeholder="Slide caption" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-sublist">${slidesHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="slides" ${prefix}>+ Add Carousel Slide</button>
      `;
    } else if (blk.type === 'metrics-row') {
      const metHtml = (blk.metrics || []).map((mt, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="metrics" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <input type="text" class="studio-input" data-arr="metrics" data-idx="${i}" data-k="value" ${prefix} value="${esc(mt.value)}" placeholder="+42%" />
            <input type="text" class="studio-input" data-arr="metrics" data-idx="${i}" data-k="label" ${prefix} value="${esc(mt.label)}" placeholder="Metric Label" />
            <button type="button" class="studio-icon-btn" data-act="arr-up" data-arr="metrics" data-idx="${i}" ${prefix} ${i === 0 ? 'disabled' : ''}>&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="arr-down" data-arr="metrics" data-idx="${i}" ${prefix} ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="metrics" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''}>&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="metrics" data-idx="${i}" data-k="context" ${prefix} value="${esc(mt.context)}" placeholder="Context description" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-sublist">${metHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="metrics" ${prefix}>+ Add KPI Metric</button>
      `;
    } else if (blk.type === 'table') {
      const cols = Array.isArray(blk.columns) && blk.columns.length ? blk.columns : ['Column 1', 'Column 2'];
      const rows = Array.isArray(blk.rows) ? blk.rows : [];
      const colHeadersHtml = cols.map((col, cIdx) => `
        <th>
          <div class="studio-table-col-head">
            <input type="text" class="studio-input studio-table-input" data-tbl-col="${cIdx}" ${prefix} value="${esc(col)}" placeholder="Column ${cIdx + 1}" />
            ${cols.length > 1 ? `<button type="button" class="studio-icon-btn danger" data-act="tbl-del-col" data-c="${cIdx}" ${prefix} title="Remove Column">&times;</button>` : ''}
          </div>
        </th>
      `).join('');

      const rowsHtml = rows.map((row, rIdx) => `
        <tr>
          <td class="studio-table-row-ops">
            <button type="button" class="studio-icon-btn" data-act="tbl-row-up" data-r="${rIdx}" ${prefix} ${rIdx === 0 ? 'disabled' : ''} title="Move row up">&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="tbl-row-down" data-r="${rIdx}" ${prefix} ${rIdx === rows.length - 1 ? 'disabled' : ''} title="Move row down">&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="tbl-del-row" data-r="${rIdx}" ${prefix} ${rows.length <= 1 ? 'disabled' : ''} title="Remove row">&times;</button>
          </td>
          ${cols.map((_, cIdx) => `
            <td>
              <textarea class="studio-textarea studio-table-cell" rows="2" data-tbl-cell="${rIdx}:${cIdx}" ${prefix}>${esc(row?.[cIdx] ?? '')}</textarea>
            </td>
          `).join('')}
        </tr>
      `).join('');

      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Table Title (Optional)</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" placeholder="e.g. Competitive Benchmark" />
        </div>
        <div class="studio-table-editor-wrap">
          <table class="studio-table-editor">
            <thead>
              <tr>
                <th class="studio-table-row-ops">Rows</th>
                ${colHeadersHtml}
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
        <div class="studio-actions-row studio-table-actions">
          <button type="button" class="studio-btn studio-btn-xs" data-act="tbl-add-row" ${prefix}>+ Add Row</button>
          <button type="button" class="studio-btn studio-btn-xs" data-act="tbl-add-col" ${prefix}>+ Add Column</button>
        </div>
        <div class="studio-field">
          <label class="studio-label">Table Caption (Optional)</label>
          <input type="text" class="studio-input" data-blk-field="caption" ${prefix} value="${esc(blk.caption)}" />
        </div>
      `;
    } else if (blk.type === 'attachments') {
      const itemsHtml = (blk.items || []).map((att, i, arr) => `
        <div class="studio-subitem" draggable="true" data-dnd-kind="arr" data-arr="items" data-idx="${i}" ${prefix}>
          <div class="studio-subitem-head">
            <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
            <strong>Document ${i + 1}</strong>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${i}" ${prefix} ${arr.length <= 1 ? 'disabled' : ''}>&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="title" ${prefix} value="${esc(att.title)}" placeholder="Document title (e.g. Research Synthesis PDF)" />
          ${renderMediaPickerField('Document / URL', att.url, { attrStr: `data-arr="items" data-idx="${i}" data-k="url" ${prefix}` }, { kind: 'document', placeholder: 'documents/uploads/... or https://...' })}
          <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="caption" ${prefix} value="${esc(att.caption)}" placeholder="Short description" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Attachments Heading</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
        </div>
        <div class="studio-sublist">${itemsHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${prefix}>+ Add Document</button>
      `;
    }

    return `
      <div class="studio-block-card" draggable="true" data-dnd-kind="block" data-block-id="${esc(blk.id)}" ${prefix}>
        <div class="studio-block-head">
          <div class="studio-block-head-left">
            <span class="studio-drag-handle" title="Drag block to reorder">&#8942;&#8942;</span>
            <span class="studio-block-badge">${esc(typeLabel)}</span>
          </div>
          <div class="studio-actions-row">
            <button type="button" class="studio-icon-btn" data-act="blk-jump" ${prefix} title="Scroll to block in preview">&#8618;</button>
            <button type="button" class="studio-icon-btn" data-act="blk-up" ${prefix} ${blkIdx === 0 ? 'disabled' : ''} title="Move Block Up">&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="blk-down" ${prefix} ${blkIdx === totalBlocks - 1 ? 'disabled' : ''} title="Move Block Down">&darr;</button>
            <button type="button" class="studio-icon-btn" data-act="blk-dup" ${prefix} title="Duplicate Block">&#x2398;</button>
            <button type="button" class="studio-icon-btn danger" data-act="blk-del" ${prefix} title="Remove Block">&times;</button>
          </div>
        </div>
        <div class="studio-block-body">${fieldsHtml}</div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 1: SECTIONS & MODULAR BLOCKS
  // -------------------------------------------------------------------------
  function renderSectionsTab(study) {
    const sections = study.sections || [];
    const outlineChips = sections.map((sec, sIdx) => `
      <button type="button" class="studio-outline-chip ${expandedSections.has(sIdx) ? 'is-active' : ''}" draggable="true" data-dnd-kind="section-chip" data-s="${sIdx}" data-act="sec-focus" title="Click to open chapter, drag to reorder">
        <span class="studio-drag-handle">&#8942;&#8942;</span>
        <span>${esc(sec.navLabel || `Ch ${sIdx + 1}`)}</span>
        <span class="studio-chip-count">${(sec.blocks || []).length}</span>
      </button>
    `).join('');

    const renderCatalogGroups = (sIdx) => {
      const groups = [
        { key: 'text', title: 'Narrative & Structure' },
        { key: 'media', title: 'Visuals & Documents' },
        { key: 'data', title: 'Research & Metrics' }
      ];
      return groups.map((g) => {
        const items = BLOCK_CATALOG.filter((b) => b.category === g.key);
        return `
          <div class="studio-blk-group">
            <div class="studio-blk-group-title">${esc(g.title)}</div>
            <div class="studio-add-blk-grid">
              ${items.map((c) => `
                <button type="button" class="studio-add-blk-chip" data-act="blk-add" data-s="${sIdx}" data-blk-type="${esc(c.type)}" title="${esc(c.hint)}">
                  + ${esc(c.label)}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');
    };

    const sectionsHtml = sections.map((sec, sIdx) => {
      const isOpen = expandedSections.has(sIdx);
      const blocksHtml = (sec.blocks || []).map((b, bIdx) => renderBlockEditor(study.id, sIdx, b, bIdx, sec.blocks.length)).join('');

      return `
        <div class="studio-section-card ${isOpen ? 'is-open' : ''}" draggable="true" data-dnd-kind="section" data-s="${sIdx}">
          <div class="studio-section-head">
            <span class="studio-drag-handle" title="Drag chapter to reorder">&#8942;&#8942;</span>
            <button type="button" class="studio-section-toggle" data-act="sec-toggle" data-s="${sIdx}">
              <span class="studio-caret">${isOpen ? '&#9662;' : '&#9656;'}</span>
              <span class="studio-sec-title">${esc(sec.navLabel || sec.eyebrow || `Section ${sIdx + 1}`)}</span>
              <span class="studio-sec-count">${(sec.blocks || []).length} blocks</span>
            </button>
            <div class="studio-actions-row">
              <button type="button" class="studio-icon-btn" data-act="sec-up" data-s="${sIdx}" ${sIdx === 0 ? 'disabled' : ''} title="Move Section Up">&uarr;</button>
              <button type="button" class="studio-icon-btn" data-act="sec-down" data-s="${sIdx}" ${sIdx === sections.length - 1 ? 'disabled' : ''} title="Move Section Down">&darr;</button>
              <button type="button" class="studio-icon-btn danger" data-act="sec-del" data-s="${sIdx}" ${sections.length <= 1 ? 'disabled' : ''} title="Delete Section">&times;</button>
            </div>
          </div>
          ${isOpen ? `
            <div class="studio-section-body">
              <div class="studio-grid-2">
                <div class="studio-field">
                  <label class="studio-label">Sidebar TOC Label</label>
                  <input type="text" class="studio-input" data-sec-field="navLabel" data-s="${sIdx}" value="${esc(sec.navLabel)}" />
                </div>
                <div class="studio-field">
                  <label class="studio-label">Eyebrow Label</label>
                  <input type="text" class="studio-input" data-sec-field="eyebrow" data-s="${sIdx}" value="${esc(sec.eyebrow)}" />
                </div>
              </div>
              <div class="studio-field">
                <label class="studio-label">Section Statement Heading</label>
                <textarea class="studio-textarea" rows="2" data-sec-field="heading" data-s="${sIdx}">${esc(sec.heading)}</textarea>
              </div>
              <div class="studio-grid-2">
                <div class="studio-field">
                  <label class="studio-label">Section Surface Style</label>
                  <select class="studio-select" data-sec-field="variant" data-s="${sIdx}">
                    <option value="default" ${sec.variant !== 'callout-band' ? 'selected' : ''}>Open Editorial Canvas</option>
                    <option value="callout-band" ${sec.variant === 'callout-band' ? 'selected' : ''}>Shaded Callout Band</option>
                  </select>
                </div>
                <div class="studio-field">
                  <label class="studio-label">Anchor Slug ID</label>
                  <input type="text" class="studio-input" data-sec-field="id" data-s="${sIdx}" value="${esc(sec.id)}" />
                </div>
              </div>

              <div class="studio-blocks-wrap">${blocksHtml || '<p class="studio-empty">No content blocks yet. Add a modular block below.</p>'}</div>

              <div class="studio-add-blk-box">
                <button type="button" class="studio-btn studio-btn-sm studio-btn-full" data-act="toggle-blk-picker" data-s="${sIdx}">
                  ${openBlockMenuSection === sIdx ? '&#9662; Hide Block Picker' : '+ Add Modular Content Block'}
                </button>
                ${openBlockMenuSection === sIdx ? `<div class="studio-blk-catalog-panel">${renderCatalogGroups(sIdx)}</div>` : ''}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    return `
      <div class="studio-panel-stack">
        <div class="studio-outline-card">
          <div class="studio-outline-head">
            <span class="studio-label">Chapters Outline (${sections.length}) &bull; Drag to reorder</span>
          </div>
          <div class="studio-outline-chips">${outlineChips}</div>
        </div>
        ${sectionsHtml}
        <div class="studio-new-sec-bar">
          <input type="text" class="studio-input" id="studio-new-sec-name" placeholder="New chapter title (e.g. Validation, Prototype)..." />
          <button type="button" class="studio-btn studio-btn-primary" data-act="sec-add">+ Add Chapter</button>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 2: METADATA, HERO, CARD & ATTACHMENTS
  // -------------------------------------------------------------------------
  function renderMetaTab(study) {
    const heroFramesHtml = (study.hero?.frames || []).map((f, i, arr) => `
      <div class="studio-subitem" draggable="true" data-dnd-kind="hero-frame" data-idx="${i}">
        <div class="studio-subitem-head">
          <span class="studio-drag-handle" title="Drag to reorder">&#8942;&#8942;</span>
          <strong>Hero Frame ${i + 1}</strong>
          <div class="studio-actions-row">
            <button type="button" class="studio-icon-btn" data-act="hero-frame-up" data-idx="${i}" ${i === 0 ? 'disabled' : ''}>&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="hero-frame-down" data-idx="${i}" ${i === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
            <button type="button" class="studio-icon-btn danger" data-act="hero-frame-del" data-idx="${i}" ${arr.length <= 1 ? 'disabled' : ''}>&times;</button>
          </div>
        </div>
        ${renderMediaPickerField('Frame Image', f.image, { attrStr: `data-hero-frame="${i}" data-k="image"` }, { kind: 'image' })}
        <div class="studio-grid-2">
          <input type="text" class="studio-input" data-hero-frame="${i}" data-k="deviceLabel" value="${esc(f.deviceLabel)}" placeholder="Device tag (e.g. Mobile)" />
          <input type="text" class="studio-input" data-hero-frame="${i}" data-k="caption" value="${esc(f.caption)}" placeholder="Caption" />
        </div>
      </div>
    `).join('');

    const attachmentsHtml = (study.attachments || []).map((att, i) => `
      <div class="studio-subitem">
        <div class="studio-subitem-head">
          <strong>Attachment ${i + 1}</strong>
          <button type="button" class="studio-icon-btn danger" data-act="study-att-del" data-idx="${i}" title="Remove attachment">&times;</button>
        </div>
        <input type="text" class="studio-input" data-study-att="${i}" data-k="title" value="${esc(att.title)}" placeholder="Document title (e.g. Case Study PDF / Figma Spec)" />
        ${renderMediaPickerField('File / URL', att.url, { attrStr: `data-study-att="${i}" data-k="url"` }, { kind: 'document', placeholder: 'documents/uploads/... or https://...' })}
        <input type="text" class="studio-input" data-study-att="${i}" data-k="caption" value="${esc(att.caption)}" placeholder="Short note" />
      </div>
    `).join('');

    const validation = ctx.caseStudies.validateStudy(study);
    const validationBanner = !validation.valid
      ? `<div class="studio-status studio-status-error">${esc(validation.errors.map((e) => e.message).join(' • '))}</div>`
      : '';

    const hudOptionsRaw = typeof ctx.caseStudyModules?.getHudOptions === 'function'
      ? ctx.caseStudyModules.getHudOptions()
      : [{ id: 'none', label: 'None (Clean Visual)' }];
    const currentHud = study.card?.hudType || 'none';
    const hudOptions = hudOptionsRaw.some((opt) => opt.id === currentHud)
      ? hudOptionsRaw
      : [...hudOptionsRaw, { id: currentHud, label: currentHud }];
    const hudOptionsHtml = hudOptions
      .map((opt) => `<option value="${esc(opt.id)}" ${currentHud === opt.id ? 'selected' : ''}>${esc(opt.label)}</option>`)
      .join('');
    const currentLayout = study.card?.layout || 'auto';

    return `
      <div class="studio-panel-stack">
        ${validationBanner}
        <div class="studio-card-box">
          <h4 class="studio-box-title">Core Identity &amp; Publishing Status</h4>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Visibility Status</label>
              <select class="studio-select" data-cs-field="status">
                <option value="published" ${study.status !== 'draft' ? 'selected' : ''}>Published (Visible in Portfolio)</option>
                <option value="draft" ${study.status === 'draft' ? 'selected' : ''}>Draft (Hidden from Public Gallery)</option>
              </select>
            </div>
            <div class="studio-field">
              <label class="studio-label">URL Slug ID</label>
              <input type="text" class="studio-input" value="${esc(study.id)}" disabled title="Unique canonical ID" />
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">Project Title</label>
            <input type="text" class="studio-input" data-cs-field="title" value="${esc(study.title)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Subtitle / Hook</label>
            <input type="text" class="studio-input" data-cs-field="subtitle" value="${esc(study.subtitle)}" />
          </div>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Category Badge</label>
              <input type="text" class="studio-input" data-cs-field="category" value="${esc(study.category)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Year</label>
              <input type="text" class="studio-input" data-cs-field="year" value="${esc(study.year)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Client</label>
              <input type="text" class="studio-input" data-cs-field="client" value="${esc(study.client)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Country / Region</label>
              <input type="text" class="studio-input" data-cs-field="country" value="${esc(study.country)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Role</label>
              <input type="text" class="studio-input" data-cs-field="role" value="${esc(study.role)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Timeline / Scope</label>
              <input type="text" class="studio-input" data-cs-field="duration" value="${esc(study.duration)}" />
            </div>
          </div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Hero Showcase Banner</h4>
          <div class="studio-field">
            <label class="studio-label">Hero Presentation Layout</label>
            <select class="studio-select" data-hero-field="layout">
              <option value="mockup-placeholder" ${study.hero?.layout === 'mockup-placeholder' ? 'selected' : ''}>Mockup Placeholder (Reserved Slot)</option>
              <option value="browser-frame" ${study.hero?.layout === 'browser-frame' ? 'selected' : ''}>Browser Frame (Desktop App / Web)</option>
              <option value="triple-mockup" ${study.hero?.layout === 'triple-mockup' ? 'selected' : ''}>Triple Mobile Frames</option>
              <option value="single-frame" ${study.hero?.layout === 'single-frame' ? 'selected' : ''}>Single Floating Showcase Frame</option>
              <option value="editorial-banner" ${study.hero?.layout === 'editorial-banner' ? 'selected' : ''}>Full-Bleed Editorial Banner</option>
            </select>
          </div>
          ${study.hero?.layout === 'mockup-placeholder' ? `
            <div class="studio-grid-2">
              <div class="studio-field">
                <label class="studio-label">Slot Title</label>
                <input type="text" class="studio-input" data-hero-field="placeholderTitle" value="${esc(study.hero?.placeholderTitle || '')}" />
              </div>
              <div class="studio-field">
                <label class="studio-label">Slot Dimensions Tag</label>
                <input type="text" class="studio-input" data-hero-field="slotDimensions" value="${esc(study.hero?.slotDimensions || '')}" />
              </div>
            </div>
            <div class="studio-field">
              <label class="studio-label">Slot Description</label>
              <textarea class="studio-textarea" rows="2" data-hero-field="placeholderNote">${esc(study.hero?.placeholderNote || '')}</textarea>
            </div>
          ` : ''}
          ${renderMediaPickerField('Backdrop Image', study.hero?.backdropImage, { attrStr: 'data-hero-field="backdropImage"' }, { kind: 'image' })}
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Sidebar CTA Label</label>
              <input type="text" class="studio-input" data-hero-field="ctaLabel" value="${esc(study.hero?.ctaLabel)}" placeholder="Explore Prototype" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Sidebar CTA Link / Anchor</label>
              <input type="text" class="studio-input" data-hero-field="ctaUrl" value="${esc(study.hero?.ctaUrl)}" placeholder="#solution or https://..." />
            </div>
          </div>
          <div class="studio-sublist">${heroFramesHtml}</div>
          <button type="button" class="studio-btn studio-btn-sm" data-act="hero-frame-add">+ Add Hero Frame</button>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Portfolio Card (#work Listing)</h4>
          ${renderMediaPickerField('Card Thumbnail Image', study.card?.image, { attrStr: 'data-card-field="image"' }, { kind: 'image' })}
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Card Visual Mode</label>
              <select class="studio-select" data-card-bool="mockupPlaceholder">
                <option value="false" ${!study.card?.mockupPlaceholder ? 'selected' : ''}>Show Card Image</option>
                <option value="true" ${study.card?.mockupPlaceholder ? 'selected' : ''}>Reserved Mockup Slot</option>
              </select>
            </div>
            <div class="studio-field">
              <label class="studio-label">Interactive HUD Overlay</label>
              <select class="studio-select" data-card-field="hudType">
                ${hudOptionsHtml}
              </select>
            </div>
            <div class="studio-field">
              <label class="studio-label">Card Alternating Layout</label>
              <select class="studio-select" data-card-field="layout">
                <option value="auto" ${currentLayout === 'auto' ? 'selected' : ''}>Auto (Alternate by Index)</option>
                <option value="standard" ${currentLayout === 'standard' ? 'selected' : ''}>Standard (Visual Right / Text Left)</option>
                <option value="reverse" ${currentLayout === 'reverse' ? 'selected' : ''}>Reverse (Visual Left / Text Right)</option>
              </select>
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">Card Summary</label>
            <textarea class="studio-textarea" rows="3" data-card-field="summary">${esc(study.card?.summary)}</textarea>
          </div>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Role Label</label>
              <input type="text" class="studio-input" data-card-field="roleLabel" value="${esc(study.card?.roleLabel)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Impact Metric Label</label>
              <input type="text" class="studio-input" data-card-field="impactLabel" value="${esc(study.card?.impactLabel)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Impact Value</label>
              <input type="text" class="studio-input" data-card-field="impactValue" value="${esc(study.card?.impactValue)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">URL Bar Label</label>
              <input type="text" class="studio-input" data-card-field="urlBar" value="${esc(study.card?.urlBar)}" />
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">Stack Tags (comma-separated)</label>
            <input type="text" class="studio-input" data-card-tags="stack" value="${esc((study.card?.stack || []).join(', '))}" />
          </div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Attached Documents &amp; Deliverables (${(study.attachments || []).length})</h4>
          <p class="studio-help-text">Attach persistent PDFs, research decks, Figma links, or spec sheets shown in the case study reader.</p>
          <div class="studio-sublist">${attachmentsHtml}</div>
          <button type="button" class="studio-btn studio-btn-sm" data-act="study-att-add">+ Add Document Attachment</button>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 3: CENTRALIZED ASSET LIBRARY & MISSING-FILE DETECTOR
  // -------------------------------------------------------------------------
  function renderAssetsTab(activeStudyId) {
    const allAssets = ctx.caseStudies.getAssets();
    const missingRefs = ctx.caseStudies.scanMissingAssets();
    const q = assetSearch.trim().toLowerCase();

    const filteredAssets = allAssets.filter((a) => {
      if (assetFilter === 'image' && a.kind !== 'image') return false;
      if (assetFilter === 'document' && a.kind !== 'document') return false;
      if (assetFilter === 'uploads' && !a.uploaded) return false;
      if (assetFilter === 'used' && !(a.usedBy || []).includes(activeStudyId)) return false;
      if (assetFilter === 'unused' && (a.usageCount || 0) > 0) return false;
      if (assetFilter === 'missing' && a.existsOnDisk !== false) return false;
      if (q) {
        const hay = `${a.filename} ${a.path} ${a.alt || ''} ${(a.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const pickerBanner = assetPickerTarget ? `
      <div class="studio-picker-mode-banner">
        <div>
          <div class="studio-kicker">SELECTING ASSET FOR</div>
          <div class="studio-picker-target-name">${esc(assetPickerTarget.label)}</div>
        </div>
        <button type="button" class="studio-btn studio-btn-xs" data-act="cancel-asset-picker">Cancel</button>
      </div>
    ` : '';

    const missingPanel = missingRefs.length > 0 ? `
      <div class="studio-card-box studio-missing-panel">
        <div class="studio-box-head">
          <h4 class="studio-box-title">Missing / Broken References (${missingRefs.length})</h4>
        </div>
        <div class="studio-missing-list">
          ${missingRefs.map((m, idx) => `
            <div class="studio-missing-row">
              <div class="studio-missing-info">
                <div class="studio-missing-loc">${esc(m.studyTitle)} &bull; ${esc(m.location)}</div>
                <div class="studio-missing-path">${esc(m.path)}</div>
                <div class="studio-missing-reason">${esc(m.reason)}</div>
              </div>
              <div class="studio-actions-row">
                <label class="studio-btn studio-btn-xs studio-upload-btn">
                  Replace File
                  <input type="file" accept="${m.kind === 'document' ? '.pdf,.doc,.docx,.md,.txt,.csv,.json,.zip' : 'image/*'}" class="studio-relink-upload" data-relink-old="${esc(m.path)}" data-relink-study="${esc(m.studyId)}" hidden />
                </label>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    const assetCardsHtml = filteredAssets.map((a) => {
      const url = ctx.caseStudies.resolveAssetUrl(a.path);
      const isMissing = a.existsOnDisk === false;
      const dims = a.width && a.height ? `${a.width}×${a.height}` : '';
      const sizeStr = formatBytes(a.size);
      const metaLine = [a.kind.toUpperCase(), dims, sizeStr].filter(Boolean).join(' • ');

      return `
        <div class="studio-asset-card ${isMissing ? 'is-missing' : ''}">
          <div class="studio-asset-thumb">
            ${a.kind === 'image' && url && !isMissing
              ? `<img src="${esc(url)}" alt="${esc(a.alt || a.filename)}" loading="lazy" />`
              : `<div class="studio-asset-doc-icon">${isMissing ? 'MISSING' : (a.filename.split('.').pop()?.toUpperCase() || 'FILE')}</div>`
            }
            ${a.uploaded ? `<span class="studio-asset-tag">Uploaded</span>` : ''}
          </div>
          <div class="studio-asset-body">
            <div class="studio-asset-name" title="${esc(a.path)}">${esc(a.filename)}</div>
            <div class="studio-asset-meta">${esc(metaLine)}</div>
            <div class="studio-asset-usage ${a.usageCount > 0 ? 'is-used' : ''}">
              ${isMissing ? '⚠ Missing on disk' : (a.usageCount > 0 ? `Used in ${a.usageCount} stud${a.usageCount === 1 ? 'y' : 'ies'}` : 'Unused asset')}
            </div>
            <div class="studio-asset-actions">
              ${assetPickerTarget ? `
                <button type="button" class="studio-btn studio-btn-xs studio-btn-primary" data-act="pick-asset" data-asset-path="${esc(a.path)}">Select</button>
              ` : `
                <button type="button" class="studio-btn studio-btn-xs" data-act="copy-asset-path" data-asset-path="${esc(a.path)}">Copy Path</button>
              `}
              ${a.uploaded ? `<button type="button" class="studio-icon-btn danger" data-act="delete-asset" data-asset-id="${esc(a.id)}" title="Delete uploaded asset">&times;</button>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="studio-panel-stack">
        ${pickerBanner}
        <div class="studio-dropzone" id="studio-asset-dropzone">
          <div class="studio-dropzone-title">Drag &amp; drop images or documents here</div>
          <div class="studio-dropzone-sub">Persists directly as project files (${ctx.caseStudies.isServerConnected() ? 'images/uploads & documents/uploads' : 'IndexedDB offline blob store'}) &bull; PNG, JPG, WEBP, SVG, PDF, DOCX, MD</div>
          <label class="studio-btn studio-btn-primary studio-btn-sm studio-upload-btn">
            + Upload Files
            <input type="file" multiple accept="image/*,.pdf,.doc,.docx,.md,.txt,.csv,.json,.zip,.pptx,.xlsx" id="studio-library-upload-input" hidden />
          </label>
        </div>

        ${missingPanel}

        <div class="studio-card-box">
          <div class="studio-assets-toolbar">
            <input type="search" class="studio-input" id="studio-asset-search" value="${esc(assetSearch)}" placeholder="Search assets by filename or folder..." />
            <div class="studio-filter-pills">
              ${[
                ['all', `All (${allAssets.length})`],
                ['image', 'Images'],
                ['document', 'Docs'],
                ['uploads', 'Uploads'],
                ['used', 'In Study'],
                ['unused', 'Unused'],
                ['missing', `Missing (${allAssets.filter((x) => x.existsOnDisk === false).length})`]
              ].map(([k, lbl]) => `
                <button type="button" class="studio-filter-chip ${assetFilter === k ? 'is-active' : ''}" data-act="asset-filter" data-filter="${k}">${esc(lbl)}</button>
              `).join('')}
            </div>
          </div>
          <div class="studio-asset-grid">
            ${assetCardsHtml || '<p class="studio-empty">No matching assets found.</p>'}
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 4: STUDIES LIBRARY & PORTABILITY
  // -------------------------------------------------------------------------
  function renderLibraryTab(activeStudyId) {
    const list = ctx.caseStudies.getAll();
    const missing = ctx.caseStudies.scanMissingAssets();
    const q = studySearch.trim().toLowerCase();
    const filtered = q
      ? list.filter((cs) => `${cs.title} ${cs.category} ${cs.client || ''}`.toLowerCase().includes(q))
      : list;

    const itemsHtml = filtered.map((cs, idx) => {
      const realIdx = list.findIndex((x) => x.id === cs.id);
      const info = ctx.caseStudies.getStudyStatusInfo(cs.id);
      const thumbUrl = ctx.caseStudies.resolveAssetUrl(cs.card?.image || cs.hero?.frames?.[0]?.image || '');
      const studyMissing = missing.filter((m) => m.studyId === cs.id).length;

      return `
        <div class="studio-lib-row ${cs.id === activeStudyId ? 'is-current' : ''}" draggable="true" data-dnd-kind="study" data-idx="${realIdx}" data-cs-id="${esc(cs.id)}">
          <span class="studio-drag-handle" title="Drag to reorder in portfolio">&#8942;&#8942;</span>
          <div class="studio-lib-thumb">
            ${thumbUrl ? `<img src="${esc(thumbUrl)}" alt="" />` : `<span>${esc(cs.title.slice(0, 2).toUpperCase())}</span>`}
          </div>
          <div class="studio-lib-info">
            <div class="studio-lib-title-row">
              <span class="studio-lib-title">${esc(cs.title)}</span>
              <span class="studio-badge ${cs.status === 'draft' ? 'is-draft' : 'is-pub'}">${cs.status === 'draft' ? 'Draft' : 'Published'}</span>
              ${info.hasUnsavedDraft ? `<span class="studio-badge is-dirty">Edited</span>` : ''}
              ${studyMissing > 0 ? `<span class="studio-badge is-err">${studyMissing} missing</span>` : ''}
            </div>
            <div class="studio-lib-sub">${esc(cs.category)} &bull; ${cs.sections?.length || 0} chapters &bull; rev ${info.revision}</div>
          </div>
          <div class="studio-actions-row">
            <button type="button" class="studio-btn studio-btn-xs" data-act="cs-open" data-cs-id="${esc(cs.id)}">${cs.id === activeStudyId ? 'Editing' : 'Edit'}</button>
            <button type="button" class="studio-icon-btn" data-act="cs-up" data-cs-id="${esc(cs.id)}" ${realIdx === 0 ? 'disabled' : ''} title="Move Up">&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="cs-down" data-cs-id="${esc(cs.id)}" ${realIdx === list.length - 1 ? 'disabled' : ''} title="Move Down">&darr;</button>
            <button type="button" class="studio-icon-btn" data-act="cs-dup" data-cs-id="${esc(cs.id)}" title="Duplicate">&#x2398;</button>
            <button type="button" class="studio-icon-btn danger" data-act="cs-del" data-cs-id="${esc(cs.id)}" ${list.length <= 1 ? 'disabled' : ''} title="Delete">&times;</button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="studio-panel-stack">
        <div class="studio-card-box">
          <h4 class="studio-box-title">Create New Case Study</h4>
          <div class="studio-field">
            <label class="studio-label">Project Title</label>
            <input type="text" class="studio-input" id="studio-create-title" placeholder="e.g. Pulse AI Health" />
          </div>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Category</label>
              <input type="text" class="studio-input" id="studio-create-category" placeholder="AI • Mobile App" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Starting Preset</label>
              <select class="studio-select" id="studio-create-preset">
                <option value="editorial">Editorial Deep-Dive (6 Chapters)</option>
                <option value="interaction">Interaction Showcase (Triple Mobile)</option>
                <option value="systems">B2B Systems &amp; Architecture</option>
                <option value="blank">Minimal Blank Starter</option>
              </select>
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">One-line Impact / Summary</label>
            <input type="text" class="studio-input" id="studio-create-summary" placeholder="Short description shown on portfolio card..." />
          </div>
          <button type="button" class="studio-btn studio-btn-primary studio-btn-full" data-act="cs-create">+ Create &amp; Open Case Study</button>
        </div>

        <div class="studio-card-box">
          <div class="studio-box-head">
            <h4 class="studio-box-title">All Case Studies (${list.length}) &bull; Drag to reorder</h4>
          </div>
          <input type="search" class="studio-input" id="studio-study-search" value="${esc(studySearch)}" placeholder="Filter case studies..." />
          <div class="studio-lib-list">${itemsHtml}</div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Backup, Export &amp; Sync</h4>
          <p class="studio-help-text">${ctx.caseStudies.isServerConnected()
            ? 'Edits autosave continuously to IndexedDB &amp; local disk drafts. Publish commits changes to project files and creates a restore point.'
            : 'Live static site mode: edits save only in this browser (IndexedDB). Use Export JSON or the local dev server to commit changes to GitHub.'}</p>
          <div class="studio-export-row">
            <button type="button" class="studio-btn studio-btn-sm" data-act="json-export">Export JSON</button>
            <label class="studio-btn studio-btn-sm studio-upload-btn">
              Import JSON
              <input type="file" accept="application/json,.json" id="studio-import-json-file" hidden />
            </label>
            <button type="button" class="studio-btn studio-btn-sm" data-act="json-disk">${ctx.caseStudies.isServerConnected() ? 'Publish Workspace' : 'Save Browser Snapshot'}</button>
            <button type="button" class="studio-btn studio-btn-sm danger" data-act="json-reset">Reset Defaults</button>
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // TAB 5: VERSION HISTORY & RECOVERY
  // -------------------------------------------------------------------------
  function renderHistoryTab(study) {
    const scopeTarget = historyScope === '_workspace' ? '_workspace' : study.id;
    const revs = historyCache.filter((r) => r.studyId === scopeTarget);

    const revListHtml = revs.map((rev) => {
      const isExpanded = previewedRevId === rev.revId;
      const snap = rev.snapshot;
      const previewDetails = isExpanded
        ? (Array.isArray(snap)
            ? `<div class="studio-rev-preview">Contains ${snap.length} case studies: ${esc(snap.map((s) => s.title).join(', '))}</div>`
            : `<div class="studio-rev-preview">
                <div><strong>${esc(snap?.title)}</strong> &bull; ${esc(snap?.category)}</div>
                <div class="studio-rev-chapters">${(snap?.sections || []).map((s) => `<span class="studio-rev-chap-pill">${esc(s.navLabel)} (${(s.blocks || []).length})</span>`).join('')}</div>
              </div>`)
        : '';

      return `
        <div class="studio-rev-card">
          <div class="studio-rev-head">
            <div>
              <span class="studio-badge is-${esc(rev.source)}">${esc(rev.source)}</span>
              <span class="studio-rev-time">${esc(formatDateTime(rev.timestamp))}</span>
            </div>
            <span class="studio-rev-hash">${esc(rev.contentHash?.slice(0, 7) || '')}</span>
          </div>
          <div class="studio-rev-summary">${esc(rev.summary || 'Saved version')}</div>
          <div class="studio-rev-meta">${rev.sectionCount || 0} ${scopeTarget === '_workspace' ? 'studies' : 'chapters'}</div>
          ${previewDetails}
          <div class="studio-actions-row studio-rev-actions">
            <button type="button" class="studio-btn studio-btn-xs" data-act="rev-preview" data-rev-id="${esc(rev.revId)}">${isExpanded ? 'Hide Details' : 'Inspect'}</button>
            <button type="button" class="studio-btn studio-btn-xs studio-btn-primary" data-act="rev-restore" data-rev-id="${esc(rev.revId)}" data-rev-scope="${esc(scopeTarget)}">Restore Version</button>
          </div>
        </div>
      `;
    }).join('');

    const info = ctx.caseStudies.getStudyStatusInfo(study.id);

    return `
      <div class="studio-panel-stack">
        <div class="studio-card-box">
          <h4 class="studio-box-title">Create Recovery Checkpoint</h4>
          <div class="studio-img-row">
            <input type="text" class="studio-input" id="studio-snapshot-note" placeholder="Optional checkpoint note (e.g. Before rewriting hero)" />
            <button type="button" class="studio-btn studio-btn-primary studio-btn-sm" data-act="rev-snapshot">Save Snapshot</button>
          </div>
          ${info.hasUnsavedDraft ? `
            <div class="studio-draft-notice">
              <span>Unpublished edits exist on this case study.</span>
              <button type="button" class="studio-btn studio-btn-xs danger" data-act="study-discard-draft">Discard Draft &amp; Revert</button>
            </div>
          ` : ''}
        </div>

        <div class="studio-card-box">
          <div class="studio-box-head">
            <h4 class="studio-box-title">Revision Timeline (${revs.length})</h4>
            <div class="studio-filter-pills">
              <button type="button" class="studio-filter-chip ${historyScope === 'study' ? 'is-active' : ''}" data-act="rev-scope" data-scope="study">This Study</button>
              <button type="button" class="studio-filter-chip ${historyScope === '_workspace' ? 'is-active' : ''}" data-act="rev-scope" data-scope="_workspace">Workspace</button>
            </div>
          </div>
          <div class="studio-rev-list">
            ${revListHtml || '<p class="studio-empty">No revision snapshots recorded yet. Publishing or creating a checkpoint saves a recoverable version.</p>'}
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // RENDER SHELL & TARGETED SCROLL PRESERVATION
  // -------------------------------------------------------------------------
  async function loadHistoryIfNeeded(studyId, drawerEl) {
    const scopeKey = historyScope === '_workspace' ? '_workspace' : studyId;
    if (historyLoadedFor === `${scopeKey}:${activeTab}`) return;
    historyLoadedFor = `${scopeKey}:${activeTab}`;
    historyCache = await ctx.caseStudies.getRevisions(scopeKey);
    if (activeTab === 'history' && drawerEl) {
      render(drawerEl, studyId);
    }
  }

  function render(drawerEl, activeStudyId, initialTab = null) {
    if (!drawerEl) return;
    lastRenderEl = drawerEl;
    if (initialTab) activeTab = initialTab;
    const allStudies = ctx.caseStudies.getAll();
    const study = ctx.caseStudies.getById(activeStudyId) || allStudies[0];
    if (!study) return;
    lastRenderStudyId = study.id;
    if (study._partial && typeof ctx.caseStudies.ensureStudyLoaded === 'function') {
      ctx.caseStudies.ensureStudyLoaded(study.id).then((loaded) => {
        if (loaded && !loaded._partial && lastRenderEl === drawerEl && lastRenderStudyId === study.id) {
          render(drawerEl, study.id);
        }
      });
    }

    const prevScrollEl = drawerEl.querySelector('.studio-scroll');
    const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;

    const shell = drawerEl.closest('#cs-shell');
    if (shell) shell.classList.toggle('has-studio-wide', wideMode);

    const recoveries = ctx.caseStudies.getPendingRecoveries();
    const recoveryBanner = recoveries.length > 0 ? `
      <div class="studio-recovery-banner">
        <div class="studio-recovery-text">
          <strong>Recover unsaved changes?</strong>
          <span>Found ${recoveries.length} unsaved draft${recoveries.length > 1 ? 's' : ''}: &ldquo;${esc(recoveries[0].title)}&rdquo; (${esc(formatDateTime(recoveries[0].savedAt))}).</span>
        </div>
        <div class="studio-actions-row">
          <button type="button" class="studio-btn studio-btn-xs studio-btn-primary" data-act="recover-draft" data-rec-id="${esc(recoveries[0].id)}">Restore</button>
          <button type="button" class="studio-btn studio-btn-xs" data-act="dismiss-recovery" data-rec-id="${esc(recoveries[0].id)}">Dismiss</button>
        </div>
      </div>
    ` : '';

    const missingInStudy = ctx.caseStudies.scanMissingAssets(study.id);
    const missingBanner = missingInStudy.length > 0 && activeTab !== 'assets' ? `
      <div class="studio-missing-banner">
        <span>&#9888; ${missingInStudy.length} missing file reference${missingInStudy.length > 1 ? 's' : ''} in this study.</span>
        <button type="button" class="studio-btn studio-btn-xs" data-act="tab" data-tab="assets">Inspect &amp; Relink</button>
      </div>
    ` : '';

    const statusBanner = statusNotice
      ? `<div class="studio-status studio-status-${esc(statusKind)}">${esc(statusNotice)}</div>`
      : '';

    const confirmDialog = pendingConfirm ? `
      <div class="studio-confirm-backdrop" role="dialog" aria-modal="true" aria-label="${esc(pendingConfirm.title)}">
        <div class="studio-confirm-box">
          <h4>${esc(pendingConfirm.title)}</h4>
          <p>${esc(pendingConfirm.message)}</p>
          <div class="studio-actions-row">
            <button type="button" class="studio-btn studio-btn-sm" data-act="confirm-cancel">Cancel</button>
            <button type="button" class="studio-btn studio-btn-sm ${pendingConfirm.danger ? 'danger' : 'studio-btn-primary'}" data-act="confirm-ok">${esc(pendingConfirm.confirmLabel || 'Confirm')}</button>
          </div>
        </div>
      </div>
    ` : '';

    const st = ctx.caseStudies.getSaveState();
    const isDirty = st.dirtyStudyIds.includes(study.id) || st.orderDirty;
    const inlineActive = callbacks.isInlineEditing?.() || false;

    const studyOptionsHtml = allStudies.map((s) => `
      <option value="${esc(s.id)}" ${s.id === study.id ? 'selected' : ''}>${esc(s.title)}${s.status === 'draft' ? ' (Draft)' : ''}</option>
    `).join('');

    let tabContent = '';
    if (activeTab === 'sections') tabContent = renderSectionsTab(study);
    else if (activeTab === 'meta') tabContent = renderMetaTab(study);
    else if (activeTab === 'assets') tabContent = renderAssetsTab(study.id);
    else if (activeTab === 'history') tabContent = renderHistoryTab(study);
    else tabContent = renderLibraryTab(study.id);

    drawerEl.innerHTML = `
      <div class="studio-head">
        <div class="studio-head-main">
          <div class="studio-head-top">
            <div class="studio-kicker">CASE STUDY CMS</div>
            <div data-studio-save-slot>${getSaveBadgeHtml(study.id)}</div>
          </div>
          <div class="studio-study-switch-row">
            <select class="studio-study-switcher" data-act="switch-study-select" aria-label="Switch active case study">
              ${studyOptionsHtml}
            </select>
          </div>
        </div>
        <div class="studio-head-actions">
          <button type="button" class="studio-icon-btn" data-act="studio-undo" ${ctx.caseStudies.canUndo() ? '' : 'disabled'} title="Undo (Ctrl+Z)">&#8630;</button>
          <button type="button" class="studio-icon-btn" data-act="studio-redo" ${ctx.caseStudies.canRedo() ? '' : 'disabled'} title="Redo (Ctrl+Shift+Z)">&#8631;</button>
          <button type="button" class="studio-btn studio-btn-xs ${inlineActive ? 'is-inline-on' : ''}" data-act="toggle-inline-edit" title="Edit text & blocks directly inside the case study reader">Inline</button>
          <button type="button" class="studio-icon-btn" data-act="toggle-wide" title="${wideMode ? 'Dock Studio Sidebar' : 'Expand Workspace'}">${wideMode ? '&#8690;' : '&#8689;'}</button>
          <button type="button" class="studio-btn studio-btn-xs studio-btn-primary ${isDirty ? 'is-dirty' : ''}" data-act="study-publish" title="${st.serverConnected ? 'Publish & save to disk (Ctrl+S)' : 'Save snapshot in this browser (Ctrl+S) — Export JSON to push to GitHub'}">
            ${st.serverConnected ? (isDirty ? 'Save &amp; Publish' : 'Published ✓') : (isDirty ? 'Save Browser Copy' : 'Saved in Browser ✓')}
          </button>
          <button type="button" class="studio-icon-btn studio-close-btn" data-act="studio-close" aria-label="Close Studio">&times;</button>
        </div>
      </div>

      <div class="studio-tabs" role="tablist">
        <button type="button" class="studio-tab ${activeTab === 'sections' ? 'is-active' : ''}" data-act="tab" data-tab="sections">Content</button>
        <button type="button" class="studio-tab ${activeTab === 'meta' ? 'is-active' : ''}" data-act="tab" data-tab="meta">Meta &amp; Hero</button>
        <button type="button" class="studio-tab ${activeTab === 'assets' ? 'is-active' : ''}" data-act="tab" data-tab="assets">Assets${missingInStudy.length ? ` (${missingInStudy.length}!)` : ''}</button>
        <button type="button" class="studio-tab ${activeTab === 'library' ? 'is-active' : ''}" data-act="tab" data-tab="library">Studies</button>
        <button type="button" class="studio-tab ${activeTab === 'history' ? 'is-active' : ''}" data-act="tab" data-tab="history">History</button>
      </div>

      ${recoveryBanner}
      ${missingBanner}
      ${statusBanner}
      <div class="studio-scroll">${tabContent}</div>
      ${confirmDialog}
    `;

    const nextScrollEl = drawerEl.querySelector('.studio-scroll');
    if (nextScrollEl && prevScrollTop > 0) {
      nextScrollEl.scrollTop = prevScrollTop;
    }

    bindEvents(drawerEl, study.id);

    if (activeTab === 'history') {
      loadHistoryIfNeeded(study.id, drawerEl);
    }
  }

  function setNested(obj, dottedPath, value) {
    const parts = dottedPath.split('.');
    let ref = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!ref[parts[i]] || typeof ref[parts[i]] !== 'object') ref[parts[i]] = {};
      ref = ref[parts[i]];
    }
    ref[parts[parts.length - 1]] = value;
  }

  // -------------------------------------------------------------------------
  // DRAG-AND-DROP REORDERING ENGINE
  // -------------------------------------------------------------------------
  function bindDragAndDrop(drawerEl, studyId, refreshLive) {
    let dragPayload = null;

    const clearDropIndicators = () => {
      drawerEl.querySelectorAll('.is-dragging, .is-drag-over-before, .is-drag-over-after').forEach((el) => {
        el.classList.remove('is-dragging', 'is-drag-over-before', 'is-drag-over-after');
      });
    };

    drawerEl.querySelectorAll('[draggable="true"][data-dnd-kind]').forEach((el) => {
      let allowDrag = false;
      el.addEventListener('pointerdown', (e) => {
        // Allow dragging if grabbing handle OR if element is a section chip itself
        allowDrag = Boolean(e.target.closest('.studio-drag-handle')) || el.getAttribute('data-dnd-kind') === 'section-chip';
      });

      el.addEventListener('dragstart', (e) => {
        if (!allowDrag && el.getAttribute('data-dnd-kind') !== 'section-chip') {
          e.preventDefault();
          return;
        }
        e.stopPropagation();
        dragPayload = {
          kind: el.getAttribute('data-dnd-kind'),
          s: Number(el.getAttribute('data-s')),
          b: Number(el.getAttribute('data-b')),
          arr: el.getAttribute('data-arr'),
          idx: Number(el.getAttribute('data-idx'))
        };
        el.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', JSON.stringify(dragPayload));
        }
      });

      el.addEventListener('dragover', (e) => {
        if (!dragPayload) return;
        const targetKind = el.getAttribute('data-dnd-kind');
        const sameGroup =
          dragPayload.kind === targetKind &&
          (targetKind !== 'block' || dragPayload.s === Number(el.getAttribute('data-s'))) &&
          (targetKind !== 'arr' || (
            dragPayload.s === Number(el.getAttribute('data-s')) &&
            dragPayload.b === Number(el.getAttribute('data-b')) &&
            dragPayload.arr === el.getAttribute('data-arr')
          ));
        if (!sameGroup) return;

        e.preventDefault();
        e.stopPropagation();
        const rect = el.getBoundingClientRect();
        const isHorizontal = targetKind === 'section-chip';
        const after = isHorizontal
          ? (e.clientX - rect.left) > rect.width / 2
          : (e.clientY - rect.top) > rect.height / 2;
        el.classList.toggle('is-drag-over-before', !after);
        el.classList.toggle('is-drag-over-after', after);
      });

      el.addEventListener('dragleave', () => {
        el.classList.remove('is-drag-over-before', 'is-drag-over-after');
      });

      el.addEventListener('dragend', () => {
        dragPayload = null;
        clearDropIndicators();
      });

      el.addEventListener('drop', (e) => {
        if (!dragPayload) return;
        const targetKind = el.getAttribute('data-dnd-kind');
        if (dragPayload.kind !== targetKind) return;

        e.preventDefault();
        e.stopPropagation();
        const rect = el.getBoundingClientRect();
        const isHorizontal = targetKind === 'section-chip';
        const after = isHorizontal
          ? (e.clientX - rect.left) > rect.width / 2
          : (e.clientY - rect.top) > rect.height / 2;

        const computeTargetIndex = (fromIdx, targetIdx) => {
          let dest = after ? targetIdx + 1 : targetIdx;
          if (fromIdx < dest) dest -= 1;
          return dest;
        };

        if (targetKind === 'section' || targetKind === 'section-chip') {
          const fromIdx = dragPayload.s;
          const rawTarget = Number(el.getAttribute('data-s'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveSectionTo(studyId, fromIdx, toIdx);
            expandedSections = new Set([toIdx]);
            setStatus('Reordered sections.');
            refreshLive();
          }
        } else if (targetKind === 'block' && dragPayload.s === Number(el.getAttribute('data-s'))) {
          const fromIdx = dragPayload.b;
          const rawTarget = Number(el.getAttribute('data-b'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveBlockTo(studyId, dragPayload.s, fromIdx, toIdx);
            setStatus('Reordered content blocks.');
            refreshLive();
          }
        } else if (
          targetKind === 'arr' &&
          dragPayload.s === Number(el.getAttribute('data-s')) &&
          dragPayload.b === Number(el.getAttribute('data-b')) &&
          dragPayload.arr === el.getAttribute('data-arr')
        ) {
          const fromIdx = dragPayload.idx;
          const rawTarget = Number(el.getAttribute('data-idx'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveArrayItem(studyId, dragPayload.s, dragPayload.b, dragPayload.arr, fromIdx, toIdx);
            setStatus('Reordered items.');
            refreshLive();
          }
        } else if (targetKind === 'hero-frame') {
          const fromIdx = dragPayload.idx;
          const rawTarget = Number(el.getAttribute('data-idx'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveHeroFrameTo(studyId, fromIdx, toIdx);
            refreshLive();
          }
        } else if (targetKind === 'study') {
          const fromIdx = dragPayload.idx;
          const rawTarget = Number(el.getAttribute('data-idx'));
          const toIdx = computeTargetIndex(fromIdx, rawTarget);
          if (fromIdx !== toIdx) {
            ctx.caseStudies.moveCaseStudyTo(fromIdx, toIdx);
            setStatus('Reordered case studies.');
            refreshLive();
          }
        }

        dragPayload = null;
        clearDropIndicators();
      });
    });
  }

  // -------------------------------------------------------------------------
  // EVENT BINDING
  // -------------------------------------------------------------------------
  function bindEvents(drawerEl, studyId) {
    const refreshLive = (nextId = studyId) => {
      callbacks.onMutate?.(nextId);
      render(drawerEl, nextId);
    };

    const emitLivePreviewOnly = () => {
      callbacks.onMutate?.(studyId);
      updateSaveStatusInDom(drawerEl, studyId);
    };

    const applyFieldAssetChange = (sourceEl, newValue) => {
      ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
        if (sourceEl.hasAttribute('data-blk-field')) {
          const sIdx = Number(sourceEl.getAttribute('data-s'));
          const bIdx = Number(sourceEl.getAttribute('data-b'));
          const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
          if (blk) blk[sourceEl.getAttribute('data-blk-field')] = newValue;
        } else if (sourceEl.hasAttribute('data-arr')) {
          const sIdx = Number(sourceEl.getAttribute('data-s'));
          const bIdx = Number(sourceEl.getAttribute('data-b'));
          const arrName = sourceEl.getAttribute('data-arr');
          const idx = Number(sourceEl.getAttribute('data-idx'));
          const k = sourceEl.getAttribute('data-k');
          const item = cs.sections?.[sIdx]?.blocks?.[bIdx]?.[arrName]?.[idx];
          if (item) item[k] = newValue;
        } else if (sourceEl.hasAttribute('data-hero-field')) {
          cs.hero = cs.hero || {};
          cs.hero[sourceEl.getAttribute('data-hero-field')] = newValue;
        } else if (sourceEl.hasAttribute('data-hero-frame')) {
          const idx = Number(sourceEl.getAttribute('data-hero-frame'));
          if (cs.hero?.frames?.[idx]) cs.hero.frames[idx].image = newValue;
        } else if (sourceEl.hasAttribute('data-card-field')) {
          cs.card = cs.card || {};
          cs.card[sourceEl.getAttribute('data-card-field')] = newValue;
        } else if (sourceEl.hasAttribute('data-study-att')) {
          const idx = Number(sourceEl.getAttribute('data-study-att'));
          if (cs.attachments?.[idx]) cs.attachments[idx][sourceEl.getAttribute('data-k')] = newValue;
        }
        return cs;
      }, { coalesceUndo: false, reason: 'update-asset-ref' });
    };

    // Keyboard shortcuts inside Studio (Ctrl+S publish, Ctrl+Z undo, Ctrl+Shift+Z redo)
    drawerEl.onkeydown = async (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        const res = await ctx.caseStudies.publishStudy(studyId);
        setStatus(res.ok ? (res.savedToDisk ? 'Saved & published to disk!' : 'Saved snapshot!') : res.error, res.ok ? 'success' : 'error');
        refreshLive();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.closest('input, textarea')) {
        e.preventDefault();
        if (e.shiftKey) ctx.caseStudies.redo();
        else ctx.caseStudies.undo();
        refreshLive();
      }
    };

    // Switch active study dropdown
    drawerEl.querySelector('[data-act="switch-study-select"]')?.addEventListener('change', (e) => {
      const targetId = e.target.value;
      if (targetId && targetId !== studyId) {
        expandedSections = new Set([0]);
        assetPickerTarget = null;
        historyLoadedFor = null;
        callbacks.onSwitchStudy?.(targetId);
      }
    });

    drawerEl.querySelectorAll('[data-act]').forEach((btn) => {
      if (btn.tagName === 'SELECT') return;
      btn.addEventListener('click', async () => {
        const act = btn.getAttribute('data-act');
        const sIdx = Number(btn.getAttribute('data-s'));
        const bIdx = Number(btn.getAttribute('data-b'));
        const arrName = btn.getAttribute('data-arr');
        const idx = Number(btn.getAttribute('data-idx'));

        if (act === 'studio-close') { callbacks.onClose?.(); return; }
        if (act === 'toggle-wide') { wideMode = !wideMode; render(drawerEl, studyId); return; }
        if (act === 'toggle-inline-edit') {
          const nextVal = !(callbacks.isInlineEditing?.());
          callbacks.onToggleInline?.(nextVal);
          render(drawerEl, studyId);
          return;
        }
        if (act === 'studio-undo') {
          if (ctx.caseStudies.undo()) {
            setStatus('Undid last change.');
            refreshLive();
          }
          return;
        }
        if (act === 'studio-redo') {
          if (ctx.caseStudies.redo()) {
            setStatus('Redid change.');
            refreshLive();
          }
          return;
        }
        if (act === 'study-publish') {
          const res = await ctx.caseStudies.publishStudy(studyId);
          if (res?.ok) {
            historyLoadedFor = null;
            setStatus(
              res.savedToDisk
                ? 'Published & rebuilt portfolio files on disk!'
                : 'Saved in this browser only — Export JSON or use local dev server to publish to GitHub.',
              'success'
            );
          } else {
            setStatus(res?.error || 'Publish failed.', 'error');
          }
          refreshLive();
          return;
        }
        if (act === 'tab') {
          activeTab = btn.getAttribute('data-tab') || 'sections';
          if (activeTab !== 'assets') assetPickerTarget = null;
          setStatus('');
          if (activeTab === 'assets') {
            await ctx.caseStudies.ensureAllLoaded?.();
            await ctx.caseStudies.refreshAssetsFromServer();
          }
          if (activeTab === 'library') {
            await ctx.caseStudies.ensureAllLoaded?.();
          }
          if (activeTab === 'history') {
            historyLoadedFor = null;
          }
          render(drawerEl, studyId);
          return;
        }

        // Recovery & Confirmations
        if (act === 'recover-draft') {
          const recId = btn.getAttribute('data-rec-id');
          const restored = await ctx.caseStudies.recoverDraft(recId);
          if (restored) {
            setStatus(`Restored unsaved draft for "${restored.title}".`, 'success');
            callbacks.onSwitchStudy?.(restored.id);
          }
          return;
        }
        if (act === 'dismiss-recovery') {
          await ctx.caseStudies.dismissRecovery(btn.getAttribute('data-rec-id'));
          setStatus('Dismissed old draft.');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'confirm-cancel') { pendingConfirm = null; render(drawerEl, studyId); return; }
        if (act === 'confirm-ok') {
          const fn = pendingConfirm?.onConfirm;
          pendingConfirm = null;
          if (typeof fn === 'function') await fn();
          return;
        }

        // Sections
        if (act === 'sec-focus') {
          expandedSections = new Set([sIdx]);
          render(drawerEl, studyId);
          const card = drawerEl.querySelector(`.studio-section-card[data-s="${sIdx}"]`);
          card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (act === 'sec-toggle') {
          if (expandedSections.has(sIdx)) expandedSections.delete(sIdx);
          else expandedSections.add(sIdx);
          render(drawerEl, studyId);
          return;
        }
        if (act === 'sec-up') { ctx.caseStudies.moveSection(studyId, sIdx, -1); expandedSections = new Set([Math.max(0, sIdx - 1)]); refreshLive(); return; }
        if (act === 'sec-down') { ctx.caseStudies.moveSection(studyId, sIdx, 1); expandedSections = new Set([sIdx + 1]); refreshLive(); return; }
        if (act === 'sec-del') {
          pendingConfirm = {
            title: 'Delete Chapter?',
            message: 'This removes the chapter and its blocks from the current draft (Undo or Version History can restore it).',
            confirmLabel: 'Delete Chapter',
            danger: true,
            onConfirm: () => {
              ctx.caseStudies.removeSection(studyId, sIdx);
              expandedSections = new Set([0]);
              setStatus('Removed chapter.');
              refreshLive();
            }
          };
          render(drawerEl, studyId);
          return;
        }
        if (act === 'sec-add') {
          const inp = drawerEl.querySelector('#studio-new-sec-name');
          const name = inp?.value?.trim() || 'New Chapter';
          const updated = ctx.caseStudies.addSection(studyId, { navLabel: name, eyebrow: name.toUpperCase(), heading: `${name} overview and takeaways` });
          if (updated) {
            expandedSections = new Set([(updated.sections?.length || 1) - 1]);
            setStatus(`Added chapter "${name}".`, 'success');
            refreshLive();
          }
          return;
        }
        if (act === 'toggle-blk-picker') {
          openBlockMenuSection = openBlockMenuSection === sIdx ? null : sIdx;
          render(drawerEl, studyId);
          return;
        }

        // Blocks
        if (act === 'blk-add') {
          const blkType = btn.getAttribute('data-blk-type') || 'paragraph';
          ctx.caseStudies.addBlock(studyId, sIdx, blkType);
          openBlockMenuSection = null;
          setStatus(`Added ${blkType} block.`, 'success');
          refreshLive();
          return;
        }
        if (act === 'blk-jump') {
          const cs = ctx.caseStudies.getById(studyId);
          const blkId = cs?.sections?.[sIdx]?.blocks?.[bIdx]?.id;
          const secId = cs?.sections?.[sIdx]?.id;
          callbacks.onJumpToBlock?.(secId, blkId);
          return;
        }
        if (act === 'blk-up') { ctx.caseStudies.moveBlock(studyId, sIdx, bIdx, -1); refreshLive(); return; }
        if (act === 'blk-down') { ctx.caseStudies.moveBlock(studyId, sIdx, bIdx, 1); refreshLive(); return; }
        if (act === 'blk-dup') { ctx.caseStudies.duplicateBlock(studyId, sIdx, bIdx); setStatus('Duplicated block.'); refreshLive(); return; }
        if (act === 'blk-del') { ctx.caseStudies.removeBlock(studyId, sIdx, bIdx); setStatus('Removed block.'); refreshLive(); return; }

        // Nested arrays inside blocks
        if (act === 'arr-add') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (!blk) return cs;
            blk[arrName] = Array.isArray(blk[arrName]) ? blk[arrName] : [];
            if (arrName === 'items' && blk.type === 'metadata-grid') blk.items.push({ label: 'Field', values: ['Value'] });
            else if (arrName === 'cards') blk.cards.push({ label: `[0${blk.cards.length + 1}] INSIGHT`, title: 'New Card', body: 'Describe key finding.' });
            else if (arrName === 'items' && blk.type === 'media-grid') blk.items.push({ image: 'images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg', title: 'Artifact', caption: 'Short caption.' });
            else if (arrName === 'slides') blk.slides.push({ image: 'images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg', title: `Slide ${blk.slides.length + 1}`, caption: 'Slide description.', frame: 'browser' });
            else if (arrName === 'metrics') blk.metrics.push({ value: '+25%', label: 'New KPI', context: 'Measured impact.' });
            else if (arrName === 'items' && blk.type === 'attachments') blk.items.push({ title: 'New Document', url: '', kind: 'document', caption: '' });
            return cs;
          }, { coalesceUndo: false, reason: 'add-subitem' });
          refreshLive();
          return;
        }
        if (act === 'arr-up') { ctx.caseStudies.moveArrayItem(studyId, sIdx, bIdx, arrName, idx, idx - 1); refreshLive(); return; }
        if (act === 'arr-down') { ctx.caseStudies.moveArrayItem(studyId, sIdx, bIdx, arrName, idx, idx + 1); refreshLive(); return; }
        if (act === 'arr-del') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (blk && Array.isArray(blk[arrName]) && blk[arrName].length > 1) blk[arrName].splice(idx, 1);
            return cs;
          }, { coalesceUndo: false, reason: 'remove-subitem' });
          refreshLive();
          return;
        }

        // Visual Table Editor Actions
        if (act === 'tbl-add-row') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (!blk) return cs;
            const colCount = Math.max(1, (blk.columns || []).length);
            blk.rows = Array.isArray(blk.rows) ? blk.rows : [];
            blk.rows.push(new Array(colCount).fill(''));
            return cs;
          }, { coalesceUndo: false, reason: 'table-add-row' });
          refreshLive();
          return;
        }
        if (act === 'tbl-del-row') {
          const r = Number(btn.getAttribute('data-r'));
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (blk?.rows && blk.rows.length > 1) blk.rows.splice(r, 1);
            return cs;
          }, { coalesceUndo: false, reason: 'table-del-row' });
          refreshLive();
          return;
        }
        if (act === 'tbl-row-up' || act === 'tbl-row-down') {
          const r = Number(btn.getAttribute('data-r'));
          const delta = act === 'tbl-row-up' ? -1 : 1;
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const rows = cs.sections?.[sIdx]?.blocks?.[bIdx]?.rows;
            if (!rows || r + delta < 0 || r + delta >= rows.length) return cs;
            const [item] = rows.splice(r, 1);
            rows.splice(r + delta, 0, item);
            return cs;
          }, { coalesceUndo: false, reason: 'table-move-row' });
          refreshLive();
          return;
        }
        if (act === 'tbl-add-col') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (!blk) return cs;
            blk.columns = Array.isArray(blk.columns) ? blk.columns : [];
            blk.columns.push(`Column ${blk.columns.length + 1}`);
            blk.rows = (blk.rows || []).map((row) => [...row, '']);
            return cs;
          }, { coalesceUndo: false, reason: 'table-add-col' });
          refreshLive();
          return;
        }
        if (act === 'tbl-del-col') {
          const c = Number(btn.getAttribute('data-c'));
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (!blk?.columns || blk.columns.length <= 1) return cs;
            blk.columns.splice(c, 1);
            blk.rows = (blk.rows || []).map((row) => row.filter((_, i) => i !== c));
            return cs;
          }, { coalesceUndo: false, reason: 'table-del-col' });
          refreshLive();
          return;
        }

        // Hero Frames & Study Attachments
        if (act === 'hero-frame-add') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            cs.hero = cs.hero || {};
            cs.hero.frames = Array.isArray(cs.hero.frames) ? cs.hero.frames : [];
            cs.hero.frames.push({ image: 'images/cdn/69c38392274fd9935823338b_Services_1.jpg', caption: 'New Showcase Screen', deviceLabel: `Screen ${cs.hero.frames.length + 1}` });
            return cs;
          }, { coalesceUndo: false, reason: 'add-hero-frame' });
          refreshLive();
          return;
        }
        if (act === 'hero-frame-up') { ctx.caseStudies.moveHeroFrameTo(studyId, idx, idx - 1); refreshLive(); return; }
        if (act === 'hero-frame-down') { ctx.caseStudies.moveHeroFrameTo(studyId, idx, idx + 1); refreshLive(); return; }
        if (act === 'hero-frame-del') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            if (cs.hero?.frames && cs.hero.frames.length > 1) cs.hero.frames.splice(idx, 1);
            return cs;
          }, { coalesceUndo: false, reason: 'remove-hero-frame' });
          refreshLive();
          return;
        }
        if (act === 'study-att-add') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            cs.attachments = Array.isArray(cs.attachments) ? cs.attachments : [];
            cs.attachments.push({ id: `att-${Date.now().toString(36)}`, title: 'Project Document / PDF', url: '', kind: 'document', caption: '' });
            return cs;
          }, { coalesceUndo: false, reason: 'add-attachment' });
          refreshLive();
          return;
        }
        if (act === 'study-att-del') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            if (Array.isArray(cs.attachments)) cs.attachments.splice(idx, 1);
            return cs;
          }, { coalesceUndo: false, reason: 'remove-attachment' });
          refreshLive();
          return;
        }

        // Asset Picker & Library
        if (act === 'open-asset-picker') {
          const returnTab = activeTab;
          const kind = btn.getAttribute('data-picker-kind') || 'image';
          const label = btn.getAttribute('data-picker-label') || 'Asset';
          const snapshotAttrs = {};
          ['data-blk-field', 'data-s', 'data-b', 'data-arr', 'data-idx', 'data-k', 'data-hero-field', 'data-hero-frame', 'data-card-field', 'data-study-att'].forEach((attr) => {
            if (btn.hasAttribute(attr)) snapshotAttrs[attr] = btn.getAttribute(attr);
          });
          assetFilter = kind === 'document' ? 'document' : 'image';
          assetPickerTarget = {
            label,
            kind,
            apply(newUrl) {
              const dummyEl = document.createElement('input');
              Object.entries(snapshotAttrs).forEach(([k, v]) => dummyEl.setAttribute(k, v));
              applyFieldAssetChange(dummyEl, newUrl);
              assetPickerTarget = null;
              activeTab = returnTab;
              setStatus(`Assigned "${newUrl.split('/').pop()}" to ${label}.`, 'success');
              refreshLive();
            }
          };
          activeTab = 'assets';
          await ctx.caseStudies.refreshAssetsFromServer();
          render(drawerEl, studyId);
          return;
        }
        if (act === 'cancel-asset-picker') {
          assetPickerTarget = null;
          activeTab = 'sections';
          render(drawerEl, studyId);
          return;
        }
        if (act === 'pick-asset' && assetPickerTarget) {
          assetPickerTarget.apply(btn.getAttribute('data-asset-path'));
          return;
        }
        if (act === 'clear-media') {
          applyFieldAssetChange(btn, '');
          setStatus('Cleared media reference.');
          refreshLive();
          return;
        }
        if (act === 'copy-asset-path') {
          const pathVal = btn.getAttribute('data-asset-path') || '';
          try { await navigator.clipboard?.writeText(pathVal); } catch (_) {}
          setStatus(`Copied path: ${pathVal}`, 'success');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'asset-filter') {
          assetFilter = btn.getAttribute('data-filter') || 'all';
          render(drawerEl, studyId);
          return;
        }
        if (act === 'delete-asset') {
          const assetId = btn.getAttribute('data-asset-id');
          pendingConfirm = {
            title: 'Delete Uploaded Asset?',
            message: 'Removes this uploaded file from the asset library and disk.',
            confirmLabel: 'Delete Asset',
            danger: true,
            onConfirm: async () => {
              try {
                await ctx.caseStudies.deleteAsset(assetId, false);
                setStatus('Deleted asset from library.', 'success');
              } catch (err) {
                setStatus(err.message || 'Could not delete asset (still in use).', 'error');
              }
              render(drawerEl, studyId);
            }
          };
          render(drawerEl, studyId);
          return;
        }

        // Case Study Library Actions
        if (act === 'cs-open') {
          const targetId = btn.getAttribute('data-cs-id');
          expandedSections = new Set([0]);
          assetPickerTarget = null;
          historyLoadedFor = null;
          activeTab = 'sections';
          callbacks.onSwitchStudy?.(targetId);
          return;
        }
        if (act === 'cs-up') { ctx.caseStudies.moveCaseStudy(btn.getAttribute('data-cs-id'), -1); refreshLive(); return; }
        if (act === 'cs-down') { ctx.caseStudies.moveCaseStudy(btn.getAttribute('data-cs-id'), 1); refreshLive(); return; }
        if (act === 'cs-dup') {
          const srcId = btn.getAttribute('data-cs-id');
          await ctx.caseStudies.ensureStudyLoaded?.(srcId);
          const copy = ctx.caseStudies.duplicateCaseStudy(srcId);
          if (copy) {
            setStatus(`Duplicated "${copy.title}".`, 'success');
            callbacks.onSwitchStudy?.(copy.id);
          }
          return;
        }
        if (act === 'cs-del') {
          const targetId = btn.getAttribute('data-cs-id');
          const all = ctx.caseStudies.getAll();
          if (all.length <= 1) return;
          const targetStudy = all.find((x) => x.id === targetId);
          pendingConfirm = {
            title: `Delete "${targetStudy?.title || targetId}"?`,
            message: 'A Workspace Backup snapshot will be saved automatically in Version History before deletion.',
            confirmLabel: 'Delete Case Study',
            danger: true,
            onConfirm: async () => {
              await ctx.caseStudies.deleteCaseStudy(targetId);
              const next = ctx.caseStudies.getAll()[0];
              historyLoadedFor = null;
              setStatus('Case study removed (backup saved in History).');
              callbacks.onSwitchStudy?.(targetId === studyId ? next.id : studyId);
            }
          };
          render(drawerEl, studyId);
          return;
        }
        if (act === 'cs-create') {
          const titleVal = drawerEl.querySelector('#studio-create-title')?.value?.trim();
          const catVal = drawerEl.querySelector('#studio-create-category')?.value?.trim();
          const presetVal = drawerEl.querySelector('#studio-create-preset')?.value || 'editorial';
          const sumVal = drawerEl.querySelector('#studio-create-summary')?.value?.trim();
          const created = ctx.caseStudies.createCaseStudy(presetVal, {
            title: titleVal || 'New Product Case Study',
            category: catVal || 'Product Design • UX',
            summary: sumVal || undefined
          });
          expandedSections = new Set([0, 1]);
          activeTab = 'sections';
          historyLoadedFor = null;
          setStatus(`Created "${created.title}"! Edit chapters below or click Save & Publish.`, 'success');
          callbacks.onSwitchStudy?.(created.id);
          return;
        }
        if (act === 'json-export') {
          await ctx.caseStudies.ensureAllLoaded?.();
          const blob = new Blob([ctx.caseStudies.exportJson()], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'case-studies.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          setStatus('Exported case-studies.json.', 'success');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'json-disk') {
          const res = await ctx.caseStudies.publishAll('Published workspace from Studio');
          setStatus(
            res?.savedToDisk
              ? 'Published all case studies to disk & rebuilt portfolio!'
              : (res?.error || 'Saved snapshot in this browser only — Export JSON to sync to GitHub.'),
            res?.ok ? 'success' : 'error'
          );
          refreshLive();
          return;
        }
        if (act === 'json-reset') {
          pendingConfirm = {
            title: 'Reset All Case Studies to Built-In Defaults?',
            message: 'A workspace backup will be saved in Version History before restoring built-in defaults.',
            confirmLabel: 'Reset Workspace',
            danger: true,
            onConfirm: async () => {
              await ctx.caseStudies.resetToDefaults();
              const first = ctx.caseStudies.getAll()[0];
              expandedSections = new Set([0]);
              historyLoadedFor = null;
              setStatus('Restored built-in defaults (backup saved in History).');
              callbacks.onSwitchStudy?.(first.id);
            }
          };
          render(drawerEl, studyId);
          return;
        }

        // Version History Actions
        if (act === 'rev-scope') {
          historyScope = btn.getAttribute('data-scope') || 'study';
          historyLoadedFor = null;
          render(drawerEl, studyId);
          return;
        }
        if (act === 'rev-snapshot') {
          const note = drawerEl.querySelector('#studio-snapshot-note')?.value?.trim() || 'Manual checkpoint';
          await ctx.caseStudies.createSnapshot(studyId, note, 'manual-snapshot');
          historyLoadedFor = null;
          setStatus('Saved recovery checkpoint.', 'success');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'rev-preview') {
          const revId = btn.getAttribute('data-rev-id');
          previewedRevId = previewedRevId === revId ? null : revId;
          render(drawerEl, studyId);
          return;
        }
        if (act === 'rev-restore') {
          const revId = btn.getAttribute('data-rev-id');
          const scope = btn.getAttribute('data-rev-scope') || studyId;
          pendingConfirm = {
            title: 'Restore Previous Version?',
            message: 'Your current version will automatically be backed up as a Pre-Restore snapshot first so nothing is lost.',
            confirmLabel: 'Restore Version',
            danger: false,
            onConfirm: async () => {
              try {
                const res = await ctx.caseStudies.restoreRevision(scope, revId);
                historyLoadedFor = null;
                setStatus('Restored selected version!', 'success');
                if (res?.study?.id) callbacks.onSwitchStudy?.(res.study.id);
                else refreshLive();
              } catch (err) {
                setStatus(err.message || 'Restore failed.', 'error');
                render(drawerEl, studyId);
              }
            }
          };
          render(drawerEl, studyId);
          return;
        }
        if (act === 'study-discard-draft') {
          pendingConfirm = {
            title: 'Discard Unsaved Draft?',
            message: 'Reverts this case study to its last published version. A backup snapshot will be created in History first.',
            confirmLabel: 'Discard Draft',
            danger: true,
            onConfirm: async () => {
              await ctx.caseStudies.discardDraft(studyId);
              historyLoadedFor = null;
              setStatus('Reverted to published version.');
              refreshLive();
            }
          };
          render(drawerEl, studyId);
          return;
        }
      });
    });

    // Live non-destructive text bindings (preserve caret & scroll)
    drawerEl.querySelectorAll('[data-sec-field]').forEach((el) => {
      const handler = () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const field = el.getAttribute('data-sec-field');
        ctx.caseStudies.updateSection(studyId, sIdx, { [field]: el.value });
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-blk-field], [data-blk-num], [data-blk-lines], [data-blk-nested]').forEach((el) => {
      if (el.type === 'file' || el.tagName === 'BUTTON' || el.classList.contains('studio-asset-preset')) return;
      const handler = () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const bIdx = Number(el.getAttribute('data-b'));
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
          if (!blk) return cs;
          if (el.hasAttribute('data-blk-field')) blk[el.getAttribute('data-blk-field')] = el.value;
          else if (el.hasAttribute('data-blk-num')) blk[el.getAttribute('data-blk-num')] = Number(el.value) || 3;
          else if (el.hasAttribute('data-blk-lines')) {
            blk[el.getAttribute('data-blk-lines')] = el.value.split('\n').map((l) => l.trim()).filter(Boolean);
          } else if (el.hasAttribute('data-blk-nested')) {
            setNested(blk, el.getAttribute('data-blk-nested'), el.value);
          }
          return cs;
        });
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    // Visual Table Editor cell/header inputs
    drawerEl.querySelectorAll('[data-tbl-col]').forEach((el) => {
      el.addEventListener('input', () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const bIdx = Number(el.getAttribute('data-b'));
        const cIdx = Number(el.getAttribute('data-tbl-col'));
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
          if (blk?.columns) blk.columns[cIdx] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      });
    });
    drawerEl.querySelectorAll('[data-tbl-cell]').forEach((el) => {
      el.addEventListener('input', () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const bIdx = Number(el.getAttribute('data-b'));
        const [rIdx, cIdx] = el.getAttribute('data-tbl-cell').split(':').map(Number);
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
          if (blk?.rows?.[rIdx]) blk.rows[rIdx][cIdx] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      });
    });

    drawerEl.querySelectorAll('input[data-arr], textarea[data-arr], select[data-arr]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      const handler = () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const bIdx = Number(el.getAttribute('data-b'));
        const arrName = el.getAttribute('data-arr');
        const idx = Number(el.getAttribute('data-idx'));
        const key = el.getAttribute('data-k');
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          const item = cs.sections?.[sIdx]?.blocks?.[bIdx]?.[arrName]?.[idx];
          if (!item) return cs;
          if (key === 'values') item[key] = el.value.split(',').map((v) => v.trim()).filter(Boolean);
          else item[key] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-cs-field]').forEach((el) => {
      const handler = () => {
        const f = el.getAttribute('data-cs-field');
        ctx.caseStudies.updateCaseStudy(studyId, { [f]: el.value });
        if (f === 'title') {
          const opt = drawerEl.querySelector(`[data-act="switch-study-select"] option[value="${CSS.escape(studyId)}"]`);
          if (opt) opt.textContent = el.value || 'Untitled';
        }
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-hero-field]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      const handler = () => {
        const f = el.getAttribute('data-hero-field');
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          cs.hero = cs.hero || {};
          cs.hero[f] = el.value;
          return cs;
        });
        if (f === 'layout') refreshLive();
        else emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-hero-frame]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-hero-frame'));
        const key = el.getAttribute('data-k');
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          if (cs.hero?.frames?.[idx]) cs.hero.frames[idx][key] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      });
    });

    drawerEl.querySelectorAll('[data-study-att]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-study-att'));
        const key = el.getAttribute('data-k');
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          if (cs.attachments?.[idx]) cs.attachments[idx][key] = el.value;
          return cs;
        });
        emitLivePreviewOnly();
      });
    });

    drawerEl.querySelectorAll('[data-card-field], [data-card-bool], [data-card-tags]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      const handler = () => {
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          cs.card = cs.card || {};
          if (el.hasAttribute('data-card-tags')) {
            cs.card.stack = el.value.split(',').map((t) => t.trim()).filter(Boolean);
          } else if (el.hasAttribute('data-card-bool')) {
            cs.card[el.getAttribute('data-card-bool')] = el.value === 'true';
          } else {
            cs.card[el.getAttribute('data-card-field')] = el.value;
          }
          return cs;
        });
        emitLivePreviewOnly();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    // Quick-pick asset dropdowns & direct persistent file uploads
    drawerEl.querySelectorAll('.studio-asset-preset').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (!sel.value) return;
        applyFieldAssetChange(sel, sel.value);
        setStatus('Updated asset reference.', 'success');
        refreshLive();
      });
    });

    drawerEl.querySelectorAll('.studio-file-input').forEach((fileInp) => {
      fileInp.addEventListener('change', async () => {
        const file = fileInp.files?.[0];
        if (!file) return;
        try {
          setStatus(`Uploading "${file.name}"...`, 'info');
          const asset = await ctx.caseStudies.uploadAsset(file, { studyId });
          applyFieldAssetChange(fileInp, asset.path);
          setStatus(`Uploaded & linked "${asset.filename}"!`, 'success');
          refreshLive();
        } catch (err) {
          setStatus(err.message || 'File upload failed.', 'error');
          render(drawerEl, studyId);
        }
      });
    });

    // Asset Library Upload Dropzone & Multi-file Upload
    const handleMultiUpload = async (fileList) => {
      const files = Array.from(fileList || []);
      if (files.length === 0) return;
      let okCount = 0;
      let lastAsset = null;
      let lastErr = null;
      for (const f of files) {
        try {
          lastAsset = await ctx.caseStudies.uploadAsset(f, { studyId });
          okCount++;
        } catch (err) {
          lastErr = err;
        }
      }
      if (okCount > 0 && assetPickerTarget && files.length === 1 && lastAsset) {
        assetPickerTarget.apply(lastAsset.path);
        return;
      }
      if (lastErr) {
        setStatus(`Uploaded ${okCount}/${files.length}. Error: ${lastErr.message}`, 'error');
      } else {
        setStatus(`Uploaded ${okCount} file${okCount > 1 ? 's' : ''} to Asset Library!`, 'success');
      }
      render(drawerEl, studyId);
    };

    const libUploadInp = drawerEl.querySelector('#studio-library-upload-input');
    libUploadInp?.addEventListener('change', () => handleMultiUpload(libUploadInp.files));

    const dropzone = drawerEl.querySelector('#studio-asset-dropzone');
    if (dropzone) {
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('is-drag-active');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-drag-active'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-drag-active');
        if (e.dataTransfer?.files?.length) handleMultiUpload(e.dataTransfer.files);
      });
    }

    // Relink broken reference by uploading replacement
    drawerEl.querySelectorAll('.studio-relink-upload').forEach((inp) => {
      inp.addEventListener('change', async () => {
        const file = inp.files?.[0];
        const oldPath = inp.getAttribute('data-relink-old');
        const targetSid = inp.getAttribute('data-relink-study');
        if (!file || !oldPath) return;
        try {
          const asset = await ctx.caseStudies.uploadAsset(file, { studyId: targetSid || studyId });
          const count = ctx.caseStudies.relinkAssetPath(oldPath, asset.path, targetSid);
          setStatus(`Replaced missing file across ${count} reference${count === 1 ? '' : 's'}!`, 'success');
          refreshLive();
        } catch (err) {
          setStatus(err.message || 'Replacement upload failed.', 'error');
          render(drawerEl, studyId);
        }
      });
    });

    // Search filters (keep focus when typing!)
    const assetSearchInp = drawerEl.querySelector('#studio-asset-search');
    assetSearchInp?.addEventListener('input', () => {
      assetSearch = assetSearchInp.value;
      const pos = assetSearchInp.selectionStart;
      render(drawerEl, studyId);
      const nextInp = drawerEl.querySelector('#studio-asset-search');
      if (nextInp) {
        nextInp.focus();
        if (typeof pos === 'number') nextInp.setSelectionRange(pos, pos);
      }
    });

    const studySearchInp = drawerEl.querySelector('#studio-study-search');
    studySearchInp?.addEventListener('input', () => {
      studySearch = studySearchInp.value;
      const pos = studySearchInp.selectionStart;
      render(drawerEl, studyId);
      const nextInp = drawerEl.querySelector('#studio-study-search');
      if (nextInp) {
        nextInp.focus();
        if (typeof pos === 'number') nextInp.setSelectionRange(pos, pos);
      }
    });

    const jsonFileInp = drawerEl.querySelector('#studio-import-json-file');
    if (jsonFileInp) {
      jsonFileInp.addEventListener('change', async () => {
        const file = jsonFileInp.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const imported = await ctx.caseStudies.importJson(text);
          historyLoadedFor = null;
          setStatus(`Imported ${imported.length} case studies (previous version backed up in History).`, 'success');
          callbacks.onSwitchStudy?.(imported[0].id);
        } catch (err) {
          setStatus(err.message || 'Invalid JSON file.', 'error');
          render(drawerEl, studyId);
        }
      });
    }

    bindDragAndDrop(drawerEl, studyId, refreshLive);
  }

  return {
    render,
    setTab(tab) {
      activeTab = tab;
    },
    focusBlock(secIdx, drawerEl, studyId) {
      activeTab = 'sections';
      expandedSections = new Set([secIdx]);
      render(drawerEl, studyId);
    }
  };
}
