/* [SECTION: skills | 06 / SKILLS & TOOLCHAINS] Self-Contained Controller */
export const meta = {
  id: 'skills',
  anchor: 'skills',
  layerId: 'layer-03-content',
  title: 'Technical Skills & Toolchains',
  label: '06 / SKILLS & TOOLCHAINS'
};

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
