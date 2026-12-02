/* [LAYER 01] Case Studies Data Store, Schema Factories & Persistent Customization Engine */
export function initCaseStudiesStore(ctx, seedPayload = { caseStudies: [] }) {
  const STORAGE_KEY = 'stacure-case-studies-v1';
  const defaultStudies = Array.isArray(seedPayload?.caseStudies) ? seedPayload.caseStudies : [];

  // Build Vite-hashed / DOM asset resolution index from static markup & registry
  const assetMap = new Map();
  function indexDomAssets() {
    const collect = (rawSrc) => {
      if (!rawSrc || rawSrc.startsWith('data:') || rawSrc.startsWith('http')) return;
      const clean = rawSrc.replace(/^\.\//, '');
      const filePart = clean.split('/').pop()?.replace(/-[a-zA-Z0-9_-]{8}(?=\.[a-z0-9]+$)/i, '');
      if (filePart) assetMap.set(filePart, rawSrc);
    };

    const tpl = document.getElementById('stacure-asset-registry');
    if (tpl && tpl.content) {
      tpl.content.querySelectorAll('img[data-asset-key]').forEach((img) => {
        const key = img.getAttribute('data-asset-key');
        const resolved = img.getAttribute('src');
        if (key && resolved) assetMap.set(key, resolved);
        collect(resolved);
      });
    }
    document.querySelectorAll('img[src]').forEach((img) => {
      collect(img.getAttribute('src'));
    });
  }
  indexDomAssets();

  function resolveAssetUrl(url) {
    if (!url || typeof url !== 'string') return '';
    if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    if (assetMap.has(url)) return assetMap.get(url);
    const filename = url.split('/').pop();
    if (filename && assetMap.has(filename)) return assetMap.get(filename);
    return url;
  }

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function slugify(text) {
    return String(text || 'case-study')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `case-${Date.now()}`;
  }

  function uniqueId(base, existingIds) {
    let candidate = slugify(base);
    let idx = 2;
    while (existingIds.has(candidate)) {
      candidate = `${slugify(base)}-${idx++}`;
    }
    return candidate;
  }

  function loadInitialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.caseStudies) && parsed.caseStudies.length > 0) {
          return parsed.caseStudies;
        }
      }
    } catch (err) {
      console.warn('[CaseStudiesStore] Failed to parse localStorage, using defaults.', err);
    }
    return clone(defaultStudies);
  }

  let studies = loadInitialState();
  let isCustomDirty = false;
  try {
    isCustomDirty = Boolean(localStorage.getItem(STORAGE_KEY));
  } catch (_) {}

  function persist(reason = 'update') {
    isCustomDirty = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: seedPayload?.version || '1.0.0',
        updatedAt: new Date().toISOString(),
        caseStudies: studies
      }));
    } catch (err) {
      console.error('[CaseStudiesStore] localStorage quota exceeded or blocked:', err);
    }
    ctx?.events?.emit('case-studies:change', { reason, caseStudies: getAll() });
  }

  function getAll() {
    return clone(studies);
  }

  function getById(id) {
    const found = studies.find((c) => c.id === id);
    return found ? clone(found) : null;
  }

  function getNext(id) {
    if (studies.length === 0) return null;
    const idx = studies.findIndex((c) => c.id === id);
    if (idx === -1) return clone(studies[0]);
    const nextIdx = (idx + 1) % studies.length;
    return clone(studies[nextIdx]);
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
          columns: 3,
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
          image: defaultImg,
          frame: 'browser',
          caption: 'Full-width product showcase visual with subtle editorial framing.'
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

  function buildTemplateStudy(preset = 'editorial', overrides = {}) {
    const existingIds = new Set(studies.map((c) => c.id));
    const title = overrides.title?.trim() || 'Untitled Case Study';
    const id = uniqueId(overrides.id || title, existingIds);
    const defaultImg = overrides.image || 'images/cdn/69c38392274fd9935823338b_Services_1.jpg';
    const year = overrides.year || String(new Date().getFullYear());
    const category = overrides.category || 'Product Design • UX';
    const role = overrides.role || 'Lead Product Designer';
    const impact = overrides.impact || 'Measurable Product Impact';

    const base = {
      id,
      title,
      subtitle: overrides.subtitle || 'End-to-end product design case study',
      category,
      fullCategory: overrides.fullCategory || category,
      client: overrides.client || 'Independent / Client Project',
      year,
      country: overrides.country || 'Global',
      role,
      duration: overrides.duration || '8 Weeks',
      card: {
        summary: overrides.summary || 'End-to-end digital product experience combining user research, structured information architecture, and polished interactive prototyping.',
        image: defaultImg,
        imageAlt: `${title} Case Study Mockup`,
        urlBar: `${id}.app/overview`,
        roleLabel: role,
        impactLabel: 'Outcome',
        impactValue: impact,
        stack: Array.isArray(overrides.stack) && overrides.stack.length ? overrides.stack : ['Product Design', 'UX Research', 'Design Systems'],
        hudType: 'none'
      },
      hero: {
        layout: preset === 'interaction' ? 'triple-mockup' : 'browser-frame',
        backdropImage: defaultImg,
        accentColor: '#e5c378',
        urlBar: `${id}.app/overview`,
        ctaLabel: 'View Prototype',
        ctaUrl: '#solution',
        frames: preset === 'interaction'
          ? [
              { image: defaultImg, caption: 'Capture Flow', deviceLabel: 'Step 01' },
              { image: 'images/cdn/69c38391264106c67f216d92_Services_2.jpg', caption: 'Core Experience', deviceLabel: 'Step 02' },
              { image: 'images/cdn/69c383913b738fa3d035a294_Services_3.jpg', caption: 'Refined Output', deviceLabel: 'Step 03' }
            ]
          : [{ image: defaultImg, caption: `${title} Product Showcase`, deviceLabel: 'Showcase' }]
      },
      sections: []
    };

    const tldrSection = {
      id: 'tldr',
      navLabel: 'TL;DR',
      eyebrow: 'TL;DR',
      heading: 'Overview',
      variant: 'default',
      blocks: [
        {
          id: `${id}-ov`,
          type: 'paragraph',
          text: overrides.summary || `${title} explores how thoughtful interaction design and systems thinking solve high-friction user workflows.`
        },
        {
          id: `${id}-meta`,
          type: 'metadata-grid',
          items: [
            { label: 'Role', values: [role] },
            { label: 'Timeline', values: [overrides.duration || '8 Weeks'] },
            { label: 'Client', values: [overrides.client || 'Confidential / Studio', overrides.country || 'Global'] },
            { label: 'Skills', values: Array.isArray(overrides.stack) && overrides.stack.length ? overrides.stack : ['User Research', 'UI/UX Design', 'Prototyping'] }
          ]
        }
      ]
    };

    if (preset === 'blank') {
      base.sections = [
        tldrSection,
        {
          id: 'problem',
          navLabel: 'Problem',
          eyebrow: 'The Problem',
          heading: 'Define the core problem statement here.',
          variant: 'default',
          blocks: [createDefaultBlock('paragraph')]
        }
      ];
    } else if (preset === 'interaction') {
      base.sections = [
        tldrSection,
        {
          id: 'problem',
          navLabel: 'Problem',
          eyebrow: 'The Problem',
          heading: 'Users capture ideas in scattered fragments — causing friction before momentum begins.',
          variant: 'callout-band',
          blocks: [
            { id: `${id}-prob`, type: 'paragraph', text: 'How might we design a lightweight, personal interaction that takes users from rough input to a refined draft effortlessly?' }
          ]
        },
        {
          id: 'research',
          navLabel: 'Research',
          eyebrow: 'Research',
          heading: 'Key insights from user interviews and workflow studies',
          variant: 'default',
          blocks: [createDefaultBlock('media-grid')]
        },
        {
          id: 'solution',
          navLabel: 'Solution',
          eyebrow: 'The Solution',
          heading: 'Guided end-to-end flow keeping creative control firmly with the user',
          variant: 'default',
          blocks: [createDefaultBlock('subheading'), createDefaultBlock('carousel')]
        },
        {
          id: 'learnings',
          navLabel: 'Learnings',
          eyebrow: 'Learnings',
          heading: 'Key Takeaways',
          variant: 'default',
          blocks: [createDefaultBlock('metrics-row'), createDefaultBlock('split-two-col')]
        }
      ];
    } else if (preset === 'systems') {
      base.sections = [
        tldrSection,
        {
          id: 'problem',
          navLabel: 'Problem',
          eyebrow: 'The Challenge',
          heading: 'Replacing fragmented enterprise tools with a unified, precision workflow.',
          variant: 'callout-band',
          blocks: [createDefaultBlock('bullet-list')]
        },
        {
          id: 'research',
          navLabel: 'Field Study',
          eyebrow: 'Research & Audit',
          heading: 'Mapping critical pain points across enterprise users',
          variant: 'default',
          blocks: [createDefaultBlock('step-cards-grid'), createDefaultBlock('callout')]
        },
        {
          id: 'architecture',
          navLabel: 'Architecture',
          eyebrow: 'System Architecture',
          heading: 'Scalable tokens, modular workflows, and instant feedback',
          variant: 'default',
          blocks: [createDefaultBlock('image-showcase'), createDefaultBlock('split-two-col')]
        },
        {
          id: 'impact',
          navLabel: 'Impact',
          eyebrow: 'Outcomes',
          heading: 'Verified business & user impact',
          variant: 'default',
          blocks: [createDefaultBlock('metrics-row')]
        }
      ];
    } else {
      // 'editorial' (Stitch benchmark)
      base.sections = [
        tldrSection,
        {
          id: 'problem',
          navLabel: 'Problem',
          eyebrow: 'The Problem',
          heading: 'Everyone has a workflow goal — but existing tools add overwhelming complexity.',
          variant: 'default',
          blocks: [
            { id: `${id}-prob`, type: 'paragraph', text: 'How can we empower everyday users to move from raw starting inputs to finished outcomes with confidence?' }
          ]
        },
        {
          id: 'research',
          navLabel: 'Research',
          eyebrow: 'Research',
          heading: 'Competitive landscape & user journey friction',
          variant: 'default',
          blocks: [createDefaultBlock('paragraph'), createDefaultBlock('callout'), createDefaultBlock('step-cards-grid')]
        },
        {
          id: 'ideation',
          navLabel: 'Ideation',
          eyebrow: 'Ideation',
          heading: 'Exploring and testing alternative product directions',
          variant: 'default',
          blocks: [createDefaultBlock('carousel')]
        },
        {
          id: 'solution',
          navLabel: 'Solution',
          eyebrow: 'The Solution',
          heading: 'An intuitive, guided experience built around user momentum',
          variant: 'default',
          blocks: [createDefaultBlock('subheading'), createDefaultBlock('image-showcase')]
        },
        {
          id: 'learnings',
          navLabel: 'Learnings',
          eyebrow: 'Learnings',
          heading: 'Key Takeaways & Impact',
          variant: 'default',
          blocks: [createDefaultBlock('metrics-row'), createDefaultBlock('split-two-col')]
        }
      ];
    }

    return base;
  }

  function createCaseStudy(preset = 'editorial', overrides = {}) {
    const newStudy = buildTemplateStudy(preset, overrides);
    studies.unshift(newStudy);
    persist('create-case-study');
    return clone(newStudy);
  }

  function updateCaseStudy(id, updater) {
    const idx = studies.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const current = clone(studies[idx]);
    const updated = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
    if (!updated.id) updated.id = current.id;
    studies[idx] = updated;
    persist('update-case-study');
    return clone(updated);
  }

  function duplicateCaseStudy(id) {
    const src = studies.find((c) => c.id === id);
    if (!src) return null;
    const existingIds = new Set(studies.map((c) => c.id));
    const copy = clone(src);
    copy.id = uniqueId(`${src.id}-copy`, existingIds);
    copy.title = `${src.title} (Copy)`;
    const idx = studies.findIndex((c) => c.id === id);
    studies.splice(idx + 1, 0, copy);
    persist('duplicate-case-study');
    return clone(copy);
  }

  function deleteCaseStudy(id) {
    if (studies.length <= 1) return false;
    const next = studies.filter((c) => c.id !== id);
    if (next.length === studies.length) return false;
    studies = next;
    persist('delete-case-study');
    return true;
  }

  function moveCaseStudy(id, delta) {
    const idx = studies.findIndex((c) => c.id === id);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= studies.length) return false;
    const [item] = studies.splice(idx, 1);
    studies.splice(target, 0, item);
    persist('reorder-case-studies');
    return true;
  }

  function addSection(caseId, sectionDraft = {}) {
    return updateCaseStudy(caseId, (cs) => {
      const existingSecIds = new Set((cs.sections || []).map((s) => s.id));
      const label = sectionDraft.navLabel || 'New Chapter';
      const secId = uniqueId(sectionDraft.id || label, existingSecIds);
      const sec = {
        id: secId,
        navLabel: label,
        eyebrow: sectionDraft.eyebrow || label.toUpperCase(),
        heading: sectionDraft.heading || 'New Section Heading',
        variant: sectionDraft.variant || 'default',
        blocks: Array.isArray(sectionDraft.blocks) ? sectionDraft.blocks : [createDefaultBlock('paragraph')]
      };
      cs.sections = [...(cs.sections || []), sec];
      return cs;
    });
  }

  function updateSection(caseId, secIndex, patch) {
    return updateCaseStudy(caseId, (cs) => {
      if (!cs.sections?.[secIndex]) return cs;
      cs.sections[secIndex] = { ...cs.sections[secIndex], ...patch };
      return cs;
    });
  }

  function removeSection(caseId, secIndex) {
    return updateCaseStudy(caseId, (cs) => {
      if (!cs.sections || cs.sections.length <= 1) return cs;
      cs.sections.splice(secIndex, 1);
      return cs;
    });
  }

  function moveSection(caseId, secIndex, delta) {
    return updateCaseStudy(caseId, (cs) => {
      const target = secIndex + delta;
      if (!cs.sections || target < 0 || target >= cs.sections.length) return cs;
      const [sec] = cs.sections.splice(secIndex, 1);
      cs.sections.splice(target, 0, sec);
      return cs;
    });
  }

  function addBlock(caseId, secIndex, blockType = 'paragraph', insertAt = null) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      if (!sec) return cs;
      const newBlock = createDefaultBlock(blockType);
      sec.blocks = Array.isArray(sec.blocks) ? sec.blocks : [];
      if (insertAt !== null && insertAt >= 0 && insertAt <= sec.blocks.length) {
        sec.blocks.splice(insertAt, 0, newBlock);
      } else {
        sec.blocks.push(newBlock);
      }
      return cs;
    });
  }

  function updateBlock(caseId, secIndex, blockIndex, patch) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      if (!sec?.blocks?.[blockIndex]) return cs;
      sec.blocks[blockIndex] = { ...sec.blocks[blockIndex], ...patch };
      return cs;
    });
  }

  function removeBlock(caseId, secIndex, blockIndex) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      if (!sec?.blocks) return cs;
      sec.blocks.splice(blockIndex, 1);
      return cs;
    });
  }

  function duplicateBlock(caseId, secIndex, blockIndex) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      if (!sec?.blocks?.[blockIndex]) return cs;
      const copy = clone(sec.blocks[blockIndex]);
      copy.id = `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      sec.blocks.splice(blockIndex + 1, 0, copy);
      return cs;
    });
  }

  function moveBlock(caseId, secIndex, blockIndex, delta) {
    return updateCaseStudy(caseId, (cs) => {
      const sec = cs.sections?.[secIndex];
      const target = blockIndex + delta;
      if (!sec?.blocks || target < 0 || target >= sec.blocks.length) return cs;
      const [blk] = sec.blocks.splice(blockIndex, 1);
      sec.blocks.splice(target, 0, blk);
      return cs;
    });
  }

  function exportJson() {
    return JSON.stringify({ version: seedPayload?.version || '1.0.0', caseStudies: studies }, null, 2);
  }

  function importJson(rawText) {
    const parsed = JSON.parse(rawText);
    const list = Array.isArray(parsed) ? parsed : parsed?.caseStudies;
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error('JSON must contain a non-empty "caseStudies" array.');
    }
    studies = list;
    persist('import-json');
    return getAll();
  }

  async function saveToProjectDisk() {
    try {
      const res = await fetch('/__api/case-studies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: exportJson()
      });
      if (!res.ok) return { savedToDisk: false };
      return await res.json();
    } catch (_) {
      return { savedToDisk: false };
    }
  }

  function resetToDefaults() {
    studies = clone(defaultStudies);
    isCustomDirty = false;
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    ctx?.events?.emit('case-studies:change', { reason: 'reset', caseStudies: getAll() });
    return getAll();
  }

  return {
    getAll,
    getById,
    getNext,
    resolveAssetUrl,
    createDefaultBlock,
    createCaseStudy,
    updateCaseStudy,
    duplicateCaseStudy,
    deleteCaseStudy,
    moveCaseStudy,
    addSection,
    updateSection,
    removeSection,
    moveSection,
    addBlock,
    updateBlock,
    removeBlock,
    duplicateBlock,
    moveBlock,
    exportJson,
    importJson,
    saveToProjectDisk,
    resetToDefaults,
    isCustomized: () => isCustomDirty
  };
}
