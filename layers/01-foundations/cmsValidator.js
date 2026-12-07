/* [LAYER 01] Canonical CMS Schema Normalization, Validation, Diffing & Asset Reference Scanner */
export function createCmsValidator() {
  const BLOCK_CATALOG = [
    { type: 'paragraph', category: 'text', label: 'Paragraph', hint: 'Editorial prose block' },
    { type: 'subheading', category: 'text', label: 'Subheading + Copy', hint: 'Feature or chapter narrative' },
    { type: 'callout', category: 'text', label: 'Insight Callout', hint: 'Highlighted insight card' },
    { type: 'quote', category: 'text', label: 'Pull Quote', hint: 'User or research quote' },
    { type: 'bullet-list', category: 'text', label: 'Editorial List', hint: 'Numbered or bulleted takeaways' },
    { type: 'split-two-col', category: 'text', label: '2-Column Split', hint: 'Side-by-side comparison or takeaways' },
    { type: 'image-showcase', category: 'media', label: 'Image Showcase', hint: 'Full-width framed visual' },
    { type: 'media-grid', category: 'media', label: 'Media Gallery Grid', hint: '1-4 col screens + captions' },
    { type: 'carousel', category: 'media', label: 'Interactive Carousel', hint: 'Swipeable slides + device frames' },
    { type: 'attachments', category: 'media', label: 'Documents & Links', hint: 'Downloadable PDFs, decks, specs' },
    { type: 'metadata-grid', category: 'data', label: 'Metadata Grid', hint: 'Role, Timeline, Tooling, Scope' },
    { type: 'step-cards-grid', category: 'data', label: 'Step / Journey Cards', hint: 'Numbered 2-3 col cards' },
    { type: 'metrics-row', category: 'data', label: 'Impact Metrics', hint: 'KPI outcomes grid' },
    { type: 'table', category: 'data', label: 'Comparison Table', hint: 'Structured matrix with editable cells' }
  ];

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function toPosix(p) {
    return String(p || '').replace(/\\/g, '/').replace(/^\/+/, '');
  }

  function slugify(text, fallback = 'case-study') {
    const cleaned = String(text || fallback)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!cleaned || cleaned === '.' || cleaned === '..') {
      return `${fallback}-${Date.now().toString(36)}`;
    }
    return cleaned;
  }

  function uniqueId(base, existingIds) {
    const clean = slugify(base);
    let candidate = clean;
    let idx = 2;
    while (existingIds && existingIds.has(candidate)) {
      candidate = `${clean}-${idx++}`;
    }
    return candidate;
  }

  function computeHash(value) {
    const str = typeof value === 'string' ? value : JSON.stringify(value);
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function computeStudyContentHash(study) {
    if (!study || typeof study !== 'object') return computeHash('');
    const { updatedAt: _u, revision: _r, _partial: _p, _loaded: _l, ...rest } = study;
    return computeHash(rest);
  }

  function isSafeUrl(url) {
    if (!url || typeof url !== 'string') return true;
    const trimmed = url.trim();
    if (!trimmed) return true;
    if (/^(javascript|vbscript|data:text\/html)/i.test(trimmed)) return false;
    return true;
  }

  function createDefaultBlock(type = 'paragraph') {
    const uid = `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const defaultImg = 'images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg';
    switch (type) {
      case 'paragraph':
        return { id: uid, type: 'paragraph', text: 'Write your editorial narrative here. Focus on user context, design intent, and concrete decisions.' };
      case 'subheading':
        return { id: uid, type: 'subheading', title: 'Feature or Design Step Title', text: 'Describe how this flow solves the core problem with clarity and minimal cognitive friction.' };
      case 'metadata-grid':
        return {
          id: uid,
          type: 'metadata-grid',
          items: [
            { label: 'Role', values: ['Lead Product Designer'] },
            { label: 'Timeline', values: ['8 Weeks'] },
            { label: 'Team', values: ['Product Manager', '2 Engineers'] },
            { label: 'Skills', values: ['User Research', 'UI/UX', 'Prototyping'] }
          ]
        };
      case 'callout':
        return {
          id: uid,
          type: 'callout',
          eyebrow: 'Key Insight',
          title: 'Core Synthesis',
          text: 'Highlight the decisive research takeaway, architectural pivot, or engineering breakthrough here.'
        };
      case 'step-cards-grid':
        return {
          id: uid,
          type: 'step-cards-grid',
          columns: 3,
          cards: [
            { label: '[01] DISCOVER', title: 'Initial Friction', body: 'Users struggled to locate primary actions during time-critical tasks.' },
            { label: '[02] DEFINE', title: 'Mental Model Gap', body: 'Terminology mirrored backend schemas rather than user workflows.' },
            { label: '[03] DELIVER', title: 'Guided Clarity', body: 'Progressive disclosure reduced cognitive load across key journeys.' }
          ]
        };
      case 'media-grid':
        return {
          id: uid,
          type: 'media-grid',
          title: '',
          columns: 3,
          aspect: 'default',
          items: [
            { image: defaultImg, title: 'Insight 01', caption: 'Short editorial caption explaining what this artifact demonstrates.' },
            { image: 'images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg', title: 'Insight 02', caption: 'Short editorial caption explaining the interaction pattern.' },
            { image: 'images/cdn/69c76fe56a27450e9081c899_Work_3.jpg', title: 'Insight 03', caption: 'Short editorial caption comparing before and after states.' }
          ]
        };
      case 'carousel':
        return {
          id: uid,
          type: 'carousel',
          slides: [
            { image: defaultImg, title: 'Exploration 01', caption: 'Early wireflow validating the core user interaction.', frame: 'browser' },
            { image: 'images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg', title: 'Exploration 02', caption: 'Refined visual iteration tested with target users.', frame: 'phone' }
          ]
        };
      case 'image-showcase':
        return {
          id: uid,
          type: 'image-showcase',
          title: '',
          image: defaultImg,
          frame: 'browser',
          fit: 'cover',
          caption: 'Full-width product showcase visual with subtle editorial framing.'
        };
      case 'attachments':
        return {
          id: uid,
          type: 'attachments',
          title: 'Supporting Documents & Artifacts',
          items: [
            { title: 'Product Spec / Research Deck', url: '', kind: 'document', caption: 'Upload or link a PDF, Figma prototype, or research summary.' }
          ]
        };
      case 'bullet-list':
        return {
          id: uid,
          type: 'bullet-list',
          title: 'Key Objectives',
          style: 'numbered',
          items: [
            'Reduce multi-step workflow friction by 50%',
            'Establish reusable design tokens and accessible components',
            'Validate prototype with real target users before engineering handoff'
          ]
        };
      case 'metrics-row':
        return {
          id: uid,
          type: 'metrics-row',
          metrics: [
            { value: '+45%', label: 'Task Completion', context: 'Measured across usability benchmark cohort' },
            { value: '-60%', label: 'Time on Task', context: 'Faster end-to-end flow execution' },
            { value: '4.8 / 5', label: 'CSAT Score', context: 'Post-launch user satisfaction survey' }
          ]
        };
      case 'quote':
        return {
          id: uid,
          type: 'quote',
          quote: 'I finally felt confident finishing the whole workflow in under a minute without second-guessing any step.',
          attribution: 'Usability Study Participant'
        };
      case 'split-two-col':
        return {
          id: uid,
          type: 'split-two-col',
          left: { title: 'Key Takeaway 01', text: 'Visualizing solutions early aligned engineering and product stakeholders far faster than written specs alone.' },
          right: { title: 'Key Takeaway 02', text: 'Validating mental models through low-friction prototypes prevented costly mid-sprint rework.' }
        };
      case 'table':
        return {
          id: uid,
          type: 'table',
          title: 'Comparison Matrix',
          columns: ['Criteria', 'Current Baseline', 'Proposed V2'],
          rows: [
            ['Workflow Step', 'Observed behavior', 'Streamlined experience'],
            ['Outcome', 'Measured baseline', 'Target benchmark']
          ],
          caption: ''
        };
      default:
        return { id: uid, type: 'paragraph', text: 'Custom text block.' };
    }
  }

  function normalizeStudy(raw, fallbackStatus = 'published') {
    if (!raw || typeof raw !== 'object') return null;
    const copy = clone(raw);
    const id = slugify(copy.id || copy.title || 'case-study');
    copy.id = id;
    copy.title = String(copy.title || 'Untitled Case Study').trim();
    copy.subtitle = String(copy.subtitle ?? '').trim();
    copy.category = String(copy.category || 'Product Design • UX').trim();
    copy.fullCategory = String(copy.fullCategory || copy.category).trim();
    copy.client = String(copy.client ?? '').trim();
    copy.year = String(copy.year || String(new Date().getFullYear())).trim();
    copy.country = String(copy.country ?? '').trim();
    copy.role = String(copy.role || 'Product Designer').trim();
    copy.duration = String(copy.duration ?? '').trim();
    copy.status = copy.status === 'draft' ? 'draft' : (copy.status === 'published' ? 'published' : fallbackStatus);
    copy.updatedAt = copy.updatedAt || new Date().toISOString();
    copy.revision = Number.isFinite(Number(copy.revision)) ? Number(copy.revision) : 1;

    copy.card = {
      summary: copy.card?.summary ?? copy.subtitle ?? '',
      image: copy.card?.image ?? '',
      imageAlt: copy.card?.imageAlt ?? `${copy.title} Case Study Mockup`,
      urlBar: copy.card?.urlBar ?? `${id}.app`,
      roleLabel: copy.card?.roleLabel ?? copy.role,
      impactLabel: copy.card?.impactLabel ?? 'Impact',
      impactValue: copy.card?.impactValue ?? '',
      stack: Array.isArray(copy.card?.stack) ? copy.card.stack.filter(Boolean) : [],
      hudType: copy.card?.hudType ?? 'none',
      layout: copy.card?.layout === 'standard' || copy.card?.layout === 'reverse' ? copy.card.layout : 'auto',
      ...copy.card
    };
    if (copy.card.layout !== 'standard' && copy.card.layout !== 'reverse') {
      copy.card.layout = 'auto';
    }

    const defaultFrames = Array.isArray(copy.hero?.frames) && copy.hero.frames.length
      ? copy.hero.frames
      : [{ image: copy.card.image || '', caption: copy.title, deviceLabel: 'Preview' }];

    copy.hero = {
      layout: 'browser-frame',
      backdropImage: copy.hero?.backdropImage ?? copy.card.image ?? '',
      accentColor: '#A29C5D',
      urlBar: copy.hero?.urlBar ?? copy.card.urlBar ?? `${id}.app`,
      ctaLabel: copy.hero?.ctaLabel ?? '',
      ctaUrl: copy.hero?.ctaUrl ?? '#solution',
      ...copy.hero,
      frames: defaultFrames.map((f) => ({
        image: f?.image ?? '',
        caption: f?.caption ?? '',
        deviceLabel: f?.deviceLabel ?? ''
      }))
    };

    copy.attachments = Array.isArray(copy.attachments)
      ? copy.attachments.filter((a) => a && typeof a === 'object').map((a, idx) => ({
          id: a.id || `att-${idx}-${computeHash(a.url || a.title || idx)}`,
          title: String(a.title || a.filename || 'Attachment'),
          kind: a.kind || 'document',
          url: String(a.url || ''),
          assetId: a.assetId || '',
          caption: String(a.caption || ''),
          size: Number(a.size) || 0,
          mimeType: String(a.mimeType || '')
        }))
      : [];

    if (Array.isArray(copy.sections)) {
      copy.sections = copy.sections.map((sec, sIdx) => ({
        id: slugify(sec?.id || sec?.navLabel || `section-${sIdx + 1}`),
        navLabel: String(sec?.navLabel || sec?.eyebrow || `Section ${sIdx + 1}`),
        eyebrow: String(sec?.eyebrow ?? ''),
        heading: String(sec?.heading ?? ''),
        variant: sec?.variant === 'callout-band' ? 'callout-band' : 'default',
        blocks: Array.isArray(sec?.blocks)
          ? sec.blocks.filter((b) => b && b.type).map((b, bIdx) => ({
              ...b,
              id: b.id || `${id}-s${sIdx}-b${bIdx}`
            }))
          : []
      }));
    } else if (!copy._partial) {
      copy.sections = [];
    }

    return copy;
  }

  function extractStudySummary(study) {
    if (!study || typeof study !== 'object') return null;
    const { sections, attachments, _partial, _loaded, ...rest } = study;
    return {
      ...clone(rest),
      sectionCount: Array.isArray(sections) ? sections.length : (Number(study.sectionCount) || 0),
      attachmentCount: Array.isArray(attachments) ? attachments.length : (Number(study.attachmentCount) || 0),
      _partial: true
    };
  }

  function validateStudy(study, existingIds = null) {
    const errors = [];
    const warnings = [];
    if (!study || typeof study !== 'object') {
      return { valid: false, errors: [{ field: 'study', message: 'Case study object is missing.' }], warnings };
    }
    if (!String(study.title || '').trim()) {
      errors.push({ field: 'title', message: 'Project title is required.' });
    }
    if (!String(study.id || '').trim() || !/^[a-z0-9-]+$/.test(study.id)) {
      errors.push({ field: 'id', message: 'Slug ID must use lowercase letters, numbers, and hyphens only.' });
    }
    if (existingIds && existingIds.filter((x) => x === study.id).length > 1) {
      errors.push({ field: 'id', message: `Duplicate case study ID "${study.id}".` });
    }
    if (!study._partial) {
      if (!Array.isArray(study.sections) || study.sections.length === 0) {
        errors.push({ field: 'sections', message: 'At least one section/chapter is required.' });
      } else {
        const secIds = new Set();
        study.sections.forEach((sec, idx) => {
          if (!String(sec.navLabel || '').trim() && !String(sec.eyebrow || '').trim()) {
            warnings.push({ field: `sections[${idx}]`, message: `Section ${idx + 1} has no sidebar or eyebrow label.` });
          }
          if (secIds.has(sec.id)) {
            warnings.push({ field: `sections[${idx}].id`, message: `Duplicate section ID "${sec.id}".` });
          }
          secIds.add(sec.id);
        });
      }
    }
    if (!isSafeUrl(study.hero?.ctaUrl)) {
      errors.push({ field: 'hero.ctaUrl', message: 'CTA link contains an unsafe URL scheme.' });
    }
    for (const ref of extractAssetRefs(study)) {
      if (!isSafeUrl(ref.url)) {
        errors.push({ field: ref.location, message: `Unsafe asset URL in ${ref.location}.` });
      }
    }
    return { valid: errors.length === 0, errors, warnings };
  }

  function validateWorkspace(studies) {
    if (!Array.isArray(studies) || studies.length === 0) {
      return { valid: false, errors: [{ field: 'caseStudies', message: 'At least one case study is required.' }], warnings: [] };
    }
    const ids = studies.map((s) => s?.id).filter(Boolean);
    const allErrors = [];
    const allWarnings = [];
    studies.forEach((s) => {
      const res = validateStudy(s, ids);
      res.errors.forEach((e) => allErrors.push({ ...e, studyId: s?.id }));
      res.warnings.forEach((w) => allWarnings.push({ ...w, studyId: s?.id }));
    });
    return { valid: allErrors.length === 0, errors: allErrors, warnings: allWarnings };
  }

  function extractAssetRefs(study) {
    const refs = [];
    if (!study || typeof study !== 'object') return refs;
    const titlePrefix = study.title ? `${study.title} → ` : '';

    const addRef = (url, location, kind, setUrl) => {
      if (!url || typeof url !== 'string') return;
      const clean = url.trim();
      if (!clean) return;
      refs.push({ url: clean, location, kind, setUrl });
    };

    addRef(study.card?.image, `${titlePrefix}Portfolio Card → Thumbnail`, 'image', (cs, v) => {
      cs.card = cs.card || {};
      cs.card.image = v;
    });
    addRef(study.hero?.backdropImage, `${titlePrefix}Hero Banner → Backdrop`, 'image', (cs, v) => {
      cs.hero = cs.hero || {};
      cs.hero.backdropImage = v;
    });
    (study.hero?.frames || []).forEach((f, idx) => {
      addRef(f?.image, `${titlePrefix}Hero Banner → Frame ${idx + 1}`, 'image', (cs, v) => {
        if (cs.hero?.frames?.[idx]) cs.hero.frames[idx].image = v;
      });
    });
    (study.hero?.galleryImages || []).forEach((g, idx) => {
      addRef(g?.src || g?.image, `${titlePrefix}Hero Gallery → Image ${idx + 1}`, 'image', (cs, v) => {
        if (cs.hero?.galleryImages?.[idx]) {
          if ('src' in cs.hero.galleryImages[idx]) cs.hero.galleryImages[idx].src = v;
          else cs.hero.galleryImages[idx].image = v;
        }
      });
    });
    (study.attachments || []).forEach((att, idx) => {
      addRef(att?.url, `${titlePrefix}Documents → ${att?.title || `Attachment ${idx + 1}`}`, att?.kind || 'document', (cs, v) => {
        if (cs.attachments?.[idx]) cs.attachments[idx].url = v;
      });
    });

    (study.sections || []).forEach((sec, sIdx) => {
      const secLabel = sec.navLabel || `Section ${sIdx + 1}`;
      (sec.blocks || []).forEach((blk, bIdx) => {
        if (blk.type === 'image-showcase') {
          addRef(blk.image, `${titlePrefix}${secLabel} → Image Showcase #${bIdx + 1}`, 'image', (cs, v) => {
            if (cs.sections?.[sIdx]?.blocks?.[bIdx]) cs.sections[sIdx].blocks[bIdx].image = v;
          });
        } else if (blk.type === 'media-grid') {
          (blk.items || []).forEach((it, i) => {
            addRef(it?.image, `${titlePrefix}${secLabel} → Media Grid #${bIdx + 1} (${it?.title || `Card ${i + 1}`})`, 'image', (cs, v) => {
              if (cs.sections?.[sIdx]?.blocks?.[bIdx]?.items?.[i]) cs.sections[sIdx].blocks[bIdx].items[i].image = v;
            });
          });
        } else if (blk.type === 'carousel') {
          (blk.slides || []).forEach((sl, i) => {
            addRef(sl?.image, `${titlePrefix}${secLabel} → Carousel #${bIdx + 1} (Slide ${i + 1})`, 'image', (cs, v) => {
              if (cs.sections?.[sIdx]?.blocks?.[bIdx]?.slides?.[i]) cs.sections[sIdx].blocks[bIdx].slides[i].image = v;
            });
          });
        } else if (blk.type === 'attachments') {
          (blk.items || []).forEach((it, i) => {
            addRef(it?.url, `${titlePrefix}${secLabel} → Documents #${bIdx + 1} (${it?.title || `Doc ${i + 1}`})`, 'document', (cs, v) => {
              if (cs.sections?.[sIdx]?.blocks?.[bIdx]?.items?.[i]) cs.sections[sIdx].blocks[bIdx].items[i].url = v;
            });
          });
        } else {
          // Extensible support for custom module block media fields
          if (typeof blk.image === 'string') {
            addRef(blk.image, `${titlePrefix}${secLabel} → ${blk.type} #${bIdx + 1}`, 'image', (cs, v) => {
              if (cs.sections?.[sIdx]?.blocks?.[bIdx]) cs.sections[sIdx].blocks[bIdx].image = v;
            });
          }
          (blk.items || []).forEach((it, i) => {
            if (typeof it?.image === 'string') {
              addRef(it.image, `${titlePrefix}${secLabel} → ${blk.type} #${bIdx + 1} (Item ${i + 1})`, 'image', (cs, v) => {
                if (cs.sections?.[sIdx]?.blocks?.[bIdx]?.items?.[i]) cs.sections[sIdx].blocks[bIdx].items[i].image = v;
              });
            }
          });
        }
      });
    });

    return refs;
  }

  function summarizeChanges(prevStudy, nextStudy) {
    if (!prevStudy) return `Created "${nextStudy?.title || 'Case Study'}"`;
    if (!nextStudy) return `Removed "${prevStudy.title}"`;
    const parts = [];
    if (prevStudy.title !== nextStudy.title) parts.push('renamed title');
    if (computeHash(prevStudy.hero) !== computeHash(nextStudy.hero)) parts.push('updated hero');
    if (computeHash(prevStudy.card) !== computeHash(nextStudy.card)) parts.push('updated card');
    if (computeHash(prevStudy.attachments) !== computeHash(nextStudy.attachments)) parts.push('updated attachments');

    const prevSecs = prevStudy.sections || [];
    const nextSecs = nextStudy.sections || [];
    if (prevSecs.length !== nextSecs.length) {
      const diff = nextSecs.length - prevSecs.length;
      parts.push(diff > 0 ? `added ${diff} section${diff > 1 ? 's' : ''}` : `removed ${Math.abs(diff)} section${Math.abs(diff) > 1 ? 's' : ''}`);
    } else {
      const changedSecs = [];
      nextSecs.forEach((sec, idx) => {
        if (computeHash(sec) !== computeHash(prevSecs[idx])) {
          changedSecs.push(sec.navLabel || `Sec ${idx + 1}`);
        }
      });
      if (changedSecs.length > 0) {
        parts.push(`edited ${changedSecs.slice(0, 2).join(', ')}${changedSecs.length > 2 ? ` +${changedSecs.length - 2}` : ''}`);
      }
    }
    return parts.length ? parts.join(' • ') : 'Saved updates';
  }

  return {
    BLOCK_CATALOG,
    clone,
    toPosix,
    slugify,
    uniqueId,
    computeHash,
    computeStudyContentHash,
    isSafeUrl,
    createDefaultBlock,
    normalizeStudy,
    extractStudySummary,
    validateStudy,
    validateWorkspace,
    extractAssetRefs,
    summarizeChanges
  };
}
