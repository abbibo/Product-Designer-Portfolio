# Abey Paul — Product Designer Portfolio

An editorial, modular product design portfolio built with a custom 5-layer architecture, strictly isolated case study modules, an interactive case study reader, and zero-dependency static assembly paired with a Vite production bundle.

**Live site:** https://stacure.com/ (canonical domain configured in `index.html`) · **Author:** [Abey Paul](https://www.linkedin.com/in/abeypaul)

---

## Featured Case Studies

| # | Case Study | Category | Role | Scope / Validation | Year | Live App |
| :- | :--- | :--- | :--- | :--- | :-: | :--- |
| `01` | **SuperGIG** | Gig Marketplace • 3-Role Staffing | UI/UX Product Designer | 390px Mobile + 1280px Ops | 2026 | [super-gig.vercel.app](https://super-gig.vercel.app) |
| `02` | **Zaptockz CRM** | B2B SaaS • Multi-Role CRM | Product Designer | 2 Institutes • 4 Roles | 2026 | [zaptockz-crm.vercel.app](https://zaptockz-crm.vercel.app) |
| `03` | **Supercharger** | EV Mobility • Concept Case Study | Product Designer (Concept) | 20 Screens • 9 Networks Noted | 2026 | Concept exploration |

Each case study lives in its own isolated folder under `case-studies/<id>/` (`study.json`, `study.css`, `study.js`) with build-time CSS isolation checks.

---

## Key Features

- **5-Layer Modular Architecture** driven by `portfolio.manifest.json` (`Foundations`, `Navigation`, `Page Sections`, `Overlays`, and `Footer`).
- **Strictly Isolated Case Study Modules** with scoped CSS validation (`validateCaseStudyCss()`), per-study card HUD plugins (e.g., interactive role/journey switchers), custom hero layouts, custom reader blocks, and summary-first lazy hydration.
- **Section 03 Dual-Axis Case Study Carousel** (`sections/03-projects`):
  - Native vertical page scrolling preserved with full-height cards and partial previews of adjacent case studies across desktop, tablet, and mobile.
  - Native horizontal touch swiping paired with a passive swipe-assist tracker for short intentional finger swipes (strict horizontal axis lock so vertical and diagonal drags scroll the page naturally).
  - Desktop trackpad/horizontal wheel scrolling (`scroll-snap-type: x proximity`), mouse & stylus click-and-drag with EMA-smoothed flick velocity, step dots, counter, progress bar, prev/next arrows, and keyboard navigation.
- **Fullscreen Case Study Reader Modal** (`sections/10-case-study-modal`) with chapter navigation, carousels, lightbox support, and next-study flow.
- **Design System & Micro-Interactions**:
  - Archival warm paper light mode, dark charcoal mode, and system preference toggle (anti-FOUC inline evaluation).
  - Tri-voice typography: `BDO Grotesk`, `Libre Caslon Condensed`, and `undefined medium`.
  - Optional Web Audio UI sound effects, custom follower cursor (touch-safe), scroll-reveal observer, live IST clock, and an interactive Three.js footer critters stage (`sections/12-footer-critters`).
- **Local CMS & Scaffolding Tooling** with disk persistence API (`/scripts/cms-api.mjs`), asset registry sync, and automated CLI scaffolding for new case studies.

---

## Architecture & Directory Structure

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full architectural specification and isolation guarantees.

```text
.
├── portfolio.manifest.json     # Ordered registry of layers & sections
├── case-studies/
│   ├── manifest.json           # Ordered registry of case study modules
│   ├── supergig/               # study.json, study.css, study.js
│   ├── zaptockz-crm/           # study.json, study.css, study.js
│   └── supercharger/           # study.json, study.css, study.js
├── layers/01-foundations/      # Tokens, base primitives, runtime, renderers, CMS store
├── sections/                   # Self-contained modules (section.html, section.css, section.js)
├── scripts/
│   ├── build-portfolio.mjs     # Validator & static assembler (root + aa/)
│   ├── dev-server.mjs          # Zero-dependency local dev & CMS server (port 3030)
│   ├── new-case-study.mjs      # CLI scaffolder for isolated case study modules
│   ├── isolation.test.mjs      # Architecture & CSS isolation test suite
│   └── cms.test.mjs            # CMS store, validator & API test suite
├── data/                       # Compiled case study seed & CMS metadata
├── fonts/ & images/            # Self-hosted typography and case study media
├── index.html, css/, js/       # Compiled root portfolio output
└── aa/                         # Vite dev/build wrapper and tracked production bundle (aa/dist)
```

### Active Sections

| Order | Directory | Anchor | Title |
| :--- | :--- | :--- | :--- |
| `00` | `sections/00-header` | `#navbar` | Site Header & Global Controls |
| `01` | `sections/01-hero` | `#hero` | Hero & Positioning |
| `02` | `sections/02-philosophy` | `#philosophy` | Design Philosophy & Principles |
| `03` | `sections/03-projects` | `#work` | Featured Case Studies |
| `04` | `sections/04-about` | `#about` | About Abey Paul |
| `04B` | `sections/04b-life-beyond` | `#life-beyond` | Life Beyond Figma, Pixels, and Prototypes |
| `05` | `sections/05-process` | `#process` | Design Process & Methodology |
| `06` | `sections/06-skills` | `#skills` | Technical Skills & Toolchains |
| `07` | `sections/07-experience` | `#experience` | Professional Experience Timeline |
| `08` | `sections/08-education` | `#education` | Education & Certifications |
| `10` | `sections/10-case-study-modal` | `#case-study-modal` | Interactive Case Study Reader |
| `11` | `sections/11-footer` | `#site-footer` | Site Footer & Colophon |
| `12` | `sections/12-footer-critters` | `#footer-critters` | Interactive Critters Stage |

*(Section `09-contact` is present in `sections/09-contact` and currently disabled in `portfolio.manifest.json`.)*

---

## Getting Started

**Prerequisites:** Node.js 18+

### Run the local dev server (recommended)
Builds the portfolio and serves it at `http://localhost:3030`:

```bash
node scripts/dev-server.mjs
```

### Rebuild compiled outputs
Validates layers, sections, and per-study CSS isolation, then regenerates `index.html`, `css/stacure.css`, `js/stacure.js`, and mirrors into `aa/`:

```bash
node scripts/build-portfolio.mjs
```

### Build the Vite production bundle (`aa/dist`)

```bash
npm --prefix aa install
npm --prefix aa run build
```

For Vite HMR development (`http://localhost:3000`):

```bash
npm --prefix aa run dev
```

### Run the test suites

```bash
node --test scripts/isolation.test.mjs scripts/cms.test.mjs
```

### Scaffold a new isolated case study

```bash
node scripts/new-case-study.mjs my-new-product --title "My New Product" --category "B2B SaaS • 0→1" --year 2026
```

---

## Deployment

The project is deployed with Vercel from the compiled root static output (`index.html`, `css/`, `js/`, `fonts/`, `images/`, `data/`, `case-studies/` — see `.vercelignore`, which excludes `aa/` and build scripts). Whenever you edit files under `layers/`, `sections/`, `case-studies/`, or `portfolio.manifest.json`, rebuild both the root compiled files and the mirrored `aa/dist` bundle before committing:

```bash
node scripts/build-portfolio.mjs
npm --prefix aa run build
```

---

## Contact

- **Email:** [Abeypaul13@gmail.com](mailto:Abeypaul13@gmail.com)
- **LinkedIn:** [linkedin.com/in/abeypaul](https://www.linkedin.com/in/abeypaul)
- **GitHub:** [github.com/abbibo](https://github.com/abbibo)
- **Location:** Bangalore, Karnataka, India (UTC+05:30)
