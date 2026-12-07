# Modular Layers, Sections & Case Studies Architecture Guide

Every part of this portfolio is organized into **5 Architectural Layers**, **12+ self-contained Sections** driven by `portfolio.manifest.json`, and **strictly isolated Case Study Modules** under `case-studies/<id>/`.

---

## 1. Layer Breakdown

| Layer ID | Title | Label | Purpose |
| :--- | :--- | :--- | :--- |
| `layer-01-foundations` | Global Design Foundations & Runtime | `LAYER 01 / FOUNDATIONS` | Theme tokens (`tokens.css`), shared UI primitives (`base.css`), Theme engine, Web Audio synthesizer, Custom Cursor, Scroll Motion, Case Study Module Registry, Card & Reader Renderers, and CMS Store. |
| `layer-02-navigation` | Persistent Site Header & Navigation | `LAYER 02 / NAVIGATION` | Sticky frosted-glass header (`00-header`), theme toggle, sound toggle, mobile drawer, and dynamic nav links synced automatically to `portfolio.manifest.json`. |
| `layer-03-content` | Editorial Story & Portfolio Sections | `LAYER 03 / PAGE SECTIONS` | All numbered page sections (`01` to `09`) inside `<main>`. Each can be edited, reordered, hidden, or replaced independently. |
| `layer-04-overlays` | Interactive Overlays & Dialogs | `LAYER 04 / OVERLAYS` | Accessible fullscreen modal reader & Studio (`10-case-study-modal`) reacting via `ctx.events.on('case-study:open', ...)`. |
| `layer-05-footer` | Site Footer & Colophon | `LAYER 05 / FOOTER` | Closing colophon, social channels, IST live clock, and Back-to-Top action (`11-footer`). |

---

## 2. Isolated Case Study Module Architecture (`case-studies/<id>/`)

Each case study lives in its own isolated module folder under `case-studies/<id>/`, completely decoupled from SuperGIG and shared section controllers:

```text
case-studies/
  manifest.json            # Ordered registry of case study modules
  supergig/
    study.json             # Canonical structured chapters, hero, & card metadata
    study.css              # Strictly scoped CSS (#case-study-modal[data-case-study="supergig"] / #work .project-editorial-card[data-case-id="supergig"])
    study.js               # Isolated presentation & optional mountCard/mountReader/customBlocks hooks
  zaptockz-crm/
    study.json
    study.css              # Scoped 4-Role Switcher HUD, Hero Duo & Custom Diagram Plates
    study.js               # Scoped `crm-role-switcher` HUD & custom blocks (clean teardown)
```

### Key Isolation Guarantees
1. **Zero Shared Controller Hardcoding**: Neither `sections/03-projects/` nor `sections/10-case-study-modal/` contains study-ID conditionals (`study.id === 'supergig'`, `#ring-score-val`, etc.). Custom framing, card HUDs, custom hero layouts, and custom reader blocks live inside `case-studies/<id>/study.js`.
2. **Build-Time CSS Isolation Enforcement**: `validateCaseStudyCss()` in `scripts/build-portfolio.mjs` rejects any top-level unscoped selector, non-prefixed `@keyframes`, `@import`, or cross-study attribute selector in `case-studies/<id>/study.css`.
3. **Surgical Persistence & Per-Study Drafts**: Publishing or editing one study only writes that study's `case-studies/<id>/study.json` and `data/cms/studies/<id>.json`. Existing studies (like `supergig`) are never rewritten or stamped with unrelated `updatedAt` changes, and undo/redo + IndexedDB seed hashes (`studySeedHashes[id]`) are scoped per study.
4. **Append-by-Default Ordering & Explicit Card Layouts**: Creating a new case study (via Studio CMS or CLI) appends it to the end of `index.order` and respects explicit `card.layout` (`standard` | `reverse` | `auto`), ensuring SuperGIG stays pinned in slot `01` with its exact grid orientation.
5. **Summary-First Seed & Lazy Loading**: `js/stacure.js` embeds only lightweight summary cards in `CASE_STUDIES_SEED` for SSR card hydration; full `study.json` chapter payloads are loaded lazily on hover/focus (`prefetchStudy`) or when opening the reader (`ensureStudyLoaded`).

---

## 3. Section Inventory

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

## 4. Common Tasks

### Add a Brand New Case Study (CLI)
```powershell
node scripts/new-case-study.mjs my-new-product --title "My New Product" --category "B2B SaaS • 0→1" --year 2026
```
This creates an isolated folder `case-studies/my-new-product/` (`study.json`, `study.css`, `study.js`), creates `images/my-new-product/` (plus `case-studies/my-new-product/assets/`), appends it after existing studies in `case-studies/manifest.json` and `data/cms/index.json`, and rebuilds the portfolio without modifying SuperGIG.

### Customize a Case Study's Layout, HUD, or Custom Blocks
Edit only that study's isolated files:
- `case-studies/<id>/study.json`: Card metadata (`card.layout`: `auto` | `standard` | `reverse`, `card.hudType`), hero frames, chapters, and blocks.
- `case-studies/<id>/study.css`: Styles scoped strictly with `#case-study-modal[data-case-study="<id>"]` or `#work .project-editorial-card[data-case-id="<id>"]` (plus `@keyframes <id>-*`).
- `case-studies/<id>/study.js`: Export `presentation`, `cardHuds`, `customHeroLayouts`, `customBlocks`, `mountCard(cardEl, study, ctx)`, or `mountReader(readerEl, study, ctx)`. Do **not** use top-level static `import` statements inside `study.js`.

### Edit or Reorder Sections
1. Edit section files in `sections/<xx-name>/` (`section.html`, `section.css`, `section.js`) or adjust `"sections"` in `portfolio.manifest.json`.
2. Run `node scripts/build-portfolio.mjs` (or run `npm.cmd run dev` inside `aa/` for live HMR).

### Inspect Architecture in the Browser Console
```js
console.table(StacureArchitecture.sections);
console.log(StacureArchitecture.caseStudyModules.getAll());
```
