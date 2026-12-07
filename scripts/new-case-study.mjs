#!/usr/bin/env node
/**
 * STACURE ISOLATED CASE STUDY SCAFFOLDER
 * Creates a self-contained case study module under case-studies/<slug>/ (study.json, study.css, study.js)
 * and registers its empty images/<slug>/ asset folder without touching SuperGIG or any other study.
 *
 * Usage:
 *   node scripts/new-case-study.mjs <slug-or-title> [--title "Custom Title"] [--category "Product Design"] [--year 2026] [--status published|draft] [--layout auto|standard|reverse] [--no-build]
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT_DIR,
  CMS_PATHS,
  slugify,
  ensureMigrated,
  readAllPublishedStudies,
  publishStudy,
  loadFullCmsState
} from './cms-core.mjs';
import { buildPortfolio } from './build-portfolio.mjs';

function parseArgs(argv) {
  const opts = {
    positional: [],
    title: '',
    category: '',
    year: '',
    status: 'published',
    layout: 'auto',
    build: true,
    help: false
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--no-build') {
      opts.build = false;
    } else if (arg === '--title' && argv[i + 1]) {
      opts.title = argv[++i];
    } else if (arg === '--category' && argv[i + 1]) {
      opts.category = argv[++i];
    } else if (arg === '--year' && argv[i + 1]) {
      opts.year = argv[++i];
    } else if (arg === '--status' && argv[i + 1]) {
      opts.status = argv[++i];
    } else if (arg === '--layout' && argv[i + 1]) {
      opts.layout = argv[++i];
    } else if (!arg.startsWith('-')) {
      opts.positional.push(arg);
    }
  }
  return opts;
}

function toTitleCase(slug) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || opts.positional.length === 0) {
    console.log(`
Stacure Case Study Scaffolder
Usage:
  node scripts/new-case-study.mjs <slug-or-title> [options]

Options:
  --title "Title"        Display title (defaults to Title Case of slug)
  --category "Cat"       Category badge text
  --year "2026"          Project year
  --status published     published | draft
  --layout auto          auto | standard | reverse
  --no-build             Skip rebuilding index.html / css/stacure.css / js/stacure.js
`);
    process.exit(opts.help ? 0 : 1);
  }

  const rawInput = opts.positional.join(' ');
  const id = slugify(rawInput, 'new-case-study');
  const title = (opts.title || (/[A-Z\s]/.test(rawInput) ? rawInput.trim() : toTitleCase(id))) || id;

  ensureMigrated();
  const { studies } = readAllPublishedStudies();
  const existing = studies.find((s) => s.id === id);
  const modDir = path.join(CMS_PATHS.caseStudiesDir, id);

  if (existing || fs.existsSync(modDir)) {
    console.error(`[Error] Case study "${id}" already exists. Choose a unique slug so existing case studies remain untouched.`);
    process.exit(1);
  }

  const tplJsonPath = path.join(CMS_PATHS.scaffoldDir, 'study.json');
  const rawTpl = fs.readFileSync(tplJsonPath, 'utf8');
  const escapedTitleForJson = JSON.stringify(title).slice(1, -1);
  const hydratedJson = rawTpl
    .replace(/__ID__/g, id)
    .replace(/__TITLE__/g, escapedTitleForJson);
  const studyDraft = JSON.parse(hydratedJson);

  if (opts.category) studyDraft.category = opts.category;
  if (opts.year) studyDraft.year = opts.year;
  studyDraft.status = opts.status === 'draft' ? 'draft' : 'published';
  studyDraft.card = studyDraft.card || {};
  if (['auto', 'standard', 'reverse'].includes(opts.layout)) {
    studyDraft.card.layout = opts.layout;
  }

  const published = publishStudy(studyDraft, {
    source: 'scaffold',
    summary: `Scaffolded isolated case study "${title}"`
  });

  const legacyImgDir = path.join(ROOT_DIR, 'images', id);
  fs.mkdirSync(legacyImgDir, { recursive: true });
  const modAssetDir = path.join(modDir, 'assets');
  fs.mkdirSync(modAssetDir, { recursive: true });

  loadFullCmsState();
  if (opts.build) {
    await buildPortfolio({ quiet: false });
  }

  console.log(`\n[Case Study Created] ${published.title} (${published.id})`);
  console.log(`  - Data & Copy:   case-studies/${id}/study.json`);
  console.log(`  - Scoped CSS:    case-studies/${id}/study.css`);
  console.log(`  - Scoped JS:     case-studies/${id}/study.js`);
  console.log(`  - Image Assets:  images/${id}/ (or case-studies/${id}/assets/)`);
  console.log(`  - Manifest:      case-studies/manifest.json`);
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
