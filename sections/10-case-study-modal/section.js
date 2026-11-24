/* [SECTION: case-study-modal | OVERLAY / CASE STUDY MODAL] Decoupled Reader Engine */
export const meta = {
  id: 'case-study-modal',
  anchor: 'case-study-modal',
  layerId: 'layer-04-overlays',
  title: 'Interactive Case Study Reader',
  label: 'OVERLAY / CASE STUDY MODAL'
};

const CASE_STUDIES_DB = {
  'crypto-rock': {
    title: 'Crypto Rock',
    category: 'Fintech SaaS & Web3 Trading Terminal',
    client: 'Crypto Rock Global Inc.',
    year: '2026',
    country: 'USA',
    role: 'Lead Product Designer & UX Architect',
    duration: '4 Months (Q1 2026)',
    heroImage: 'images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg',
    overview: 'Crypto Rock is a mission-critical digital asset tracking and trading terminal engineered for decentralized finance (DeFi) traders and algorithmic asset managers.',
    problem: 'Existing decentralized exchanges suffered from fragmented liquidity indicators, cluttered interfaces, high cognitive strain, and delayed execution states that caused costly slippage for active traders.',
    objectives: [
      'Streamline order execution from 6 clicks down to a 2-click instant workflow',
      'Consolidate multi-chain liquidity metrics into a unified real-time depth graph',
      'Engineer a dark, high-contrast visual design system compliant with WCAG 2.1 AA standards'
    ],
    audience: 'High-volume crypto day traders, institutional asset managers, and yield strategists demanding sub-second telemetry and minimal UI friction.',
    research: 'Conducted 16 user interviews with active crypto traders across North America and Europe, paired with eye-tracking studies on multi-monitor trading desks.',
    painPoints: [
      'Cognitive fatigue during rapid market volatility',
      'Ambiguous confirmation dialogs that slow execution',
      'Lack of modular desktop customization'
    ],
    ia: 'Architected a 3-tier modular workspace: Global Telemetry Header → Dockable Trading Canvas (Chart, Order Book, Depth, Trade History) → Unified Asset Migration Drawer.',
    designSystem: 'Designed the "Obsidian Gold" component library with 140+ verified Figma components, WCAG AAA contrast ratios, and modular CSS design tokens.',
    challengesSolutions: 'Challenge: Rendering thousands of real-time WebSocket order updates without CPU lag. Solution: Designed a minimal canvas-based micro-graph system paired with batched visual delta animations.',
    results: [
      '+42% increase in average trading session duration',
      '68% reduction in order submission errors',
      'Adopted by over 40,000 active traders in the first 60 days of private beta'
    ],
    stack: ['Figma', 'Design Systems', 'Data Visualization', 'Webflow/React', 'Tailwind CSS']
  },
  'wowra-ring': {
    title: 'Wowra Ring',
    category: 'Wearable IoT HealthTech & Mobile App',
    client: 'Wowra Technologies Ltd.',
    year: '2026',
    country: 'Canada',
    role: 'Senior Product Designer & Interaction Specialist',
    duration: '5 Months (2026)',
    heroImage: 'images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg',
    overview: 'Wowra Ring is an ultra-lightweight smart titanium ring tracking continuous body telemetry: heart-rate variability (HRV), peripheral blood oxygen, skin temperature, and sleep stages.',
    problem: 'Traditional wearable health applications bombard users with raw scientific charts and unstructured graphs, leading to anxiety and premature app abandonment.',
    objectives: [
      'Translate raw PPG biometric data into 3 daily actionable holistic scores: Sleep, Recovery, and Readiness',
      'Design an ultra-smooth iOS and Android companion app with dynamic haptic feedback',
      'Increase 30-day user retention above industry average (target > 75%)'
    ],
    audience: 'Performance athletes, health-conscious professionals, and biohackers seeking non-intrusive 24/7 health tracking.',
    research: 'Card-sorting exercises with 30 wearable users and usability testing with prototypes across Apple Watch, Oura, and Whoop cohorts.',
    painPoints: [
      'Information overload with raw sensor logs',
      'Lack of actionable behavioral recommendations',
      'Clunky Bluetooth ring pairing flows'
    ],
    ia: 'Streamlined 3-tab bottom navigation: Daily Dashboard → Trends & Biomarkers → Profile & Device Status.',
    designSystem: 'Built a sleek biometric design system with circadian color palettes that dynamically shift from morning gold to twilight indigo.',
    challengesSolutions: 'Challenge: Communicating complex sleep architecture (REM, Deep, Light) intuitively on small smartphone screens. Solution: Created interactive hypnogram bar charts with tactile tap-to-inspect gestures.',
    results: [
      '94% 30-day active user retention rate',
      '4.9 / 5 App Store user rating at launch',
      'Pre-orders sold out in 72 hours across Canada and the US'
    ],
    stack: ['Mobile UI/UX', 'iOS / Android Guidelines', 'Biometric Data Viz', 'Micro-interactions']
  },
  'realistic-green': {
    title: 'Realistic Green',
    category: 'Interactive Enterprise LMS & Knowledge Platform',
    client: 'Realistic Green Education Group',
    year: '2026',
    country: 'USA',
    role: 'Product Designer & Design Strategist',
    duration: '3.5 Months (2026)',
    heroImage: 'images/cdn/69c76fe56a27450e9081c899_Work_3.jpg',
    overview: 'Realistic Green is an enterprise education portal delivering interactive climate technology, ESG compliance, and environmental engineering courses for universities and Fortune 500 sustainability teams.',
    problem: 'Corporate compliance and university LMS tools suffer from 80%+ dropout rates, passive video lectures, and disconnected student grading pipelines.',
    objectives: [
      'Transform passive video lectures into interactive sandbox learning simulations',
      'Provide educators with real-time student engagement analytics and automated feedback modules',
      'Create a responsive web platform that performs smoothly even in low-bandwidth university environments'
    ],
    audience: 'University engineering students, corporate sustainability officers, and academic faculty.',
    research: 'Comprehensive audit of Canvas, Coursera, and Blackboard; user journey mapping with 40 university educators.',
    painPoints: [
      'Disjointed assignment submission interfaces',
      'Lack of real-world problem-solving exercises',
      'Non-responsive mobile views for students on the move'
    ],
    ia: 'Unified Course Dashboard → Sandbox Lab Environment → Interactive Forum & Verified Credentials Vault.',
    designSystem: 'Crafted the "Eco-Tech" component system pairing warm earthy neutrals with crisp accessible typography.',
    challengesSolutions: 'Challenge: Encouraging students to complete multi-week courses. Solution: Designed a milestone badge rewards system and dynamic cohort progress visualization.',
    results: [
      '3.4x improvement in module completion rates',
      'Adopted by 18 university departments in North America',
      'Ranked #1 for Student Usability in ESG Academic Reviews'
    ],
    stack: ['Enterprise UX', 'Gamification Mechanics', 'Responsive Web', 'Design Systems']
  },
  'ese-agency': {
    title: 'Ese Agency',
    category: 'Creative Studio Platform & Digital Showcase',
    client: 'Ese Creative Studios',
    year: '2026',
    country: 'Canada',
    role: 'Creative Director & Lead Frontend Designer',
    duration: '3 Months (2026)',
    heroImage: 'images/cdn/69c0210857a69405e891472b_Work_4.jpg',
    overview: 'Ese Agency is an award-winning Canadian boutique studio specializing in 3D architectural animation, spatial brand films, and luxury creative experiences.',
    problem: 'Their legacy portfolio was sluggish, visually cluttered, and failed to reflect the cinematic fidelity of their 3D brand film productions.',
    objectives: [
      'Build a lightning-fast, typography-led digital showroom with 60fps video streaming',
      'Attain a 95+ Google Lighthouse performance score on mobile and desktop',
      'Generate qualified enterprise creative direction inquiries'
    ],
    audience: 'Global luxury brand managers, creative agency producers, and architectural developers.',
    research: 'Analyzed benchmark digital showrooms (Awwwards Site of the Year nominees) to extract optimal media compression and typography scaling.',
    painPoints: [
      'Heavy video assets that stalled initial page rendering',
      'Lack of distinctive typography and editorial personality'
    ],
    ia: 'Fullscreen Horizontal Reel → Deep-Dive Project Dossiers → Direct Consultation Gateway.',
    designSystem: 'Monochrome luxury architecture with gold metallic accents and smooth viewport transitions.',
    challengesSolutions: 'Challenge: Seamless full-bleed video transitions without buffering. Solution: Implemented progressive lazy image buffers and hardware-composited canvas transforms.',
    results: [
      '+130% increase in inbound enterprise lead requests',
      '98 Google Lighthouse Performance Score',
      'Featured as Site of the Day on multiple international design platforms'
    ],
    stack: ['Creative Direction', 'GSAP Motion', 'Responsive Architecture', 'Performance Tuning']
  },
  'dark-redone': {
    title: 'Dark RedOne',
    category: 'Enterprise Hardware Showcase & B2B Portal',
    client: 'RedOne Displays GmbH',
    year: '2026',
    country: 'Germany',
    role: 'Lead Product Designer',
    duration: '4 Months (2026)',
    heroImage: 'images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg',
    overview: 'Dark RedOne is a premier German engineering manufacturer of massive architectural LED installations and digital stadium lighting systems.',
    problem: 'Architectural procurement teams struggled with cumbersome 200-page PDF spec sheets and lacked an interactive tool to calculate power grids, module dimensions, and LED pitch.',
    objectives: [
      'Develop an interactive product configurator allowing architects to customize LED wall dimensions',
      'Automatically generate exportable CAD packages, electrical load budgets, and formal quote requests',
      'Support multi-lingual German and English procurement workflows'
    ],
    audience: 'Architects, stadium lighting engineers, stage producers, and corporate procurement directors.',
    research: 'Contextual inquiries with 12 German architectural firms and event production companies.',
    painPoints: [
      'Lengthy back-and-forth email quote cycles',
      'Manual errors in LED wattage calculations',
      'Inability to visualize installation scale'
    ],
    ia: 'Interactive 3D Configurator → Instant Spec Generator → Enterprise RFP Submission Portal.',
    designSystem: 'Rigorous industrial design system with precision technical data grids and high-visibility status indicators.',
    challengesSolutions: 'Challenge: Making complex industrial hardware specifications accessible to both technical engineers and creative architects. Solution: Built an interactive visual calculator with immediate visual feedback.',
    results: [
      '€2.4M in qualified pipeline generated in Q1',
      '45% reduction in technical customer support inquiry time',
      'Standardized across all international sales teams in Europe'
    ],
    stack: ['B2B Enterprise UX', 'Product Configurator', 'Technical Data Viz', 'Design Tokens']
  }
};

export function mount(modalOverlay, ctx) {
  if (!modalOverlay) return;

  const modalContent = modalOverlay.querySelector('#modal-content-area');
  const closeTrigger = modalOverlay.querySelector('#modal-close-trigger');
  let lastFocusedEl = null;

  if (!modalContent) return;

  function openCaseStudy(id, overrideImgSrc = null, returnFocusEl = null) {
    const p = CASE_STUDIES_DB[id];
    if (!p) return;

    lastFocusedEl = returnFocusEl || document.activeElement;
    const imgUrl = overrideImgSrc || p.heroImage;
    const objList = p.objectives.map((o) => `<li>${o}</li>`).join('');
    const painList = p.painPoints.map((pt) => `<li>${pt}</li>`).join('');
    const resList = p.results.map((r) => `<li class="cs-outcome-item">${r}</li>`).join('');
    const stackBadges = p.stack.map((s) => `<span class="stack-tag-badge">${s}</span>`).join('');

    modalContent.innerHTML = `
      <div class="cs-modal-head">
        <span class="pill-badge">${p.category}</span>
        <h2 class="cs-modal-title display-font">${p.title}</h2>
        <p class="cs-modal-client mono">${p.client} &bull; ${p.country} (${p.year})</p>
      </div>

      <div class="cs-modal-hero-wrap">
        <img src="${imgUrl}" alt="${p.title} Full Interface Mockup" class="cs-modal-hero-img">
      </div>

      <div class="cs-modal-meta-grid">
        <div><div class="cs-meta-label mono">My Role</div><div class="cs-meta-val">${p.role}</div></div>
        <div><div class="cs-meta-label mono">Timeline</div><div class="cs-meta-val">${p.duration}</div></div>
        <div><div class="cs-meta-label mono">Target Platform</div><div class="cs-meta-val">Web &bull; Mobile &bull; Cloud</div></div>
      </div>

      <div class="cs-modal-body">
        <div>
          <h3 class="cs-block-title">01. Project Overview</h3>
          <p>${p.overview}</p>
        </div>
        <div>
          <h3 class="cs-block-title">02. The Problem Statement</h3>
          <p>${p.problem}</p>
        </div>
        <div>
          <h3 class="cs-block-title">03. Core Business Objectives</h3>
          <ul class="cs-list">${objList}</ul>
        </div>
        <div>
          <h3 class="cs-block-title">04. Target Audience &amp; User Insights</h3>
          <p>${p.audience}</p>
          <p style="margin-top: 8px;">${p.research}</p>
          <ul class="cs-list">${painList}</ul>
        </div>
        <div>
          <h3 class="cs-block-title">05. Information Architecture &amp; Design System</h3>
          <p>${p.ia}</p>
          <p style="margin-top: 8px;">${p.designSystem}</p>
        </div>
        <div>
          <h3 class="cs-block-title">06. Engineering Challenges &amp; Solutions</h3>
          <p>${p.challengesSolutions}</p>
        </div>
        <div class="cs-outcomes-box">
          <h3 class="cs-block-title">07. Verified Outcomes &amp; Business Impact</h3>
          <ul class="cs-list">${resList}</ul>
        </div>
        <div>
          <h3 class="cs-block-title">Tools &amp; Technologies Deployed</h3>
          <div class="cs-stack-row">${stackBadges}</div>
        </div>
      </div>
    `;

    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    ctx.audio?.chime(true);
    closeTrigger?.focus();
    ctx.cursor?.rebind();
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    ctx.audio?.chime(false);
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }

  // Listen to decoupled section events
  ctx.events.on('case-study:open', ({ id, imageSrc, returnFocusEl }) => {
    openCaseStudy(id, imageSrc, returnFocusEl);
  });

  closeTrigger?.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeModal();
  });

  ctx.registerSection(meta, modalOverlay);
}
