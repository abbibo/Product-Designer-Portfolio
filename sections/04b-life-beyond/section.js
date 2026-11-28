/* [SECTION: life-beyond | 04B / BEYOND THE SCREENS] Collage Lightbox Controller */
export const meta = {
  id: 'life-beyond',
  anchor: 'life-beyond',
  layerId: 'layer-03-content',
  title: 'Life Beyond Figma, Pixels, and Prototypes',
  label: '04B / BEYOND THE SCREENS'
};

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const cleanups = [];
  const trigger = sectionEl.querySelector('#life-collage-trigger');
  const collageImg = sectionEl.querySelector('#life-collage-img');
  const lightbox = sectionEl.querySelector('#life-lightbox');
  const lbImg = sectionEl.querySelector('#life-lb-img');
  const lbClose = sectionEl.querySelector('#life-lb-close');

  function openLightbox() {
    if (!lightbox || !lbImg || !collageImg) return;
    lbImg.src = collageImg.currentSrc || collageImg.src;
    lbImg.alt = collageImg.alt || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    ctx.audio?.click();
    lbClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    ctx.audio?.click();
    trigger?.focus();
  }

  if (trigger) {
    trigger.addEventListener('click', openLightbox);
    cleanups.push(() => trigger.removeEventListener('click', openLightbox));
  }

  sectionEl.querySelectorAll('[data-life-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
    cleanups.push(() => el.removeEventListener('click', closeLightbox));
  });

  if (lbClose) {
    lbClose.addEventListener('click', closeLightbox);
    cleanups.push(() => lbClose.removeEventListener('click', closeLightbox));
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && lightbox?.classList.contains('open')) {
      closeLightbox();
    }
  };
  document.addEventListener('keydown', onKeyDown);
  cleanups.push(() => document.removeEventListener('keydown', onKeyDown));

  ctx.registerSection(meta, sectionEl, () => cleanups.forEach((fn) => fn()));
}
