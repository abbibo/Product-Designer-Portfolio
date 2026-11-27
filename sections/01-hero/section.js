/* [SECTION: hero | 01 / HERO & AVAILABILITY] Self-Contained Controller */
export const meta = {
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

export function mount(sectionEl, ctx) {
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
