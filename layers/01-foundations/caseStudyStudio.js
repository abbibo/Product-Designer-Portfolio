/* [LAYER 01] No-Code Case Study Customization Studio Controller */
export function initCaseStudyStudio(ctx, callbacks = {}) {
  const ASSET_PRESETS = [
    { label: 'SuperGIG Hero Overview', value: 'images/supergig/hero-overview.png' },
    { label: 'SuperGIG IA Diagram', value: 'images/supergig/ia-diagram.png' },
    { label: 'SuperGIG V2 Prototype', value: 'images/supergig/prototype-proration-backfill.png' },
    { label: 'SuperGIG Before/After V2', value: 'images/supergig/decision-after-v2.png' },
    { label: 'SuperGIG Seeker Dashboard', value: 'images/supergig/hero-seeker-dashboard.png' },
    { label: 'SuperGIG Creator Dashboard', value: 'images/supergig/hero-creator-dashboard.png' },
    { label: 'SuperGIG Admin Panel', value: 'images/supergig/hero-admin-dashboard.png' },
    { label: 'Biometric Ring (Work 2)', value: 'images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg' },
    { label: 'Eco LMS Portal (Work 3)', value: 'images/cdn/69c76fe56a27450e9081c899_Work_3.jpg' },
    { label: 'Studio Showroom (Work 4)', value: 'images/cdn/69c0210857a69405e891472b_Work_4.jpg' },
    { label: 'LED Configurator (Work 5)', value: 'images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg' },
    { label: 'Design Systems (Services 1)', value: 'images/cdn/69c38392274fd9935823338b_Services_1.jpg' },
    { label: 'Product Craft (Services 2)', value: 'images/cdn/69c38391264106c67f216d92_Services_2.jpg' },
    { label: 'Motion & Web (Services 3)', value: 'images/cdn/69c383913b738fa3d035a294_Services_3.jpg' },
    { label: 'Expertise Visual (Img 5)', value: 'images/cdn/69bd734798c067ce7bccf667_Expertise_Img_5.jpg' }
  ];

  const BLOCK_CATALOG = [
    { type: 'paragraph', label: 'Paragraph', hint: 'Editorial prose block' },
    { type: 'subheading', label: 'Subheading + Copy', hint: 'Step or feature narrative' },
    { type: 'metadata-grid', label: 'Metadata Grid', hint: 'Role, Timeline, Team, Skills' },
    { type: 'callout', label: 'Insight Callout', hint: 'Highlighted soft card' },
    { type: 'step-cards-grid', label: 'Journey / Step Cards', hint: 'Numbered 2-3 col cards' },
    { type: 'media-grid', label: 'Media Gallery Grid', hint: '1-4 col image + caption cards' },
    { type: 'carousel', label: 'Interactive Carousel', hint: 'Swipeable slides + dots' },
    { type: 'image-showcase', label: 'Image Showcase', hint: 'Full-width framed visual' },
    { type: 'bullet-list', label: 'Editorial List', hint: 'Numbered or bulleted list' },
    { type: 'metrics-row', label: 'Impact Metrics', hint: 'KPI results grid' },
    { type: 'quote', label: 'Pull Quote', hint: 'Research or user quote' },
    { type: 'split-two-col', label: '2-Column Split', hint: 'Takeaways or comparison' },
    { type: 'table', label: 'Comparison Table', hint: 'Structured multi-column matrix' }
  ];

  let activeTab = 'sections'; // 'sections' | 'meta' | 'library'
  let expandedSections = new Set([0]);
  let statusNotice = '';
  let statusKind = 'info';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setStatus(msg, kind = 'info') {
    statusNotice = msg;
    statusKind = kind;
  }

  function compressImageFile(file, maxDim = 1400, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(String(reader.result));
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const g = canvas.getContext('2d');
          if (!g) {
            resolve(String(reader.result));
            return;
          }
          g.drawImage(img, 0, 0, w, h);
          try {
            const out = canvas.toDataURL('image/webp', quality);
            resolve(out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/jpeg', quality));
          } catch (_) {
            resolve(String(reader.result));
          }
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function renderImagePickerField(label, value, dataAttrStr) {
    const presetOptions = ASSET_PRESETS.map((p) => `<option value="${esc(p.value)}" ${p.value === value ? 'selected' : ''}>${esc(p.label)}</option>`).join('');
    return `
      <div class="studio-field">
        <label class="studio-label">${esc(label)}</label>
        <div class="studio-img-row">
          <input type="text" class="studio-input" ${dataAttrStr} value="${esc(value)}" placeholder="images/cdn/... or https://..." />
          <label class="studio-btn studio-btn-sm studio-upload-btn" title="Upload local image file">
            Upload
            <input type="file" accept="image/*" class="studio-file-input" ${dataAttrStr} hidden />
          </label>
        </div>
        <select class="studio-select studio-asset-preset" ${dataAttrStr}>
          <option value="">Choose built-in portfolio image...</option>
          ${presetOptions}
        </select>
      </div>
    `;
  }

  function renderBlockEditor(studyId, secIdx, blk, blkIdx, totalBlocks) {
    const typeLabel = BLOCK_CATALOG.find((c) => c.type === blk.type)?.label || blk.type;
    const prefix = `data-s="${secIdx}" data-b="${blkIdx}"`;
    let fieldsHtml = '';

    if (blk.type === 'paragraph') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Body Copy</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="text" ${prefix}>${esc(blk.text)}</textarea>
        </div>
      `;
    } else if (blk.type === 'subheading') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Subheading Title</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
        </div>
        <div class="studio-field">
          <label class="studio-label">Supporting Text</label>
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
        ${renderImagePickerField('Showcase Image', blk.image, `data-blk-field="image" ${prefix}`)}
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">Frame Style</label>
            <select class="studio-select" data-blk-field="frame" ${prefix}>
              <option value="browser" ${blk.frame === 'browser' ? 'selected' : ''}>Browser Frame</option>
              <option value="phone" ${blk.frame === 'phone' ? 'selected' : ''}>Phone Device Frame</option>
              <option value="none" ${blk.frame === 'none' ? 'selected' : ''}>Clean Editorial Image</option>
            </select>
          </div>
          <div class="studio-field">
            <label class="studio-label">Caption</label>
            <input type="text" class="studio-input" data-blk-field="caption" ${prefix} value="${esc(blk.caption)}" />
          </div>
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
              <textarea class="studio-textarea" rows="3" data-blk-nested="left.text" ${prefix}>${esc(blk.left?.text)}</textarea>
            </div>
          </div>
          <div>
            <div class="studio-field">
              <label class="studio-label">Right Column Title</label>
              <input type="text" class="studio-input" data-blk-nested="right.title" ${prefix} value="${esc(blk.right?.title)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Right Column Text</label>
              <textarea class="studio-textarea" rows="3" data-blk-nested="right.text" ${prefix}>${esc(blk.right?.text)}</textarea>
            </div>
          </div>
        </div>
      `;
    } else if (blk.type === 'metadata-grid') {
      const itemsHtml = (blk.items || []).map((it, i) => `
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="label" ${prefix} value="${esc(it.label)}" placeholder="Label (e.g. Role)" />
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${i}" ${prefix} title="Remove item">&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="values" ${prefix} value="${esc((it.values || []).join(', '))}" placeholder="Comma-separated values" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-sublist">${itemsHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${prefix}>+ Add Metadata Field</button>
      `;
    } else if (blk.type === 'step-cards-grid') {
      const cardsHtml = (blk.cards || []).map((c, i) => `
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <input type="text" class="studio-input" data-arr="cards" data-idx="${i}" data-k="label" ${prefix} value="${esc(c.label)}" placeholder="[01] LABEL" />
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="cards" data-idx="${i}" ${prefix} title="Remove card">&times;</button>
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
      const mediaHtml = (blk.items || []).map((m, i) => `
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <strong>Card ${i + 1}</strong>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${i}" ${prefix} title="Remove image card">&times;</button>
          </div>
          ${renderImagePickerField('Image', m.image, `data-arr="items" data-idx="${i}" data-k="image" ${prefix}`)}
          <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="title" ${prefix} value="${esc(m.title)}" placeholder="Card title" />
          <input type="text" class="studio-input" data-arr="items" data-idx="${i}" data-k="caption" ${prefix} value="${esc(m.caption)}" placeholder="Caption" />
        </div>
      `).join('');
      fieldsHtml = `
          <div class="studio-field">
            <label class="studio-label">Columns</label>
            <select class="studio-select" data-blk-num="columns" ${prefix}>
              <option value="1" ${Number(blk.columns) === 1 ? 'selected' : ''}>1 Column</option>
              <option value="2" ${Number(blk.columns) === 2 ? 'selected' : ''}>2 Columns</option>
              <option value="3" ${Number(blk.columns) === 3 || !blk.columns ? 'selected' : ''}>3 Columns</option>
              <option value="4" ${Number(blk.columns) === 4 ? 'selected' : ''}>4 Columns</option>
            </select>
          </div>
        <div class="studio-sublist">${mediaHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${prefix}>+ Add Media Card</button>
      `;
    } else if (blk.type === 'carousel') {
      const slidesHtml = (blk.slides || []).map((sl, i) => `
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <strong>Slide ${i + 1}</strong>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="slides" data-idx="${i}" ${prefix} title="Remove slide">&times;</button>
          </div>
          ${renderImagePickerField('Slide Visual', sl.image, `data-arr="slides" data-idx="${i}" data-k="image" ${prefix}`)}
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
      const metHtml = (blk.metrics || []).map((mt, i) => `
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <input type="text" class="studio-input" data-arr="metrics" data-idx="${i}" data-k="value" ${prefix} value="${esc(mt.value)}" placeholder="+42%" />
            <input type="text" class="studio-input" data-arr="metrics" data-idx="${i}" data-k="label" ${prefix} value="${esc(mt.label)}" placeholder="Metric Label" />
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="metrics" data-idx="${i}" ${prefix} title="Remove KPI">&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="metrics" data-idx="${i}" data-k="context" ${prefix} value="${esc(mt.context)}" placeholder="Context description" />
        </div>
      `).join('');
      fieldsHtml = `
        <div class="studio-sublist">${metHtml}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="metrics" ${prefix}>+ Add KPI Metric</button>
      `;
    } else if (blk.type === 'table') {
      fieldsHtml = `
        <div class="studio-field">
          <label class="studio-label">Table Title</label>
          <input type="text" class="studio-input" data-blk-field="title" ${prefix} value="${esc(blk.title)}" />
        </div>
        <p class="studio-help-text">Structured matrix (${(blk.columns || []).length} columns, ${(blk.rows || []).length} rows). Edit rows directly via Export/Import JSON or <code>data/case-studies.json</code>.</p>
      `;
    }

    return `
      <div class="studio-block-card" data-block-id="${esc(blk.id)}">
        <div class="studio-block-head">
          <span class="studio-block-badge">${esc(typeLabel)}</span>
          <div class="studio-actions-row">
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

  function renderSectionsTab(study) {
    const sections = study.sections || [];
    const sectionsHtml = sections.map((sec, sIdx) => {
      const isOpen = expandedSections.has(sIdx);
      const blocksHtml = (sec.blocks || []).map((b, bIdx) => renderBlockEditor(study.id, sIdx, b, bIdx, sec.blocks.length)).join('');
      const catalogBtns = BLOCK_CATALOG.map((c) => `
        <button type="button" class="studio-add-blk-chip" data-act="blk-add" data-s="${sIdx}" data-blk-type="${esc(c.type)}" title="${esc(c.hint)}">
          + ${esc(c.label)}
        </button>
      `).join('');

      return `
        <div class="studio-section-card ${isOpen ? 'is-open' : ''}">
          <div class="studio-section-head">
            <button type="button" class="studio-section-toggle" data-act="sec-toggle" data-s="${sIdx}">
              <span class="studio-caret">${isOpen ? '▾' : '▸'}</span>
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
              <div class="studio-field">
                <label class="studio-label">Section Surface Style</label>
                <select class="studio-select" data-sec-field="variant" data-s="${sIdx}">
                  <option value="default" ${sec.variant !== 'callout-band' ? 'selected' : ''}>Open Editorial Canvas</option>
                  <option value="callout-band" ${sec.variant === 'callout-band' ? 'selected' : ''}>Shaded Callout Band (Untitled Style)</option>
                </select>
              </div>

              <div class="studio-blocks-wrap">${blocksHtml || '<p class="studio-empty">No content blocks yet. Add one below.</p>'}</div>

              <div class="studio-add-blk-box">
                <div class="studio-label">Add Content Block</div>
                <div class="studio-add-blk-grid">${catalogBtns}</div>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    return `
      <div class="studio-panel-stack">
        ${sectionsHtml}
        <div class="studio-new-sec-bar">
          <input type="text" class="studio-input" id="studio-new-sec-name" placeholder="New chapter title (e.g. Testing, Prototype)..." />
          <button type="button" class="studio-btn studio-btn-primary" data-act="sec-add">+ Add Section</button>
        </div>
      </div>
    `;
  }

  function renderMetaTab(study) {
    const heroFramesHtml = (study.hero?.frames || []).map((f, i) => `
      <div class="studio-subitem">
        <div class="studio-subitem-head">
          <strong>Hero Frame ${i + 1}</strong>
          <button type="button" class="studio-icon-btn danger" data-act="hero-frame-del" data-idx="${i}" ${(study.hero?.frames || []).length <= 1 ? 'disabled' : ''}>&times;</button>
        </div>
        ${renderImagePickerField('Frame Image', f.image, `data-hero-frame="${i}" data-k="image"`)}
        <div class="studio-grid-2">
          <input type="text" class="studio-input" data-hero-frame="${i}" data-k="deviceLabel" value="${esc(f.deviceLabel)}" placeholder="Device tag (e.g. Mobile)" />
          <input type="text" class="studio-input" data-hero-frame="${i}" data-k="caption" value="${esc(f.caption)}" placeholder="Caption" />
        </div>
      </div>
    `).join('');

    return `
      <div class="studio-panel-stack">
        <div class="studio-card-box">
          <h4 class="studio-box-title">Core Identity</h4>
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
          </div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Hero Showcase Banner</h4>
          <div class="studio-field">
            <label class="studio-label">Hero Presentation Layout</label>
            <select class="studio-select" data-hero-field="layout">
              <option value="mockup-placeholder" ${study.hero?.layout === 'mockup-placeholder' ? 'selected' : ''}>Mockup Placeholder (Reserved Slot)</option>
              <option value="browser-frame" ${study.hero?.layout === 'browser-frame' ? 'selected' : ''}>Browser Frame (Desktop App / Web)</option>
              <option value="triple-mockup" ${study.hero?.layout === 'triple-mockup' ? 'selected' : ''}>Triple Mobile Frames (Stitch / Untitled Style)</option>
              <option value="single-frame" ${study.hero?.layout === 'single-frame' ? 'selected' : ''}>Single Floating Showcase Frame</option>
              <option value="editorial-banner" ${study.hero?.layout === 'editorial-banner' ? 'selected' : ''}>Full-Bleed Editorial Banner</option>
            </select>
          </div>
          ${renderImagePickerField('Backdrop Image', study.hero?.backdropImage, 'data-hero-field="backdropImage"')}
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
          ${renderImagePickerField('Card Thumbnail Image', study.card?.image, 'data-card-field="image"')}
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
              <label class="studio-label">Impact Value</label>
              <input type="text" class="studio-input" data-card-field="impactValue" value="${esc(study.card?.impactValue)}" />
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">URL Bar Label</label>
            <input type="text" class="studio-input" data-card-field="urlBar" value="${esc(study.card?.urlBar)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Stack Tags (comma-separated)</label>
            <input type="text" class="studio-input" data-card-tags="stack" value="${esc((study.card?.stack || []).join(', '))}" />
          </div>
        </div>
      </div>
    `;
  }

  function renderLibraryTab(activeStudyId) {
    const list = ctx.caseStudies.getAll();
    const itemsHtml = list.map((cs, idx) => `
      <div class="studio-lib-row ${cs.id === activeStudyId ? 'is-current' : ''}">
        <div class="studio-lib-info">
          <div class="studio-lib-title">${esc(cs.title)}</div>
          <div class="studio-lib-sub">${esc(cs.category)} &bull; ${cs.sections?.length || 0} sections</div>
        </div>
        <div class="studio-actions-row">
          <button type="button" class="studio-btn studio-btn-xs" data-act="cs-open" data-cs-id="${esc(cs.id)}">${cs.id === activeStudyId ? 'Editing' : 'Open'}</button>
          <button type="button" class="studio-icon-btn" data-act="cs-up" data-cs-id="${esc(cs.id)}" ${idx === 0 ? 'disabled' : ''} title="Move Up">&uarr;</button>
          <button type="button" class="studio-icon-btn" data-act="cs-down" data-cs-id="${esc(cs.id)}" ${idx === list.length - 1 ? 'disabled' : ''} title="Move Down">&darr;</button>
          <button type="button" class="studio-icon-btn" data-act="cs-dup" data-cs-id="${esc(cs.id)}" title="Duplicate">&#x2398;</button>
          <button type="button" class="studio-icon-btn danger" data-act="cs-del" data-cs-id="${esc(cs.id)}" ${list.length <= 1 ? 'disabled' : ''} title="Delete">&times;</button>
        </div>
      </div>
    `).join('');

    return `
      <div class="studio-panel-stack">
        <div class="studio-card-box">
          <h4 class="studio-box-title">Create New Case Study (No Code)</h4>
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
              <label class="studio-label">Starting Layout Preset</label>
              <select class="studio-select" id="studio-create-preset">
                <option value="editorial">Editorial Deep-Dive (Stitch Layout)</option>
                <option value="interaction">Interaction Showcase (Untitled Layout)</option>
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
          <h4 class="studio-box-title">All Case Studies (${list.length})</h4>
          <div class="studio-lib-list">${itemsHtml}</div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Backup &amp; Portability</h4>
          <p class="studio-help-text">Edits save automatically in your browser. Export JSON to update <code>data/case-studies.json</code> or sync directly when running local dev.</p>
          <div class="studio-export-row">
            <button type="button" class="studio-btn studio-btn-sm" data-act="json-export">Export JSON</button>
            <label class="studio-btn studio-btn-sm studio-upload-btn">
              Import JSON
              <input type="file" accept="application/json,.json" id="studio-import-json-file" hidden />
            </label>
            <button type="button" class="studio-btn studio-btn-sm" data-act="json-disk">Sync to Disk</button>
            <button type="button" class="studio-btn studio-btn-sm danger" data-act="json-reset">Reset Defaults</button>
          </div>
        </div>
      </div>
    `;
  }

  function render(drawerEl, activeStudyId, initialTab = null) {
    if (!drawerEl) return;
    if (initialTab) activeTab = initialTab;
    const study = ctx.caseStudies.getById(activeStudyId) || ctx.caseStudies.getAll()[0];
    if (!study) return;

    const statusBanner = statusNotice
      ? `<div class="studio-status studio-status-${esc(statusKind)}">${esc(statusNotice)}</div>`
      : '';

    let tabContent = '';
    if (activeTab === 'sections') tabContent = renderSectionsTab(study);
    else if (activeTab === 'meta') tabContent = renderMetaTab(study);
    else tabContent = renderLibraryTab(study.id);

    drawerEl.innerHTML = `
      <div class="studio-head">
        <div>
          <div class="studio-kicker">CASE STUDY STUDIO</div>
          <h3 class="studio-title">${esc(study.title)}</h3>
        </div>
        <button type="button" class="studio-icon-btn studio-close-btn" data-act="studio-close" aria-label="Close Studio">&times;</button>
      </div>
      <div class="studio-tabs" role="tablist">
        <button type="button" class="studio-tab ${activeTab === 'sections' ? 'is-active' : ''}" data-act="tab" data-tab="sections">Sections &amp; Blocks</button>
        <button type="button" class="studio-tab ${activeTab === 'meta' ? 'is-active' : ''}" data-act="tab" data-tab="meta">Hero &amp; Card</button>
        <button type="button" class="studio-tab ${activeTab === 'library' ? 'is-active' : ''}" data-act="tab" data-tab="library">New / All Studies</button>
      </div>
      ${statusBanner}
      <div class="studio-scroll">${tabContent}</div>
    `;

    bindEvents(drawerEl, study.id);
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

  function bindEvents(drawerEl, studyId) {
    const refreshLive = (nextId = studyId) => {
      callbacks.onMutate?.(nextId);
      render(drawerEl, nextId);
    };

    drawerEl.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const act = btn.getAttribute('data-act');
        const sIdx = Number(btn.getAttribute('data-s'));
        const bIdx = Number(btn.getAttribute('data-b'));
        const arrName = btn.getAttribute('data-arr');
        const idx = Number(btn.getAttribute('data-idx'));

        if (act === 'studio-close') {
          callbacks.onClose?.();
          return;
        }
        if (act === 'tab') {
          activeTab = btn.getAttribute('data-tab') || 'sections';
          setStatus('');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'sec-toggle') {
          if (expandedSections.has(sIdx)) expandedSections.delete(sIdx);
          else expandedSections.add(sIdx);
          render(drawerEl, studyId);
          return;
        }
        if (act === 'sec-up') { ctx.caseStudies.moveSection(studyId, sIdx, -1); refreshLive(); return; }
        if (act === 'sec-down') { ctx.caseStudies.moveSection(studyId, sIdx, 1); refreshLive(); return; }
        if (act === 'sec-del') { ctx.caseStudies.removeSection(studyId, sIdx); expandedSections.clear(); expandedSections.add(0); refreshLive(); return; }
        if (act === 'sec-add') {
          const inp = drawerEl.querySelector('#studio-new-sec-name');
          const name = inp?.value?.trim() || 'Custom Section';
          const updated = ctx.caseStudies.addSection(studyId, { navLabel: name, eyebrow: name.toUpperCase(), heading: `${name} overview and takeaways` });
          if (updated) {
            expandedSections.add((updated.sections?.length || 1) - 1);
            setStatus(`Added section "${name}".`);
            refreshLive();
          }
          return;
        }
        if (act === 'blk-add') {
          const blkType = btn.getAttribute('data-blk-type') || 'paragraph';
          ctx.caseStudies.addBlock(studyId, sIdx, blkType);
          setStatus(`Added ${blkType} block.`);
          refreshLive();
          return;
        }
        if (act === 'blk-up') { ctx.caseStudies.moveBlock(studyId, sIdx, bIdx, -1); refreshLive(); return; }
        if (act === 'blk-down') { ctx.caseStudies.moveBlock(studyId, sIdx, bIdx, 1); refreshLive(); return; }
        if (act === 'blk-dup') { ctx.caseStudies.duplicateBlock(studyId, sIdx, bIdx); refreshLive(); return; }
        if (act === 'blk-del') { ctx.caseStudies.removeBlock(studyId, sIdx, bIdx); refreshLive(); return; }

        if (act === 'arr-add') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (!blk) return cs;
            blk[arrName] = Array.isArray(blk[arrName]) ? blk[arrName] : [];
            if (arrName === 'items' && blk.type === 'metadata-grid') blk.items.push({ label: 'Field', values: ['Value'] });
            else if (arrName === 'cards') blk.cards.push({ label: `[0${blk.cards.length + 1}] INSIGHT`, title: 'New Card', body: 'Describe key finding.' });
            else if (arrName === 'items' && blk.type === 'media-grid') blk.items.push({ image: ASSET_PRESETS[0].value, title: 'Artifact', caption: 'Short caption.' });
            else if (arrName === 'slides') blk.slides.push({ image: ASSET_PRESETS[0].value, title: `Slide ${blk.slides.length + 1}`, caption: 'Slide description.', frame: 'browser' });
            else if (arrName === 'metrics') blk.metrics.push({ value: '+25%', label: 'New KPI', context: 'Measured impact.' });
            return cs;
          });
          refreshLive();
          return;
        }
        if (act === 'arr-del') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            const blk = cs.sections?.[sIdx]?.blocks?.[bIdx];
            if (blk && Array.isArray(blk[arrName]) && blk[arrName].length > 1) {
              blk[arrName].splice(idx, 1);
            }
            return cs;
          });
          refreshLive();
          return;
        }
        if (act === 'hero-frame-add') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            cs.hero = cs.hero || {};
            cs.hero.frames = Array.isArray(cs.hero.frames) ? cs.hero.frames : [];
            cs.hero.frames.push({ image: ASSET_PRESETS[0].value, caption: 'New Showcase Screen', deviceLabel: `Screen ${cs.hero.frames.length + 1}` });
            return cs;
          });
          refreshLive();
          return;
        }
        if (act === 'hero-frame-del') {
          ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
            if (cs.hero?.frames && cs.hero.frames.length > 1) cs.hero.frames.splice(idx, 1);
            return cs;
          });
          refreshLive();
          return;
        }
        if (act === 'cs-open') {
          const targetId = btn.getAttribute('data-cs-id');
          expandedSections = new Set([0]);
          activeTab = 'sections';
          callbacks.onSwitchStudy?.(targetId);
          return;
        }
        if (act === 'cs-up') { ctx.caseStudies.moveCaseStudy(btn.getAttribute('data-cs-id'), -1); refreshLive(); return; }
        if (act === 'cs-down') { ctx.caseStudies.moveCaseStudy(btn.getAttribute('data-cs-id'), 1); refreshLive(); return; }
        if (act === 'cs-dup') {
          const copy = ctx.caseStudies.duplicateCaseStudy(btn.getAttribute('data-cs-id'));
          if (copy) {
            setStatus(`Duplicated "${copy.title}".`);
            callbacks.onSwitchStudy?.(copy.id);
          }
          return;
        }
        if (act === 'cs-del') {
          const targetId = btn.getAttribute('data-cs-id');
          const all = ctx.caseStudies.getAll();
          if (all.length <= 1) return;
          ctx.caseStudies.deleteCaseStudy(targetId);
          const next = ctx.caseStudies.getAll()[0];
          setStatus('Case study removed.');
          callbacks.onSwitchStudy?.(targetId === studyId ? next.id : studyId);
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
          setStatus(`Created "${created.title}"! Customize sections & blocks below.`);
          callbacks.onSwitchStudy?.(created.id);
          return;
        }
        if (act === 'json-export') {
          const blob = new Blob([ctx.caseStudies.exportJson()], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'case-studies.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          setStatus('Exported case-studies.json.');
          render(drawerEl, studyId);
          return;
        }
        if (act === 'json-disk') {
          const res = await ctx.caseStudies.saveToProjectDisk();
          if (res?.savedToDisk) {
            setStatus('Synced directly to data/case-studies.json on disk!', 'success');
          } else {
            setStatus('Disk sync requires local Vite dev server (use Export JSON for static builds).');
          }
          render(drawerEl, studyId);
          return;
        }
        if (act === 'json-reset') {
          ctx.caseStudies.resetToDefaults();
          const first = ctx.caseStudies.getAll()[0];
          expandedSections = new Set([0]);
          setStatus('Restored built-in default case studies.');
          callbacks.onSwitchStudy?.(first.id);
        }
      });
    });

    // Debounced live text updates (update underlying DOM preview without destroying active input focus!)
    const emitLivePreview = () => {
      callbacks.onMutate?.(studyId);
    };

    drawerEl.querySelectorAll('[data-sec-field]').forEach((el) => {
      const handler = () => {
        const sIdx = Number(el.getAttribute('data-s'));
        const field = el.getAttribute('data-sec-field');
        ctx.caseStudies.updateSection(studyId, sIdx, { [field]: el.value });
        emitLivePreview();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-blk-field], [data-blk-num], [data-blk-lines], [data-blk-nested]').forEach((el) => {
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
        emitLivePreview();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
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
          if (key === 'values') {
            item[key] = el.value.split(',').map((v) => v.trim()).filter(Boolean);
          } else {
            item[key] = el.value;
          }
          return cs;
        });
        emitLivePreview();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    drawerEl.querySelectorAll('[data-cs-field]').forEach((el) => {
      el.addEventListener('input', () => {
        const f = el.getAttribute('data-cs-field');
        ctx.caseStudies.updateCaseStudy(studyId, { [f]: el.value });
        if (f === 'title') {
          const h3 = drawerEl.querySelector('.studio-title');
          if (h3) h3.textContent = el.value || 'Untitled';
        }
        emitLivePreview();
      });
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
        emitLivePreview();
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
        emitLivePreview();
      });
    });

    drawerEl.querySelectorAll('[data-card-field], [data-card-tags]').forEach((el) => {
      if (el.type === 'file' || el.classList.contains('studio-asset-preset')) return;
      el.addEventListener('input', () => {
        ctx.caseStudies.updateCaseStudy(studyId, (cs) => {
          cs.card = cs.card || {};
          if (el.hasAttribute('data-card-tags')) {
            cs.card.stack = el.value.split(',').map((t) => t.trim()).filter(Boolean);
          } else {
            cs.card[el.getAttribute('data-card-field')] = el.value;
          }
          return cs;
        });
        emitLivePreview();
      });
    });

    // Built-in asset preset dropdowns & local image uploads
    const applyImageChange = (sourceEl, newValue) => {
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
        }
        return cs;
      });
      setStatus('Updated image.', 'success');
      refreshLive();
    };

    drawerEl.querySelectorAll('.studio-asset-preset').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (!sel.value) return;
        applyImageChange(sel, sel.value);
      });
    });

    drawerEl.querySelectorAll('.studio-file-input').forEach((fileInp) => {
      fileInp.addEventListener('change', async () => {
        const file = fileInp.files?.[0];
        if (!file) return;
        try {
          const dataUrl = await compressImageFile(file);
          applyImageChange(fileInp, dataUrl);
        } catch (err) {
          setStatus(err.message || 'Image upload failed.', 'error');
          render(drawerEl, studyId);
        }
      });
    });

    const jsonFileInp = drawerEl.querySelector('#studio-import-json-file');
    if (jsonFileInp) {
      jsonFileInp.addEventListener('change', async () => {
        const file = jsonFileInp.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const imported = ctx.caseStudies.importJson(text);
          setStatus(`Imported ${imported.length} case studies.`, 'success');
          callbacks.onSwitchStudy?.(imported[0].id);
        } catch (err) {
          setStatus(err.message || 'Invalid JSON file.', 'error');
          render(drawerEl, studyId);
        }
      });
    }
  }

  return {
    render,
    setTab(tab) {
      activeTab = tab;
    }
  };
}
