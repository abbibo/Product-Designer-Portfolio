/* [SECTION: footer | FOOTER / SITE INDEX] Self-Contained Controller */
export const meta = {
  id: 'footer',
  anchor: 'site-footer',
  layerId: 'layer-05-footer',
  title: 'Site Footer & Colophon',
  label: 'FOOTER / SITE INDEX'
};

export function mount(footerEl, ctx) {
  if (!footerEl) return;

  const btn = footerEl.querySelector('#back-to-top');
  btn?.addEventListener('click', (e) => {
    e.preventDefault();
    ctx.audio?.click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  ctx.registerSection(meta, footerEl);
}
