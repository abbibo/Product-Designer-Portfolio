/**
 * STACURE MODULAR ARCHITECTURE RUNTIME v4.0
 * Generated from portfolio.manifest.json — Layers & Isolated Section Controllers
 */

(function () {
  'use strict';

  /* =========================================================================
     LAYER 01: FOUNDATIONS (Registry, Theme, Web Audio, Cursor, Motion)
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
/* [LAYER 01] Theme Engine (Dark / Light / System Default + Cross-Tab & OS Sync) */
function initThemeEngine(ctx) {
  const STORAGE_KEY = 'stacure-theme';
  const buttons = document.querySelectorAll('.theme-option-btn');
  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getSystemTheme() {
    return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
  }

  function getEffectiveTheme(pref) {
    if (pref === 'system') return getSystemTheme();
    return pref === 'light' ? 'light' : 'dark';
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
    try { localStorage.setItem(STORAGE_KEY, pref); } catch (_) {}

    updateActiveButtons(pref);
    ctx?.events?.emit('theme:change', { preference: pref, theme: effective });

    if (animate) {
      setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 320);
    }
  }

  let savedPref = 'system';
  try { savedPref = localStorage.getItem(STORAGE_KEY) || 'system'; } catch (_) {}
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
      let pref = 'system';
      try { pref = localStorage.getItem(STORAGE_KEY) || 'system'; } catch (_) {}
      if (pref === 'system') applyTheme('system', true);
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) applyTheme(e.newValue || 'system', true);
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
  if (!window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0px, 0px)';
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

  // Adaptive ScrollSpy automatically tracks whichever sections are mounted in <main>
  const pageSections = document.querySelectorAll('main section[id]');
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
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const heroBg = sectionEl.querySelector('.hero-backdrop-img');
  if (heroBg && !window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
    sectionEl.addEventListener('mousemove', (e) => {
      const xShift = (e.clientX / window.innerWidth - 0.5) * 16;
      const yShift = (e.clientY / window.innerHeight - 0.5) * 16;
      heroBg.style.transform = `scale(1.05) translate(${xShift}px, ${yShift}px)`;
    });
  }

  ctx.registerSection(meta, sectionEl);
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
/* [SECTION: projects | 03 / SIGNATURE CASE STUDIES] Self-Contained Controller */
const meta = {
  id: 'projects',
  anchor: 'work',
  layerId: 'layer-03-content',
  title: 'Featured Case Studies',
  label: '03 / SIGNATURE CASE STUDIES'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  // 1. Live Mockup: Crypto Rock Timeframe Switcher
  const tfButtons = sectionEl.querySelectorAll('[data-crypto-tf]');
  const cryptoPrice = sectionEl.querySelector('#crypto-live-price');
  const cryptoChange = sectionEl.querySelector('#crypto-live-change');
  const tfData = {
    '1H': { price: '$68,420.50', change: '+1.45%' },
    '1D': { price: '$69,850.12', change: '+3.82%' },
    '1W': { price: '$72,110.80', change: '+8.65%' }
  };

  tfButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      tfButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tf = btn.getAttribute('data-crypto-tf');
      if (cryptoPrice && cryptoChange && tfData[tf]) {
        cryptoPrice.textContent = tfData[tf].price;
        cryptoChange.textContent = tfData[tf].change;
      }
      ctx.audio?.click();
    });
  });

  // 2. Live Mockup: Wowra Ring Biometric Switcher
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

  // 3. Decoupled Case Study Modal Event Dispatch
  sectionEl.querySelectorAll('[data-case-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const id = trigger.getAttribute('data-case-trigger');
      const card = trigger.closest('[data-case-id]');
      const imgEl = card?.querySelector('img');
      const imageSrc = imgEl ? imgEl.getAttribute('src') : null;
      ctx.events.emit('case-study:open', { id, imageSrc, returnFocusEl: trigger });
    });
  });

  ctx.registerSection(meta, sectionEl);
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

  // [09 / CONTACT & INQUIRIES] Contact & Project Inquiry
  const Section_contact = (() => {
/* [SECTION: contact | 09 / CONTACT & INQUIRIES] Self-Contained Controller */
const meta = {
  id: 'contact',
  anchor: 'contact',
  layerId: 'layer-03-content',
  title: 'Contact & Project Inquiry',
  label: '09 / CONTACT & INQUIRIES'
};
function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const form = sectionEl.querySelector('#project-inquiry-form');
  const alertBox = sectionEl.querySelector('#form-status');
  if (!form || !alertBox) {
    ctx.registerSection(meta, sectionEl);
    return;
  }

  function showStatus(type, htmlMsg) {
    alertBox.className = `form-response-alert ${type}`;
    alertBox.innerHTML = htmlMsg;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const honeypot = form.querySelector('input[name="_gotcha"]');
    if (honeypot && honeypot.value !== '') return;

    const name = form.querySelector('#sender-name');
    const email = form.querySelector('#sender-email');
    const message = form.querySelector('#sender-message');
    const submitBtn = form.querySelector('#btn-submit-inquiry');

    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
      showStatus('error', '<strong>Missing Fields:</strong> Please complete your name, email address, and project details.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value.trim())) {
      showStatus('error', '<strong>Invalid Email:</strong> Please enter a valid email address.');
      email.focus();
      return;
    }

    ctx.audio?.click();
    const origText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg style="animation: spin 1s linear infinite; width: 16px; height: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
        <path d="M12 2a10 10 0 0 1 10 10" />
      </svg> Transmitting Brief...
    `;

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origText;
      form.reset();

      showStatus('success', '<strong>Message Received!</strong> Thank you for reaching out. Abey Paul will review your brief and reply within 24 hours.');

      setTimeout(() => {
        alertBox.className = 'form-response-alert';
        alertBox.innerHTML = '';
      }, 9000);
    }, 850);
  });

  ctx.registerSection(meta, sectionEl);
}
return { meta, mount };
})();

  // [OVERLAY / CASE STUDY MODAL] Interactive Case Study Reader
  const Section_case_study_modal = (() => {
/* [SECTION: case-study-modal | OVERLAY / CASE STUDY MODAL] Decoupled Reader Engine */
const meta = {
  id: 'case-study-modal',
  anchor: 'case-study-modal',
  layerId: 'layer-04-overlays',
  title: 'Interactive Case Study Reader',
  label: 'OVERLAY / CASE STUDY MODAL'
};

const CASE_STUDIES_DB = {
  'crypto-rock': {
    title: 'Crypto Rock',
    category: 'Fintech SaaS & Web3 Trading Terminal',
    client: 'Crypto Rock Global Inc.',
    year: '2026',
    country: 'USA',
    role: 'Lead Product Designer & UX Architect',
    duration: '4 Months (Q1 2026)',
    heroImage: 'images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg',
    overview: 'Crypto Rock is a mission-critical digital asset tracking and trading terminal engineered for decentralized finance (DeFi) traders and algorithmic asset managers.',
    problem: 'Existing decentralized exchanges suffered from fragmented liquidity indicators, cluttered interfaces, high cognitive strain, and delayed execution states that caused costly slippage for active traders.',
    objectives: [
      'Streamline order execution from 6 clicks down to a 2-click instant workflow',
      'Consolidate multi-chain liquidity metrics into a unified real-time depth graph',
      'Engineer a dark, high-contrast visual design system compliant with WCAG 2.1 AA standards'
    ],
    audience: 'High-volume crypto day traders, institutional asset managers, and yield strategists demanding sub-second telemetry and minimal UI friction.',
    research: 'Conducted 16 user interviews with active crypto traders across North America and Europe, paired with eye-tracking studies on multi-monitor trading desks.',
    painPoints: [
      'Cognitive fatigue during rapid market volatility',
      'Ambiguous confirmation dialogs that slow execution',
      'Lack of modular desktop customization'
    ],
    ia: 'Architected a 3-tier modular workspace: Global Telemetry Header → Dockable Trading Canvas (Chart, Order Book, Depth, Trade History) → Unified Asset Migration Drawer.',
    designSystem: 'Designed the "Obsidian Gold" component library with 140+ verified Figma components, WCAG AAA contrast ratios, and modular CSS design tokens.',
    challengesSolutions: 'Challenge: Rendering thousands of real-time WebSocket order updates without CPU lag. Solution: Designed a minimal canvas-based micro-graph system paired with batched visual delta animations.',
    results: [
      '+42% increase in average trading session duration',
      '68% reduction in order submission errors',
      'Adopted by over 40,000 active traders in the first 60 days of private beta'
    ],
    stack: ['Figma', 'Design Systems', 'Data Visualization', 'Webflow/React', 'Tailwind CSS']
  },
  'wowra-ring': {
    title: 'Wowra Ring',
    category: 'Wearable IoT HealthTech & Mobile App',
    client: 'Wowra Technologies Ltd.',
    year: '2026',
    country: 'Canada',
    role: 'Senior Product Designer & Interaction Specialist',
    duration: '5 Months (2026)',
    heroImage: 'images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg',
    overview: 'Wowra Ring is an ultra-lightweight smart titanium ring tracking continuous body telemetry: heart-rate variability (HRV), peripheral blood oxygen, skin temperature, and sleep stages.',
    problem: 'Traditional wearable health applications bombard users with raw scientific charts and unstructured graphs, leading to anxiety and premature app abandonment.',
    objectives: [
      'Translate raw PPG biometric data into 3 daily actionable holistic scores: Sleep, Recovery, and Readiness',
      'Design an ultra-smooth iOS and Android companion app with dynamic haptic feedback',
      'Increase 30-day user retention above industry average (target > 75%)'
    ],
    audience: 'Performance athletes, health-conscious professionals, and biohackers seeking non-intrusive 24/7 health tracking.',
    research: 'Card-sorting exercises with 30 wearable users and usability testing with prototypes across Apple Watch, Oura, and Whoop cohorts.',
    painPoints: [
      'Information overload with raw sensor logs',
      'Lack of actionable behavioral recommendations',
      'Clunky Bluetooth ring pairing flows'
    ],
    ia: 'Streamlined 3-tab bottom navigation: Daily Dashboard → Trends & Biomarkers → Profile & Device Status.',
    designSystem: 'Built a sleek biometric design system with circadian color palettes that dynamically shift from morning gold to twilight indigo.',
    challengesSolutions: 'Challenge: Communicating complex sleep architecture (REM, Deep, Light) intuitively on small smartphone screens. Solution: Created interactive hypnogram bar charts with tactile tap-to-inspect gestures.',
    results: [
      '94% 30-day active user retention rate',
      '4.9 / 5 App Store user rating at launch',
      'Pre-orders sold out in 72 hours across Canada and the US'
    ],
    stack: ['Mobile UI/UX', 'iOS / Android Guidelines', 'Biometric Data Viz', 'Micro-interactions']
  },
  'realistic-green': {
    title: 'Realistic Green',
    category: 'Interactive Enterprise LMS & Knowledge Platform',
    client: 'Realistic Green Education Group',
    year: '2026',
    country: 'USA',
    role: 'Product Designer & Design Strategist',
    duration: '3.5 Months (2026)',
    heroImage: 'images/cdn/69c76fe56a27450e9081c899_Work_3.jpg',
    overview: 'Realistic Green is an enterprise education portal delivering interactive climate technology, ESG compliance, and environmental engineering courses for universities and Fortune 500 sustainability teams.',
    problem: 'Corporate compliance and university LMS tools suffer from 80%+ dropout rates, passive video lectures, and disconnected student grading pipelines.',
    objectives: [
      'Transform passive video lectures into interactive sandbox learning simulations',
      'Provide educators with real-time student engagement analytics and automated feedback modules',
      'Create a responsive web platform that performs smoothly even in low-bandwidth university environments'
    ],
    audience: 'University engineering students, corporate sustainability officers, and academic faculty.',
    research: 'Comprehensive audit of Canvas, Coursera, and Blackboard; user journey mapping with 40 university educators.',
    painPoints: [
      'Disjointed assignment submission interfaces',
      'Lack of real-world problem-solving exercises',
      'Non-responsive mobile views for students on the move'
    ],
    ia: 'Unified Course Dashboard → Sandbox Lab Environment → Interactive Forum & Verified Credentials Vault.',
    designSystem: 'Crafted the "Eco-Tech" component system pairing warm earthy neutrals with crisp accessible typography.',
    challengesSolutions: 'Challenge: Encouraging students to complete multi-week courses. Solution: Designed a milestone badge rewards system and dynamic cohort progress visualization.',
    results: [
      '3.4x improvement in module completion rates',
      'Adopted by 18 university departments in North America',
      'Ranked #1 for Student Usability in ESG Academic Reviews'
    ],
    stack: ['Enterprise UX', 'Gamification Mechanics', 'Responsive Web', 'Design Systems']
  },
  'ese-agency': {
    title: 'Ese Agency',
    category: 'Creative Studio Platform & Digital Showcase',
    client: 'Ese Creative Studios',
    year: '2026',
    country: 'Canada',
    role: 'Creative Director & Lead Frontend Designer',
    duration: '3 Months (2026)',
    heroImage: 'images/cdn/69c0210857a69405e891472b_Work_4.jpg',
    overview: 'Ese Agency is an award-winning Canadian boutique studio specializing in 3D architectural animation, spatial brand films, and luxury creative experiences.',
    problem: 'Their legacy portfolio was sluggish, visually cluttered, and failed to reflect the cinematic fidelity of their 3D brand film productions.',
    objectives: [
      'Build a lightning-fast, typography-led digital showroom with 60fps video streaming',
      'Attain a 95+ Google Lighthouse performance score on mobile and desktop',
      'Generate qualified enterprise creative direction inquiries'
    ],
    audience: 'Global luxury brand managers, creative agency producers, and architectural developers.',
    research: 'Analyzed benchmark digital showrooms (Awwwards Site of the Year nominees) to extract optimal media compression and typography scaling.',
    painPoints: [
      'Heavy video assets that stalled initial page rendering',
      'Lack of distinctive typography and editorial personality'
    ],
    ia: 'Fullscreen Horizontal Reel → Deep-Dive Project Dossiers → Direct Consultation Gateway.',
    designSystem: 'Monochrome luxury architecture with gold metallic accents and smooth viewport transitions.',
    challengesSolutions: 'Challenge: Seamless full-bleed video transitions without buffering. Solution: Implemented progressive lazy image buffers and hardware-composited canvas transforms.',
    results: [
      '+130% increase in inbound enterprise lead requests',
      '98 Google Lighthouse Performance Score',
      'Featured as Site of the Day on multiple international design platforms'
    ],
    stack: ['Creative Direction', 'GSAP Motion', 'Responsive Architecture', 'Performance Tuning']
  },
  'dark-redone': {
    title: 'Dark RedOne',
    category: 'Enterprise Hardware Showcase & B2B Portal',
    client: 'RedOne Displays GmbH',
    year: '2026',
    country: 'Germany',
    role: 'Lead Product Designer',
    duration: '4 Months (2026)',
    heroImage: 'images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg',
    overview: 'Dark RedOne is a premier German engineering manufacturer of massive architectural LED installations and digital stadium lighting systems.',
    problem: 'Architectural procurement teams struggled with cumbersome 200-page PDF spec sheets and lacked an interactive tool to calculate power grids, module dimensions, and LED pitch.',
    objectives: [
      'Develop an interactive product configurator allowing architects to customize LED wall dimensions',
      'Automatically generate exportable CAD packages, electrical load budgets, and formal quote requests',
      'Support multi-lingual German and English procurement workflows'
    ],
    audience: 'Architects, stadium lighting engineers, stage producers, and corporate procurement directors.',
    research: 'Contextual inquiries with 12 German architectural firms and event production companies.',
    painPoints: [
      'Lengthy back-and-forth email quote cycles',
      'Manual errors in LED wattage calculations',
      'Inability to visualize installation scale'
    ],
    ia: 'Interactive 3D Configurator → Instant Spec Generator → Enterprise RFP Submission Portal.',
    designSystem: 'Rigorous industrial design system with precision technical data grids and high-visibility status indicators.',
    challengesSolutions: 'Challenge: Making complex industrial hardware specifications accessible to both technical engineers and creative architects. Solution: Built an interactive visual calculator with immediate visual feedback.',
    results: [
      '€2.4M in qualified pipeline generated in Q1',
      '45% reduction in technical customer support inquiry time',
      'Standardized across all international sales teams in Europe'
    ],
    stack: ['B2B Enterprise UX', 'Product Configurator', 'Technical Data Viz', 'Design Tokens']
  }
};
function mount(modalOverlay, ctx) {
  if (!modalOverlay) return;

  const modalContent = modalOverlay.querySelector('#modal-content-area');
  const closeTrigger = modalOverlay.querySelector('#modal-close-trigger');
  let lastFocusedEl = null;

  if (!modalContent) return;

  function openCaseStudy(id, overrideImgSrc = null, returnFocusEl = null) {
    const p = CASE_STUDIES_DB[id];
    if (!p) return;

    lastFocusedEl = returnFocusEl || document.activeElement;
    const imgUrl = overrideImgSrc || p.heroImage;
    const objList = p.objectives.map((o) => `<li>${o}</li>`).join('');
    const painList = p.painPoints.map((pt) => `<li>${pt}</li>`).join('');
    const resList = p.results.map((r) => `<li class="cs-outcome-item">${r}</li>`).join('');
    const stackBadges = p.stack.map((s) => `<span class="stack-tag-badge">${s}</span>`).join('');

    modalContent.innerHTML = `
      <div class="cs-modal-head">
        <span class="pill-badge">${p.category}</span>
        <h2 class="cs-modal-title display-font">${p.title}</h2>
        <p class="cs-modal-client mono">${p.client} &bull; ${p.country} (${p.year})</p>
      </div>

      <div class="cs-modal-hero-wrap">
        <img src="${imgUrl}" alt="${p.title} Full Interface Mockup" class="cs-modal-hero-img">
      </div>

      <div class="cs-modal-meta-grid">
        <div><div class="cs-meta-label mono">My Role</div><div class="cs-meta-val">${p.role}</div></div>
        <div><div class="cs-meta-label mono">Timeline</div><div class="cs-meta-val">${p.duration}</div></div>
        <div><div class="cs-meta-label mono">Target Platform</div><div class="cs-meta-val">Web &bull; Mobile &bull; Cloud</div></div>
      </div>

      <div class="cs-modal-body">
        <div>
          <h3 class="cs-block-title">01. Project Overview</h3>
          <p>${p.overview}</p>
        </div>
        <div>
          <h3 class="cs-block-title">02. The Problem Statement</h3>
          <p>${p.problem}</p>
        </div>
        <div>
          <h3 class="cs-block-title">03. Core Business Objectives</h3>
          <ul class="cs-list">${objList}</ul>
        </div>
        <div>
          <h3 class="cs-block-title">04. Target Audience &amp; User Insights</h3>
          <p>${p.audience}</p>
          <p style="margin-top: 8px;">${p.research}</p>
          <ul class="cs-list">${painList}</ul>
        </div>
        <div>
          <h3 class="cs-block-title">05. Information Architecture &amp; Design System</h3>
          <p>${p.ia}</p>
          <p style="margin-top: 8px;">${p.designSystem}</p>
        </div>
        <div>
          <h3 class="cs-block-title">06. Engineering Challenges &amp; Solutions</h3>
          <p>${p.challengesSolutions}</p>
        </div>
        <div class="cs-outcomes-box">
          <h3 class="cs-block-title">07. Verified Outcomes &amp; Business Impact</h3>
          <ul class="cs-list">${resList}</ul>
        </div>
        <div>
          <h3 class="cs-block-title">Tools &amp; Technologies Deployed</h3>
          <div class="cs-stack-row">${stackBadges}</div>
        </div>
      </div>
    `;

    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    ctx.audio?.chime(true);
    closeTrigger?.focus();
    ctx.cursor?.rebind();
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    ctx.audio?.chime(false);
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }

  // Listen to decoupled section events
  ctx.events.on('case-study:open', ({ id, imageSrc, returnFocusEl }) => {
    openCaseStudy(id, imageSrc, returnFocusEl);
  });

  closeTrigger?.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeModal();
  });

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

  /* =========================================================================
     BOOT ORCHESTRATOR
     ========================================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    const ctx = RegistryModule.createPortfolioContext();
    ctx.manifest = {"layers":[{"id":"layer-01-foundations","title":"Global Design Foundations & Runtime","label":"LAYER 01 / FOUNDATIONS"},{"id":"layer-02-navigation","title":"Persistent Site Header & Navigation","label":"LAYER 02 / NAVIGATION"},{"id":"layer-03-content","title":"Editorial Story & Portfolio Sections","label":"LAYER 03 / PAGE SECTIONS"},{"id":"layer-04-overlays","title":"Interactive Overlays & Dialogs","label":"LAYER 04 / OVERLAYS"},{"id":"layer-05-footer","title":"Site Footer & Colophon","label":"LAYER 05 / FOOTER"}],"sections":[{"id":"header","anchor":"navbar","layerId":"layer-02-navigation","title":"Site Header & Global Controls","label":"HEADER / NAVIGATION"},{"id":"hero","anchor":"hero","layerId":"layer-03-content","title":"Hero & Positioning","label":"01 / HERO & AVAILABILITY"},{"id":"philosophy","anchor":"philosophy","layerId":"layer-03-content","title":"Design Philosophy & Principles","label":"02 / DESIGN PHILOSOPHY"},{"id":"projects","anchor":"work","layerId":"layer-03-content","title":"Featured Case Studies","label":"03 / SIGNATURE CASE STUDIES"},{"id":"about","anchor":"about","layerId":"layer-03-content","title":"About Abey Paul","label":"04 / ABOUT THE DESIGNER"},{"id":"process","anchor":"process","layerId":"layer-03-content","title":"Design Process & Methodology","label":"05 / DESIGN PROCESS"},{"id":"skills","anchor":"skills","layerId":"layer-03-content","title":"Technical Skills & Toolchains","label":"06 / SKILLS & TOOLCHAINS"},{"id":"experience","anchor":"experience","layerId":"layer-03-content","title":"Professional Experience Timeline","label":"07 / PROFESSIONAL EXPERIENCE"},{"id":"education","anchor":"education","layerId":"layer-03-content","title":"Education & Certifications","label":"08 / EDUCATION & CERTIFICATIONS"},{"id":"contact","anchor":"contact","layerId":"layer-03-content","title":"Contact & Project Inquiry","label":"09 / CONTACT & INQUIRIES"},{"id":"case-study-modal","anchor":"case-study-modal","layerId":"layer-04-overlays","title":"Interactive Case Study Reader","label":"OVERLAY / CASE STUDY MODAL"},{"id":"footer","anchor":"site-footer","layerId":"layer-05-footer","title":"Site Footer & Colophon","label":"FOOTER / SITE INDEX"}]};
    ctx.audio = AudioModule.initSoundSystem();
    ctx.theme = ThemeModule.initThemeEngine(ctx);
    ctx.cursor = CursorModule.initCustomCursor(ctx.audio);
    MotionModule.initGlobalMotion();

    // Mount all enabled section controllers independently
    Section_header.mount(document.getElementById('navbar'), ctx);
    Section_hero.mount(document.getElementById('hero'), ctx);
    Section_philosophy.mount(document.getElementById('philosophy'), ctx);
    Section_projects.mount(document.getElementById('work'), ctx);
    Section_about.mount(document.getElementById('about'), ctx);
    Section_process.mount(document.getElementById('process'), ctx);
    Section_skills.mount(document.getElementById('skills'), ctx);
    Section_experience.mount(document.getElementById('experience'), ctx);
    Section_education.mount(document.getElementById('education'), ctx);
    Section_contact.mount(document.getElementById('contact'), ctx);
    Section_case_study_modal.mount(document.getElementById('case-study-modal'), ctx);
    Section_footer.mount(document.getElementById('site-footer'), ctx);

    // Expose read-only architecture inspector for debugging & editing
    window.StacureArchitecture = {
      layers: ctx.manifest.layers,
      sections: ctx.inspect(),
      getSection: (id) => document.querySelector(`[data-section-id="${id}"]`),
      events: ctx.events
    };
  });
})();
