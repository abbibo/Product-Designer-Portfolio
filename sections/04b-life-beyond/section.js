/* [SECTION: life-beyond | 04B / BEYOND THE SCREENS] Interactive Scrapbook & Lightbox Controller */
export const meta = {
  id: 'life-beyond',
  anchor: 'life-beyond',
  layerId: 'layer-03-content',
  title: 'Life Beyond Figma, Pixels, and Prototypes',
  label: '04B / BEYOND THE SCREENS'
};

const LIFE_MEMORIES = [
  {
    key: 'camera',
    kicker: '01 / BEHIND A CAMERA',
    title: 'Always behind a camera',
    desc: 'Framing quiet everyday light on 35mm — looking for geometry, human moments, and natural shadows outside the interface grid.',
    src: 'images/life/camera.jpg',
    alt: 'Hands holding a classic silver-and-black 35mm rangefinder camera in golden sunlight'
  },
  {
    key: 'travel-1',
    kicker: '02 / EXPLORING NEW PLACES',
    title: 'Wandering slow streets',
    desc: 'Getting intentionally lost down unfamiliar stone alleys with a camera in hand, noticing textures, signage, and local rhythm.',
    src: 'images/life/travel-1.jpg',
    alt: 'Quiet sunlit historic cobblestone street framed by stone archways'
  },
  {
    key: 'travel-2',
    kicker: '03 / EXPLORING NEW PLACES',
    title: 'Golden hour by the water',
    desc: 'Stopping wherever twilight catches coastal cliffs and warm streetlamps before heading back.',
    src: 'images/life/travel-2.jpg',
    alt: 'Scenic coastal village rooftops glowing softly at golden twilight'
  },
  {
    key: 'mountains-1',
    kicker: '04 / MOUNTAIN ESCAPE',
    title: 'Misty high-altitude mornings',
    desc: 'Trading city notifications for pine ridges, shifting fog, and crisp mountain air.',
    src: 'images/life/mountains-1.jpg',
    alt: 'Misty Himalayan mountain ridges wrapped in morning clouds and pine trees'
  },
  {
    key: 'mountains-2',
    kicker: '05 / MOUNTAIN ESCAPE',
    title: 'Planning the next ridge trail',
    desc: 'Always keeping a shortlist of scenic ridge walks and quiet mountain valleys queued up for the next break.',
    src: 'images/life/mountains-2.jpg',
    alt: 'Winding scenic ridge trail overlooking green mountain valleys'
  },
  {
    key: 'crochet',
    kicker: '06 / HANDMADE CRAFT',
    title: 'Experimenting with crochet',
    desc: 'Tactile loop-by-loop craft away from screens — testing textures, yarn weights, and earthy color palettes by hand.',
    src: 'images/life/crochet.jpg',
    alt: 'Handmade crochet granny squares in olive, cream, and terracotta yarn with a wooden hook'
  },
  {
    key: 'sketchbook',
    kicker: '07 / ANALOG SKETCHING',
    title: 'Lost in a sketchbook',
    desc: 'Paper comes before Figma: landscape studies, rapid thumbnails, and raw product ideas sketched out in ink and graphite.',
    src: 'images/life/sketchbook.jpg',
    alt: 'Open cream sketchbook showing ink mountain drawings and minimalist wireframe thumbnails with pen and pencil'
  },
  {
    key: 'friends-cozy',
    kicker: '08 / COMFORT SHOW & PLAYLISTS',
    title: 'Friends in the background',
    desc: 'Winding down late evenings with familiar coffeehouse episodes playing softly alongside an old-school playlist.',
    src: 'images/life/friends-cozy.jpg',
    alt: 'Cozy evening table with laptop playing a warm 90s coffeehouse sitcom scene beside a ceramic mug and knit blanket'
  }
];

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const cleanups = [];

  // 1. Interactive Cassette Tape Toggle
  const cassetteBtn = sectionEl.querySelector('#life-cassette-toggle');
  const cassetteStatus = sectionEl.querySelector('#life-cassette-status span:last-child');
  if (cassetteBtn) {
    const onToggleCassette = () => {
      const nextPlaying = !cassetteBtn.classList.contains('is-playing');
      cassetteBtn.classList.toggle('is-playing', nextPlaying);
      cassetteBtn.setAttribute('aria-pressed', String(nextPlaying));
      if (cassetteStatus) {
        cassetteStatus.textContent = nextPlaying ? 'NOW SPINNING • SIDE A' : 'TAP TO PLAY TAPE';
      }
      ctx.audio?.chime(nextPlaying);
    };
    cassetteBtn.addEventListener('click', onToggleCassette);
    cleanups.push(() => cassetteBtn.removeEventListener('click', onToggleCassette));
  }

  // 2. Accessible Memory Lightbox
  const lightbox = sectionEl.querySelector('#life-lightbox');
  const lbImg = sectionEl.querySelector('#life-lb-img');
  const lbKicker = sectionEl.querySelector('#life-lb-kicker');
  const lbTitle = sectionEl.querySelector('#life-lb-title');
  const lbDesc = sectionEl.querySelector('#life-lb-desc');
  const lbClose = sectionEl.querySelector('#life-lb-close');
  const lbPrev = sectionEl.querySelector('#life-lb-prev');
  const lbNext = sectionEl.querySelector('#life-lb-next');
  const previewBtns = Array.from(sectionEl.querySelectorAll('[data-life-preview]'));

  let activeIndex = -1;
  let lastTriggerEl = null;

  function renderMemory(index) {
    const item = LIFE_MEMORIES[index];
    if (!item || !lbImg || !lbKicker || !lbTitle || !lbDesc) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbKicker.textContent = item.kicker;
    lbTitle.textContent = item.title;
    lbDesc.textContent = item.desc;
  }

  function openLightbox(key, triggerEl) {
    const idx = LIFE_MEMORIES.findIndex((m) => m.key === key);
    if (idx < 0 || !lightbox) return;
    activeIndex = idx;
    lastTriggerEl = triggerEl || null;
    renderMemory(activeIndex);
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
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
    activeIndex = -1;
  }

  function stepMemory(delta) {
    if (activeIndex < 0) return;
    activeIndex = (activeIndex + delta + LIFE_MEMORIES.length) % LIFE_MEMORIES.length;
    renderMemory(activeIndex);
    ctx.audio?.hover();
  }

  previewBtns.forEach((btn) => {
    const onClick = () => openLightbox(btn.getAttribute('data-life-preview'), btn);
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });

  sectionEl.querySelectorAll('[data-life-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
    cleanups.push(() => el.removeEventListener('click', closeLightbox));
  });

  if (lbClose) {
    lbClose.addEventListener('click', closeLightbox);
    cleanups.push(() => lbClose.removeEventListener('click', closeLightbox));
  }
  if (lbPrev) {
    const onPrev = () => stepMemory(-1);
    lbPrev.addEventListener('click', onPrev);
    cleanups.push(() => lbPrev.removeEventListener('click', onPrev));
  }
  if (lbNext) {
    const onNext = () => stepMemory(1);
    lbNext.addEventListener('click', onNext);
    cleanups.push(() => lbNext.removeEventListener('click', onNext));
  }

  const onKeyDown = (e) => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepMemory(-1);
    if (e.key === 'ArrowRight') stepMemory(1);
  };
  document.addEventListener('keydown', onKeyDown);
  cleanups.push(() => document.removeEventListener('keydown', onKeyDown));

  ctx.registerSection(meta, sectionEl, () => cleanups.forEach((fn) => fn()));
}
