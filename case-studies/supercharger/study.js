/* [CASE STUDY: supercharger] Isolated Module Controller, 4-Stage EV Card HUD & Custom Reader Plates */

const SC_CARD_STAGES = {
  discover: {
    label: 'Discover',
    tag: 'STAGE 01 • VEHICLE-AWARE MAP',
    metric: 'Nexon EV • 3 of 4 Chargers Free',
    detail: 'Statiq KSSDIC-001 · 9.4/10 Reliability · Filter by DC, Auto Charge & Reservable',
    urlBar: 'supercharger.ev/explore',
    primaryImage: 'images/supercharger/06-map-station-preview.png',
    primaryPos: '50% 0%',
    primaryAlt: 'Supercharger map discovery with Tata Nexon EV compatibility filter and station preview card',
    secondaryImage: 'images/supercharger/05-map-pins-overview.png',
    secondaryPos: '50% 0%',
    secondaryAlt: 'Supercharger station pins map overview'
  },
  station: {
    label: 'Station',
    tag: 'STAGE 02 • CONNECTORS & TARIFFS',
    metric: '4 Connectors • Transparent Rates',
    detail: 'AC ₹18/kWh & DC ₹13/kWh (+18% GST) · 6 on-site amenities · 128 driver reviews',
    urlBar: 'supercharger.ev/station/kssdic-001',
    primaryImage: 'images/supercharger/08-station-chargers-tab.png',
    primaryPos: '50% 72%',
    primaryAlt: 'Supercharger station connector grid showing 4 available and occupied ports with kWh pricing',
    secondaryImage: 'images/supercharger/09-station-details-tab.png',
    secondaryPos: '50% 68%',
    secondaryAlt: 'Supercharger station amenities, parking rules, and AC/DC tariff table'
  },
  reserve: {
    label: 'Reserve & QR',
    tag: 'STAGE 03 • HOLD TIMER & QR START',
    metric: '15m Hold Buffer • QR + Manual ID',
    detail: '7.2 kW vehicle intake note · 14:10 bay timer · Scan QR or enter KSSDIC-001-BLR',
    urlBar: 'supercharger.ev/reserve-and-scan',
    primaryImage: 'images/supercharger/13-active-reservation-enroute.png',
    primaryPos: '50% 60%',
    primaryAlt: 'Supercharger live 15-minute slot reservation countdown and route to station',
    secondaryImage: 'images/supercharger/15-scan-to-charge.png',
    secondaryPos: '50% 58%',
    secondaryAlt: 'Supercharger QR code scanner and manual charger ID entry'
  },
  charge: {
    label: 'Charge',
    tag: 'STAGE 04 • LIVE SESSION & WALLET',
    metric: '35 min Left • ₹223.20 / ₹847.06',
    detail: '3D battery charge monitor · Elapsed timer & range · Instant UPI / Razorpay wallet top-up',
    urlBar: 'supercharger.ev/session/active',
    primaryImage: 'images/supercharger/17-charging-in-progress.png',
    primaryPos: '50% 42%',
    primaryAlt: 'Supercharger active charging session screen showing 3D battery pack and stop action',
    secondaryImage: 'images/supercharger/18-wallet-recharge.png',
    secondaryPos: '50% 20%',
    secondaryAlt: 'Supercharger wallet recharge with UPI, cards, and netbanking'
  }
};

const SC_JOURNEY_PLATES = {
  find: {
    kicker: 'STEP 01 • FIND & FILTER',
    title: 'Vehicle-Aware Charger Discovery',
    desc: 'Drivers filter by their saved vehicle (Tata Nexon EV) right from the search bar alongside quick toggles for Available, Fast (DC), Auto charge, and Reservable stations—switching cleanly between map pins and a scannable List View.',
    questions: [
      'Which stations nearby support my vehicle connector?',
      'Are guns free right now without driving into a busy bay?',
      'Can I compare distance, power, and reliability at a glance?'
    ],
    image: 'images/supercharger/06-map-station-preview.png',
    pos: '50% 0%',
    caption: 'Screen 06 • Map Station Preview (1572×3408)'
  },
  evaluate: {
    kicker: 'STEP 02 • EVALUATE BEFORE DETOUR',
    title: 'Upfront Connectors, Tariffs & Driver Check-Ins',
    desc: 'Before committing to a detour, the 3-tab station drawer surfaces socket-by-socket status (Connectors A–D), AC/DC tariffs plus GST, parking and idle rules, 6 on-site amenities, and reviews filtered by same EV model or signal quality.',
    questions: [
      'What does my specific car draw vs. the charger rating?',
      'Are there basement signal issues, parking fees, or hold penalties?',
      'What did other Nexon EV owners verify at this station?'
    ],
    image: 'images/supercharger/08-station-chargers-tab.png',
    pos: '50% 70%',
    caption: 'Screen 08 • Station Chargers & Sockets (1572×5196)'
  },
  reserve: {
    kicker: 'STEP 03 • RESERVE & IDENTIFY CHARGER',
    title: 'Bay Hold Timer + QR & Manual Charger ID',
    desc: 'Drivers lock a compatible slot with a 15-minute hold (or 20-minute Bengaluru traffic buffer), track arrival countdown en route, and start on-site via QR scan with a direct fallback for manual Charger ID entry.',
    questions: [
      'Will someone take the bay before I navigate through city traffic?',
      'What happens if the physical QR sticker is unreadable?',
      'Is my vehicle compatibility confirmed before payment?'
    ],
    image: 'images/supercharger/13-active-reservation-enroute.png',
    pos: '50% 60%',
    caption: 'Screen 13 • Active Hold & En-Route Timer (1572×5108)'
  },
  charge: {
    kicker: 'STEP 04 • MONITOR LIVE SESSION',
    title: 'Focused Charging Status & Explicit Stop',
    desc: 'Once started via UPI, card, netbanking, or wallet, the active session isolates live charging telemetry—time remaining, estimated range, elapsed duration, energy delivered, cost, and an explicit Stop Charging action.',
    questions: [
      'How long until I reach my target charge?',
      'How much energy has been delivered and what is the running total?',
      'How do I stop the session clearly when ready to leave?'
    ],
    image: 'images/supercharger/17-charging-in-progress.png',
    pos: '50% 42%',
    caption: 'Screen 17 • Charging in Progress (1572×3984)'
  },
  wallet: {
    kicker: 'STEP 05 • WALLET & EV GARAGE',
    title: 'Prepaid Wallet & Driver EV Profile',
    desc: 'Drivers recharge their charging wallet via UPI, debit/credit card, or netbanking, view instant transaction receipts, and manage their saved EV, language preferences, and cumulative charging history in Profile.',
    questions: [
      'Can I top up quickly via UPI before arriving at a basement charger?',
      'Where do I check transaction IDs, vehicle details, and language settings?'
    ],
    image: 'images/supercharger/20-driver-profile-ev.png',
    pos: '50% 0%',
    caption: 'Screen 20 • Driver Profile & EV Stats (1179×3957)'
  }
};

function renderControlsHtml() {
  const keys = Object.keys(SC_CARD_STAGES);
  return `
                    <div class="mockup-controls-row" data-card-interactive role="group" aria-label="Preview Supercharger EV journey stages">
                      ${keys.map((k, idx) => `
                        <button type="button" class="pill-badge mockup-switch-btn${idx === 0 ? ' active' : ''}" data-sc-stage="${k}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${SC_CARD_STAGES[k].label}</button>
                      `).join('')}
                    </div>`;
}

function renderOverlayHtml(_cs, helpers) {
  const initial = SC_CARD_STAGES.discover;
  const resolve = (u) => helpers?.resolveAssetUrl?.(u) || u;
  return `
                    <div class="sc-card-stage">
                      <div class="sc-stage-phones">
                        <div class="sc-stage-phone is-primary">
                          <div class="sc-stage-phone-screen">
                            <img src="${resolve(initial.primaryImage)}" data-raw-src="${initial.primaryImage}" alt="${initial.primaryAlt}" data-sc-primary-img style="object-position:${initial.primaryPos}" />
                          </div>
                        </div>
                        <div class="sc-stage-phone is-secondary">
                          <div class="sc-stage-phone-screen">
                            <img src="${resolve(initial.secondaryImage)}" data-raw-src="${initial.secondaryImage}" alt="${initial.secondaryAlt}" data-sc-secondary-img style="object-position:${initial.secondaryPos}" />
                          </div>
                        </div>
                      </div>
                      <div class="mockup-hud-pill mono sc-card-hud" data-card-interactive>
                        <div class="sc-hud-kicker"><span class="sc-hud-dot" aria-hidden="true"></span><span data-sc-stage-tag>${initial.tag}</span></div>
                        <div class="sc-hud-metric" data-sc-stage-metric>${initial.metric}</div>
                        <div class="sc-hud-detail" data-sc-stage-detail>${initial.detail}</div>
                      </div>
                    </div>`;
}

function bindCardStageSwitcher(cardEl, _study, ctx) {
  if (!cardEl) return () => {};
  const btns = Array.from(cardEl.querySelectorAll('[data-sc-stage]'));
  const bgImgEl = cardEl.querySelector('.mockup-project-img');
  const primaryImgEl = cardEl.querySelector('[data-sc-primary-img]');
  const secondaryImgEl = cardEl.querySelector('[data-sc-secondary-img]');
  const urlEl = cardEl.querySelector('.mockup-url-bar');
  const tagEl = cardEl.querySelector('[data-sc-stage-tag]');
  const metricEl = cardEl.querySelector('[data-sc-stage-metric]');
  const detailEl = cardEl.querySelector('[data-sc-stage-detail]');
  if (!btns.length) return () => {};

  const resolveSrc = (raw) => ctx?.caseStudies?.resolveAssetUrl?.(raw) || raw;
  const handlers = [];

  // Ensure initial SSR images also honor Vite-hashed asset URLs at runtime
  const initPrimary = primaryImgEl?.getAttribute('src');
  const initSecondary = secondaryImgEl?.getAttribute('src');
  if (primaryImgEl && initPrimary) primaryImgEl.setAttribute('src', resolveSrc(initPrimary));
  if (secondaryImgEl && initSecondary) secondaryImgEl.setAttribute('src', resolveSrc(initSecondary));

  btns.forEach((btn) => {
    const onClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const key = btn.getAttribute('data-sc-stage');
      const data = SC_CARD_STAGES[key];
      if (!data) return;

      btns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (bgImgEl) {
        bgImgEl.setAttribute('src', resolveSrc(data.primaryImage));
        bgImgEl.setAttribute('data-raw-src', data.primaryImage);
      }
      if (primaryImgEl) {
        primaryImgEl.setAttribute('src', resolveSrc(data.primaryImage));
        primaryImgEl.setAttribute('alt', data.primaryAlt);
        primaryImgEl.style.objectPosition = data.primaryPos;
      }
      if (secondaryImgEl) {
        secondaryImgEl.setAttribute('src', resolveSrc(data.secondaryImage));
        secondaryImgEl.setAttribute('alt', data.secondaryAlt);
        secondaryImgEl.style.objectPosition = data.secondaryPos;
      }
      if (urlEl) urlEl.textContent = data.urlBar;
      if (tagEl) tagEl.textContent = data.tag;
      if (metricEl) metricEl.textContent = data.metric;
      if (detailEl) detailEl.textContent = data.detail;
      ctx?.audio?.click?.();
    };
    btn.addEventListener('click', onClick);
    handlers.push([btn, onClick]);
  });

  return () => {
    handlers.forEach(([btn, fn]) => btn.removeEventListener('click', fn));
  };
}

function renderMobileTrioHero(study, helpers) {
  const { esc, resolveImg, renderImgTag } = helpers;
  const frames = study.hero?.frames || [];
  const f1 = frames[0] || {
    image: 'images/supercharger/06-map-station-preview.png',
    caption: '01 · Vehicle-Aware Map Discovery',
    deviceLabel: 'Discover · Nexon EV'
  };
  const f2 = frames[1] || {
    image: 'images/supercharger/14-route-navigation-view.png',
    caption: '02 · Station Route & Live Bays',
    deviceLabel: 'Navigate · KSSDIC-001'
  };
  const f3 = frames[2] || {
    image: 'images/supercharger/17-charging-in-progress.png',
    caption: '03 · Active Charging Monitor',
    deviceLabel: 'Charge · Live Telemetry'
  };
  const display = [
    { ...f1, cls: '' },
    { ...f2, cls: 'is-center' },
    { ...f3, cls: '' }
  ];

  return `
    <div class="sc-hero-trio">
      ${display.map((f) => `
        <figure class="sc-hero-phone ${f.cls}" data-zoom-src="${esc(resolveImg(f.image))}" data-zoom-title="${esc(f.deviceLabel || study.title)}" data-zoom-cap="${esc(f.caption || '')}">
          <div class="sc-hero-phone-bezel">
            <div class="sc-hero-phone-notch" aria-hidden="true"></div>
            <div class="sc-hero-phone-screen">
              ${renderImgTag(f.image, f.caption || study.title)}
            </div>
          </div>
          <figcaption class="sc-hero-phone-cap mono">${esc(f.deviceLabel || f.caption)}</figcaption>
        </figure>
      `).join('')}
    </div>
  `;
}

function renderJourneyPlateBlock(blk, _context, { esc, resolveImg, renderImgTag }) {
  const keys = Object.keys(SC_JOURNEY_PLATES);
  const initial = SC_JOURNEY_PLATES.find;

  return `
    <div class="sc-diagram-card" data-sc-journey-plate>
      <div class="sc-diagram-head">
        <span class="sc-diagram-tag mono">INTERACTIVE JOURNEY EXPLORER • 20 MOBILE UI SCREENS</span>
        <div class="sc-diagram-title">${esc(blk.title || 'Explore How Each Stage Answers a Driver Question')}</div>
      </div>

      <div class="sc-journey-tabs" role="tablist" aria-label="Supercharger journey stages">
        ${keys.map((k, idx) => `
          <button type="button" class="sc-journey-tab${idx === 0 ? ' is-active' : ''}" data-sc-jtab="${esc(k)}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}">${esc(SC_JOURNEY_PLATES[k].kicker.split('•')[0].trim())} · ${esc(k.charAt(0).toUpperCase() + k.slice(1))}</button>
        `).join('')}
      </div>

      <div class="sc-journey-stage">
        <div class="sc-journey-copy">
          <div class="sc-journey-step-kicker mono" data-sc-j-kicker>${esc(initial.kicker)}</div>
          <h4 class="sc-journey-step-title" data-sc-j-title>${esc(initial.title)}</h4>
          <p class="sc-journey-step-desc" data-sc-j-desc>${esc(initial.desc)}</p>
          <div class="sc-journey-questions">
            <span class="sc-journey-q-label mono">DRIVER QUESTIONS ADDRESSED</span>
            <ul class="sc-journey-q-list" data-sc-j-questions>
              ${initial.questions.map((q) => `<li>${esc(q)}</li>`).join('')}
            </ul>
          </div>
        </div>

        <figure class="sc-journey-preview" data-sc-j-zoom data-zoom-src="${esc(resolveImg(initial.image))}" data-zoom-title="${esc(initial.title)}" data-zoom-cap="${esc(initial.caption)}">
          <div class="sc-journey-phone">
            ${renderImgTag(initial.image, initial.title, `data-sc-j-img style="object-position:${esc(initial.pos)}"`)}
          </div>
          <figcaption class="sc-journey-cap mono" data-sc-j-cap>${esc(initial.caption)}</figcaption>
        </figure>
      </div>
    </div>
  `;
}

function renderCompetitorPlateBlock(blk, _context, { esc }) {
  const networks = [
    { name: 'Statiq', type: 'Multi-Network Aggregator', note: 'Reference benchmark noted in project competitive landscape; also appears as a sample network in UI cards (KSSDIC-001).' },
    { name: 'Tata Power EZ Charge', type: 'OEM + Utility Network', note: 'Noted in Indian EV charging desk research; widespread highway and urban CCS2/AC presence.' },
    { name: 'BPCL Pulse', type: 'Fuel-Forecourt Network', note: 'Noted in project competitive landscape for corridor charging along fuel stations.' },
    { name: 'ChargeZone', type: 'Highway Fast-Charging', note: 'Noted in Indian EV charging competitive notes for DC fast charging corridors.' },
    { name: 'Jio-bp Pulse', type: 'Joint Mobility Network', note: 'Noted in Indian EV charging competitive landscape.' },
    { name: 'Ather Grid', type: 'Two-Wheeler & Urban Grid', note: 'Noted in landscape notes alongside dense urban discovery patterns.' },
    { name: 'ElectricPe', type: 'Aggregation Platform', note: 'Noted in Indian EV charging desk research for multi-operator discovery.' },
    { name: 'Kazam', type: 'IoT & Light EV Network', note: 'Noted in project competitive notes for QR-driven charger activation.' },
    { name: 'Zeon', type: 'South India Fast Network', note: 'Noted in competitive landscape, relevant to Bengaluru–Mysuru corridor planning.' }
  ];

  return `
    <div class="sc-diagram-card">
      <div class="sc-diagram-head">
        <span class="sc-diagram-tag mono">DESK RESEARCH SCOPE • 9 INDIAN EV CHARGING NETWORKS</span>
        <div class="sc-diagram-title">${esc(blk.title || 'Competitive Landscape Context (India)')}</div>
      </div>
      <div class="sc-comp-grid">
        ${networks.map((n) => `
          <div class="sc-comp-card">
            <span class="sc-comp-type mono">${esc(n.type)}</span>
            <div class="sc-comp-name">${esc(n.name)}</div>
            <p class="sc-comp-note">${esc(n.note)}</p>
          </div>
        `).join('')}
      </div>
      <div class="sc-comp-boundary">
        <strong>Evidence Boundary:</strong> The supplied project brief lists these 9 Indian EV charging apps as the competitive landscape studied during desk research, without preserving a side-by-side feature matrix or participant benchmark scores. Supercharger synthesizes the shared friction across fragmented network apps into one unified driver workflow.
      </div>
    </div>
  `;
}

function renderFlowDiagramBlock(blk, _context, { esc }) {
  const steps = [
    { num: '01 · FIND', title: 'Map / List & Vehicle Filter', desc: 'Select Tata Nexon EV, filter by Available, Fast (DC), Auto charge, or Reservable.', screen: 'Screens 05–07', concept: false },
    { num: '02 · EVALUATE', title: 'Station Details & Compatibility', desc: 'Inspect Connectors A–D, kW intake cap, AC/DC tariffs, amenities, and driver check-ins.', screen: 'Screens 08–10', concept: false },
    { num: '03 · RESERVE & NAV', title: 'Hold Bay & Follow Route', desc: 'Lock slot for 15–20 mins, track countdown timer, and navigate to station entrance.', screen: 'Screens 11–14', concept: false },
    { num: '04 · CHARGE & CONTINUE', title: 'QR / ID Start, Pay & Monitor', desc: 'Scan QR or enter ID, pick UPI/Card/Wallet, monitor live SoC/range, stop & resume trip.', screen: 'Screens 15–20', concept: false }
  ];

  return `
    <div class="sc-diagram-card">
      <div class="sc-diagram-head">
        <span class="sc-diagram-tag mono">CORE CHARGING ARCHITECTURE • FIND → EVALUATE → NAVIGATE → CHARGE → CONTINUE</span>
        <div class="sc-diagram-title">${esc(blk.title || 'End-to-End Driver Journey & Supporting Trip Planner Concept')}</div>
      </div>
      <div class="sc-flow-steps">
        ${steps.map((s) => `
          <div class="sc-flow-node${s.concept ? ' is-concept' : ''}">
            <span class="sc-flow-num mono">${esc(s.num)}</span>
            <div class="sc-flow-title">${esc(s.title)}</div>
            <p class="sc-flow-desc">${esc(s.desc)}</p>
            <div class="sc-flow-screen mono">${esc(s.screen)}</div>
          </div>
        `).join('')}
      </div>
      <div class="sc-trip-strip">
        <span class="sc-trip-kicker mono">SUPPORTING JOURNEY (CONCEPT SCOPE • TRIP PLANNER TAB)</span>
        <div class="sc-trip-chain">
          <strong>Long-Distance Trip Flow (e.g., Bengaluru → Mysuru illustrative example):</strong>
          Set origin &amp; destination &rarr; Review route options &rarr; Inspect recommended charging stops &rarr; Compare estimated arrival battery, charging duration &amp; trip cost &rarr; Save route &rarr; Follow journey guidance. <em>(Trip Planner appears in the bottom navigation bar; dedicated Trip Planner screens are not yet in the 20-screen UI export.)</em>
        </div>
      </div>
    </div>
  `;
}

function renderDecisionsMatrixBlock(blk, _context, { esc }) {
  const decisions = [
    {
      id: 'DECISION 01 • PROVISIONAL RATIONALE',
      title: 'Make the Map Status-Led, Not Logo-Led',
      problem: 'A map crowded with competing charging network logos does not help drivers quickly tell which station is free, compatible, or fast enough.',
      direction: 'Cluster map markers and prioritize status-led indicators, charging speed, and live stall counts in a unified visual system.',
      tradeoff: 'Too much data directly on map pins increases visual density. Test the balance between pin clustering and the bottom station preview sheet.'
    },
    {
      id: 'DECISION 02 • PROVISIONAL RATIONALE',
      title: 'Put Vehicle Context Early in Discovery',
      problem: 'Drivers frequently discover connector mismatch or slower vehicle AC intake caps only after arriving at a station.',
      direction: 'Anchor the saved EV (Nexon EV) directly in the top search pill, surface compatibility pills per socket, and disclose vehicle intake limits (22 kW AC charger vs. 7.2 kW car cap).',
      tradeoff: 'Vehicle selection adds an early setup step. Validate that first-time drivers understand the benefit and can switch vehicles easily.'
    },
    {
      id: 'DECISION 03 • PROVISIONAL RATIONALE',
      title: 'Keep Station Preview Focused on the Next Action',
      problem: 'Opening full-page station views too early breaks map orientation when comparing nearby options.',
      direction: 'Use a compact bottom sheet showing reliability score (9.4/10), free stalls (3 of 4), distance, connector chips, and Navigate Route—expanding via tabs for Chargers, Details, and Reviews.',
      tradeoff: 'A compact preview cannot show every fee or amenity upfront. Progressive disclosure must keep critical rules (like hold fees) visible before reservation.'
    },
    {
      id: 'DECISION 04 • PROVISIONAL RATIONALE',
      title: 'Separate Guided Session Start from Active Monitoring',
      problem: 'Identifying the physical charger, choosing a gun, and paying are error-prone tasks that differ completely from monitoring an active charge.',
      direction: 'Guide drivers sequentially through Slot Hold / Compatibility Check → QR Scan (with manual Charger ID fallback) → Payment Review → focused Charging in Progress monitor.',
      tradeoff: 'Extra confirmation screens add steps before electrons flow. Test the shortest safe start path and recovery for unreadable QR codes or stale connectivity.'
    }
  ];

  return `
    <div class="sc-diagram-card">
      <div class="sc-diagram-head">
        <span class="sc-diagram-tag mono">PROVISIONAL DESIGN RATIONALE • 4 CORE DECISIONS</span>
        <div class="sc-diagram-title">${esc(blk.title || 'Key Design Decisions & Trade-Offs to Validate')}</div>
      </div>
      <div class="sc-decisions-stack">
        ${decisions.map((d) => `
          <article class="sc-decision-row">
            <div class="sc-decision-head">
              <span class="sc-decision-id mono">${esc(d.id)}</span>
              <h4 class="sc-decision-title">${esc(d.title)}</h4>
            </div>
            <div class="sc-decision-cols">
              <div class="sc-decision-cell">
                <span class="mono">USER / UX PROBLEM</span>
                <p>${esc(d.problem)}</p>
              </div>
              <div class="sc-decision-cell is-direction">
                <span class="mono">DESIGN DIRECTION</span>
                <p>${esc(d.direction)}</p>
              </div>
              <div class="sc-decision-cell is-tradeoff">
                <span class="mono">TRADE-OFF TO VALIDATE</span>
                <p>${esc(d.tradeoff)}</p>
              </div>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `;
}

function renderVisualSystemBlock(blk, _context, { esc }) {
  const swatches = [
    { name: 'EV Emerald (Status & Active)', hex: '#0D9F61', fg: '#FFFFFF', role: 'Availability, battery fill & active nav tab', note: 'Observed across Available badges, EV battery pack graphic, and active Explore/Wallet/Profile indicators.' },
    { name: 'Primary Action Cobalt', hex: '#1668E3', fg: '#FFFFFF', role: 'Primary CTAs & route polyline', note: 'Observed on Navigate Route, Reserve Slot, Proceed to payment, Confirm ID, and Continue buttons.' },
    { name: 'Mint Status Surface', hex: '#E8F7EE', fg: '#0F172A', role: 'Compatibility & estimate callouts', note: 'Observed on Tata Nexon EV (Compatible) banners, 3 of 4 Chargers Free cards, and SoC cost estimates.' },
    { name: 'Recommendation & Buffer Amber', hex: '#D97706', fg: '#FFFFFF', role: 'Hold warnings & recommended tags', note: 'Observed on Recommended badges, power tags, and slot auto-release / no-show fee warnings.' },
    { name: 'Occupied / Stop Crimson', hex: '#DC2626', fg: '#FFFFFF', role: 'Occupied ports & Stop Charging', note: 'Observed on Occupied connector buttons, Stop Charging CTA, and destructive Log out text.' },
    { name: 'Light Surface Hierarchy', hex: '#FFFFFF', fg: '#0F172A', role: 'Bottom sheets & scannable cards', note: 'High-contrast white sheet overlays over desaturated neutral map tiles to keep typography legible outdoors.' }
  ];

  return `
    <div class="sc-diagram-card">
      <div class="sc-diagram-head">
        <span class="sc-diagram-tag mono">OBSERVED UI LANGUAGE • EXTRACTED FROM THE 20 SCREENS</span>
        <div class="sc-diagram-title">${esc(blk.title || 'Visual Language & Component Patterns Observed in UI Screens')}</div>
      </div>
      <div class="sc-token-grid">
        ${swatches.map((s) => `
          <div class="sc-token-card">
            <div class="sc-token-swatch" style="background:${esc(s.hex)};color:${esc(s.fg)}">
              <span class="mono">${esc(s.hex)}</span>
            </div>
            <div class="sc-token-body">
              <div class="sc-token-name">${esc(s.name)}</div>
              <div class="sc-token-role mono">${esc(s.role)}</div>
              <p class="sc-token-note">${esc(s.note)}</p>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="sc-component-strip mono">
        <span>STATION PREVIEW DRAWER</span>
        <span>CONNECTOR SOCKET CARDS</span>
        <span>VEHICLE SELECTOR PILL</span>
        <span>FILTER CHIPS</span>
        <span>3-TAB DETAIL SHEET</span>
        <span>QR + MANUAL ID SHEET</span>
        <span>15M HOLD TIMER</span>
        <span>3D BATTERY PROGRESS</span>
      </div>
      <div class="sc-comp-boundary">
        <strong>Design System Documentation Boundary:</strong> Visual roles and components above are observed directly in the 20 UI exports. Exact Figma typography scale, formal design token names, and responsive breakpoint specifications remain to be documented from the source Figma design file rather than invented.
      </div>
    </div>
  `;
}

export const meta = {
  id: 'supercharger',
  title: 'Supercharger',
  isolated: true
};

export const presentation = {
  cardLayout: 'auto',
  mediaGridAspectOverrides: { phone: 'direct' },
  carouselFrameOverrides: { phone: 'phone' }
};

export const cardHuds = [
  {
    id: 'supercharger-journey-switcher',
    label: 'Supercharger 4-Stage EV Journey Switcher',
    renderControls: renderControlsHtml,
    renderOverlay: renderOverlayHtml,
    mountCard: bindCardStageSwitcher
  }
];

export const customHeroLayouts = {
  'supercharger-mobile-trio': renderMobileTrioHero
};

export const customBlocks = {
  'supercharger-journey-plate': renderJourneyPlateBlock,
  'supercharger-competitor-plate': renderCompetitorPlateBlock,
  'supercharger-flow-diagram': renderFlowDiagramBlock,
  'supercharger-decisions-matrix': renderDecisionsMatrixBlock,
  'supercharger-visual-system': renderVisualSystemBlock
};

export function mountCard(cardEl, study, ctx) {
  if (study?.card?.hudType && study.card.hudType !== 'supercharger-journey-switcher') {
    return () => {};
  }
  return bindCardStageSwitcher(cardEl, study, ctx);
}

export function mountReader(readerEl, _study, ctx) {
  if (!readerEl) return () => {};
  const plate = readerEl.querySelector('[data-sc-journey-plate]');
  if (!plate) return () => {};

  const tabs = Array.from(plate.querySelectorAll('[data-sc-jtab]'));
  const kickerEl = plate.querySelector('[data-sc-j-kicker]');
  const titleEl = plate.querySelector('[data-sc-j-title]');
  const descEl = plate.querySelector('[data-sc-j-desc]');
  const qListEl = plate.querySelector('[data-sc-j-questions]');
  const zoomEl = plate.querySelector('[data-sc-j-zoom]');
  const imgEl = plate.querySelector('[data-sc-j-img]');
  const capEl = plate.querySelector('[data-sc-j-cap]');

  const resolveSrc = (raw) => ctx?.caseStudies?.resolveAssetUrl?.(raw) || raw;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const handlers = [];

  tabs.forEach((tab) => {
    const onClick = () => {
      const key = tab.getAttribute('data-sc-jtab');
      const data = SC_JOURNEY_PLATES[key];
      if (!data) return;

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (kickerEl) kickerEl.textContent = data.kicker;
      if (titleEl) titleEl.textContent = data.title;
      if (descEl) descEl.textContent = data.desc;
      if (qListEl) {
        qListEl.innerHTML = data.questions.map((q) => `<li>${esc(q)}</li>`).join('');
      }
      if (imgEl) {
        imgEl.setAttribute('src', resolveSrc(data.image));
        imgEl.setAttribute('data-raw-src', data.image);
        imgEl.setAttribute('alt', data.title);
        imgEl.style.objectPosition = data.pos;
      }
      if (zoomEl) {
        zoomEl.setAttribute('data-zoom-src', resolveSrc(data.image));
        zoomEl.setAttribute('data-zoom-title', data.title);
        zoomEl.setAttribute('data-zoom-cap', data.caption);
      }
      if (capEl) capEl.textContent = data.caption;
      ctx?.audio?.click?.();
    };
    tab.addEventListener('click', onClick);
    handlers.push([tab, onClick]);
  });

  return () => {
    handlers.forEach(([btn, fn]) => btn.removeEventListener('click', fn));
  };
}
