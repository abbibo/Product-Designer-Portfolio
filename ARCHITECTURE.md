# Modular Layers & Sections Architecture Guide

Every part of this portfolio is organized into **5 clearly labeled Architectural Layers** and **12 independent, self-contained Sections** driven by `portfolio.manifest.json`.

---

## 1. Layer Breakdown

| Layer ID | Title | Label | Purpose |
| :--- | :--- | :--- | :--- |
| `layer-01-foundations` | Global Design Foundations & Runtime | `LAYER 01 / FOUNDATIONS` | Theme tokens (`tokens.css`), shared UI primitives & automatic alternating surface parity (`base.css`), Theme engine, Web Audio synthesizer, Custom Cursor, Scroll Motion, Module Registry. |
| `layer-02-navigation` | Persistent Site Header & Navigation | `LAYER 02 / NAVIGATION` | Sticky frosted-glass header (`00-header`), theme toggle, sound toggle, mobile drawer, and dynamic nav links synced automatically to `portfolio.manifest.json`. |
| `layer-03-content` | Editorial Story & Portfolio Sections | `LAYER 03 / PAGE SECTIONS` | All numbered page sections (`01` to `09`) inside `<main>`. Each can be edited, reordered, hidden, or replaced independently. |
| `layer-04-overlays` | Interactive Overlays & Dialogs | `LAYER 04 / OVERLAYS` | Accessible fullscreen modals (`10-case-study-modal`) reacting via decoupled `ctx.events.on('case-study:open', ...)`. |
| `layer-05-footer` | Site Footer & Colophon | `LAYER 05 / FOOTER` | Closing colophon, social channels, IST live clock, and Back-to-Top action (`11-footer`). |

---

## 2. Section Inventory

| Order | Folder | `id` / `#anchor` | Unique Title (`data-section-title`) | Unique Label (`data-section-label`) |
| :--- | :--- | :--- | :--- | :--- |
| `00` | `sections/00-header` | `header` / `#navbar` | Site Header & Global Controls | `HEADER / NAVIGATION` |
| `01` | `sections/01-hero` | `hero` / `#hero` | Hero & Positioning | `01 / HERO & AVAILABILITY` |
| `02` | `sections/02-philosophy` | `philosophy` / `#philosophy` | Design Philosophy & Principles | `02 / DESIGN PHILOSOPHY` |
| `03` | `sections/03-projects` | `projects` / `#work` | Featured Case Studies | `03 / SIGNATURE CASE STUDIES` |
| `04` | `sections/04-about` | `about` / `#about` | About Abey Paul | `04 / ABOUT THE DESIGNER` |
| `04B` | `sections/04b-life-beyond` | `life-beyond` / `#life-beyond` | Life Beyond Figma, Pixels, and Prototypes | `04B / BEYOND THE SCREENS` |
| `05` | `sections/05-process` | `process` / `#process` | Design Process & Methodology | `05 / DESIGN PROCESS` |
| `06` | `sections/06-skills` | `skills` / `#skills` | Technical Skills & Toolchains | `06 / SKILLS & TOOLCHAINS` |
| `07` | `sections/07-experience` | `experience` / `#experience` | Professional Experience Timeline | `07 / PROFESSIONAL EXPERIENCE` |
| `08` | `sections/08-education` | `education` / `#education` | Education & Certifications | `08 / EDUCATION & CERTIFICATIONS` |
| `09` | `sections/09-contact` | `contact` / `#contact` | Contact & Project Inquiry | `09 / CONTACT & INQUIRIES` |
| `10` | `sections/10-case-study-modal` | `case-study-modal` / `#case-study-modal` | Interactive Case Study Reader | `OVERLAY / CASE STUDY MODAL` |
| `11` | `sections/11-footer` | `footer` / `#site-footer` | Site Footer & Colophon | `FOOTER / SITE INDEX` |

---

## 3. Common Tasks

### Edit or Redesign Any Section
Open its dedicated folder under `sections/<xx-name>/`:
- **Markup:** `section.html`
- **Scoped Styling:** `section.css` (all rules are prefixed with `#<anchor>`, guaranteeing zero impact on other sections)
- **Interactive Behavior:** `section.js` (isolated closure subscribing to Foundation APIs `ctx.audio`, `ctx.theme`, `ctx.events`)

### Reorder or Toggle Any Section
1. Open `portfolio.manifest.json`.
2. Move any section object up/down inside `"sections"`, or set `"enabled": false` / `"showInNav": false`.
3. Run `node scripts/build-portfolio.mjs` (or save while running `npm run dev` in `aa/`).
   - Header links, DOM order, ScrollSpy tracking, alternating surface parity (`--canvas` vs `--surface-1`), CSS, and JS bundles all update automatically!

### Add a Brand New Section
1. Copy `templates/section_scaffold/` to `sections/12-testimonials/`.
2. Assign a unique `id`, `anchor`, `title`, and `label` in its files and add an entry to `portfolio.manifest.json`.
3. Run `node scripts/build-portfolio.mjs` (or `npm run build` inside `aa/`).

### Inspect Architecture in the Browser Console
Open DevTools Console and run:
```js
console.table(StacureArchitecture.sections);
```
