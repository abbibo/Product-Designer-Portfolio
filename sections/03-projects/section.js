/* [SECTION: projects | 03 / SIGNATURE CASE STUDIES] Self-Contained Controller */
export const meta = {
  id: 'projects',
  anchor: 'work',
  layerId: 'layer-03-content',
  title: 'Featured Case Studies',
  label: '03 / SIGNATURE CASE STUDIES'
};

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  // 1. Live Mockup: Crypto Rock Timeframe Switcher
  const tfButtons = sectionEl.querySelectorAll('[data-crypto-tf]');
  const cryptoPrice = sectionEl.querySelector('#crypto-live-price');
  const cryptoChange = sectionEl.querySelector('#crypto-live-change');
  const tfData = {
    '1H': { price: '$68,420.50', change: '+1.45%' },
    '1D': { price: '$69,850.12', change: '+3.82%' },
    '1W': { price: '$72,110.80', change: '+8.65%' }
  };

  tfButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      tfButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tf = btn.getAttribute('data-crypto-tf');
      if (cryptoPrice && cryptoChange && tfData[tf]) {
        cryptoPrice.textContent = tfData[tf].price;
        cryptoChange.textContent = tfData[tf].change;
      }
      ctx.audio?.click();
    });
  });

  // 2. Live Mockup: Wowra Ring Biometric Switcher
  const ringModes = sectionEl.querySelectorAll('[data-ring-metric]');
  const ringScore = sectionEl.querySelector('#ring-score-val');
  const ringDesc = sectionEl.querySelector('#ring-score-desc');
  const ringData = {
    sleep: { val: '92', text: 'Optimal Sleep Quality: 8h 12m' },
    recovery: { val: '88', text: 'Metabolic Recovery: Ready for Peak Activity' },
    readiness: { val: '95', text: 'High Circadian Alignment Score' }
  };

  ringModes.forEach((modeBtn) => {
    modeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      ringModes.forEach((b) => b.classList.remove('active'));
      modeBtn.classList.add('active');
      const m = modeBtn.getAttribute('data-ring-metric');
      if (ringScore && ringDesc && ringData[m]) {
        ringScore.textContent = ringData[m].val;
        ringDesc.textContent = ringData[m].text;
      }
      ctx.audio?.click();
    });
  });

  // 3. Decoupled Case Study Modal Event Dispatch
  sectionEl.querySelectorAll('[data-case-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const id = trigger.getAttribute('data-case-trigger');
      const card = trigger.closest('[data-case-id]');
      const imgEl = card?.querySelector('img');
      const imageSrc = imgEl ? imgEl.getAttribute('src') : null;
      ctx.events.emit('case-study:open', { id, imageSrc, returnFocusEl: trigger });
    });
  });

  ctx.registerSection(meta, sectionEl);
}
