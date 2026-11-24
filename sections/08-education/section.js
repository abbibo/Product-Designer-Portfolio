/* [SECTION: education | 08 / EDUCATION & CERTIFICATIONS] Self-Contained Controller */
export const meta = {
  id: 'education',
  anchor: 'education',
  layerId: 'layer-03-content',
  title: 'Education & Certifications',
  label: '08 / EDUCATION & CERTIFICATIONS'
};

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
