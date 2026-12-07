/* [CASE STUDY: zaptockz-crm] Isolated Module Controller, 4-Role Card HUD & Custom Reader Plates */

const CRM_ROLE_PREVIEWS = {
  agent: {
    label: 'Agent',
    tag: 'AGENT VIEW • /member-dashboard',
    metric: 'Call Queue & Side Panel',
    detail: 'Pending filter · Auto +1d follow-up · 4-tab mobile bar',
    urlBar: 'zaptockz-crm.vercel.app/member-dashboard',
    image: 'images/zaptockz-crm/v01-agent-sidepanel-desktop.png',
    alt: 'Zaptockz CRM Agent Dashboard with 500px side panel open'
  },
  manager: {
    label: 'Manager',
    tag: 'MANAGER VIEW • /manager-dashboard',
    metric: 'Duplicate Check & Team Leads',
    detail: '9847000001 · 2 matching leads · Team limits & reports',
    urlBar: 'zaptockz-crm.vercel.app/manager-dashboard',
    image: 'images/zaptockz-crm/v07-manager-duplicates-desktop.png',
    alt: 'Zaptockz CRM Manager duplicate phone queue'
  },
  admin: {
    label: 'Admin',
    tag: 'ADMIN VIEW • /admin-dashboard/all-leads',
    metric: 'All Leads, Trash & Change Log',
    detail: 'Company-wide pool · Payment history · Safe staff removal',
    urlBar: 'zaptockz-crm.vercel.app/admin-dashboard/all-leads',
    image: 'images/zaptockz-crm/v07-admin-all-leads-desktop.png',
    alt: 'Zaptockz CRM Admin all leads table and selection bar'
  },
  student: {
    label: 'Student',
    tag: 'PUBLIC LINK • /documentation-form/:id',
    metric: 'No-Login Document Form',
    detail: 'Light mode only · Masked sensitive IDs · Jump-to-error links',
    urlBar: 'zaptockz-crm.vercel.app/documentation-form/:token',
    image: 'images/zaptockz-crm/v07-student-doc-form-desktop.png',
    alt: 'Zaptockz CRM no-login student documentation form'
  }
};

function renderControlsHtml() {
  return `
                    <div class="mockup-controls-row" data-card-interactive role="group" aria-label="Preview Zaptockz CRM role workspaces">
                      <button type="button" class="pill-badge mockup-switch-btn active" data-crm-role="agent" aria-pressed="true">Agent</button>
                      <button type="button" class="pill-badge mockup-switch-btn" data-crm-role="manager" aria-pressed="false">Manager</button>
                      <button type="button" class="pill-badge mockup-switch-btn" data-crm-role="admin" aria-pressed="false">Admin</button>
                      <button type="button" class="pill-badge mockup-switch-btn" data-crm-role="student" aria-pressed="false">Student</button>
                    </div>`;
}

function renderOverlayHtml() {
  const initial = CRM_ROLE_PREVIEWS.agent;
  return `
                    <div class="mockup-hud-pill mono zc-card-hud" data-card-interactive>
                      <div class="zc-hud-kicker" data-crm-role-tag>${initial.tag}</div>
                      <div class="zc-hud-metric" data-crm-role-metric>${initial.metric}</div>
                      <div class="zc-hud-detail" data-crm-role-detail>${initial.detail}</div>
                    </div>`;
}

function bindCrmRoleSwitcher(cardEl, _study, ctx) {
  if (!cardEl) return () => {};
  const btns = Array.from(cardEl.querySelectorAll('[data-crm-role]'));
  const imgEl = cardEl.querySelector('.mockup-project-img');
  const urlEl = cardEl.querySelector('.mockup-url-bar');
  const tagEl = cardEl.querySelector('[data-crm-role-tag]');
  const metricEl = cardEl.querySelector('[data-crm-role-metric]');
  const detailEl = cardEl.querySelector('[data-crm-role-detail]');
  if (!btns.length) return () => {};

  const resolveSrc = (raw) => ctx?.caseStudies?.resolveAssetUrl?.(raw) || raw;
  const handlers = [];

  btns.forEach((btn) => {
    const onClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const key = btn.getAttribute('data-crm-role');
      const data = CRM_ROLE_PREVIEWS[key];
      if (!data) return;

      btns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (imgEl) {
        imgEl.setAttribute('src', resolveSrc(data.image));
        imgEl.setAttribute('data-raw-src', data.image);
        imgEl.setAttribute('alt', data.alt);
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

function renderResponsiveDuoHero(study, helpers) {
  const { esc, resolveImg, renderImgTag } = helpers;
  const frames = study.hero?.frames || [];
  const desktopFrame = frames[0] || {
    image: study.card?.image || '',
    caption: 'Desktop Agent View with 500px Side Panel',
    deviceLabel: 'Desktop 1440px'
  };
  const phoneFrame = frames[1] || {
    image: 'images/zaptockz-crm/v01-agent-dashboard-phone.png',
    caption: '360px Mobile Call Queue and 4-Tab Bar',
    deviceLabel: 'Mobile 360px'
  };

  return `
    <div class="zc-hero-duo">
      <figure class="zc-hero-desktop" data-zoom-src="${esc(resolveImg(desktopFrame.image))}" data-zoom-title="${esc(desktopFrame.deviceLabel || study.title)}" data-zoom-cap="${esc(desktopFrame.caption || '')}">
        <div class="cs-browser-bar">
          <div class="cs-browser-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="cs-browser-url">${esc(study.hero?.urlBar || 'zaptockz-crm.vercel.app')}</div>
          <span class="zc-hero-badge mono">1440px • Live Product Screen</span>
        </div>
        <div class="zc-hero-desktop-img">
          ${renderImgTag(desktopFrame.image, desktopFrame.caption || study.title)}
        </div>
      </figure>

      <figure class="zc-hero-phone" data-zoom-src="${esc(resolveImg(phoneFrame.image))}" data-zoom-title="${esc(phoneFrame.deviceLabel || 'Mobile 360px')}" data-zoom-cap="${esc(phoneFrame.caption || '')}">
        <div class="zc-hero-phone-bezel">
          <div class="zc-hero-phone-notch" aria-hidden="true"></div>
          <div class="zc-hero-phone-screen">
            ${renderImgTag(phoneFrame.image, phoneFrame.caption || 'Zaptockz CRM 360px Mobile')}
          </div>
        </div>
        <figcaption class="zc-hero-phone-cap mono">360px • Mobile Screen</figcaption>
      </figure>
    </div>
  `;
}

function renderRoleArchitectureBlock(blk, _context, { esc }) {
  const roles = [
    {
      role: 'AGENT',
      intent: 'Daily calls, follow-ups, course fees & payments',
      home: '/member-dashboard',
      desktop: 'Dashboard · My leads · Add lead · Alerts · Sales check · Documentation · Onboarding',
      mobile: '4 Tabs: Dashboard · My leads · Add lead · Alerts (+ More)',
      scope: 'Assigned leads only; can add payments once'
    },
    {
      role: 'MANAGER',
      intent: 'Team pipeline, duplicate cleanup, lead limits & fee edits',
      home: '/manager-dashboard',
      desktop: 'Dashboard · Notes & Follow-ups · Performance · Assign leads · Alerts · Team',
      mobile: '4 Tabs: Dashboard · Agents · Assign · Alerts (+ More)',
      scope: 'Team + unassigned leads; edits marked "Edited"'
    },
    {
      role: 'ADMIN',
      intent: 'Company-wide leads, staff rules, templates, Trash & history',
      home: '/admin-dashboard',
      desktop: 'Dashboard · All leads · Assign · Team · All CRM notes · Templates · System & Agent logs',
      mobile: '4 Tabs: Dashboard · All leads · Agents · Assign (+ More)',
      scope: 'Full access; change history & permanent delete'
    },
    {
      role: 'STUDENT',
      intent: 'Fills out profile & uploads documents via private link',
      home: '/documentation-form/:docId',
      desktop: 'Light mode only · Personal · Course · Parents · Academics · File Uploads',
      mobile: 'Single-column form with clickable top error summary',
      scope: 'No login required; saves progress on private link'
    }
  ];

  return `
    <div class="zc-diagram-card">
      <div class="zc-diagram-head">
        <span class="zc-diagram-tag mono">SYSTEM OVERVIEW • FOUR CONNECTED ROLES</span>
        <div class="zc-diagram-title">${esc(blk.title || 'Four Views Built on One Shared System')}</div>
      </div>
      <div class="zc-arch-grid">
        ${roles.map((r) => `
          <div class="zc-arch-col">
            <div class="zc-arch-role mono">${esc(r.role)}</div>
            <div class="zc-arch-intent">${esc(r.intent)}</div>
            <div class="zc-arch-meta">
              <div><span class="mono">ENTRY</span><code>${esc(r.home)}</code></div>
              <div><span class="mono">DESKTOP</span><p>${esc(r.desktop)}</p></div>
              <div><span class="mono">MOBILE</span><p>${esc(r.mobile)}</p></div>
              <div><span class="mono">ACCESS</span><p>${esc(r.scope)}</p></div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="zc-arch-foundation">
        <span class="mono">SHARED SYSTEM</span>
        <span>Quiet Utility Design System &bull; Shared UI Components &bull; Side Panel / Mobile Sheet &bull; Ctrl+K Search &bull; Role-Based Security</span>
      </div>
    </div>
  `;
}

function renderAdmissionsFunnelBlock(blk, _context, { esc }) {
  const steps = [
    { num: '01', label: 'Add Lead', detail: 'Enter one contact or paste/upload a spreadsheet with instant phone checks', branch: 'Duplicate? → Sent to Manager queue' },
    { num: '02', label: 'Assign to Agent', detail: 'Auto-assigns by turn or lowest workload using agent availability and limits', branch: 'Or held in Unassigned pool' },
    { num: '03', label: 'Call & Follow Up', detail: 'Pending queue, overdue reminder banner, and quick side panel or mobile sheet', branch: 'Call · WhatsApp · Notes & Reminders' },
    { num: '04', label: 'Log Outcome', detail: "Didn't Pick (+1 day callback) · Not Interested (requires Reason) · Interested", branch: 'Saved to lead history' },
    { num: '05', label: 'Collect Documents', detail: 'Students open a private light-mode form link to upload IDs and marksheets', branch: 'No CRM account needed' },
    { num: '06', label: 'Track Fees & History', detail: 'Agents record fees once · Managers mark edits · Admins see every change', branch: 'Exact whole-paise ₹ math' }
  ];

  return `
    <div class="zc-diagram-card">
      <div class="zc-diagram-head">
        <span class="zc-diagram-tag mono">END-TO-END FLOW • ENQUIRY TO ENROLMENT</span>
        <div class="zc-diagram-title">${esc(blk.title || 'How a Student Enquiry Moves Through the CRM')}</div>
      </div>
      <div class="zc-funnel-grid">
        ${steps.map((s) => `
          <div class="zc-funnel-step">
            <div class="zc-funnel-top">
              <span class="zc-funnel-num mono">${esc(s.num)}</span>
              <span class="zc-funnel-label">${esc(s.label)}</span>
            </div>
            <p class="zc-funnel-detail">${esc(s.detail)}</p>
            <div class="zc-funnel-branch mono">${esc(s.branch)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderDecisionsMatrixBlock(blk, _context, { esc }) {
  const decisions = [
    {
      id: 'DECISION 01',
      title: 'Side Panel Instead of a New Page or Dimmed Popup',
      before: 'Opening a new page loses list filters and scroll position. Dimmed popups hide the rest of the pipeline.',
      chosen: 'A 500px side panel pushes the desktop list aside while keeping the student name pinned. On smaller screens, it becomes a full-height sheet closed with the Back button.',
      tradeoff: 'Informed by counselor queue feedback and verified across 1440px and 360px layouts; leaves 500px less width for the desktop table while open.'
    },
    {
      id: 'DECISION 02',
      title: 'System-Wide Contrast and Mobile Touch Fixes',
      before: 'Default gray text (#999999 at 2.5:1) and input borders (#d6d6d6 at 1.5:1) failed readability checks, and mobile buttons risked being too small to tap.',
      chosen: 'Updated core color tokens (#6e6e6e text, #919191 borders, #ce2c31 errors) and added automated mobile rules (44px+ tap targets, 16px inputs).',
      tradeoff: 'Addressed mobile readability and tap-target friction raised during testing; verified by 132 contrast and 19 component checks.'
    },
    {
      id: 'DECISION 03',
      title: 'Inline Call Rules and Pre-Save Duplicate Checks',
      before: 'Missing rejection reasons, forgotten callbacks, and bulk imports created duplicate phone numbers that managers had to fix later.',
      chosen: 'Selecting "Not Interested" requires a Reason inline; "Didn\'t Pick" sets a +1 day follow-up; CSV and paste imports check phone numbers before saving.',
      tradeoff: 'Directly addresses duplicate records and missed callbacks raised in institute interviews; +1 day default still needs manual adjustment around holidays.'
    },
    {
      id: 'DECISION 04',
      title: 'Protecting Payment History Without Slowing Calls',
      before: 'Blocking agents from entering payments slows down live calls, while letting anyone edit payments freely creates trust issues.',
      chosen: 'Agents add fees and payments once; Managers edit typos (marked "Edited") or remove entries; Admins see every before-and-after change.',
      tradeoff: 'Balances counselors\' need for fast fee entry with managers\' need to verify edits; agents rely on a manager to fix a mistyped entry.'
    }
  ];

  return `
    <div class="zc-diagram-card">
      <div class="zc-diagram-head">
        <span class="zc-diagram-tag mono">RESEARCH-BACKED TRADE-OFFS • 4 KEY DECISIONS</span>
        <div class="zc-diagram-title">${esc(blk.title || 'Key Decisions and Trade-Offs')}</div>
      </div>
      <div class="zc-decisions-stack">
        ${decisions.map((d) => `
          <article class="zc-decision-row">
            <div class="zc-decision-head">
              <span class="zc-decision-id mono">${esc(d.id)}</span>
              <h4 class="zc-decision-title">${esc(d.title)}</h4>
            </div>
            <div class="zc-decision-cols">
              <div class="zc-decision-cell is-before">
                <span class="mono">WHAT WE AVOIDED</span>
                <p>${esc(d.before)}</p>
              </div>
              <div class="zc-decision-cell is-chosen">
                <span class="mono">WHAT WE DESIGNED</span>
                <p>${esc(d.chosen)}</p>
              </div>
              <div class="zc-decision-cell is-tradeoff">
                <span class="mono">TRADE-OFF &amp; PROOF</span>
                <p>${esc(d.tradeoff)}</p>
              </div>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `;
}

function renderTokenPlateBlock(blk, _context, { esc }) {
  const swatches = [
    { name: 'Muted Text (AA Fix)', from: '#999999 (2.5:1)', to: '#6e6e6e', fg: '#ffffff', note: 'Darker gray for labels and secondary copy' },
    { name: 'Input & Control Borders', from: '#d6d6d6 (1.5:1)', to: '#919191', fg: '#ffffff', note: 'Clear outlines on inputs and dropdowns' },
    { name: 'Error & Danger Text (AA Fix)', from: '#e5484d (3.9:1)', to: '#ce2c31', fg: '#ffffff', note: 'Readable validation and delete alerts' },
    { name: 'Primary Action Blue', from: 'Indigo/Emerald Blocks', to: '#3e63dd', fg: '#ffffff', note: 'Main buttons and active states' },
    { name: 'Success Text', from: 'Light Green', to: '#017e4b', fg: '#ffffff', note: 'Converted leads and saved payments' },
    { name: 'Warning Text', from: 'Light Orange', to: '#bc4805', fg: '#ffffff', note: 'Follow-up and duplicate alerts' }
  ];

  return `
    <div class="zc-diagram-card">
      <div class="zc-diagram-head">
        <span class="zc-diagram-tag mono">DESIGN SYSTEM • COLOR CONTRAST &amp; MOBILE RULES</span>
        <div class="zc-diagram-title">${esc(blk.title || 'Color Contrast Improvements and Mobile Rules')}</div>
      </div>
      <div class="zc-token-grid">
        ${swatches.map((s) => `
          <div class="zc-token-card">
            <div class="zc-token-swatch" style="background:${esc(s.to)};color:${esc(s.fg)}">
              <span class="mono">${esc(s.to)}</span>
            </div>
            <div class="zc-token-body">
              <div class="zc-token-name">${esc(s.name)}</div>
              <div class="zc-token-diff mono">${esc(s.from)} &rarr; ${esc(s.to)}</div>
              <p class="zc-token-note">${esc(s.note)}</p>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="zc-ergo-strip mono">
        <span>MOBILE CHECK: &ge;44&times;44px TAP TARGETS</span>
        <span>16px INPUTS (NO iOS ZOOM)</span>
        <span>&ge;14px BODY TEXT</span>
        <span>0px SIDEWAYS SCROLL</span>
      </div>
    </div>
  `;
}

function renderEvidencePlateBlock(blk, _context, { esc }) {
  const suites = [
    { cmd: 'node ./node_modules/vitest/vitest.mjs run', result: '30 / 30 files · 337 app & UI tests passed', date: 'Verified 2026-12-07', tone: 'pass' },
    { cmd: 'vitest run --config vitest.db.config.mjs (PGlite)', result: '10 / 10 files · 98 migration, RLS & payment tests passed', date: 'Verified 2026-12-07', tone: 'pass' },
    { cmd: 'src/styles/tokens.test.js + src/ui/conformance.test.jsx', result: '132 contrast/theme + 19 shared component checks passed', date: 'Verified 2026-12-07', tone: 'pass' },
    { cmd: '2-Institute Evaluation + Microsoft Clarity (pdqcynco42)', result: 'Interviews, usability testing & live usage tracking active (PII masked); participant counts & metric exports need confirmation', date: 'Needs Export', tone: 'warn' },
    { cmd: 'node scripts/verify_schema_alignment.mjs (Live Prod)', result: 'Offline during build (ENOTFOUND); migrations 01–05 live, 20261005–20261008 staged', date: 'Rollout Boundary', tone: 'warn' }
  ];

  return `
    <div class="zc-diagram-card">
      <div class="zc-diagram-head">
        <span class="zc-diagram-tag mono">VALIDATION, ANALYTICS &amp; TEST EVIDENCE</span>
        <div class="zc-diagram-title">${esc(blk.title || 'Tests, Live Analytics, and Database Status')}</div>
      </div>
      <div class="zc-evidence-list">
        ${suites.map((item) => `
          <div class="zc-evidence-row is-${esc(item.tone)}">
            <div class="zc-evidence-cmd mono">${esc(item.cmd)}</div>
            <div class="zc-evidence-res">${esc(item.result)}</div>
            <div class="zc-evidence-date mono">${esc(item.date)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export const meta = {
  id: 'zaptockz-crm',
  title: 'Zaptockz CRM',
  isolated: true
};

export const presentation = {
  cardLayout: 'auto'
};

export const cardHuds = [
  {
    id: 'crm-role-switcher',
    label: 'Zaptockz CRM 4-Role Workspace Switcher',
    renderControls: renderControlsHtml,
    renderOverlay: renderOverlayHtml,
    mountCard: bindCrmRoleSwitcher
  }
];

export const customHeroLayouts = {
  'crm-responsive-duo': renderResponsiveDuoHero
};

export const customBlocks = {
  'crm-role-architecture': renderRoleArchitectureBlock,
  'crm-admissions-funnel': renderAdmissionsFunnelBlock,
  'crm-decisions-matrix': renderDecisionsMatrixBlock,
  'crm-token-plate': renderTokenPlateBlock,
  'crm-evidence-plate': renderEvidencePlateBlock
};

export function mountCard(cardEl, study, ctx) {
  if (study?.card?.hudType && study.card.hudType !== 'crm-role-switcher') {
    return () => {};
  }
  return bindCrmRoleSwitcher(cardEl, study, ctx);
}

export function mountReader(_readerEl, _study, _ctx) {
  return () => {};
}
