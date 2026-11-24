/* [SECTION: hero | 01 / HERO & AVAILABILITY] Self-Contained Controller */
export const meta = {
  id: 'hero',
  anchor: 'hero',
  layerId: 'layer-03-content',
  title: 'Hero & Positioning',
  label: '01 / HERO & AVAILABILITY'
};

export function mount(sectionEl, ctx) {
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
