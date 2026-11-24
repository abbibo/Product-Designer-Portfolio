/* [SECTION: experience | 07 / PROFESSIONAL EXPERIENCE] Self-Contained Controller */
export const meta = {
  id: 'experience',
  anchor: 'experience',
  layerId: 'layer-03-content',
  title: 'Professional Experience Timeline',
  label: '07 / PROFESSIONAL EXPERIENCE'
};

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
