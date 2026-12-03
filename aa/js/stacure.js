/**
 * STACURE MODULAR ARCHITECTURE RUNTIME v4.0
 * Generated from portfolio.manifest.json — Layers & Isolated Section Controllers
 */

(function () {
  'use strict';

  /* =========================================================================
     LAYER 01: FOUNDATIONS (Registry, Theme, Web Audio, Cursor, Motion, Case Studies)
     ========================================================================= */
  const RegistryModule = (() => {
/* [LAYER 01] Modular Section Registry & Inter-Layer Event Bus */
function createPortfolioContext() {
  const registeredSections = new Map();
  const listeners = new Map();

  const events = {
    on(eventName, handler) {
      if (!listeners.has(eventName)) listeners.set(eventName, new Set());
      listeners.get(eventName).add(handler);
      return () => listeners.get(eventName)?.delete(handler);
    },
    emit(eventName, detail = {}) {
      listeners.get(eventName)?.forEach((fn) => {
        try { fn(detail); } catch (err) { console.error(`[Stacure Event Error: ${eventName}]`, err); }
      });
    }
  };

  return {
    events,
    registerSection(meta, element, cleanupFn = null) {
      registeredSections.set(meta.id, { ...meta, element, cleanup: cleanupFn });
    },
    getSections(layerId = null) {
      const list = Array.from(registeredSections.values());
      return layerId ? list.filter((s) => s.layerId === layerId) : list;
    },
    inspect() {
      return Array.from(registeredSections.values()).map(({ id, anchor, layerId, title, label }) => ({
        id, anchor, layerId, title, label
      }));
    }
  };
}
return { createPortfolioContext };
})();
  const ThemeModule = (() => {
/* [LAYER 01] Theme Engine (Archival Paper Light Default / Dark / System + Cross-Tab & OS Sync) */
function initThemeEngine(ctx) {
  const STORAGE_KEY = 'stacure-theme';
  const buttons = document.querySelectorAll('.theme-option-btn');
  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getSystemTheme() {
    return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
  }

  function getEffectiveTheme(pref) {
    if (pref === 'system') return getSystemTheme();
    return pref === 'dark' ? 'dark' : 'light';
  }

  function updateActiveButtons(pref) {
    buttons.forEach((btn) => {
      const val = btn.getAttribute('data-theme-val');
      const isMatch = val === pref;
      btn.setAttribute('aria-checked', isMatch ? 'true' : 'false');
      btn.classList.toggle('active', isMatch);
    });
  }

  function applyTheme(pref, animate = true) {
    const effective = getEffectiveTheme(pref);
    if (animate) document.documentElement.classList.add('theme-transitioning');

    document.documentElement.setAttribute('data-theme', effective);
    document.documentElement.setAttribute('data-theme-preference', pref);
    try { localStorage.setItem(STORAGE_KEY, pref); } catch (_) { }

    updateActiveButtons(pref);
    ctx?.events?.emit('theme:change', { preference: pref, theme: effective });

    if (animate) {
      setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 320);
    }
  }

  // Default to GenXell Archival Cream Paper ('light') unless user explicitly saved another preference
  let savedPref = 'light';
  try { savedPref = localStorage.getItem(STORAGE_KEY) || 'light'; } catch (_) { }
  applyTheme(savedPref, false);

  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      applyTheme(btn.getAttribute('data-theme-val'), true);
      ctx?.audio?.click();
    });

    btn.addEventListener('keydown', (e) => {
      let nextIndex = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        nextIndex = (idx + 1) % buttons.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        nextIndex = (idx - 1 + buttons.length) % buttons.length;
      }
      if (nextIndex !== null) {
        buttons[nextIndex].focus();
        applyTheme(buttons[nextIndex].getAttribute('data-theme-val'), true);
        ctx?.audio?.click();
      }
    });
  });

  if (mediaQuery) {
    mediaQuery.addEventListener('change', () => {
      let pref = 'light';
      try { pref = localStorage.getItem(STORAGE_KEY) || 'light'; } catch (_) { }
      if (pref === 'system') applyTheme('system', true);
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) applyTheme(e.newValue || 'light', true);
  });

  return { applyTheme, getEffectiveTheme };
}
return { initThemeEngine };
})();
  const AudioModule = (() => {
/* [LAYER 01] Zero-Latency Web Audio API Micro-Sound Synthesizer (Default OFF) */
function initSoundSystem() {
  let audioCtx = null;
  let isSoundEnabled = false;

  const toggleBtn = document.getElementById('sound-toggle');
  const labelSpan = document.getElementById('sound-toggle-label');

  function enableSound(playFeedback) {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    isSoundEnabled = true;
    if (toggleBtn) {
      toggleBtn.classList.add('is-active');
      toggleBtn.setAttribute('aria-pressed', 'true');
    }
    if (labelSpan) labelSpan.textContent = 'SOUND: ON';
    try { localStorage.setItem('stacure_sound_enabled', 'true'); } catch (_) {}
    if (playFeedback) click();
  }

  function disableSound() {
    isSoundEnabled = false;
    if (toggleBtn) {
      toggleBtn.classList.remove('is-active');
      toggleBtn.setAttribute('aria-pressed', 'false');
    }
    if (labelSpan) labelSpan.textContent = 'SOUND: OFF';
    try { localStorage.setItem('stacure_sound_enabled', 'false'); } catch (_) {}
  }

  function hover() {
    if (!isSoundEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(820, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(890, audioCtx.currentTime + 0.02);
      gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.025);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.025);
    } catch (_) {}
  }

  function click() {
    if (!isSoundEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.045);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.045);
    } catch (_) {}
  }

  function chime(ascending = true) {
    if (!isSoundEnabled || !audioCtx) return;
    try {
      const f1 = ascending ? 523.25 : 659.25;
      const f2 = ascending ? 659.25 : 523.25;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f1, audioCtx.currentTime);
      osc.frequency.setValueAtTime(f2, audioCtx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.16);
    } catch (_) {}
  }

  if (toggleBtn) {
    try {
      if (localStorage.getItem('stacure_sound_enabled') === 'true') enableSound(false);
    } catch (_) {}
    toggleBtn.addEventListener('click', () => (isSoundEnabled ? disableSound() : enableSound(true)));
  }

  return { hover, click, chime };
}
return { initSoundSystem };
})();
  const CursorModule = (() => {
/* [LAYER 01] Custom Follower Cursor & Context Awareness */
function initCustomCursor(audio) {
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
    return { rebind: () => {} };
  }

  const dot = document.createElement('div');
  dot.className = 'custom-cursor-dot';
  dot.setAttribute('data-layer-id', 'layer-04-overlays');
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  const follower = document.createElement('div');
  follower.className = 'custom-cursor-follower';
  follower.setAttribute('data-layer-id', 'layer-04-overlays');
  follower.setAttribute('aria-hidden', 'true');
  document.body.appendChild(follower);

  let mouseX = -100, mouseY = -100;
  let followerX = -100, followerY = -100;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  function renderFollower() {
    followerX += (mouseX - followerX) * 0.16;
    followerY += (mouseY - followerY) * 0.16;
    follower.style.transform = `translate(${followerX}px, ${followerY}px)`;
    requestAnimationFrame(renderFollower);
  }
  requestAnimationFrame(renderFollower);

  function bindCursorContext(scopeEl = document) {
    const elements = scopeEl.querySelectorAll('[data-cursor], a, button, .project-editorial-card');
    elements.forEach((el) => {
      if (el.dataset.cursorBound === '1') return;
      el.dataset.cursorBound = '1';

      el.addEventListener('mouseenter', () => {
        const customLabel = el.getAttribute('data-cursor');
        follower.classList.add('is-hover');
        if (customLabel) {
          follower.classList.add('has-label');
          follower.textContent = customLabel;
        }
        audio?.hover();
      });

      el.addEventListener('mouseleave', () => {
        follower.classList.remove('is-hover', 'has-label');
        follower.textContent = '';
      });
    });
  }

  bindCursorContext();
  window.rebindCursor = () => bindCursorContext(document);
  return { rebind: bindCursorContext };
}
return { initCustomCursor };
})();
  const MotionModule = (() => {
/* [LAYER 01] Global Motion Primitives: Scroll Progress, Reveals, Magnetic Pull & IST Clock */
function initGlobalMotion() {
  // 1. Reading Progress Bar
  const bar = document.getElementById('scroll-progress');
  if (bar) {
    window.addEventListener('scroll', () => {
      const scrollTotal = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollTotal > 0 ? (window.scrollY / scrollTotal) * 100 : 0;
      bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }, { passive: true });
  }

  // 2. Scroll Reveal Observer
  const reveals = document.querySelectorAll('.reveal-init');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((r) => r.classList.add('revealed'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((r) => observer.observe(r));
  }

  // 3. Magnetic Buttons
  if (
    !window.matchMedia('(hover: none) and (pointer: coarse)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 4. Real-Time Dynamic Local Time Clock (Asia/Kolkata IST)
  const clockElements = document.querySelectorAll('.live-local-time');
  if (clockElements.length > 0) {
    const updateTime = () => {
      const timeStr = new Date().toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      clockElements.forEach((el) => {
        el.textContent = `${timeStr} IST • Available for Work`;
      });
    };
    updateTime();
    setInterval(updateTime, 1000);
  }
}
return { initGlobalMotion };
})();
  const CaseStudiesStoreModule = (() => {
/* [LAYER 01] Case Studies Data Store, Schema Factories & Persistent Customization Engine */
function initCaseStudiesStore(ctx, seedPayload = { caseStudies: [] }) {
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
return { initCaseStudiesStore };
})();
  const CaseStudyStudioModule = (() => {
/* [LAYER 01] No-Code Case Study Customization Studio Controller */
function initCaseStudyStudio(ctx, callbacks = {}) {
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
return { initCaseStudyStudio };
})();
  const CASE_STUDIES_SEED = {
  "version": "1.0.0",
  "caseStudies": [
    {
      "id": "supergig",
      "title": "SuperGIG",
      "subtitle": "Designing Shift Integrity, Fair Pay & Multi-Role Trust in an Indian Gig Marketplace",
      "category": "Gig Marketplace • 3-Role Staffing",
      "fullCategory": "Mobile-First Shift & Event Staffing Marketplace (390px + 1280px Ops)",
      "client": "SuperGIG (Patel Web Solutions Ecosystem)",
      "year": "2026",
      "country": "India",
      "role": "UI/UX Product Designer",
      "duration": "390px Mobile + 1280px Ops",
      "card": {
        "summary": "Designing shift integrity, fair pay, and multi-role trust for an Indian short-term staffing marketplace across Job Seekers, Job Creators, and Operations Admins.",
        "image": "",
        "imageAlt": "SuperGIG presentation mockup slot",
        "mockupPlaceholder": true,
        "placeholderLabel": "SuperGIG presentation mockup",
        "placeholderNote": "Add a custom showcase mockup here (1740 × 960 px). Live screens, flows, and V2 explorations open inside the case study.",
        "urlBar": "supergig.in/case-study",
        "roleLabel": "UI/UX Product Designer",
        "impactLabel": "Ecosystem",
        "impactValue": "390px Mobile + 1280px Ops",
        "stack": [
          "Figma Systems",
          "FigJam Flows",
          "Interaction Design",
          "Usability Audit"
        ],
        "hudType": "none"
      },
      "hero": {
        "layout": "mockup-placeholder",
        "backdropImage": "",
        "placeholderTitle": "SuperGIG presentation mockup",
        "placeholderNote": "Space reserved for a custom presentation mockup. Add an asset in Customize Studio to display it here. All 10 chapters and 40 visuals appear below.",
        "slotDimensions": "1740 × 960 px (16:9)",
        "captureSummary": "10 chapters • 40 visuals below",
        "accentColor": "#7D39EB",
        "urlBar": "supergig.in/case-study",
        "ctaLabel": "Explore Core Screens",
        "ctaUrl": "#ui-designs",
        "frames": [
          {
            "image": "",
            "caption": "Reserved presentation mockup slot",
            "deviceLabel": "Mockup slot"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "1. Overview",
          "eyebrow": "01 / OVERVIEW",
          "heading": "Designing a more trusted way to find, manage, and work gig shifts",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-ov-p1",
              "type": "paragraph",
              "text": "SuperGIG is a mobile-first gig marketplace designed to connect job seekers with businesses and agencies hiring for short-term shifts across India. The platform brings discovery, eligibility checks, rate negotiation, worker coordination, and payment tracking into one connected experience. My focus was to create a seamless, role-adaptive experience for Seekers, Creators, and Operations Admins—making every shift easier to discover, manage, and complete with greater clarity and trust."
            },
            {
              "id": "sg-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "My Role",
                  "values": [
                    "UI/UX Product Designer",
                    "End-to-end Product Discovery & Information Architecture"
                  ]
                },
                {
                  "label": "Tooling",
                  "values": [
                    "Figma",
                    "Claude code .Antigravity CLI"
                  ]
                },
                {
                  "label": "Ecosystem",
                  "values": [
                    "Mobile web (390px)",
                    "Desktop ops (1280px+)"
                  ]
                },
                {
                  "label": "Core Scope",
                  "values": [
                    "Dual-mode Seeker <-> Creator",
                    "Eligibility lock, Work Bros, Rate Negotiate, Admin QA & payouts"
                  ]
                }
              ]
            },
            {
              "id": "sg-hero-roles",
              "type": "media-grid",
              "title": "Role home screens",
              "columns": 3,
              "aspect": "phone",
              "items": [
                {
                  "image": "images/supergig/hero-seeker-dashboard.png",
                  "title": "Job Seeker",
                  "caption": "Status counters, 40% profile prompt & matched shifts."
                },
                {
                  "image": "images/supergig/hero-creator-dashboard.png",
                  "title": "Job Creator",
                  "caption": "Active (5), pending (2), applicants (9) & hired (8)."
                },
                {
                  "image": "images/supergig/hero-admin-dashboard.png",
                  "title": "Operations Admin",
                  "caption": "Users (6), review queue (2), live jobs (5) & bids (9)."
                }
              ]
            }
          ]
        },
        {
          "id": "problem",
          "navLabel": "2. Problem & Strategy",
          "eyebrow": "02 / PROBLEM & UX STRATEGY",
          "heading": "Short-term shift staffing breaks across eligibility, pay trust, and screen density",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-prob-p",
              "type": "paragraph",
              "text": "Indian event staffing enforces 18+ age, gender splits, height brackets, dress codes, and multi-day IST windows. My strategy blocks impossible bids upfront and tailors density to each role."
            },
            {
              "id": "sg-prob-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "7.7M -> 23.5M",
                  "label": "India Gig Workforce",
                  "context": "2020–21 to 2029–30 growth (NITI Aayog, 2022)."
                },
                {
                  "value": "3 Core Gaps",
                  "label": "Staffing Friction",
                  "context": "Blind bids, opaque pay/KYC, and narrow desktop layout."
                },
                {
                  "value": "3 Roles",
                  "label": "UX Strategy",
                  "context": "Pre-gating, Work Bros, Rate Negotiate & adaptive width."
                }
              ]
            },
            {
              "id": "sg-prob-cards",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "GAP 01 -> PRE-GATING",
                  "title": "Prevent ineligible & double-booked bids",
                  "body": "Traditional boards let seekers apply despite age (<18), gender, height, or IST overlaps. Filtering ineligible and colliding shifts before Apply eliminates no-shows."
                },
                {
                  "label": "GAP 02 -> PAY & TRUST",
                  "title": "Fair pay negotiation & honest copy",
                  "body": "Workers distrust rigid day rates and vague verification, while agencies lack partial-shift pay or cancellation backfill. Work Bros, counter-offers, 24h rules & manual-KYC clarity close the gap."
                },
                {
                  "label": "GAP 03 -> ADAPTIVE DENSITY",
                  "title": "Match width to each user context",
                  "body": "Seekers browse on 390px commutes, while forcing 8-section Creator forms and Admin queues into a mobile shell stalls laptops. V2 separates mobile discovery from desktop split panes."
                }
              ]
            }
          ]
        },
        {
          "id": "users",
          "navLabel": "3. Users",
          "eyebrow": "03 / TARGET USERS",
          "heading": "Three hypothesis proto-personas grounded in role rules and agency scenarios",
          "variant": "callout-band",
          "blocks": [
            {
              "id": "sg-users-transparency",
              "type": "callout",
              "eyebrow": "Research Scope",
              "title": "Hypothesis proto-personas (no live interviews or telemetry yet)",
              "text": "Roles synthesize seeded scenarios and business rules pending post-launch sessions."
            },
            {
              "id": "sg-personas",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "JOB SEEKER • HYPOTHESIS",
                  "title": "Rohan Sharma (25, Mumbai)",
                  "body": "Scans ₹1,500–₹2,500/day weekend shifts on commute. Needs instant eligibility clarity, safety via Work Bros pairing, travel-rate negotiation & payout tracking."
                },
                {
                  "label": "JOB CREATOR • HYPOTHESIS",
                  "title": "Priya Patel (Patel Web Solutions)",
                  "body": "Hires co-ed crews on laptop/mobile and also works Seeker shifts. Needs quick gender splits, candidate checks, prorated partial pay & instant waitlist backfill."
                },
                {
                  "label": "OPERATIONS ADMIN • HYPOTHESIS",
                  "title": "Moderation Lead (1280px+)",
                  "body": "Trust reviewer inspecting pay rates, slot counts, shift rules & creator history side-by-side. Needs enforced rejection reasons and fast user suspension."
                }
              ]
            }
          ]
        },
        {
          "id": "discovery",
          "navLabel": "4. Audit & Market",
          "eyebrow": "04 / BENCHMARK & UX AUDIT",
          "heading": "Identifying the gaps in existing gig platforms and the experience SuperGIG could improve.",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-disc-p",
              "type": "paragraph",
              "text": "I benchmarked Awign, Taskmo (Quess), Urban Company, and Apna to understand how existing platforms approach gig discovery, workforce management, verification, and payments. I then audited SuperGIG's existing screens to identify usability, consistency, and responsive-design issues."
            },
            {
              "id": "sg-comp-sub",
              "type": "subheading",
              "title": "COMPETITIVE BENCHMARK",
              "text": "Understanding the market to identify opportunities for differentiation."
            },
            {
              "id": "sg-competitor-table",
              "type": "table",
              "columns": [
                "Platform",
                "What works well",
                "Identified gap",
                "Opportunity for SuperGIG"
              ],
              "rows": [
                [
                  "Awign & Taskmo",
                  "Enterprise task fulfilment and milestone-based payments",
                  "Limited flexibility in rate negotiation",
                  "Combine structured shift management with direct rate negotiation and IST conflict prevention"
                ],
                [
                  "Urban Company",
                  "Structured KYC, predictable payout cycles, and insurance",
                  "More involved, centre-based onboarding",
                  "Make verification transparent while keeping crew onboarding simple"
                ],
                [
                  "Apna",
                  "Fast OTP onboarding, regional reach, and easy job posting",
                  "Limited shift-level scheduling and conflict prevention",
                  "Introduce eligibility-based discovery, Work Bros, and shift coordination"
                ]
              ]
            },
            {
              "id": "sg-market-insight",
              "type": "callout",
              "eyebrow": "Key Market Insight",
              "text": "Existing platforms address individual parts of the gig-work journey. SuperGIG's opportunity was to connect shift discovery, worker eligibility, coordination, flexible pay discussions, and payment visibility in one experience."
            },
            {
              "id": "sg-audit-sub",
              "type": "subheading",
              "title": "PRODUCT & UX AUDIT",
              "text": "Five usability and consistency issues identified across existing Figma and product screens."
            },
            {
              "id": "sg-audit-table",
              "type": "table",
              "columns": [
                "Finding",
                "What I observed",
                "Design direction"
              ],
              "rows": [
                [
                  "Inconsistent Measurement Units",
                  "Job cards displayed height in feet (5.5FT–6.5FT), while the rules screen incorrectly displayed centimetres.",
                  "Standardize measurement units and validation copy across the experience."
                ],
                [
                  "Visual Token Inconsistency",
                  "Blue feed CTAs and bright mint badges deviated from the established brand palette.",
                  "Reinforce the Black, Electric Violet, and Acid Lime colour system."
                ],
                [
                  "Poor Mobile Readability",
                  "Badges and table headers used 8–11px text, while the mobile STATUS column was clipped.",
                  "Establish a 13px minimum text size and improve responsive layouts."
                ],
                [
                  "Inefficient Desktop Layouts",
                  "A narrow 430px layout left approximately 66% of desktop space unused. The job creation form also required one long, eight-section scroll.",
                  "Introduce a four-step publishing flow and desktop split-pane layouts."
                ],
                [
                  "Inconsistent Financial Data",
                  "The Payments screen displayed ₹30,000 across five paid gigs, while the Profile overview showed a static ₹24,500.",
                  "Connect financial summaries to a consistent payment data source."
                ]
              ]
            },
            {
              "id": "sg-audit-takeaway",
              "type": "callout",
              "eyebrow": "DESIGN TAKEAWAY",
              "text": "The audit revealed that improving SuperGIG wasn't just about visual polish. It required stronger consistency, clearer information hierarchy, responsive role-based layouts, and reliable financial communication."
            }
          ]
        },
        {
          "id": "ia",
          "navLabel": "5. IA & Flows",
          "eyebrow": "05 / ARCHITECTURE & FLOWS",
          "heading": "Role-segregated workspaces wired to marketplace rules",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-ia-img",
              "type": "image-showcase",
              "title": "Information Architecture & Role Switcher",
              "image": "images/supergig/ia-diagram.png",
              "frame": "none",
              "fit": "contain",
              "caption": "Guests verify via +91 OTP/Google into Seeker or Creator modes with header switching; new gigs require Admin approval before publishing."
            },
            {
              "id": "sg-ia-zones",
              "type": "step-cards-grid",
              "columns": 2,
              "cards": [
                {
                  "label": "ZONE 01 • ENTRY",
                  "title": "Public & Onboarding",
                  "body": "Landing -> Public Feed Preview -> +91 OTP / Google -> Role Picker -> Core Profile (18+ DOB, gender, height, city)."
                },
                {
                  "label": "ZONE 02 • SEEKER (4 TABS)",
                  "title": "Mobile Discovery & Payouts",
                  "body": "• Home: Counters, 40% prompt & picks\n• Browse: Search, category pills & matched feed\n• Applied: Submissions (pending/waitlisted) vs. Active/Completed/Payments\n• Profile: Weighted builder, KYC & role switch"
                },
                {
                  "label": "ZONE 03 • CREATOR (4 TABS)",
                  "title": "Hiring & Settlement",
                  "body": "• Dashboard: Active, pending, applicants & hired\n• Post Job: Publish or duplicate gigs\n• My Jobs: Candidate rosters & checkout\n• Profile: Company info & Seeker switcher"
                },
                {
                  "label": "ZONE 04 • ADMIN (3 TABS)",
                  "title": "Governance Suite",
                  "body": "• Stats: KPIs (Users, Pending, Live, Bids)\n• Queue: Pending, Reviewing, Approved, Rejected\n• Users: Search, KYC check, bans & global ledger"
                }
              ]
            },
            {
              "id": "sg-blueprint-table",
              "type": "table",
              "title": "Service Blueprint Across Roles",
              "columns": [
                "Stage",
                "Frontstage Flow",
                "System Rules"
              ],
              "rows": [
                [
                  "Onboarding",
                  "OTP/Google -> Role Picker -> Lean Profile",
                  "Supabase Auth phone lock, 18+ floor, dual-role state"
                ],
                [
                  "Publishing",
                  "Post Job (venues, IST times, gender splits/pay, <=3 tags) -> Queue",
                  "Pending hold until Admin approves or writes >= 5-char rejection"
                ],
                [
                  "Hiring",
                  "Eligible Feed, Work Bro toggle, Rate Negotiate, Roster Accept",
                  "Gender slot limits, height bounds & IST auto-withdraw on overlap"
                ],
                [
                  "Settlement",
                  "2-step withdraw, Seeker ledger, Creator checkout & Waitlist",
                  "24h cancel lock, slot-reopen alert, V2 proration & backfill"
                ]
              ]
            }
          ]
        },
        {
          "id": "wireframes",
          "navLabel": "6. Wireframes",
          "eyebrow": "06 / WIREFRAMES & PROTOTYPE",
          "heading": "Four structural explorations solving clutter, form fatigue, and drop-offs",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-wf-grid",
              "type": "media-grid",
              "title": "Wireframe Explorations (1–4)",
              "columns": 2,
              "aspect": "wide",
              "items": [
                {
                  "image": "images/supergig/wf-a-card-tags.png",
                  "title": "1 / Scannable Card & Eligibility Chip",
                  "caption": "Capped tags to 3 + overflow and added \"Showing shifts matching Male • 5.8ft\"."
                },
                {
                  "image": "images/supergig/wf-b-4step-wizard.png",
                  "title": "2 / 4-Step Creator Wizard",
                  "caption": "Chunked 8 sections into Role, IST Schedule, Gender Splits & Preview with draft recovery."
                },
                {
                  "image": "images/supergig/wf-c-admin-split.png",
                  "title": "3 / 1280px Desktop Split-Pane",
                  "caption": "360px queue rail beside an 800px inspector eliminates blank laptop margins."
                },
                {
                  "image": "images/supergig/wf-d-partial-backfill.png",
                  "title": "4 / Partial Pay & Waitlist Backfill",
                  "caption": "Adds hourly/half-day adjustments with reason plus 1-tap waitlist replacement."
                }
              ]
            },
            {
              "id": "sg-proto-showcase",
              "type": "image-showcase",
              "title": "Interactive Prototype: Prorated Settlement & Urgent Backfill",
              "image": "images/supergig/prototype-proration-backfill.png",
              "frame": "none",
              "fit": "contain",
              "caption": "Hour settlement presets (8/8 hrs ₹2,500, 6/8 hrs ₹1,875, 4/8 hrs ₹1,250, 0 hrs ₹0) paired with a 15-minute urgent replacement offer."
            }
          ]
        },
        {
          "id": "system",
          "navLabel": "7. UI & Copy",
          "eyebrow": "07 / DESIGN SYSTEM & COPY",
          "heading": "High-contrast tokens, 13px–16px type guardrails, and honest microcopy",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-sys-media",
              "type": "media-grid",
              "title": "Figma Variables & Mobile Typography Scale",
              "columns": 2,
              "aspect": "wide",
              "items": [
                {
                  "image": "images/supergig/design-system-colors.png",
                  "title": "Color Tokens",
                  "caption": "#000000 canvas + #333333 cards; #7D39EB/#B28BFF borders/tabs; #C6FF33/#D9FF66 strictly for primary CTAs & ₹ pay; #FFFFFF + 50–60% ink."
                },
                {
                  "image": "images/supergig/design-system-typography.png",
                  "title": "Type & Touch Floors",
                  "caption": "Plus Jakarta Sans (600–700) for titles, ₹ pay & CTAs; DM Sans (400–500) for metadata. Floors: 13px labels, 14px CTA, 15px body, 16px zoom-safe inputs."
                }
              ]
            },
            {
              "id": "sg-copy-cards",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "TONE • ENTRY",
                  "title": "Direct value positioning",
                  "body": "\"The Premium Gig Marketplace For India's Best Minds.\", \"Connect. Work. Earn.\" & \"Choose Your Journey\"."
                },
                {
                  "label": "TONE • GUIDANCE",
                  "title": "Context beside key actions",
                  "body": "\"Apply together to secure shifts side-by-side\" (Work Bros); counter-offers \"within 10–15% of original budget\"."
                },
                {
                  "label": "TONE • TRUST",
                  "title": "Plain manual boundaries",
                  "body": "\"Checks are carried out manually by the Supergig team\" (KYC) & brief rejection prompts."
                }
              ]
            }
          ]
        },
        {
          "id": "ui-designs",
          "navLabel": "8. Core Screens",
          "eyebrow": "08 / CORE UI SCREENS",
          "heading": "Figma Auto Layout flows across 390×844 mobile and 1280×800 desktop",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-ui-group-a",
              "type": "media-grid",
              "title": "Guest Entry, +91 OTP & Role Onboarding (01–04)",
              "columns": 4,
              "aspect": "phone",
              "items": [
                {
                  "image": "images/supergig/ui-01-landing.png",
                  "title": "01 / Landing",
                  "caption": "Hire / Find Work CTA & 3 value tiles."
                },
                {
                  "image": "images/supergig/ui-02-public-feed.png",
                  "title": "02 / Public Feed",
                  "caption": "Guest shift cards before sign-in."
                },
                {
                  "image": "images/supergig/ui-03-signin.png",
                  "title": "03 / +91 OTP & Google",
                  "caption": "Phone OTP, Google & test roles."
                },
                {
                  "image": "images/supergig/ui-04-role-picker.png",
                  "title": "04 / Role Onboarding",
                  "caption": "Split Seeker vs. Creator entry."
                }
              ]
            },
            {
              "id": "sg-ui-group-b",
              "type": "media-grid",
              "title": "Seeker Profile, Matched Feeds, Negotiation & Payouts (05–10)",
              "columns": 3,
              "aspect": "phone",
              "items": [
                {
                  "image": "images/supergig/ui-05-core-profile.png",
                  "title": "05 / Core Profile",
                  "caption": "Verified phone, 18+ DOB, gender, height & city."
                },
                {
                  "image": "images/supergig/ui-06-male-feed.png",
                  "title": "06 / Male Feed",
                  "caption": "Eligibility filter, Work Bros & 0/10 SLOTS counter."
                },
                {
                  "image": "images/supergig/ui-07-female-feed.png",
                  "title": "07 / Female Feed",
                  "caption": "Surfaces 3 female-eligible hospitality shifts."
                },
                {
                  "image": "images/supergig/ui-08-gig-detail.png",
                  "title": "08 / Gig Detail",
                  "caption": "Itinerary, dress code, 24h rules & sticky pay bar."
                },
                {
                  "image": "images/supergig/ui-09-rate-negotiate.png",
                  "title": "09 / Rate Negotiation",
                  "caption": "Bottom sheet with 10–15% offer tip."
                },
                {
                  "image": "images/supergig/ui-10-seeker-payouts.png",
                  "title": "10 / Seeker Payments",
                  "caption": "₹30,000 Confirmed Paid across 5 gigs."
                }
              ]
            },
            {
              "id": "sg-ui-group-c",
              "type": "media-grid",
              "title": "Creator Dashboard, Authoring & Roster (11–14)",
              "columns": 4,
              "aspect": "phone",
              "items": [
                {
                  "image": "images/supergig/ui-11-creator-dashboard.png",
                  "title": "11 / Creator Home",
                  "caption": "Pipeline KPIs & review history."
                },
                {
                  "image": "images/supergig/ui-12-creator-jobs.png",
                  "title": "12 / My Jobs",
                  "caption": "Active, Completed & Payments tabs."
                },
                {
                  "image": "images/supergig/ui-13-creator-post-job.png",
                  "title": "13 / Post Opportunity",
                  "caption": "Multi-section builder & tag chips."
                },
                {
                  "image": "images/supergig/ui-14-creator-candidates.png",
                  "title": "14 / Roster",
                  "caption": "HIRED crew, bids, phones & slot release."
                }
              ]
            },
            {
              "id": "sg-ui-group-d",
              "type": "media-grid",
              "title": "Admin Queue, Rejection & Governance (15–18)",
              "columns": 4,
              "aspect": "phone",
              "items": [
                {
                  "image": "images/supergig/ui-15-admin-queue.png",
                  "title": "15 / Review Queue",
                  "caption": "4-tab queue with Approve / Reject."
                },
                {
                  "image": "images/supergig/ui-16-admin-reject.png",
                  "title": "16 / Reject Modal",
                  "caption": "Mandatory written reason to Creator."
                },
                {
                  "image": "images/supergig/ui-17-admin-users.png",
                  "title": "17 / User Bans",
                  "caption": "Role badges with Suspend / Ban actions."
                },
                {
                  "image": "images/supergig/ui-18-admin-ledger.png",
                  "title": "18 / Global Bids",
                  "caption": "Ledger across all 9 submitted bids."
                }
              ]
            }
          ]
        },
        {
          "id": "decisions",
          "navLabel": "9. Decisions & Edge Cases",
          "eyebrow": "09 / DECISIONS, EDGE CASES & TECH",
          "heading": "Key UX trade-offs, failure recovery, and engineering constraints",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-dec-compare",
              "type": "media-grid",
              "title": "Before vs. After: Audited MVP UI vs. Proposed V2",
              "columns": 2,
              "aspect": "wide",
              "items": [
                {
                  "image": "images/supergig/decision-before-live.png",
                  "title": "Before: Audited live UI",
                  "caption": "5.5cm bug, hidden filter logic, <13px tags, blue CTA drift, ₹24,500 mismatch & 430px desktop shell."
                },
                {
                  "image": "images/supergig/decision-after-v2.png",
                  "title": "After: Proposed V2 spec",
                  "caption": "5.5FT fixed, \"Matched for Male • 5.8FT\" chip, 13px floor, Acid Lime CTA, ₹30,000 sync & 1200px split panes."
                }
              ]
            },
            {
              "id": "sg-dec-list",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "DECISION 01 • SWITCHER",
                  "title": "Header toggle over separate apps",
                  "body": "Lets agency founders hire and take shifts under one account without managing two logins."
                },
                {
                  "label": "DECISION 02 • ONBOARDING",
                  "title": "4-field gate + 40% prompt",
                  "body": "18+ DOB, gender, height & city unlock the feed quickly; full bio and skills come afterward."
                },
                {
                  "label": "DECISION 03 • SCREENING",
                  "title": "Pre-apply IST & rule locks",
                  "body": "Blocking bad fits upfront cuts creator noise—paired with fixing 5.5cm -> FT and filter chips."
                },
                {
                  "label": "DECISION 04 • TRUST",
                  "title": "2-step cancel & honest labels",
                  "body": ">24h inline withdrawal and clear manual-KYC / simulated-checkout labels protect user trust."
                },
                {
                  "label": "DECISION 05 • RESPONSIVE",
                  "title": "390px seeker vs. 1200px ops",
                  "body": "Keeps mobile thumb reach for workers while ending table clipping and blank margins on laptop."
                },
                {
                  "label": "EDGE & GOVERNANCE",
                  "title": "Collisions, waitlists & bans",
                  "body": "• IST collision auto-withdraws bids\n• Full pools flip CTA to Waitlist\n• V2 adds partial pay & 1-tap backfill\n• Ban locks out; Suspend stays read-only"
                }
              ]
            },
            {
              "id": "sg-resp-grid",
              "type": "media-grid",
              "title": "Desktop Ops Framing (1280×800)",
              "columns": 2,
              "aspect": "wide",
              "items": [
                {
                  "image": "images/supergig/responsive-desktop-admin.png",
                  "title": "Admin on 1280×800",
                  "caption": "Centered 430px column wastes ~66% width, motivating Exploration 3."
                },
                {
                  "image": "images/supergig/responsive-desktop-landing.png",
                  "title": "Landing on 1280×800",
                  "caption": "Keeps pinch-zoom and 16px touch inputs intact."
                }
              ]
            },
            {
              "id": "sg-edge-screens",
              "type": "media-grid",
              "title": "Captured Edge, Empty & Recovery Screens",
              "columns": 3,
              "aspect": "phone",
              "items": [
                {
                  "image": "images/supergig/edge-04-copy-bug.png",
                  "title": "04 / Rules & 5.5cm Bug",
                  "caption": "14-day & cancel terms; \"5.5cm\" bug & mint CTA."
                },
                {
                  "image": "images/supergig/edge-05-404.png",
                  "title": "05 / 404 Recovery",
                  "caption": "\"This page isn't here\" routes back to open gigs."
                },
                {
                  "image": "images/supergig/edge-13-empty-submissions.png",
                  "title": "13 / Empty Submissions",
                  "caption": "\"No Pending Submissions\" guides to Browse."
                },
                {
                  "image": "images/supergig/edge-15-profile-43.png",
                  "title": "15 / 43% Profile Alert",
                  "caption": "Flags missing Bio, Skills, Locations & Experience."
                },
                {
                  "image": "images/supergig/edge-16-kyc-boundary.png",
                  "title": "16 / Manual KYC",
                  "caption": "Aadhaar (12 digits), PAN & <=5MB marked manual."
                },
                {
                  "image": "images/supergig/edge-22-empty-ledger.png",
                  "title": "22 / Empty Ledger",
                  "caption": "Confirms all completed gigs are paid out."
                }
              ]
            },
            {
              "id": "sg-tech-callout",
              "type": "callout",
              "eyebrow": "Supporting Tech Context",
              "title": "Platform constraints shaping the UI (Next.js & Supabase)",
              "text": "• Auth & Concurrency: Next.js + Supabase Auth (read-only verified phones via +91 OTP/Google) and RLS with atomic locks for Work Bros (2 slots; up to 6 on 20+ slot gigs).\n• IST & Alerts: Schedules normalize to UTC+5:30 IST and sync in-app updates with email/WhatsApp triggers; audit flagged clickable card divs (a11y) and static profile totals needing live ledger binding."
            }
          ]
        },
        {
          "id": "outcomes",
          "navLabel": "10. Outcomes",
          "eyebrow": "10 / OUTCOMES & NEXT PLAN",
          "heading": "Verified design deliverables separated from unvalidated targets",
          "variant": "default",
          "blocks": [
            {
              "id": "sg-truth-callout",
              "type": "callout",
              "eyebrow": "Evidence Discipline",
              "title": "Pre-launch baseline: deliverables vs. hypotheses",
              "text": "No live analytics or user testing ran yet, separating shipped design specs from V2 targets."
            },
            {
              "id": "sg-outcome-split",
              "type": "split-two-col",
              "left": {
                "title": "Verified Deliverables",
                "text": "• 3-Role Figma System: Complete Guest, Seeker, Creator & Admin flows with Work Bros, Rate Negotiate, Moderation & Payouts.\n• Token & Accessibility Spec: Enforced #000000 / #7D39EB / #C6FF33 hierarchy, Plus Jakarta + DM Sans & 16px touch inputs.\n• Pre-Scale Audit Fixes: Pinpointed 5.5cm->5.5FT copy bug, blue/mint drift, <13px badges, clipped headers & desktop split panes."
              },
              "right": {
                "title": "V2 Hypotheses & Validation Plan",
                "text": "• Expected Impact: Cut Creator form drop-off via the 4-step wizard and speed Admin triage via 1200px split panes while enforcing >= 5-char rejections.\n• Next Usability Study: Run 5 think-aloud sessions (3 mobile Seekers on Work Bros/IST/Negotiate; 2 Creators on 4-step builder & proration) + 3 desktop Admin trials."
              }
            },
            {
              "id": "sg-closing-quote",
              "type": "quote",
              "quote": "Complete 3-role Figma system, strict token hierarchy, and candid UX audit grounded in the SuperGIG MVP—ready for lean Seeker, Creator, and Admin testing.",
              "attribution": "Abey Paul, UI/UX Product Designer"
            }
          ]
        }
      ]
    },
    {
      "id": "wowra-ring",
      "title": "Wowra Ring",
      "subtitle": "Biometric wearable companion app turning raw PPG telemetry into daily readiness",
      "category": "HealthTech • Wearable IoT",
      "fullCategory": "Wearable IoT HealthTech & Mobile App",
      "client": "Wowra Technologies Ltd.",
      "year": "2026",
      "country": "Canada",
      "role": "Senior Product Designer & Interaction Specialist",
      "duration": "5 Months (2026)",
      "card": {
        "summary": "Smart wearable biometric companion application translating raw PPG sensor data into intuitive daily Sleep, Recovery, and Readiness metrics for iOS and Android.",
        "image": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
        "imageAlt": "Wowra Ring Biometric Companion Mobile App",
        "urlBar": "wowraring.health/companion",
        "roleLabel": "Senior Interaction Designer",
        "impactLabel": "Retention",
        "impactValue": "94% 30-Day Cohort",
        "stack": [
          "Mobile UI/UX",
          "Biometric Telemetry",
          "Haptic Patterns",
          "Design Systems"
        ],
        "hudType": "ring-biometrics"
      },
      "hero": {
        "layout": "triple-mockup",
        "backdropImage": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
        "accentColor": "#e5c378",
        "urlBar": "wowraring.health/companion",
        "ctaLabel": "Explore Companion UX",
        "ctaUrl": "#solution",
        "frames": [
          {
            "image": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
            "caption": "Sleep Architecture",
            "deviceLabel": "Sleep"
          },
          {
            "image": "images/cdn/69c38391264106c67f216d92_Services_2.jpg",
            "caption": "Circadian Readiness",
            "deviceLabel": "Readiness"
          },
          {
            "image": "images/cdn/69bd734798c067ce7bccf667_Expertise_Img_5.jpg",
            "caption": "Metabolic Recovery",
            "deviceLabel": "Recovery"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "TL;DR",
          "eyebrow": "TL;DR",
          "heading": "Overview",
          "variant": "default",
          "blocks": [
            {
              "id": "wr-ov-p",
              "type": "paragraph",
              "text": "Wowra Ring is an ultra-lightweight smart titanium ring tracking continuous body telemetry: heart-rate variability (HRV), peripheral blood oxygen, skin temperature, and sleep stages for performance athletes, health-conscious professionals, and biohackers."
            },
            {
              "id": "wr-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "Role",
                  "values": [
                    "Senior Product Designer",
                    "Interaction Specialist"
                  ]
                },
                {
                  "label": "Timeline",
                  "values": [
                    "5 Months (2026)"
                  ]
                },
                {
                  "label": "Client",
                  "values": [
                    "Wowra Technologies Ltd.",
                    "Canada"
                  ]
                },
                {
                  "label": "Skills",
                  "values": [
                    "Mobile UI/UX",
                    "iOS & Android",
                    "Biometric Data Viz",
                    "Micro-interactions"
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "problem",
          "navLabel": "Problem",
          "eyebrow": "The Problem",
          "heading": "Traditional wearable health apps bombard users with raw scientific charts and unstructured graphs — causing anxiety and premature abandonment.",
          "variant": "callout-band",
          "blocks": [
            {
              "id": "wr-prob-p",
              "type": "paragraph",
              "text": "How can we translate continuous raw PPG sensor streams into calm, actionable daily guidance that builds trust and achieves over 75% 30-day retention?"
            }
          ]
        },
        {
          "id": "research",
          "navLabel": "Research",
          "eyebrow": "Research",
          "heading": "Card-sorting with 30 wearable users across Apple Watch, Oura, and Whoop cohorts",
          "variant": "default",
          "blocks": [
            {
              "id": "wr-res-grid",
              "type": "media-grid",
              "columns": 3,
              "items": [
                {
                  "image": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
                  "title": "Sensor Log Overload",
                  "caption": "Users struggled to interpret raw millisecond HRV fluctuations without morning context."
                },
                {
                  "image": "images/cdn/69c38391264106c67f216d92_Services_2.jpg",
                  "title": "Actionable Guidance Gap",
                  "caption": "Numbers alone lacked behavioral next steps tailored to recovery readiness."
                },
                {
                  "image": "images/cdn/69bd734798c067ce7bccf667_Expertise_Img_5.jpg",
                  "title": "Bluetooth Pairing Friction",
                  "caption": "Clunky firmware and ring-sizing setup created early drop-off within the first 48 hours."
                }
              ]
            },
            {
              "id": "wr-obj",
              "type": "bullet-list",
              "title": "Design & Product Objectives",
              "style": "numbered",
              "items": [
                "Translate raw PPG biometric data into 3 daily actionable holistic scores: Sleep, Recovery, and Readiness",
                "Design an ultra-smooth iOS and Android companion app with dynamic haptic feedback",
                "Increase 30-day user retention above industry average (target > 75%)"
              ]
            }
          ]
        },
        {
          "id": "solution",
          "navLabel": "Solution",
          "eyebrow": "The Solution",
          "heading": "Three holistic daily scores wrapped in a circadian-adaptive companion experience",
          "variant": "default",
          "blocks": [
            {
              "id": "wr-sol-sub1",
              "type": "subheading",
              "title": "Streamlined 3-Tab Architecture & Circadian Palette",
              "text": "We reduced navigation complexity to three focused destinations — Daily Dashboard -> Trends & Biomarkers -> Profile & Device Status — supported by circadian color palettes shifting smoothly from morning gold to twilight indigo."
            },
            {
              "id": "wr-sol-carousel",
              "type": "carousel",
              "slides": [
                {
                  "image": "images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg",
                  "title": "Interactive Sleep Hypnogram",
                  "caption": "Tap-to-inspect REM, Deep, and Light sleep architecture with tactile haptic ticks on mobile.",
                  "frame": "phone"
                },
                {
                  "image": "images/cdn/69c38391264106c67f216d92_Services_2.jpg",
                  "title": "Readiness & Recovery Guidance",
                  "caption": "Plain-language morning briefings turning HRV & skin temperature deltas into daily pacing advice.",
                  "frame": "phone"
                }
              ]
            },
            {
              "id": "wr-challenge-callout",
              "type": "callout",
              "eyebrow": "Interaction Breakthrough",
              "title": "Making Complex Sleep Stages Tactile on Small Screens",
              "text": "Challenge: Communicating REM, Deep, and Light sleep architecture intuitively on compact smartphone displays. Solution: Created interactive hypnogram bar charts with precision tap-to-inspect gestures and subtle haptic alignment feedback."
            }
          ]
        },
        {
          "id": "learnings",
          "navLabel": "Learnings",
          "eyebrow": "Outcomes & Learnings",
          "heading": "94% 30-day retention and pre-orders sold out in 72 hours",
          "variant": "default",
          "blocks": [
            {
              "id": "wr-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "94%",
                  "label": "30-Day Retention",
                  "context": "Active cohort engagement surpassing 75% goal"
                },
                {
                  "value": "4.9 / 5",
                  "label": "App Store Rating",
                  "context": "Launch rating across iOS and Android releases"
                },
                {
                  "value": "72 hrs",
                  "label": "Pre-Order Sellout",
                  "context": "Initial hardware batch sold out across Canada & US"
                }
              ]
            },
            {
              "id": "wr-takeaways",
              "type": "split-two-col",
              "left": {
                "title": "Calm Telemetry Wins Trust",
                "text": "Replacing diagnostic anxiety with three intuitive readiness anchors kept daily habit loops effortless for athletes and everyday professionals alike."
              },
              "right": {
                "title": "Native Guidelines & Haptics",
                "text": "Pairing custom biometric visualizations with platform-native iOS/Android haptics elevated perceived hardware craftsmanship."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "realistic-green",
      "title": "Realistic Green",
      "subtitle": "Gamified climate-tech and ESG curriculum portal for universities and enterprises",
      "category": "EdTech • Enterprise LMS",
      "fullCategory": "Interactive Enterprise LMS & Knowledge Platform",
      "client": "Realistic Green Education Group",
      "year": "2026",
      "country": "USA",
      "role": "Product Designer & Design Strategist",
      "duration": "3.5 Months (2026)",
      "card": {
        "summary": "Gamified enterprise climate technology and environmental engineering curriculum portal built for universities and corporate ESG compliance teams.",
        "image": "images/cdn/69c76fe56a27450e9081c899_Work_3.jpg",
        "imageAlt": "Realistic Green Enterprise LMS Platform Mockup",
        "urlBar": "realisticgreen.edu/curriculum",
        "roleLabel": "Product Designer & Strategist",
        "impactLabel": "Completion",
        "impactValue": "3.4x Module Finish Rate",
        "stack": [
          "Enterprise UX",
          "Gamification Engine",
          "Component Matrix",
          "Accessibility AA"
        ],
        "hudType": "none"
      },
      "hero": {
        "layout": "browser-frame",
        "backdropImage": "images/cdn/69c76fe56a27450e9081c899_Work_3.jpg",
        "accentColor": "#22c55e",
        "urlBar": "realisticgreen.edu/curriculum",
        "ctaLabel": "View Curriculum System",
        "ctaUrl": "#system",
        "frames": [
          {
            "image": "images/cdn/69c76fe56a27450e9081c899_Work_3.jpg",
            "caption": "Unified Course & Sandbox Lab Portal",
            "deviceLabel": "LMS Web App"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "TL;DR",
          "eyebrow": "TL;DR",
          "heading": "Overview",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-ov-p",
              "type": "paragraph",
              "text": "Realistic Green is an enterprise education portal delivering interactive climate technology, ESG compliance, and environmental engineering courses for university engineering students, corporate sustainability officers, and academic faculty."
            },
            {
              "id": "rg-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "Role",
                  "values": [
                    "Product Designer",
                    "Design Strategist"
                  ]
                },
                {
                  "label": "Timeline",
                  "values": [
                    "3.5 Months (2026)"
                  ]
                },
                {
                  "label": "Client",
                  "values": [
                    "Realistic Green Education Group",
                    "USA"
                  ]
                },
                {
                  "label": "Skills",
                  "values": [
                    "Enterprise UX",
                    "Gamification Mechanics",
                    "Responsive Web",
                    "Design Systems"
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "challenge",
          "navLabel": "Challenge",
          "eyebrow": "The Problem",
          "heading": "Corporate compliance and university LMS platforms suffer from 80%+ dropout rates and passive lecture fatigue.",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-quote",
              "type": "quote",
              "quote": "Students watched hours of static sustainability videos without ever testing real-world emissions or supply-chain models — and educators were stuck grading across disconnected tools.",
              "attribution": "Synthesis from 40 university educator journey mapping sessions"
            },
            {
              "id": "rg-obj",
              "type": "bullet-list",
              "title": "Core Project Objectives",
              "style": "numbered",
              "items": [
                "Transform passive video lectures into interactive sandbox learning simulations",
                "Provide educators with real-time student engagement analytics and automated feedback modules",
                "Create a responsive web platform that performs smoothly even in low-bandwidth university environments"
              ]
            }
          ]
        },
        {
          "id": "discovery",
          "navLabel": "Discovery",
          "eyebrow": "Research",
          "heading": "Auditing Canvas, Coursera, and Blackboard alongside 40 academic faculty",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-pain-cards",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "[1] WORKFLOW",
                  "title": "Disjointed Submissions",
                  "body": "Assignment uploads, rubrics, and educator comments lived in separate tabs, stalling feedback loops."
                },
                {
                  "label": "[2] PEDAGOGY",
                  "title": "Zero Applied Sandboxes",
                  "body": "Lack of real-world problem-solving exercises left ESG compliance trainees disengaged."
                },
                {
                  "label": "[3] ACCESSIBILITY",
                  "title": "Broken Mobile Views",
                  "body": "Non-responsive layouts prevented students on campus transit or low-bandwidth networks from studying."
                }
              ]
            }
          ]
        },
        {
          "id": "system",
          "navLabel": "System & UX",
          "eyebrow": "Architecture & System",
          "heading": "Unified Course Dashboard -> Sandbox Lab -> Verified Credentials Vault",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-split",
              "type": "split-two-col",
              "left": {
                "title": "Eco-Tech Design System",
                "text": "Crafted the Eco-Tech component matrix pairing warm earthy neutrals with crisp WCAG AA accessible typography engineered for low-bandwidth rendering."
              },
              "right": {
                "title": "Gamified Milestone Engine",
                "text": "Designed a milestone badge rewards system and dynamic cohort progress visualization to sustain momentum across multi-week engineering tracks."
              }
            },
            {
              "id": "rg-img",
              "type": "image-showcase",
              "image": "images/cdn/69c76fe56a27450e9081c899_Work_3.jpg",
              "frame": "browser",
              "caption": "Interactive ESG curriculum workspace combining sandbox simulations with live cohort progress."
            }
          ]
        },
        {
          "id": "outcomes",
          "navLabel": "Outcomes",
          "eyebrow": "Verified Impact",
          "heading": "3.4x module completion across 18 North American university departments",
          "variant": "default",
          "blocks": [
            {
              "id": "rg-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "3.4x",
                  "label": "Module Completion",
                  "context": "Improvement over passive video baseline"
                },
                {
                  "value": "18",
                  "label": "University Depts",
                  "context": "Active adoption across North America"
                },
                {
                  "value": "#1",
                  "label": "Student Usability",
                  "context": "Ranked top platform in ESG Academic Reviews"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "ese-agency",
      "title": "Ese Agency",
      "subtitle": "Cinematic digital showroom for a Canadian 3D animation and spatial film studio",
      "category": "Creative Studio • Web",
      "fullCategory": "Creative Studio Platform & Digital Showcase",
      "client": "Ese Creative Studios",
      "year": "2026",
      "country": "Canada",
      "role": "Creative Director & Lead Frontend Designer",
      "duration": "3 Months (2026)",
      "card": {
        "summary": "Cinematic digital showroom and editorial portfolio for a Canadian boutique studio specializing in luxury 3D animation and spatial brand films.",
        "image": "images/cdn/69c0210857a69405e891472b_Work_4.jpg",
        "imageAlt": "Ese Agency Bespoke 3D Portfolio Showcase",
        "urlBar": "ese.agency/showroom",
        "roleLabel": "Creative Director & Lead Frontend",
        "impactLabel": "Performance",
        "impactValue": "98 Lighthouse Score",
        "stack": [
          "Editorial Typography",
          "GSAP Animation",
          "Asset Streaming"
        ],
        "hudType": "none"
      },
      "hero": {
        "layout": "editorial-banner",
        "backdropImage": "images/cdn/69c0210857a69405e891472b_Work_4.jpg",
        "accentColor": "#e5c378",
        "urlBar": "ese.agency/showroom",
        "ctaLabel": "Inspect Motion Architecture",
        "ctaUrl": "#craft",
        "frames": [
          {
            "image": "images/cdn/69c0210857a69405e891472b_Work_4.jpg",
            "caption": "Spatial Brand Film Showroom",
            "deviceLabel": "Showroom"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "Overview",
          "eyebrow": "TL;DR",
          "heading": "Overview",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-ov",
              "type": "paragraph",
              "text": "Ese Agency is an award-winning Canadian boutique studio specializing in 3D architectural animation, spatial brand films, and luxury creative experiences for global brand managers, producers, and architectural developers."
            },
            {
              "id": "ese-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "Role",
                  "values": [
                    "Creative Director",
                    "Lead Frontend Designer"
                  ]
                },
                {
                  "label": "Timeline",
                  "values": [
                    "3 Months (2026)"
                  ]
                },
                {
                  "label": "Client",
                  "values": [
                    "Ese Creative Studios",
                    "Canada"
                  ]
                },
                {
                  "label": "Skills",
                  "values": [
                    "Creative Direction",
                    "GSAP Motion",
                    "Responsive Architecture",
                    "Performance Tuning"
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "brief",
          "navLabel": "Brief",
          "eyebrow": "The Brief",
          "heading": "Their legacy portfolio was sluggish and visually cluttered — failing to reflect the fidelity of their 3D film craft.",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-obj",
              "type": "bullet-list",
              "title": "Project Objectives",
              "style": "numbered",
              "items": [
                "Build a lightning-fast, typography-led digital showroom with 60fps video streaming",
                "Attain a 95+ Google Lighthouse performance score on mobile and desktop",
                "Generate qualified enterprise creative direction inquiries"
              ]
            }
          ]
        },
        {
          "id": "benchmarks",
          "navLabel": "Benchmarks",
          "eyebrow": "Research & Benchmarking",
          "heading": "Analyzing Awwwards Site of the Year showrooms for compression and typographic pacing",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-bench-grid",
              "type": "media-grid",
              "columns": 2,
              "items": [
                {
                  "image": "images/cdn/69c0210857a69405e891472b_Work_4.jpg",
                  "title": "Media Streaming Latency",
                  "caption": "Heavy unbuffered video reels stalled first paint across prospective agency producers."
                },
                {
                  "image": "images/cdn/69c383913b738fa3d035a294_Services_3.jpg",
                  "title": "Editorial Personality",
                  "caption": "Replaced generic agency grids with bold serif hierarchy and disciplined monochrome whitespace."
                }
              ]
            }
          ]
        },
        {
          "id": "craft",
          "navLabel": "Craft",
          "eyebrow": "Architecture & Motion",
          "heading": "Fullscreen Horizontal Reel -> Deep-Dive Project Dossiers -> Consultation Gateway",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-split",
              "type": "split-two-col",
              "left": {
                "title": "Monochrome Luxury System",
                "text": "High-contrast monochrome architecture accented with subtle metallic gold states and fluid viewport choreography."
              },
              "right": {
                "title": "Hardware-Composited Streaming",
                "text": "Implemented progressive lazy image buffers and GPU-composited canvas transitions to eliminate buffering stutters."
              }
            },
            {
              "id": "ese-callout",
              "type": "callout",
              "eyebrow": "Performance Engineering",
              "title": "60fps Full-Bleed Transitions Without Buffering",
              "text": "By decoupling poster frame hydration from stream preloading and constraining animations strictly to transform/opacity layers, the showroom maintained 60fps across mobile and desktop."
            }
          ]
        },
        {
          "id": "results",
          "navLabel": "Results",
          "eyebrow": "Impact",
          "heading": "+130% inbound enterprise leads and 98 Lighthouse performance",
          "variant": "default",
          "blocks": [
            {
              "id": "ese-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "+130%",
                  "label": "Enterprise Leads",
                  "context": "Increase in inbound creative direction requests"
                },
                {
                  "value": "98",
                  "label": "Lighthouse Score",
                  "context": "Verified performance across mobile & desktop"
                },
                {
                  "value": "SOTD",
                  "label": "Design Recognition",
                  "context": "Featured as Site of the Day internationally"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "dark-redone",
      "title": "Dark RedOne",
      "subtitle": "Architectural LED display configurator and B2B procurement engine",
      "category": "Enterprise B2B • Hardware Portal",
      "fullCategory": "Enterprise Hardware Showcase & B2B Portal",
      "client": "RedOne Displays GmbH",
      "year": "2026",
      "country": "Germany",
      "role": "Lead Product Designer",
      "duration": "4 Months (2026)",
      "card": {
        "summary": "Architectural LED display configuration and technical procurement platform enabling architects to calculate power grids, pitch scales, and instant CAD specs.",
        "image": "images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg",
        "imageAlt": "Dark RedOne Enterprise LED Configurator Portal",
        "urlBar": "darkredone.de/configurator",
        "roleLabel": "Lead Product Designer",
        "impactLabel": "Pipeline",
        "impactValue": "€2.4M Qualified Leads",
        "stack": [
          "Product Configurator",
          "B2B Procurement",
          "Data Calculator"
        ],
        "hudType": "none"
      },
      "hero": {
        "layout": "browser-frame",
        "backdropImage": "images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg",
        "accentColor": "#ef4444",
        "urlBar": "darkredone.de/configurator",
        "ctaLabel": "Explore Configurator Flow",
        "ctaUrl": "#configurator",
        "frames": [
          {
            "image": "images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg",
            "caption": "Architectural LED Grid & Power Configurator",
            "deviceLabel": "B2B Configurator"
          }
        ]
      },
      "sections": [
        {
          "id": "tldr",
          "navLabel": "TL;DR",
          "eyebrow": "TL;DR",
          "heading": "Overview",
          "variant": "default",
          "blocks": [
            {
              "id": "dr-ov",
              "type": "paragraph",
              "text": "Dark RedOne is a premier German engineering manufacturer of massive architectural LED installations and digital stadium lighting systems built for architects, stadium lighting engineers, stage producers, and corporate procurement directors."
            },
            {
              "id": "dr-meta",
              "type": "metadata-grid",
              "items": [
                {
                  "label": "Role",
                  "values": [
                    "Lead Product Designer"
                  ]
                },
                {
                  "label": "Timeline",
                  "values": [
                    "4 Months (2026)"
                  ]
                },
                {
                  "label": "Client",
                  "values": [
                    "RedOne Displays GmbH",
                    "Germany"
                  ]
                },
                {
                  "label": "Skills",
                  "values": [
                    "B2B Enterprise UX",
                    "Product Configurator",
                    "Technical Data Viz",
                    "Design Tokens"
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "problem",
          "navLabel": "Problem",
          "eyebrow": "The Problem",
          "heading": "Architectural procurement teams struggled with 200-page PDF spec sheets and manual LED wattage calculations.",
          "variant": "callout-band",
          "blocks": [
            {
              "id": "dr-prob-p",
              "type": "paragraph",
              "text": "How might we empower both technical engineers and creative architects to configure stadium-scale LED walls, verify electrical load budgets, and generate bilingual CAD quote packages in minutes?"
            }
          ]
        },
        {
          "id": "field-study",
          "navLabel": "Field Study",
          "eyebrow": "Contextual Inquiries",
          "heading": "Field research across 12 German architectural firms and event production companies",
          "variant": "default",
          "blocks": [
            {
              "id": "dr-pain-cards",
              "type": "step-cards-grid",
              "columns": 3,
              "cards": [
                {
                  "label": "[01] PROCUREMENT",
                  "title": "Lengthy Email Quote Cycles",
                  "body": "Back-and-forth PDF revisions delayed architectural tender submissions by weeks."
                },
                {
                  "label": "[02] ENGINEERING",
                  "title": "Manual Wattage Errors",
                  "body": "Spreadsheet estimates for LED pitch and power distribution invited costly specification mistakes."
                },
                {
                  "label": "[03] VISUALIZATION",
                  "title": "Scale Blindness",
                  "body": "Teams lacked a visual reference to preview real-world architectural installation scale."
                }
              ]
            },
            {
              "id": "dr-obj",
              "type": "bullet-list",
              "title": "Platform Objectives",
              "style": "numbered",
              "items": [
                "Develop an interactive product configurator allowing architects to customize LED wall dimensions",
                "Automatically generate exportable CAD packages, electrical load budgets, and formal quote requests",
                "Support multi-lingual German and English procurement workflows"
              ]
            }
          ]
        },
        {
          "id": "configurator",
          "navLabel": "Configurator",
          "eyebrow": "The Solution",
          "heading": "Interactive 3D Configurator -> Instant Spec Generator -> Enterprise RFP Gateway",
          "variant": "default",
          "blocks": [
            {
              "id": "dr-img",
              "type": "image-showcase",
              "image": "images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg",
              "frame": "browser",
              "caption": "Real-time LED wall dimension, pixel pitch, and electrical load budget calculator."
            },
            {
              "id": "dr-split",
              "type": "split-two-col",
              "left": {
                "title": "Precision Industrial System",
                "text": "Rigorous industrial design tokens with crisp technical data grids and high-visibility load threshold indicators."
              },
              "right": {
                "title": "Visual Calculator Feedback",
                "text": "Made complex hardware tolerances accessible to both engineers and architects via immediate visual scale feedback."
              }
            }
          ]
        },
        {
          "id": "impact",
          "navLabel": "Impact",
          "eyebrow": "Enterprise Impact",
          "heading": "€2.4M qualified Q1 pipeline and 45% faster technical support",
          "variant": "default",
          "blocks": [
            {
              "id": "dr-metrics",
              "type": "metrics-row",
              "metrics": [
                {
                  "value": "€2.4M",
                  "label": "Q1 Pipeline",
                  "context": "Qualified enterprise leads generated in Q1"
                },
                {
                  "value": "-45%",
                  "label": "Support Inquiry Time",
                  "context": "Reduction in manual specification tickets"
                },
                {
                  "value": "EU-Wide",
                  "label": "Sales Standard",
                  "context": "Standardized across European sales teams"
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

  /* =========================================================================
     LAYERS 02-05: ISOLATED SELF-CONTAINED SECTION CONTROLLERS
     ========================================================================= */
  // [HEADER / NAVIGATION] Site Header & Global Controls
  const Section_header = (() => {
/* [SECTION: header | HEADER / NAVIGATION] Self-Contained Controller */
const meta = {
  id: 'header',
  anchor: 'navbar',
  layerId: 'layer-02-navigation',
  title: 'Site Header & Global Controls',
  label: 'HEADER / NAVIGATION'
};
function mount(headerEl, ctx) {
  if (!headerEl) return;

  const trigger = headerEl.querySelector('#mobile-menu-trigger');
  const menu = headerEl.querySelector('#nav-menu');
  const links = headerEl.querySelectorAll('.nav-anchor');

  const onScroll = () => {
    headerEl.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function openMenu() {
    trigger.setAttribute('aria-expanded', 'true');
    trigger.classList.add('active');
    menu.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.classList.remove('active');
    menu.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (trigger && menu) {
    trigger.addEventListener('click', () => {
      const isExp = trigger.getAttribute('aria-expanded') === 'true';
      if (isExp) closeMenu(); else openMenu();
      ctx.audio?.click();
    });

    links.forEach((l) => l.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('active')) {
        closeMenu();
        trigger.focus();
      }
    });
  }

  // Adaptive ScrollSpy automatically tracks whichever sections are mounted in <main> plus footer contact
  const pageSections = document.querySelectorAll('main section[id], #footer-contact');
  if ('IntersectionObserver' in window && pageSections.length > 0) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          links.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    pageSections.forEach((s) => spy.observe(s));
  }

  ctx.registerSection(meta, headerEl, () => window.removeEventListener('scroll', onScroll));
}
return { meta, mount };
})();

  // [01 / HERO & AVAILABILITY] Hero & Positioning
  const Section_hero = (() => {
/* [SECTION: hero | 01 / HERO & AVAILABILITY] Self-Contained Controller */
const meta = {
  id: 'hero',
  anchor: 'hero',
  layerId: 'layer-03-content',
  title: 'Hero & Positioning',
  label: '01 / HERO & AVAILABILITY'
};

/**
 * Mounts an InfiniteSlider loop mirroring the React/Motion InfiniteSlider spec:
 * - Renders two identical half-tracks ({children}{children})
 * - Measures live size + gap via ResizeObserver
 * - Supports horizontal/vertical direction, reverse direction, and smooth hover duration transitions
 */
function mountInfiniteSlider(sliderEl) {
  const track = sliderEl.querySelector('[data-marquee-track]');
  if (!track) return () => {};

  const defaultGap = Number(sliderEl.getAttribute('data-gap')) || 42;
  const duration = Math.max(1, Number(sliderEl.getAttribute('data-duration')) || 80);
  const durationOnHoverAttr = sliderEl.getAttribute('data-duration-hover');
  const durationOnHover = durationOnHoverAttr ? Math.max(1, Number(durationOnHoverAttr)) : null;
  const direction = sliderEl.getAttribute('data-direction') === 'vertical' ? 'vertical' : 'horizontal';
  const reverse = sliderEl.getAttribute('data-reverse') === 'true';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Ensure the track contains {children}{children} by duplicating initial set once
  if (!track.dataset.cloned) {
    const initialItems = Array.from(track.children);
    const fragment = document.createDocumentFragment();
    initialItems.forEach((node) => {
      const clone = node.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      if (clone.tagName === 'IMG') clone.setAttribute('alt', '');
      clone.setAttribute('data-marquee-clone', 'true');
      fragment.appendChild(clone);
    });
    track.appendChild(fragment);
    track.dataset.cloned = 'true';
  }

  let halfSize = 0;
  let translation = 0;
  let initialized = false;
  let currentDuration = duration;
  let targetDuration = duration;
  let rafId = null;
  let lastTimestamp = null;

  function getLiveGap() {
    const style = window.getComputedStyle(track);
    const raw = direction === 'horizontal' ? (style.columnGap || style.gap) : (style.rowGap || style.gap);
    const parsed = parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : defaultGap;
  }

  function measure() {
    const prevHalf = halfSize;
    const rect = track.getBoundingClientRect();
    const rawSize = direction === 'horizontal' ? rect.width : rect.height;
    if (rawSize <= 0) return;

    const gap = getLiveGap();
    const contentSize = rawSize + gap;
    const nextHalf = contentSize / 2;
    if (nextHalf <= 0) return;

    if (!initialized) {
      translation = reverse ? -nextHalf : 0;
      initialized = true;
    } else if (prevHalf > 0) {
      // Preserve relative phase across responsive resize
      translation = (translation / prevHalf) * nextHalf;
    }

    halfSize = nextHalf;
    applyTransform();
  }

  function applyTransform() {
    if (direction === 'horizontal') {
      track.style.transform = `translate3d(${translation.toFixed(3)}px, 0, 0)`;
    } else {
      track.style.transform = `translate3d(0, ${translation.toFixed(3)}px, 0)`;
    }
  }

  function tick(timestamp) {
    if (reducedMotionQuery.matches) {
      rafId = null;
      lastTimestamp = null;
      track.style.transform = '';
      return;
    }

    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
    }
    const dt = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;

    if (halfSize > 0 && dt > 0) {
      // Smoothly interpolate duration toward targetDuration on hover enter/leave
      const easeRate = 1 - Math.exp(-dt * 8);
      currentDuration += (targetDuration - currentDuration) * easeRate;

      const velocity = halfSize / Math.max(0.5, currentDuration);
      const delta = (reverse ? 1 : -1) * velocity * dt;
      translation += delta;

      if (reverse) {
        while (translation >= 0) translation -= halfSize;
        while (translation < -halfSize) translation += halfSize;
      } else {
        while (translation <= -halfSize) translation += halfSize;
        while (translation > 0) translation -= halfSize;
      }

      applyTransform();
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (reducedMotionQuery.matches) {
      track.style.transform = '';
      return;
    }
    if (rafId === null) {
      lastTimestamp = null;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTimestamp = null;
  }

  const onHoverStart = () => {
    if (durationOnHover) targetDuration = durationOnHover;
  };
  const onHoverEnd = () => {
    targetDuration = duration;
  };

  if (durationOnHover) {
    sliderEl.addEventListener('pointerenter', onHoverStart);
    sliderEl.addEventListener('pointerleave', onHoverEnd);
  }

  const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
  if (ro) {
    ro.observe(track);
    ro.observe(sliderEl);
  }
  window.addEventListener('resize', measure, { passive: true });

  // Re-measure as SVG images finish decoding
  track.querySelectorAll('img').forEach((img) => {
    if (!img.complete) {
      img.addEventListener('load', measure, { once: true });
    }
  });

  const onReducedMotionChange = () => {
    if (reducedMotionQuery.matches) stopLoop();
    else {
      measure();
      startLoop();
    }
  };
  reducedMotionQuery.addEventListener('change', onReducedMotionChange);

  measure();
  startLoop();

  return () => {
    stopLoop();
    if (ro) ro.disconnect();
    window.removeEventListener('resize', measure);
    if (durationOnHover) {
      sliderEl.removeEventListener('pointerenter', onHoverStart);
      sliderEl.removeEventListener('pointerleave', onHoverEnd);
    }
    reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
  };
}
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const cleanups = [];

  // Subtle portrait parallax (pointer devices & non-reduced motion only)
  const heroPortrait = sectionEl.querySelector('.hero-portrait-img');
  const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroPortrait && !isTouchOnly && !prefersReducedMotion) {
    const onMouseMove = (e) => {
      const xShift = (e.clientX / window.innerWidth - 0.5) * 10;
      const yShift = (e.clientY / window.innerHeight - 0.5) * 10;
      heroPortrait.style.transform = `scale(1.06) translate3d(${xShift.toFixed(2)}px, ${yShift.toFixed(2)}px, 0)`;
    };
    const onMouseLeave = () => {
      heroPortrait.style.transform = '';
    };
    sectionEl.addEventListener('mousemove', onMouseMove, { passive: true });
    sectionEl.addEventListener('mouseleave', onMouseLeave, { passive: true });
    cleanups.push(() => {
      sectionEl.removeEventListener('mousemove', onMouseMove);
      sectionEl.removeEventListener('mouseleave', onMouseLeave);
    });
  }

  // Mount responsive infinite logo marquee
  sectionEl.querySelectorAll('[data-marquee-slider]').forEach((sliderEl) => {
    cleanups.push(mountInfiniteSlider(sliderEl));
  });

  ctx.registerSection(meta, sectionEl, () => {
    cleanups.forEach((fn) => fn());
  });
}
return { meta, mount };
})();

  // [02 / DESIGN PHILOSOPHY] Design Philosophy & Principles
  const Section_philosophy = (() => {
/* [SECTION: philosophy | 02 / DESIGN PHILOSOPHY] Self-Contained Controller */
const meta = {
  id: 'philosophy',
  anchor: 'philosophy',
  layerId: 'layer-03-content',
  title: 'Design Philosophy & Principles',
  label: '02 / DESIGN PHILOSOPHY'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [03 / SIGNATURE CASE STUDIES] Featured Case Studies
  const Section_projects = (() => {
/* [SECTION: projects | 03 / SIGNATURE CASE STUDIES] Sticky Horizontal Case Studies Gallery Controller */
const meta = {
  id: 'projects',
  anchor: 'work',
  layerId: 'layer-03-content',
  title: 'Featured Case Studies',
  label: '03 / SIGNATURE CASE STUDIES'
};

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}
function mount(sectionEl, ctx) {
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

  function renderHudControls(hudType) {
    if (hudType === 'ring-biometrics') {
      return `
        <div class="mockup-controls-row">
          <button type="button" class="pill-badge mockup-switch-btn active" data-ring-metric="sleep">Sleep</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-ring-metric="recovery">Recovery</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-ring-metric="readiness">Readiness</button>
        </div>
      `;
    }
    return '';
  }

  function renderHudOverlay(hudType) {
    if (hudType === 'ring-biometrics') {
      return `
        <div class="mockup-hud-pill mono hud-bottom-right">
          <div class="hud-sublabel">CIRCADIAN READINESS:</div>
          <div class="hud-score-row">
            <span id="ring-score-val" class="hud-score-big">92</span>
            <span class="hud-score-denom">/ 100</span>
          </div>
          <div id="ring-score-desc" class="hud-score-desc">Optimal Sleep Quality: 8h 12m</div>
        </div>
      `;
    }
    return '';
  }

  function renderMockupPlaceholder(cs, card) {
    const label = card.placeholderLabel || `${cs.title} presentation mockup`;
    const note = card.placeholderNote || 'Add a custom showcase mockup here (1740 × 960 px). Live MVP screens, flows, and V2 designs open inside the case study.';
    return `
      <div class="mockup-placeholder-slot" role="region" aria-label="Reserved mockup slot for ${esc(cs.title)}">
        <div class="mockup-placeholder-kicker mono">Mockup slot &bull; Reserved</div>
        <div class="mockup-placeholder-title">${esc(label)}</div>
        <p class="mockup-placeholder-desc">${esc(note)}</p>
        <span class="mockup-placeholder-spec mono">Placeholder &bull; No generated mockup</span>
      </div>
    `;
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
    const studies = ctx.caseStudies.getAll();

    listEl.innerHTML = studies.map((cs, idx) => {
      const card = cs.card || {};
      const reverseCls = idx % 2 === 1 ? 'reverse-grid' : '';
      const activeCls = idx === 0 ? 'is-active' : '';
      const imgUrl = ctx.caseStudies.resolveAssetUrl(card.image || cs.hero?.frames?.[0]?.image || '');
      const stackHtml = (card.stack || []).map((tag) => `<span class="stack-tag-badge">${esc(tag)}</span>`).join('');

      return `
        <article class="project-editorial-card surface-card ${reverseCls} ${activeCls}" data-cursor="${esc(cs.title.toUpperCase())}" data-case-id="${esc(cs.id)}">
          <div class="project-visual-col">
            <div class="mockup-browser-frame">
              <div class="mockup-browser-header">
                <div class="mockup-window-dots" aria-hidden="true">
                  <span class="mockup-dot red"></span>
                  <span class="mockup-dot yellow"></span>
                  <span class="mockup-dot green"></span>
                </div>
                <div class="mockup-url-bar mono">${esc(card.urlBar || `${cs.id}.app`)}</div>
                ${renderHudControls(card.hudType)}
              </div>
              <div class="mockup-browser-body">
                ${imgUrl
                  ? `<img src="${esc(imgUrl)}" alt="${esc(card.imageAlt || cs.title)}" class="mockup-project-img" loading="eager" decoding="async" width="870" height="480" />`
                  : renderMockupPlaceholder(cs, card)}
                ${renderHudOverlay(card.hudType)}
              </div>
            </div>
          </div>

          <div class="project-info-col">
            <div class="project-meta-pill-strip">
              <span class="pill-badge">${esc(cs.category)}</span>
              <span class="project-year-pill mono">${esc(cs.year)}</span>
            </div>
            <h3 class="project-title-editorial display-font">${esc(cs.title)}</h3>
            <p class="project-summary-copy">${esc(card.summary || cs.subtitle)}</p>
            <div class="project-details-grid">
              <div class="detail-cell">
                <div class="detail-unit-title mono">My Role</div>
                <div class="detail-unit-val">${esc(card.roleLabel || cs.role)}</div>
              </div>
              <div class="detail-cell">
                <div class="detail-unit-title mono">${esc(card.impactLabel || 'Impact')}</div>
                <div class="detail-unit-val">${esc(card.impactValue || 'Case Study')}</div>
              </div>
            </div>
            <div class="project-stack-tags">${stackHtml}</div>
            <button type="button" class="btn-open-case-study" data-case-trigger="${esc(cs.id)}" aria-label="Open ${esc(cs.title)} Case Study">
              <span>View Case Study</span>
              <svg class="btn-dot-arrow" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="3" cy="12" r="1.4"/><circle cx="7" cy="12" r="1.4"/><circle cx="11" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/><circle cx="15" cy="8" r="1.4"/><circle cx="17" cy="10" r="1.4"/><circle cx="17" cy="14" r="1.4"/><circle cx="15" cy="16" r="1.4"/>
              </svg>
            </button>
          </div>
        </article>
      `;
    }).join('');

    bindCardInteractions();
    syncStepDots();
    measureAndLayout();
    ctx.cursor?.rebind();
  }

  function bindCardInteractions() {
    // 1. Live Mockup: Wowra Ring Biometric Switcher
    const ringModes = sectionEl.querySelectorAll('[data-ring-metric]');
    const ringScore = sectionEl.querySelector('#ring-score-val');
    const ringDesc = sectionEl.querySelector('#ring-score-desc');
    const ringData = {
      sleep: { val: '92', text: 'Optimal Sleep Quality: 8h 12m' },
      recovery: { val: '88', text: 'Metabolic Recovery: Ready for Peak Activity' },
      readiness: { val: '95', text: 'High Circadian Alignment Score' }
    };

    ringModes.forEach((modeBtn) => {
      modeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        ringModes.forEach((b) => b.classList.remove('active'));
        modeBtn.classList.add('active');
        const m = modeBtn.getAttribute('data-ring-metric');
        if (ringScore && ringDesc && ringData[m]) {
          ringScore.textContent = ringData[m].val;
          ringDesc.textContent = ringData[m].text;
        }
        ctx.audio?.click();
      });
    });

    // 3. Open Case Study via button OR clicking anywhere on the card
    sectionEl.querySelectorAll('[data-case-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = trigger.getAttribute('data-case-trigger');
        ctx.events.emit('case-study:open', { id, returnFocusEl: trigger });
      });
    });

    sectionEl.querySelectorAll('.project-editorial-card[data-case-id]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button, a, .mockup-controls-row')) return;
        const id = card.getAttribute('data-case-id');
        const trigger = card.querySelector('[data-case-trigger]') || card;
        ctx.events.emit('case-study:open', { id, returnFocusEl: trigger });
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

  if (ctx.caseStudies?.isCustomized()) {
    renderCardsFromStore();
  } else {
    bindCardInteractions();
    syncStepDots();
  }

  const unsubscribeStore = ctx.events.on('case-studies:change', () => {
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
return { meta, mount };
})();

  // [04 / ABOUT THE DESIGNER] About Abey Paul
  const Section_about = (() => {
/* [SECTION: about | 04 / ABOUT THE DESIGNER] Self-Contained Controller */
const meta = {
  id: 'about',
  anchor: 'about',
  layerId: 'layer-03-content',
  title: 'About Abey Paul',
  label: '04 / ABOUT THE DESIGNER'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [04B / BEYOND THE SCREENS] Life Beyond Figma, Pixels, and Prototypes
  const Section_life_beyond = (() => {
/* [SECTION: life-beyond | 04B / BEYOND THE SCREENS] Collage Lightbox Controller */
const meta = {
  id: 'life-beyond',
  anchor: 'life-beyond',
  layerId: 'layer-03-content',
  title: 'Life Beyond Figma, Pixels, and Prototypes',
  label: '04B / BEYOND THE SCREENS'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const cleanups = [];
  const trigger = sectionEl.querySelector('#life-collage-trigger');
  const collageImg = sectionEl.querySelector('#life-collage-img');
  const lightbox = sectionEl.querySelector('#life-lightbox');
  const lbImg = sectionEl.querySelector('#life-lb-img');
  const lbClose = sectionEl.querySelector('#life-lb-close');

  function openLightbox() {
    if (!lightbox || !lbImg || !collageImg) return;
    lbImg.src = collageImg.currentSrc || collageImg.src;
    lbImg.alt = collageImg.alt || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    ctx.audio?.click();
    lbClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    ctx.audio?.click();
    trigger?.focus();
  }

  if (trigger) {
    trigger.addEventListener('click', openLightbox);
    cleanups.push(() => trigger.removeEventListener('click', openLightbox));
  }

  sectionEl.querySelectorAll('[data-life-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
    cleanups.push(() => el.removeEventListener('click', closeLightbox));
  });

  if (lbClose) {
    lbClose.addEventListener('click', closeLightbox);
    cleanups.push(() => lbClose.removeEventListener('click', closeLightbox));
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && lightbox?.classList.contains('open')) {
      closeLightbox();
    }
  };
  document.addEventListener('keydown', onKeyDown);
  cleanups.push(() => document.removeEventListener('keydown', onKeyDown));

  ctx.registerSection(meta, sectionEl, () => cleanups.forEach((fn) => fn()));
}
return { meta, mount };
})();

  // [05 / DESIGN PROCESS] Design Process & Methodology
  const Section_process = (() => {
/* [SECTION: process | 05 / DESIGN PROCESS] Self-Contained Controller */
const meta = {
  id: 'process',
  anchor: 'process',
  layerId: 'layer-03-content',
  title: 'Design Process & Methodology',
  label: '05 / DESIGN PROCESS'
};

// Scroll keyframes: brief dwell plateaus at each step (90deg, 0deg, -90deg, -180deg)
const STEP_ANGLES = [90, 0, -90, -180];
const DWELL_RANGES = [
  [0.0, 0.08],
  [0.30, 0.40],
  [0.62, 0.72],
  [0.92, 1.0]
];
const STEP_TARGETS = [0.02, 0.35, 0.67, 0.96];

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function computeProcessState(progress) {
  // Determine wheel angle & per-card opacity / y-offset along the 4-stage track
  let angle = STEP_ANGLES[0];
  let activeIndex = 0;
  const opacities = [0, 0, 0, 0];
  const offsetsY = [14, 14, 14, 14];

  if (progress <= DWELL_RANGES[0][1]) {
    angle = STEP_ANGLES[0];
    activeIndex = 0;
    opacities[0] = 1;
    offsetsY[0] = 0;
    return { angle, activeIndex, opacities, offsetsY };
  }

  if (progress >= DWELL_RANGES[3][0]) {
    angle = STEP_ANGLES[3];
    activeIndex = 3;
    opacities[3] = 1;
    offsetsY[3] = 0;
    return { angle, activeIndex, opacities, offsetsY };
  }

  for (let i = 0; i < 3; i++) {
    const [, dwellEnd] = DWELL_RANGES[i];
    const [nextStart, nextEnd] = DWELL_RANGES[i + 1];

    if (progress > dwellEnd && progress < nextStart) {
      const rawT = (progress - dwellEnd) / (nextStart - dwellEnd);
      const eased = easeInOutCubic(rawT);
      angle = STEP_ANGLES[i] + (STEP_ANGLES[i + 1] - STEP_ANGLES[i]) * eased;
      activeIndex = rawT < 0.5 ? i : i + 1;

      if (rawT <= 0.44) {
        const outT = easeInOutCubic(rawT / 0.44);
        opacities[i] = 1 - outT;
        offsetsY[i] = -12 * outT;
      } else if (rawT >= 0.56) {
        const inT = easeInOutCubic((rawT - 0.56) / 0.44);
        opacities[i + 1] = inT;
        offsetsY[i + 1] = 14 * (1 - inT);
      }

      return { angle, activeIndex, opacities, offsetsY };
    }

    if (progress >= nextStart && progress <= nextEnd) {
      angle = STEP_ANGLES[i + 1];
      activeIndex = i + 1;
      opacities[i + 1] = 1;
      offsetsY[i + 1] = 0;
      return { angle, activeIndex, opacities, offsetsY };
    }
  }

  return { angle, activeIndex, opacities, offsetsY };
}
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  // Ensure ancestor body uses overflow-x: clip so position: sticky works across browsers
  if (getComputedStyle(document.body).overflowY === 'auto') {
    document.body.style.overflowX = 'clip';
  }

  const trackEl = sectionEl.querySelector('[data-process-track]');
  const stickyEl = sectionEl.querySelector('[data-process-sticky]');
  const wheelEl = sectionEl.querySelector('[data-process-wheel]');
  const nodes = Array.from(sectionEl.querySelectorAll('[data-process-node]'));
  const cards = Array.from(sectionEl.querySelectorAll('[data-process-card]'));
  const stepButtons = Array.from(sectionEl.querySelectorAll('[data-process-step-btn]'));
  const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  if (!trackEl || !stickyEl || !wheelEl || cards.length !== 4) {
    ctx.registerSection(meta, sectionEl);
    return;
  }

  let rafId = null;
  let lastActiveIndex = -1;
  let lastProgress = -1;

  function applyVisualState(progress) {
    const isReduced = reducedMotionQuery && reducedMotionQuery.matches;
    if (isReduced) {
      wheelEl.style.transform = '';
      cards.forEach((card) => {
        card.style.opacity = '';
        card.style.transform = '';
        card.setAttribute('aria-hidden', 'false');
      });
      return;
    }

    const { angle, activeIndex, opacities, offsetsY } = computeProcessState(progress);
    wheelEl.style.transform = `rotate(${angle.toFixed(3)}deg)`;

    cards.forEach((card, idx) => {
      const op = opacities[idx];
      const y = offsetsY[idx];
      card.style.opacity = op.toFixed(4);
      card.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      card.classList.toggle('is-active', idx === activeIndex && op > 0.05);
      card.setAttribute('aria-hidden', idx === activeIndex ? 'false' : 'true');
    });

    if (activeIndex !== lastActiveIndex) {
      lastActiveIndex = activeIndex;
      nodes.forEach((node, idx) => {
        node.classList.toggle('is-active', idx === activeIndex);
      });
      stepButtons.forEach((btn) => {
        const targetIdx = Number(btn.getAttribute('data-process-step-btn'));
        const isMatch = targetIdx === activeIndex;
        btn.classList.toggle('is-active', isMatch);
        if (btn.getAttribute('role') === 'tab') {
          btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        }
        if (isMatch) {
          btn.setAttribute('aria-current', 'step');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    }
  }

  function updateFromScroll(force = false) {
    const stickyHeight = stickyEl.offsetHeight;
    const maxScroll = Math.max(1, trackEl.offsetHeight - stickyHeight);
    const stickyTop = parseFloat(getComputedStyle(stickyEl).top) || 0;
    const trackRect = trackEl.getBoundingClientRect();
    const scrolled = stickyTop - trackRect.top;
    const progress = clamp01(scrolled / maxScroll);
    if (!force && Math.abs(progress - lastProgress) < 0.0001) return;
    lastProgress = progress;
    applyVisualState(progress);
  }

  function scheduleUpdate() {
    updateFromScroll(false);
    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        rafId = null;
      });
    }
  }

  function scrollToStep(stepIdx) {
    const clampedIdx = Math.max(0, Math.min(3, stepIdx));
    const isReduced = reducedMotionQuery && reducedMotionQuery.matches;

    ctx.audio?.click();

    if (isReduced) {
      const card = cards[clampedIdx];
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const stickyHeight = stickyEl.offsetHeight;
    const maxScroll = Math.max(1, trackEl.offsetHeight - stickyHeight);
    const stickyTop = parseFloat(getComputedStyle(stickyEl).top) || 0;
    const trackDocTop = trackEl.getBoundingClientRect().top + window.scrollY;
    const targetY = Math.max(0, trackDocTop - stickyTop + STEP_TARGETS[clampedIdx] * maxScroll);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  const buttonHandlers = stepButtons.map((btn) => {
    const handler = () => {
      const idx = Number(btn.getAttribute('data-process-step-btn'));
      if (!Number.isNaN(idx)) scrollToStep(idx);
    };
    btn.addEventListener('click', handler);
    return { btn, handler };
  });

  const onResizeOrMotion = () => updateFromScroll(true);

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', onResizeOrMotion, { passive: true });
  window.addEventListener('load', onResizeOrMotion);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(onResizeOrMotion).catch(() => {});
  }
  if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener('change', onResizeOrMotion);
  }

  updateFromScroll(true);

  ctx.registerSection(meta, sectionEl, () => {
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', onResizeOrMotion);
    window.removeEventListener('load', onResizeOrMotion);
    if (reducedMotionQuery && reducedMotionQuery.removeEventListener) {
      reducedMotionQuery.removeEventListener('change', onResizeOrMotion);
    }
    if (rafId !== null) cancelAnimationFrame(rafId);
    buttonHandlers.forEach(({ btn, handler }) => btn.removeEventListener('click', handler));
  });
}
return { meta, mount };
})();

  // [06 / SKILLS & TOOLCHAINS] Technical Skills & Toolchains
  const Section_skills = (() => {
/* [SECTION: skills | 06 / SKILLS & TOOLCHAINS] Self-Contained Controller */
const meta = {
  id: 'skills',
  anchor: 'skills',
  layerId: 'layer-03-content',
  title: 'Technical Skills & Toolchains',
  label: '06 / SKILLS & TOOLCHAINS'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [07 / PROFESSIONAL EXPERIENCE] Professional Experience Timeline
  const Section_experience = (() => {
/* [SECTION: experience | 07 / PROFESSIONAL EXPERIENCE] Self-Contained Controller */
const meta = {
  id: 'experience',
  anchor: 'experience',
  layerId: 'layer-03-content',
  title: 'Professional Experience Timeline',
  label: '07 / PROFESSIONAL EXPERIENCE'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [08 / EDUCATION & CERTIFICATIONS] Education & Certifications
  const Section_education = (() => {
/* [SECTION: education | 08 / EDUCATION & CERTIFICATIONS] Self-Contained Controller */
const meta = {
  id: 'education',
  anchor: 'education',
  layerId: 'layer-03-content',
  title: 'Education & Certifications',
  label: '08 / EDUCATION & CERTIFICATIONS'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [OVERLAY / CASE STUDY MODAL] Interactive Case Study Reader
  const Section_case_study_modal = (() => {
/* [SECTION: case-study-modal | OVERLAY / CASE STUDY MODAL] Reference-Inspired Case Study Detail Reader */
const meta = {
  id: 'case-study-modal',
  anchor: 'case-study-modal',
  layerId: 'layer-04-overlays',
  title: 'Interactive Case Study Reader',
  label: 'OVERLAY / CASE STUDY MODAL'
};
function mount(modalOverlay, ctx) {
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
return { meta, mount };
})();

  // [FOOTER / SITE INDEX] Site Footer & Colophon
  const Section_footer = (() => {
/* [SECTION: footer | FOOTER / SITE INDEX] Self-Contained Controller */
const meta = {
  id: 'footer',
  anchor: 'site-footer',
  layerId: 'layer-05-footer',
  title: 'Site Footer & Colophon',
  label: 'FOOTER / SITE INDEX'
};
function mount(footerEl, ctx) {
  if (!footerEl) return;

  const btn = footerEl.querySelector('#back-to-top');
  btn?.addEventListener('click', (e) => {
    e.preventDefault();
    ctx.audio?.click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  ctx.registerSection(meta, footerEl);
}
return { meta, mount };
})();

  // [FOOTER / INTERACTIVE STAGE] Interactive Critters Stage
  const Section_footer_critters = (() => {
/* [SECTION: footer-critters | FOOTER / INTERACTIVE STAGE] Self-Contained WebGL Critter Physics & Wordmark Controller */
const meta = {
  id: 'footer-critters',
  anchor: 'footer-critters',
  layerId: 'layer-05-footer',
  title: 'Interactive Critters Stage',
  label: 'FOOTER / INTERACTIVE STAGE'
};

const DEFAULT_CRITTERS = [
  { shape: 'cloud', colors: ['#f0bc14', '#ffdc64'], eyes: 'dashes', size: 1.08 },
  { shape: 'flower', colors: ['#e26a9d', '#ffbdd9'], eyes: 'short', size: 0.86 },
  { shape: 'cube', colors: ['#2e7ed6', '#b3e0ff'], eyes: 'pills', size: 1.22 },
  { shape: 'triangle', colors: ['#fc3b2f', '#ffa89c'], eyes: 'short', size: 1.05 },
  { shape: 'bean', colors: ['#32b763', '#baf3ca'], eyes: 'big', size: 0.96 },
  { shape: 'puff', colors: ['#a88cf0', '#e6dcff'], eyes: 'pills', size: 0.95 }
];

// #region physics
// Screen-space 2D bodies in stage pixels: x right, y up from the stage bottom.

function unitFor(w) {
  return Math.max(40, Math.min(150, w < 640 ? w / 8.8 : w / 9.4));
}

function floorFor(unit) {
  return 10 + unit * 0.16;
}

function makeBody(r, wall = r) {
  return { x: 0, y: -9999, vx: 0, vy: 0, a: 0, va: 0, r, wall, live: false, held: false, onFloor: false };
}

function dropStart(b, i, n, world, rnd) {
  const lane = (i + 0.5 + (rnd() - 0.5) * 0.6) / n;
  b.live = true;
  b.held = false;
  b.onFloor = false;
  b.x = Math.min(world.w - b.wall, Math.max(b.wall, lane * world.w));
  b.y = world.h + b.r + 40 + rnd() * 160;
  b.vx = (rnd() - 0.5) * 140;
  b.vy = -60 - rnd() * 120;
  b.a = (rnd() - 0.5) * 1.2;
  b.va = (rnd() - 0.5) * 3;
}

function restInRow(bodies, world) {
  const gap = world.w / (bodies.length + 1);
  bodies.forEach((b, i) => {
    b.live = true;
    b.x = gap * (i + 1);
    b.y = world.floor + b.r;
    b.vx = b.vy = b.a = b.va = 0;
    b.onFloor = true;
  });
}

function stepBodies(bodies, world, dt, hand) {
  const impacts = [];
  const e = Math.max(0, Math.min(0.9, world.bounce));
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    impacts[i] = 0;
    if (!b.live) continue;
    if (b.held && hand) {
      // a stiff spring to the hand, kept inside the stage
      const tx = Math.min(world.w - b.wall, Math.max(b.wall, hand.x));
      const ty = Math.min(world.h - b.r * 0.6, Math.max(world.floor + b.r, hand.y));
      b.vx = (tx - b.x) * 18;
      b.vy = (ty - b.y) * 18;
      b.va += (-b.vx * 0.00025 - b.va) * 4 * dt;
    } else {
      b.vy -= world.gravity * dt;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += b.va * dt;
    b.onFloor = false;
    if (b.y - b.r < world.floor) {
      b.y = world.floor + b.r;
      if (b.vy < -80) impacts[i] = Math.min(1, -b.vy / 1400);
      b.vy = -b.vy * e;
      if (Math.abs(b.vy) < 60) b.vy = 0;
      b.onFloor = true;
      b.vx *= 1 - 3 * dt;
      // rolling: spin follows the ground speed
      b.va += (-b.vx / b.r - b.va) * Math.min(1, 3 * dt);
    }
    if (b.x - b.wall < 0) {
      b.x = b.wall;
      b.vx = Math.abs(b.vx) * e;
    }
    if (b.x + b.wall > world.w) {
      b.x = world.w - b.wall;
      b.vx = -Math.abs(b.vx) * e;
    }
    b.va *= 1 - 0.6 * dt;
    if (b.onFloor) {
      // sit back up: a spring toward upright on the shortest way round
      const tilt = Math.atan2(Math.sin(b.a), Math.cos(b.a));
      b.va += -tilt * 38 * dt;
      b.va *= 1 - 4 * dt;
    }
  }
  // soft discs: overlap pushed apart half each, closing speed reflected
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const p = bodies[i];
      const q = bodies[j];
      if (!p.live || !q.live) continue;
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const d = Math.hypot(dx, dy);
      const min = (p.r + q.r) * 0.92;
      if (d <= 0 || d >= min) continue;
      const nx = dx / d;
      const ny = dy / d;
      const half = (min - d) / 2;
      p.x -= nx * half;
      p.y -= ny * half;
      q.x += nx * half;
      q.y += ny * half;
      const closing = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (closing < 0) {
        const jn = (-(1 + e) * closing) / 2;
        p.vx -= jn * nx;
        p.vy -= jn * ny;
        q.vx += jn * nx;
        q.vy += jn * ny;
        const slide = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx;
        p.va += slide * 0.002;
        q.va -= slide * 0.002;
      }
    }
  }
  // a crowded row can shove a body back past a wall or into the floor: those have the last word
  for (const b of bodies) {
    if (!b.live) continue;
    if (b.x - b.wall < 0) b.x = b.wall;
    if (b.x + b.wall > world.w) b.x = world.w - b.wall;
    if (b.y - b.r < world.floor) {
      b.y = world.floor + b.r;
      if (b.vy < 0) b.vy = 0;
    }
    // a held body can't be shoved up out of the stage by the crowd it's dragged into
    if (b.held && hand && b.y > world.h - b.r * 0.6) b.y = world.h - b.r * 0.6;
  }
  return impacts;
}

function bodyAt(bodies, x, y) {
  for (let i = bodies.length - 1; i >= 0; i--) {
    const b = bodies[i];
    if (b.live && Math.hypot(b.x - x, b.y - y) < b.r * 0.95) return i;
  }
  return -1;
}

function arcFor(i, n, w) {
  const c = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
  return { x: w * 0.14 * c, y: w * 0.2 * c * c, deg: w * 13 * c };
}

function bendFor(top, height, viewport) {
  const seen = (viewport - top) / Math.max(1, height);
  return 1 - Math.min(1, Math.max(0, seen));
}
// #endregion

// ---------- creatures ----------

const FUR_VERT =
  'attribute vec3 aRoot;attribute vec3 aNrm;attribute vec4 aHair;' +
  'uniform float uTime,uWind,uJolt,uStroke;uniform vec3 uHand;' +
  'varying float vS;varying float vTint;varying vec3 vN;' +
  'void main(){' +
  'float s=position.y;float s2=s*s;vec3 n=normalize(aNrm);' +
  'vec3 ref=abs(n.y)<0.9?vec3(0.,1.,0.):vec3(1.,0.,0.);' +
  'vec3 u=normalize(cross(n,ref));vec3 v=cross(n,u);' +
  'float cs=cos(aHair.x),sn=sin(aHair.x);vec3 side=u*cs+v*sn;vec3 lean=v*cs-u*sn;' +
  'float len=aHair.y;' +
  'vec3 p=aRoot+side*position.x+n*s*len+lean*aHair.z*s2*len;' +
  'float sway=0.7*sin(uTime*1.1+dot(aRoot,vec3(1.6,1.2,1.4)))+0.3*sin(uTime*1.7+dot(aRoot,vec3(-2.,2.5,.6)));' +
  'vec3 wd=normalize(vec3(1.,0.,.45));wd-=n*dot(wd,n);' +
  'p+=wd*(sway*uWind*s2*len*.55);' +
  'p+=side*(sin(uTime*32.+aHair.w*40.)*uJolt*s2*len*.45);' +
  'vec3 off=aRoot-uHand;float f=uStroke*smoothstep(.42,0.,length(off));' +
  'vec3 tang=off-n*dot(off,n);tang=length(tang)>1e-4?normalize(tang):side;' +
  'p+=tang*(f*s2*len*1.5)-n*(f*s*len*.35);' +
  'vS=s;vTint=aHair.w;vN=normalize(mat3(modelMatrix)*n);' +
  'gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';

const FUR_FRAG =
  'uniform vec3 uRoot,uMid,uTip,uSun;varying float vS;varying float vTint;varying vec3 vN;' +
  'void main(){' +
  'vec3 c=mix(uRoot,uMid,smoothstep(0.,.45,vS));c=mix(c,uTip,smoothstep(.5,1.,vS));' +
  'c*=.94+vTint*.12;' +
  'float lit=max(dot(normalize(vN),normalize(uSun)),0.)*.32+.8;' +
  'c*=lit*mix(.86,1.,smoothstep(0.,.5,vS));' +
  'gl_FragColor=vec4(c,1.);}';

const EYES = {
  pills: [0.055, 0.11, 0, 0.13],
  short: [0.04, 0.06, 0, 0.1],
  dashes: [0.038, 0.13, 1.2, 0.15],
  big: [0.068, 0.11, 0, 0.115]
};

const EYE_LINE = {
  cloud: 0.05,
  flower: 0.05,
  cube: 0.05,
  triangle: -0.16,
  bean: 0.02,
  puff: -0.03
};

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function strandCard() {
  const segs = 5;
  const pos = [];
  const idx = [];
  for (let k = 0; k <= segs; k++) {
    const t = k / segs;
    const half = 0.019 * Math.pow(1 - t, 0.85) + 0.0008;
    pos.push(-half, t, 0, half, t, 0);
  }
  for (let k = 0; k < segs; k++) {
    const a = k * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return { pos, idx };
}

function initWordmark(sectionEl) {
  const frameEl = sectionEl.querySelector('.fcf-frame');
  const word = sectionEl.querySelector('.fcf-word');
  const haze = sectionEl.querySelector('.fcf-haze');
  if (!frameEl || !word) return () => {};

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glyphs = Array.from(word.querySelectorAll('.fcf-ch'));

  const syncHaze = () => {
    if (!haze) return;
    haze.style.top = '0px';
    haze.style.height = Math.max(40, Math.min(140, word.offsetTop - 4)) + 'px';
  };

  const fit = () => {
    word.style.fontSize = '100px';
    const natural = word.scrollWidth;
    if (natural > 0) {
      word.style.fontSize = Math.max(40, (100 * frameEl.clientWidth * 0.965) / natural) + 'px';
    }
    syncHaze();
  };

  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(frameEl);
  let alive = true;
  document.fonts?.ready.then(() => {
    if (alive) fit();
  }).catch(() => {});

  if (reduced) {
    return () => {
      alive = false;
      ro.disconnect();
    };
  }

  let bend = 1;
  let raf = 0;
  const aim = () => {
    const r = frameEl.getBoundingClientRect();
    return bendFor(r.top, r.height, window.innerHeight);
  };
  const paint = (w) => {
    glyphs.forEach((g, i) => {
      const a = arcFor(i, glyphs.length, w);
      g.style.transform =
        w < 1e-3
          ? ''
          : 'translate(' + a.x.toFixed(4) + 'em,' + a.y.toFixed(4) + 'em) rotate(' + a.deg.toFixed(2) + 'deg)';
    });
  };
  const tick = () => {
    raf = 0;
    const goal = aim();
    bend += (goal - bend) * 0.14;
    if (Math.abs(goal - bend) < 1e-3) bend = goal;
    paint(bend);
    if (bend !== goal) raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  bend = aim();
  paint(bend);
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);

  return () => {
    alive = false;
    ro.disconnect();
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', kick);
    window.removeEventListener('resize', kick);
    glyphs.forEach((g) => (g.style.transform = ''));
  };
}

function initFuzzyCritters(sectionEl, deps, options = {}) {
  const {
    critters = DEFAULT_CRITTERS,
    gravity = 2600,
    bounce = 0.32,
    wind = 1,
    density = 1,
    sound = true,
    volume = 0.4,
    curve = true,
    idleHops = true
  } = options;

  const THREE = deps;
  const { RoundedBoxGeometry, MeshSurfaceSampler, mergeVertices } = deps;

  const frameEl = sectionEl.querySelector('.fcf-frame');
  const word = sectionEl.querySelector('.fcf-word');
  const stage = sectionEl.querySelector('.fcf-stage');
  const haze = sectionEl.querySelector('.fcf-haze');
  if (!frameEl || !stage) return () => {};

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl;
  try {
    gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return () => {}; // no WebGL: degrade cleanly without interrupting the page
  }

  gl.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  gl.setClearColor(0x000000, 0);
  gl.domElement.className = 'fcf-canvas';
  stage.appendChild(gl.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 1, 0, -2000, 2000);
  cam.position.z = 1000;

  const world = { w: 1, h: 1, floor: 10, gravity, bounce };
  let unit = 100;

  const place = () => {
    if (haze) {
      haze.style.top = '0px';
      haze.style.height = Math.max(40, Math.min(140, (word ? word.offsetTop : 110) - 4)) + 'px';
    }
    world.w = Math.max(1, stage.clientWidth);
    world.h = Math.max(1, stage.clientHeight);
    gl.setSize(world.w, world.h, false);
    cam.right = world.w;
    cam.top = world.h;
    cam.updateProjectionMatrix();
    unit = unitFor(world.w);
    world.floor = floorFor(unit);
  };
  place();

  function darker(hex, k) {
    const s = { r: 0, g: 0, b: 0 };
    new THREE.Color(hex).getRGB(s, THREE.SRGBColorSpace);
    return new THREE.Color().setRGB(s.r * (1 - k), s.g * (1 - k), s.b * (1 - k), THREE.SRGBColorSpace);
  }

  function smooth(g) {
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    const m = mergeVertices(g, 1e-3);
    m.computeVertexNormals();
    g.dispose();
    return m;
  }

  function puffUp(outline) {
    const g = new THREE.ExtrudeGeometry(outline, {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.1,
      bevelSegments: 6,
      curveSegments: 24
    });
    g.center();
    return smooth(g);
  }

  function polar(radius, sx = 1, sy = 1, steps = 180) {
    const s = new THREE.Shape();
    for (let k = 0; k <= steps; k++) {
      const t = (k / steps) * Math.PI * 2;
      const r = radius(t);
      const x = Math.cos(t + Math.PI / 2) * r * sx;
      const y = Math.sin(t + Math.PI / 2) * r * sy;
      if (k) s.lineTo(x, y);
      else s.moveTo(x, y);
    }
    return s;
  }

  function bodyGeometry(shape) {
    if (shape === 'cube') return new RoundedBoxGeometry(1, 1, 1, 8, 0.24);
    if (shape === 'cloud') {
      return puffUp(polar((t) => 0.5 + 0.055 * Math.cos(5 * t + 0.6) + 0.03 * Math.cos(3 * t + 1.4)));
    }
    if (shape === 'flower') {
      return puffUp(polar((t) => 0.47 + 0.15 * Math.cos(5 * t)));
    }
    if (shape === 'puff') {
      const s = new THREE.Shape();
      for (let k = 0; k <= 200; k++) {
        const t = (k / 200) * Math.PI * 2;
        const top = Math.min(1, Math.max(0, Math.sin(t) * 1.6)); // bumps only along the top
        const r = 0.46 + 0.08 * Math.cos(6 * t + Math.PI) * top;
        const x = Math.cos(t) * r * 1.32;
        const y = Math.sin(t) * r * 0.82;
        if (k) s.lineTo(x, y);
        else s.moveTo(x, y);
      }
      return puffUp(s);
    }
    if (shape === 'bean') {
      const s = new THREE.Shape();
      const half = 0.64;
      const rad = 0.36;
      s.moveTo(-half + rad, -rad);
      s.lineTo(half - rad, -rad * 0.92);
      s.absarc(half - rad, 0, rad * 0.97, -Math.PI / 2, Math.PI / 2, false);
      s.lineTo(-half + rad, rad);
      s.absarc(-half + rad, 0, rad, Math.PI / 2, (Math.PI * 3) / 2, false);
      return puffUp(s);
    }
    // rounded triangle: each corner replaced by a quadratic through the vertex
    const pts = [[0, 0.6], [-0.66, -0.46], [0.66, -0.46]];
    const cut = 0.16;
    const s = new THREE.Shape();
    pts.forEach((p, k) => {
      const prev = pts[(k + 2) % 3];
      const next = pts[(k + 1) % 3];
      const lp = Math.hypot(prev[0] - p[0], prev[1] - p[1]);
      const ln = Math.hypot(next[0] - p[0], next[1] - p[1]);
      const a = [p[0] + ((prev[0] - p[0]) * cut) / lp, p[1] + ((prev[1] - p[1]) * cut) / lp];
      const b = [p[0] + ((next[0] - p[0]) * cut) / ln, p[1] + ((next[1] - p[1]) * cut) / ln];
      if (k) s.lineTo(a[0], a[1]);
      else s.moveTo(a[0], a[1]);
      s.quadraticCurveTo(p[0], p[1], b[0], b[1]);
    });
    s.closePath();
    return puffUp(s);
  }

  function halfWidth(geo, tilt, yaw) {
    const pos = geo.getAttribute('position');
    const v = new THREE.Vector3();
    const turn = new THREE.Euler(tilt, yaw, 0);
    let m = 0;
    for (let k = 0; k < pos.count; k++) {
      m = Math.max(m, Math.abs(v.fromBufferAttribute(pos, k).applyEuler(turn).x));
    }
    return m;
  }

  const clock = { value: 0 };
  const windU = { value: reduced ? 0 : wind };
  const sun = { value: new THREE.Vector3(0.4, 1, 0.8) };
  const blob = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    if (x) {
      const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
      g.addColorStop(0, 'rgba(20,20,30,0.34)');
      g.addColorStop(0.5, 'rgba(20,20,30,0.14)');
      g.addColorStop(1, 'rgba(20,20,30,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    }
    return new THREE.CanvasTexture(c);
  })();

  const card = strandCard();
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const strands = Math.round(10000 * Math.max(0.2, density) * (world.w < 640 ? 0.6 : 1));

  const bodies = [];
  const rigs = critters.map((spec, i) => {
    const k = Math.max(0.5, Math.min(1.8, spec.size ?? 1));
    const geo = bodyGeometry(spec.shape);
    geo.computeBoundingBox();
    const front = geo.boundingBox ? geo.boundingBox.max.z : 0.3;
    const yaw = -0.22 + hash(i * 3.3) * 0.3;
    const reach = halfWidth(geo, 0.16, yaw) + 0.24;
    const core = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(spec.colors[0]) }));
    const [er, el, tilt, gap] = EYES[spec.eyes];
    const eyeY = EYE_LINE[spec.shape];
    const clear = er + el / 2 + 0.09;

    // fur roots sampled over the body; strands near the eyes are trimmed so the eyes sit in a dip
    const sampler = new MeshSurfaceSampler(core).build();
    const roots = new Float32Array(strands * 3);
    const nrms = new Float32Array(strands * 3);
    const hair = new Float32Array(strands * 4);
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let s = 0; s < strands; s++) {
      const seed = s * 7.13 + i * 97;
      sampler.sample(p, n);
      n.normalize();
      let len = 0.15 * (0.86 + hash(seed + 3.1) * 0.28);
      if (n.z > 0.4 && p.z > front - 0.2) {
        const d = Math.min(Math.hypot(p.x - gap, p.y - eyeY), Math.hypot(p.x + gap, p.y - eyeY));
        if (d < clear) len *= 0.08 + 0.92 * (d / clear) ** 2;
      }
      const bend =
        n.z > 0.55
          ? (0.42 + hash(seed + 7.9) * 0.36) * Math.min(1, len / 0.12)
          : (hash(seed + 7.9) - 0.5) * 0.38;
      roots.set([p.x, p.y, p.z], s * 3);
      nrms.set([n.x, n.y, n.z], s * 3);
      hair.set([hash(seed + 5.3) * Math.PI * 2, len, bend, hash(seed + 9.2)], s * 4);
    }

    const fg = new THREE.InstancedBufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(card.pos, 3));
    fg.setIndex(card.idx);
    fg.setAttribute('aRoot', new THREE.InstancedBufferAttribute(roots, 3));
    fg.setAttribute('aNrm', new THREE.InstancedBufferAttribute(nrms, 3));
    fg.setAttribute('aHair', new THREE.InstancedBufferAttribute(hair, 4));
    fg.instanceCount = strands;

    const u = { uJolt: { value: 0 }, uStroke: { value: 0 }, uHand: { value: new THREE.Vector3(9, 9, 9) } };
    const disp = (c) => c.clone().convertLinearToSRGB();
    const fur = new THREE.Mesh(
      fg,
      new THREE.ShaderMaterial({
        vertexShader: FUR_VERT,
        fragmentShader: FUR_FRAG,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: clock,
          uWind: windU,
          uSun: sun,
          uRoot: { value: disp(darker(spec.colors[0], 0.2)) },
          uMid: { value: disp(new THREE.Color(spec.colors[0])) },
          uTip: { value: disp(new THREE.Color(spec.colors[1])) },
          ...u
        }
      })
    );
    fur.frustumCulled = false;

    const face = new THREE.Group();
    face.position.set(0, eyeY, front + 0.13);
    const pill = new THREE.CapsuleGeometry(er, el, 6, 16);
    const eyes = [];
    const pupils = [];
    for (const side of [-1, 1]) {
      const lid = new THREE.Group();
      lid.position.x = side * gap;
      const m = new THREE.Mesh(pill, white);
      m.rotation.z = -tilt;
      m.scale.z = 0.45;
      lid.add(m);
      face.add(lid);
      eyes.push(lid);
      pupils.push(m);
    }

    const inner = new THREE.Group();
    inner.add(core, fur, face);
    inner.rotation.set(0.16, yaw, 0);

    const outer = new THREE.Group();
    outer.add(inner);
    outer.scale.setScalar(unit * k);
    scene.add(outer);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })
    );
    shadow.position.z = -900;
    shadow.visible = false;
    scene.add(shadow);

    bodies.push(makeBody(unit * 0.68 * k, unit * reach * k));
    return {
      shape: spec.shape,
      reach,
      outer,
      inner,
      eyes,
      pupils,
      shadow,
      u,
      k,
      yaw,
      spin: 0,
      spinV: 0,
      sq: 0,
      sqV: 0,
      jx: 0,
      jy: 0,
      jvx: 0,
      jvy: 0,
      blinkAt: 1 + hash(i * 5.5) * 4,
      blink: -1,
      lastThud: 0
    };
  });

  // ---- sound: tiny synthesised blips, only after a gesture ----
  let audio = null;
  const wake = () => {
    if (!sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audio && AudioCtx) audio = new AudioCtx();
      if (audio && audio.state === 'suspended') void audio.resume();
    } catch {
      audio = null;
    }
  };
  const blip = (from, to, dur, gain, type = 'sine') => {
    if (!audio || audio.state !== 'running' || !sound) return;
    const t = audio.currentTime;
    const o = audio.createOscillator();
    const g = audio.createGain();
    const peak = Math.max(0, Math.min(1, volume)) * gain;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  };

  const timers = [];
  const later = (ms, fn) => {
    timers.push(window.setTimeout(fn, ms));
  };

  // ---- dropping in ----
  const leaving = bodies.map(() => 0);
  const dropIn = (i) => {
    leaving[i] = 0;
    dropStart(bodies[i], i, bodies.length, world, Math.random);
    const r = rigs[i];
    r.spin = (Math.random() - 0.5) * 2;
    r.spinV = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 4);
    r.sq = r.sqV = 0;
  };

  const drop = () => {
    timers.forEach(clearTimeout);
    timers.length = 0;
    if (reduced) {
      restInRow(bodies, world);
      return;
    }
    const start = performance.now();
    bodies.forEach((b, i) => {
      const at = i * 260 + Math.random() * 120;
      if (!b.live) {
        b.y = -9999;
        later(at, () => dropIn(i));
        return;
      }
      later(i * 70, () => {
        if (held === i) release();
        b.onFloor = false;
        b.vy = 1.25 * Math.sqrt(2 * world.gravity * Math.max(0, world.h - b.y + b.r * 1.5 + 60));
        b.vx += (Math.random() - 0.5) * 120;
        b.va += (Math.random() - 0.5) * 6;
        leaving[i] = start + 520 + at;
      });
    });
  };

  let dropped = false;
  const watch = () => {
    if (dropped) return;
    const r = frameEl.getBoundingClientRect();
    if (r.height <= 0) return;
    if (bendFor(r.top, r.height, window.innerHeight) <= 0.15 || r.bottom <= window.innerHeight + 24) {
      dropped = true;
      later(curve && !reduced ? 260 : 0, drop);
    }
  };
  window.addEventListener('scroll', watch, { passive: true });
  window.addEventListener('resize', watch);

  // ---- pointer: gaze, brushing, grab, throw, click-to-hop ----
  let hx = -1e4;
  let hy = -1e4;
  let hvx = 0;
  let hvy = 0;
  let lastMove = 0;
  let held = -1;
  let grabAt = { x: 0, y: 0 };
  let moved = false;
  let onScreen = false;

  const local = (e) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: r.bottom - e.clientY };
  };

  const track = (e) => {
    if (!onScreen && held < 0) return;
    const p = local(e);
    const now = performance.now();
    const dt = Math.max(8, now - lastMove) / 1000;
    hvx = (p.x - hx) / dt;
    hvy = (p.y - hy) / dt;
    hx = p.x;
    hy = p.y;
    lastMove = now;
    if (Math.abs(hvx) > 4000 || Math.abs(hvy) > 4000) hvx = hvy = 0;
    if (held < 0) {
      const inStage = p.x >= 0 && p.x <= world.w && p.y >= 0 && p.y <= world.h;
      frameEl.classList.toggle('fcf-over', inStage && bodyAt(bodies, p.x, p.y) >= 0);
    }
  };

  const leave = () => {
    hx = hy = -1e4;
    frameEl.classList.remove('fcf-over');
  };

  const dragMove = (e) => {
    track(e);
    if (Math.hypot(hx - grabAt.x, hy - grabAt.y) > 6) moved = true;
  };

  const release = () => {
    window.removeEventListener('pointermove', dragMove);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    window.removeEventListener('blur', release);
    frameEl.classList.remove('fcf-grab');
    const i = held;
    held = -1;
    if (i < 0) return;
    const b = bodies[i];
    b.held = false;
    if (!moved) {
      b.vy = 950 + Math.random() * 250;
      b.vx += (Math.random() - 0.5) * 300;
      b.va += (Math.random() - 0.5) * 9;
      b.onFloor = false;
      blip(220, 520, 0.12, 0.35);
      later(90, () => blip(520, 240, 0.18, 0.25));
    } else {
      const v = Math.hypot(b.vx, b.vy);
      const cap = 2600;
      if (v > cap) {
        b.vx *= cap / v;
        b.vy *= cap / v;
      }
    }
  };

  const grab = (e) => {
    if (reduced || e.target?.closest?.('.footer-bottom-row')) return;
    const p = local(e);
    const i = bodyAt(bodies, p.x, p.y);
    if (i < 0) return;
    e.preventDefault();
    wake();
    blip(520, 980, 0.07, 0.35);
    held = i;
    bodies[i].held = true;
    grabAt = p;
    moved = false;
    hx = p.x;
    hy = p.y;
    frameEl.classList.add('fcf-grab');
    window.addEventListener('pointermove', dragMove);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
  };

  window.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('mouseleave', leave);
  frameEl.addEventListener('pointerdown', grab);

  const ro = new ResizeObserver(() => {
    place();
    bodies.forEach((b, i) => {
      b.r = unit * 0.68 * rigs[i].k;
      b.wall = unit * rigs[i].reach * rigs[i].k;
      b.x = Math.min(world.w - b.wall, Math.max(b.wall, b.x));
      if (b.live && b.y - b.r < world.floor) b.y = world.floor + b.r;
    });
    if (reduced && dropped) restInRow(bodies, world);
  });
  ro.observe(stage);
  ro.observe(frameEl);

  // ---- frame loop, paused off screen ----
  let raf = 0;
  let last = performance.now();
  let time = 0;
  let nextHop = 4;
  const handLocal = new THREE.Vector3();

  const frame = (now) => {
    raf = 0;
    if (!onScreen) return;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    time += dt;
    clock.value = time;

    if (!reduced) {
      const hand = held >= 0 ? { x: hx, y: hy } : null;
      for (let s = 0; s < 3; s++) {
        const hits = stepBodies(bodies, world, dt / 3, hand);
        hits.forEach((h, i) => {
          if (h <= 0) return;
          const r = rigs[i];
          r.u.uJolt.value = h;
          r.sqV -= h * 9;
          r.jvy -= h * 2.4;
          const t = performance.now();
          if (h >= 0.12 && t - r.lastThud > 140) {
            r.lastThud = t;
            blip(150 - r.k * 30, 60, 0.16, 0.5 * h, 'triangle');
          }
        });
      }
      leaving.forEach((at, i) => {
        const b = bodies[i];
        if (at <= 0 || !b.live) return;
        if (b.y - b.r * 1.5 > world.h || now > at + 400) {
          b.live = false;
          b.y = -9999;
          b.vx = b.vy = 0;
          leaving[i] = -1;
          later(Math.max(0, at - now), () => dropIn(i));
        }
      });
    }

    const aware = hx > -1000;
    const insideStage = aware && hx >= 0 && hx <= world.w && hy >= 0 && hy <= world.h;

    bodies.forEach((b, i) => {
      const r = rigs[i];
      r.shadow.visible = b.live;
      r.outer.visible = b.live;
      if (!b.live) return;
      if (!reduced) {
        if (held < 0 && insideStage && Math.hypot(b.x - hx, b.y - hy) < b.r * 1.05) {
          b.vx += hvx * 0.06;
          if (hvy > 0) b.vy += hvy * 0.05;
          b.va -= hvx * 0.0006;
          r.inner.worldToLocal(handLocal.set(hx, hy, unit * 0.5));
          r.u.uHand.value.copy(handLocal);
          r.u.uStroke.value = Math.min(1, r.u.uStroke.value + 0.2);
        }
        r.u.uStroke.value *= Math.pow(0.05, dt);
        r.u.uJolt.value *= Math.pow(0.03, dt);

        if (r.blink < 0 && time > r.blinkAt) r.blink = 0;
        let lid = 1;
        if (r.blink >= 0) {
          r.blink += dt / 0.15;
          lid = 1 - Math.sin(Math.min(1, r.blink) * Math.PI) * 0.9;
          if (r.blink >= 1) {
            r.blink = -1;
            r.blinkAt = time + 2 + Math.random() * 4;
          }
        }
        r.eyes.forEach((g) => (g.scale.y = lid));

        const dx = aware ? hx - b.x : 0;
        const dy = aware ? hy - b.y : 0;
        const dist = Math.hypot(dx, dy) || 1;
        const reach = aware ? Math.min(1, dist / 220) : 0;
        const ca = Math.cos(-b.a);
        const sa = Math.sin(-b.a);
        const gx = ((dx / dist) * ca - (dy / dist) * sa) * reach;
        const gy = ((dx / dist) * sa + (dy / dist) * ca) * reach;

        r.jvx += (-r.jx * 140 - r.jvx * 7 - b.vx * 0.0009) * dt;
        r.jvy += (-r.jy * 140 - r.jvy * 7 - b.vy * 0.0009) * dt;
        r.jx += r.jvx * dt;
        r.jy += r.jvy * dt;

        const range = 0.035;
        r.pupils.forEach((m) => {
          let tx = gx * range + r.jx * range * 3;
          let ty = gy * range + r.jy * range * 3;
          const l = Math.hypot(tx, ty);
          if (l > range) {
            tx *= range / l;
            ty *= range / l;
          }
          m.position.x += (tx - m.position.x) * Math.min(1, dt * 14);
          m.position.y += (ty - m.position.y) * Math.min(1, dt * 14);
        });

        r.inner.rotation.x = 0.16 - gy * 0.12;
        r.inner.rotation.y = r.yaw + r.spin + gx * 0.18;
        if (b.onFloor || b.y - b.r < world.floor + 3) r.spinV += (-r.spin * 60 - r.spinV * 9) * dt;
        else r.spinV *= 1 - 0.3 * dt;
        r.spin += r.spinV * dt;

        const target = b.onFloor ? 0 : Math.min(0.14, Math.abs(b.vy) / 6000);
        r.sqV += ((target - r.sq) * 220 - r.sqV * 11) * dt;
        r.sq += r.sqV * dt;
      }

      const breath = reduced ? 1 : 1 + Math.sin(time * 2 + b.r) * 0.015;
      const sy = breath * (1 + r.sq);
      const sx = (2 - breath) * (1 - r.sq * 0.55);
      r.outer.position.set(b.x, b.y - (1 - sy) * b.r * 0.55, 0);
      r.outer.rotation.z = b.a;
      r.outer.scale.set(unit * r.k * sx, unit * r.k * sy, unit * r.k);

      const lift = Math.max(0, b.y - b.r - world.floor);
      r.shadow.position.set(b.x, world.floor - 1, -900);
      r.shadow.scale.set(b.r * 2.1 * (1 - Math.min(0.55, lift / 500)), b.r * 0.42, 1);
      r.shadow.material.opacity = 0.9 - Math.min(0.75, lift / 420);
    });

    hvx *= 0.6;
    hvy *= 0.6;

    if (idleHops && !reduced && time > nextHop) {
      nextHop = time + 3.5 + Math.random() * 3;
      const resting = bodies.filter((b) => b.live && b.onFloor && !b.held);
      const b = resting[Math.floor(Math.random() * resting.length)];
      if (b) {
        b.vy = 650 + Math.random() * 300;
        b.va += (Math.random() - 0.5) * 5;
      }
    }

    gl.render(scene, cam);
    raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(
    ([en]) => {
      onScreen = en.isIntersecting;
      if (onScreen) watch();
      if (onScreen && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    },
    { threshold: [0, 0.2, 0.4] }
  );
  io.observe(frameEl);
  watch();
  stage.classList.add('fcf-ready');

  return () => {
    timers.forEach(clearTimeout);
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('scroll', watch);
    window.removeEventListener('resize', watch);
    window.removeEventListener('pointermove', track);
    document.removeEventListener('mouseleave', leave);
    frameEl.removeEventListener('pointerdown', grab);
    window.removeEventListener('pointermove', dragMove);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    window.removeEventListener('blur', release);
    frameEl.classList.remove('fcf-over', 'fcf-grab');
    stage.classList.remove('fcf-ready');
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mat = o.material;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else if (mat) mat.dispose();
    });
    blob.dispose();
    gl.dispose();
    gl.forceContextLoss();
    gl.domElement.remove();
    if (audio) void audio.close();
  };
}
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  let disposed = false;
  const cleanupWordmark = initWordmark(sectionEl);
  let cleanupCritters = () => {};

  const cleanup = () => {
    disposed = true;
    cleanupWordmark();
    cleanupCritters();
  };

  ctx.registerSection(meta, sectionEl, cleanup);

  import('./three-critters-deps.mjs')
    .then((deps) => {
      if (disposed) return;
      cleanupCritters = initFuzzyCritters(sectionEl, deps);
    })
    .catch((err) => {
      console.warn('[FuzzyCritters] Could not initialize WebGL critter stage:', err);
    });
}
return { meta, mount };
})();

  /* =========================================================================
     BOOT ORCHESTRATOR
     ========================================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    const ctx = RegistryModule.createPortfolioContext();
    ctx.manifest = {"layers":[{"id":"layer-01-foundations","title":"Global Design Foundations & Runtime","label":"LAYER 01 / FOUNDATIONS"},{"id":"layer-02-navigation","title":"Persistent Site Header & Navigation","label":"LAYER 02 / NAVIGATION"},{"id":"layer-03-content","title":"Editorial Story & Portfolio Sections","label":"LAYER 03 / PAGE SECTIONS"},{"id":"layer-04-overlays","title":"Interactive Overlays & Dialogs","label":"LAYER 04 / OVERLAYS"},{"id":"layer-05-footer","title":"Site Footer & Colophon","label":"LAYER 05 / FOOTER"}],"sections":[{"id":"header","anchor":"navbar","layerId":"layer-02-navigation","title":"Site Header & Global Controls","label":"HEADER / NAVIGATION"},{"id":"hero","anchor":"hero","layerId":"layer-03-content","title":"Hero & Positioning","label":"01 / HERO & AVAILABILITY"},{"id":"philosophy","anchor":"philosophy","layerId":"layer-03-content","title":"Design Philosophy & Principles","label":"02 / DESIGN PHILOSOPHY"},{"id":"projects","anchor":"work","layerId":"layer-03-content","title":"Featured Case Studies","label":"03 / SIGNATURE CASE STUDIES"},{"id":"about","anchor":"about","layerId":"layer-03-content","title":"About Abey Paul","label":"04 / ABOUT THE DESIGNER"},{"id":"life-beyond","anchor":"life-beyond","layerId":"layer-03-content","title":"Life Beyond Figma, Pixels, and Prototypes","label":"04B / BEYOND THE SCREENS"},{"id":"process","anchor":"process","layerId":"layer-03-content","title":"Design Process & Methodology","label":"05 / DESIGN PROCESS"},{"id":"skills","anchor":"skills","layerId":"layer-03-content","title":"Technical Skills & Toolchains","label":"06 / SKILLS & TOOLCHAINS"},{"id":"experience","anchor":"experience","layerId":"layer-03-content","title":"Professional Experience Timeline","label":"07 / PROFESSIONAL EXPERIENCE"},{"id":"education","anchor":"education","layerId":"layer-03-content","title":"Education & Certifications","label":"08 / EDUCATION & CERTIFICATIONS"},{"id":"case-study-modal","anchor":"case-study-modal","layerId":"layer-04-overlays","title":"Interactive Case Study Reader","label":"OVERLAY / CASE STUDY MODAL"},{"id":"footer","anchor":"site-footer","layerId":"layer-05-footer","title":"Site Footer & Colophon","label":"FOOTER / SITE INDEX"},{"id":"footer-critters","anchor":"footer-critters","layerId":"layer-05-footer","title":"Interactive Critters Stage","label":"FOOTER / INTERACTIVE STAGE"}]};
    ctx.audio = AudioModule.initSoundSystem();
    ctx.theme = ThemeModule.initThemeEngine(ctx);
    ctx.cursor = CursorModule.initCustomCursor(ctx.audio);
    ctx.caseStudies = CaseStudiesStoreModule.initCaseStudiesStore(ctx, CASE_STUDIES_SEED);
    ctx.createStudio = CaseStudyStudioModule.initCaseStudyStudio;
    MotionModule.initGlobalMotion();

    // Mount all enabled section controllers independently
    Section_header.mount(document.getElementById('navbar'), ctx);
    Section_hero.mount(document.getElementById('hero'), ctx);
    Section_philosophy.mount(document.getElementById('philosophy'), ctx);
    Section_projects.mount(document.getElementById('work'), ctx);
    Section_about.mount(document.getElementById('about'), ctx);
    Section_life_beyond.mount(document.getElementById('life-beyond'), ctx);
    Section_process.mount(document.getElementById('process'), ctx);
    Section_skills.mount(document.getElementById('skills'), ctx);
    Section_experience.mount(document.getElementById('experience'), ctx);
    Section_education.mount(document.getElementById('education'), ctx);
    Section_case_study_modal.mount(document.getElementById('case-study-modal'), ctx);
    Section_footer.mount(document.getElementById('site-footer'), ctx);
    Section_footer_critters.mount(document.getElementById('footer-critters'), ctx);

    // Expose read-only architecture inspector for debugging & editing
    window.StacureArchitecture = {
      layers: ctx.manifest.layers,
      sections: ctx.inspect(),
      getSection: (id) => document.querySelector(`[data-section-id="${id}"]`),
      events: ctx.events,
      caseStudies: ctx.caseStudies
    };
  });
})();
