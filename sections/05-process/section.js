/* [SECTION: process | 05 / DESIGN PROCESS] Self-Contained Controller */
export const meta = {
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

export function mount(sectionEl, ctx) {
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
  const shortViewportQuery = window.matchMedia ? window.matchMedia('(max-height: 520px)') : null;
  const isStaticLayout = () => Boolean((reducedMotionQuery && reducedMotionQuery.matches) || (shortViewportQuery && shortViewportQuery.matches));

  if (!trackEl || !stickyEl || !wheelEl || cards.length !== 4) {
    ctx.registerSection(meta, sectionEl);
    return;
  }

  let rafId = null;
  let lastActiveIndex = -1;
  let lastProgress = -1;

  function applyVisualState(progress) {
    if (isStaticLayout()) {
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

    ctx.audio?.click();

    if (isStaticLayout()) {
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
  if (shortViewportQuery && shortViewportQuery.addEventListener) {
    shortViewportQuery.addEventListener('change', onResizeOrMotion);
  }

  updateFromScroll(true);

  ctx.registerSection(meta, sectionEl, () => {
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', onResizeOrMotion);
    window.removeEventListener('load', onResizeOrMotion);
    if (reducedMotionQuery && reducedMotionQuery.removeEventListener) {
      reducedMotionQuery.removeEventListener('change', onResizeOrMotion);
    }
    if (shortViewportQuery && shortViewportQuery.removeEventListener) {
      shortViewportQuery.removeEventListener('change', onResizeOrMotion);
    }
    if (rafId !== null) cancelAnimationFrame(rafId);
    buttonHandlers.forEach(({ btn, handler }) => btn.removeEventListener('click', handler));
  });
}
