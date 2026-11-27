/* [SECTION: about | 04 / ABOUT THE DESIGNER] Self-Contained Controller */
export const meta = {
  id: 'about',
  anchor: 'about',
  layerId: 'layer-03-content',
  title: 'About Abey Paul',
  label: '04 / ABOUT THE DESIGNER'
};

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
