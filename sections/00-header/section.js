/* [SECTION: header | HEADER / NAVIGATION] Self-Contained Controller */
export const meta = {
  id: 'header',
  anchor: 'navbar',
  layerId: 'layer-02-navigation',
  title: 'Site Header & Global Controls',
  label: 'HEADER / NAVIGATION'
};

export function mount(headerEl, ctx) {
  if (!headerEl) return;

  const trigger = headerEl.querySelector('#mobile-menu-trigger');
  const menu = headerEl.querySelector('#nav-menu');
  const links = headerEl.querySelectorAll('.nav-anchor');

  const onScroll = () => {
    headerEl.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function openMenu() {
    trigger.setAttribute('aria-expanded', 'true');
    trigger.classList.add('active');
    menu.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.classList.remove('active');
    menu.classList.remove('active');
    document.body.style.overflow = '';
  }

  let onResize = null;
  if (trigger && menu) {
    trigger.addEventListener('click', () => {
      const isExp = trigger.getAttribute('aria-expanded') === 'true';
      if (isExp) closeMenu(); else openMenu();
      ctx.audio?.click();
    });

    links.forEach((l) => l.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('active')) {
        closeMenu();
        trigger.focus();
      }
    });

    onResize = () => {
      if (window.innerWidth > 1080 && menu.classList.contains('active')) {
        closeMenu();
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
  }

  // Adaptive ScrollSpy automatically tracks whichever sections are mounted in <main> plus footer contact
  const pageSections = document.querySelectorAll('main section[id], #footer-contact');
  if ('IntersectionObserver' in window && pageSections.length > 0) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          links.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    pageSections.forEach((s) => spy.observe(s));
  }

  ctx.registerSection(meta, headerEl, () => {
    window.removeEventListener('scroll', onScroll);
    if (onResize) window.removeEventListener('resize', onResize);
  });
}
