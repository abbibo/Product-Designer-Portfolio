/* [SECTION TEMPLATE] Self-Contained Controller */
export const meta = {
  id: 'custom-section',
  anchor: 'custom-section',
  layerId: 'layer-03-content',
  title: 'Custom Section Title',
  label: 'XX / CUSTOM SECTION'
};

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;
  ctx.registerSection(meta, sectionEl);
}
