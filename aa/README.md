# GenXell Cloned Sections - Web Package

A production-ready static website package containing the cloned sections of the GenXell Home page, fully preserved with 100% of the original styling, scroll behaviors, animations, and functionality.

## Preserved Sections
1. **Recent Works** (SECTION 0)
2. **Plan -> Design -> Build -> Launch** (SECTION 1)
3. **Expertise** (SECTION 2)
4. **CEO Message** (SECTION 3)

---

## File Structure

```
├── index.html            # Main web page (HTML structure & scripts)
├── styles.css            # Main stylesheet (animations, styling, variables)
├── package.json          # Node dependencies & project scripts
├── vite.config.js        # Vite development server configuration
├── developer_scripts/    # [Organized] Python utility and diagnostic scripts
├── drafts/               # [Organized] Component drafts and HTML fragments
└── archive/              # [Organized] Historical and unused stylesheets
```

---

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18+ is recommended).

### 1. Install Dependencies
Run the following command in the project root directory to install development tools:
```bash
npm install
```

### 2. Run Local Development Server
Launch the local dev server with Hot Module Replacement (HMR) and live reload:
```bash
npm run dev
```
By default, this will start the server at `http://localhost:3000` and automatically open it in your default web browser.

### 3. Build for Production
To optimize the codebase and bundle it into a production-ready package:
```bash
npm run build
```
This command compiles and outputs static HTML, CSS, and asset references into a single `/dist` directory. You can copy the contents of `/dist` directly to any web server or hosting service (e.g., Netlify, Vercel, AWS S3, GitHub Pages).

### 4. Preview the Production Build
To run and test the compiled production version locally:
```bash
npm run preview
```
