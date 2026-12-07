/* [CASE STUDY: wowra-ring] Isolated Module Controller & Biometric HUD Widget */
const RING_METRICS = {
  sleep: { val: '92', text: 'Optimal Sleep Quality: 8h 12m' },
  recovery: { val: '88', text: 'Metabolic Recovery: Ready for Peak Activity' },
  readiness: { val: '95', text: 'High Circadian Alignment Score' }
};

function renderControlsHtml() {
  return `
                    <div class="mockup-controls-row" data-card-interactive>
                      <button type="button" class="pill-badge mockup-switch-btn active" data-ring-metric="sleep">Sleep</button>
                      <button type="button" class="pill-badge mockup-switch-btn" data-ring-metric="recovery">Recovery</button>
                      <button type="button" class="pill-badge mockup-switch-btn" data-ring-metric="readiness">Readiness</button>
                    </div>`;
}

function renderOverlayHtml() {
  return `
                    <div class="mockup-hud-pill mono hud-bottom-right" data-card-interactive>
                      <div class="hud-sublabel">CIRCADIAN READINESS:</div>
                      <div class="hud-score-row">
                        <span class="hud-score-big" data-ring-score-val>92</span>
                        <span class="hud-score-denom">/ 100</span>
                      </div>
                      <div class="hud-score-desc" data-ring-score-desc>Optimal Sleep Quality: 8h 12m</div>
                    </div>`;
}

function bindRingSwitcher(cardEl, _study, ctx) {
  if (!cardEl) return () => {};
  const modeBtns = Array.from(cardEl.querySelectorAll('[data-ring-metric]'));
  const scoreEl = cardEl.querySelector('[data-ring-score-val]');
  const descEl = cardEl.querySelector('[data-ring-score-desc]');
  if (!modeBtns.length) return () => {};

  const handlers = [];
  modeBtns.forEach((btn) => {
    const onClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      modeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const key = btn.getAttribute('data-ring-metric');
      const data = RING_METRICS[key];
      if (scoreEl && descEl && data) {
        scoreEl.textContent = data.val;
        descEl.textContent = data.text;
      }
      ctx?.audio?.click?.();
    };
    btn.addEventListener('click', onClick);
    handlers.push([btn, onClick]);
  });

  return () => {
    handlers.forEach(([btn, fn]) => btn.removeEventListener('click', fn));
  };
}

export const meta = {
  id: 'wowra-ring',
  title: 'Wowra Ring',
  isolated: true
};

export const presentation = {
  cardLayout: 'auto'
};

export const cardHuds = [
  {
    id: 'ring-biometrics',
    label: 'Biometric Readiness Switcher',
    renderControls: renderControlsHtml,
    renderOverlay: renderOverlayHtml,
    mountCard: bindRingSwitcher
  }
];

export function mountCard(cardEl, study, ctx) {
  if (study?.card?.hudType && study.card.hudType !== 'ring-biometrics') {
    return () => {};
  }
  return bindRingSwitcher(cardEl, study, ctx);
}

export function mountReader(_readerEl, _study, _ctx) {
  return () => {};
}
