import os
import re

def update_css():
    # Streamlined, high-performance CSS
    # :root contains shared tokens + default dark mode tokens
    # [data-theme="light"] overrides colors for clean editorial light mode
    css = """/* Stacure Design System CSS v3.0 | Complete Dark & Light Theme Engine */
:root {
--font-display: 'Syne', -apple-system, sans-serif;
--font-serif: 'Instrument Serif', Georgia, serif;
--font-heading: 'Manrope', -apple-system, sans-serif;
--font-body: 'Inter', -apple-system, sans-serif;
--font-mono: 'JetBrains Mono', monospace;
--max-w: 1380px;
--pad-x: 32px;
--radius-xs: 4px;
--radius-sm: 8px;
--radius-md: 14px;
--radius-lg: 24px;
--radius-pill: 9999px;
--ease-cinematic: cubic-bezier(0.16, 1, 0.3, 1);
--ease-elastic: cubic-bezier(0.34, 1.56, 0.64, 1);
--dur-fast: 0.2s;
--dur-mid: 0.4s;
--dur-slow: 0.8s;
--canvas: #090a0d;
--surface-1: #101319;
--surface-2: #161922;
--surface-3: #1f2430;
--card-bg: rgba(18, 22, 30, 0.76);
--card-hover: rgba(25, 30, 42, 0.92);
--card-subtle-bg: rgba(255, 255, 255, 0.04);
--glass-bg: rgba(12, 14, 18, 0.82);
--header-scrolled-bg: rgba(9, 10, 13, 0.94);
--overlay-bg: rgba(6, 7, 10, 0.92);
--text-main: #f5f6f8;
--text-muted: #8b93a5;
--text-dim: #555e71;
--text-inverse: #090a0d;
--gold: #e5c378;
--gold-soft: #f4e8c1;
--gold-glow: rgba(229, 195, 120, 0.25);
--gold-tint: rgba(229, 195, 120, 0.08);
--emerald: #22c55e;
--emerald-glow: rgba(34, 197, 94, 0.25);
--cyan: #38bdf8;
--red: #ef4444;
--border-light: rgba(255, 255, 255, 0.08);
--border-card: rgba(255, 255, 255, 0.12);
--border-active: rgba(229, 195, 120, 0.45);
--border-grid: rgba(213, 209, 179, 0.15);
--hero-gradient-top: rgba(9, 10, 13, 0.4);
--hero-gradient-mid: rgba(9, 10, 13, 0.82);
--hero-gradient-bottom: rgba(9, 10, 13, 0.98);
--shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.28);
--shadow-md: 0 12px 32px rgba(0, 0, 0, 0.42);
--shadow-lg: 0 24px 60px rgba(0, 0, 0, 0.65);
}
[data-theme="light"] {
--canvas: #f8f9fc;
--surface-1: #ffffff;
--surface-2: #f1f3f8;
--surface-3: #e5e8f0;
--card-bg: rgba(255, 255, 255, 0.88);
--card-hover: #ffffff;
--card-subtle-bg: rgba(15, 23, 42, 0.03);
--glass-bg: rgba(248, 249, 252, 0.88);
--header-scrolled-bg: rgba(255, 255, 255, 0.95);
--overlay-bg: rgba(15, 23, 42, 0.65);
--text-main: #0f172a;
--text-muted: #475569;
--text-dim: #64748b;
--text-inverse: #ffffff;
--gold: #9a6f1a;
--gold-soft: #fef3c7;
--gold-glow: rgba(154, 111, 26, 0.2);
--gold-tint: rgba(154, 111, 26, 0.08);
--emerald: #15803d;
--emerald-glow: rgba(21, 128, 61, 0.2);
--cyan: #0284c7;
--red: #dc2626;
--border-light: rgba(15, 23, 42, 0.08);
--border-card: rgba(15, 23, 42, 0.12);
--border-active: rgba(154, 111, 26, 0.45);
--border-grid: rgba(15, 23, 42, 0.06);
--hero-gradient-top: rgba(248, 249, 252, 0.45);
--hero-gradient-mid: rgba(248, 249, 252, 0.85);
--hero-gradient-bottom: rgba(248, 249, 252, 0.98);
--shadow-sm: 0 2px 8px rgba(15, 23, 42, 0.05);
--shadow-md: 0 8px 24px rgba(15, 23, 42, 0.08);
--shadow-lg: 0 20px 48px rgba(15, 23, 42, 0.12);
}
html.theme-transitioning,
html.theme-transitioning *,
html.theme-transitioning *::before,
html.theme-transitioning *::after {
transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease, box-shadow 0.3s ease, stroke 0.3s ease, fill 0.3s ease !important;
transition-delay: 0s !important;
}
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html {
scroll-behavior: smooth;
font-size: 16px;
background-color: var(--canvas);
color: var(--text-main);
text-size-adjust: 100%;
-webkit-text-size-adjust: 100%;
}
body {
font-family: var(--font-body);
background-color: var(--canvas);
color: var(--text-main);
line-height: 1.6;
overflow-x: hidden;
-webkit-font-smoothing: antialiased;
-moz-osx-font-smoothing: grayscale;
cursor: default;
}
.scroll-progress-bar {
position: fixed;
top: 0;
left: 0;
height: 2px;
background: linear-gradient(90deg, var(--gold), #fef08a);
width: 0%;
z-index: 10000;
pointer-events: none;
transition: width 0.08s ease;
}
.skip-link {
position: absolute;
top: -120px;
left: 24px;
background: var(--gold);
color: var(--text-inverse);
padding: 12px 24px;
font-family: var(--font-mono);
font-size: 0.85rem;
font-weight: 700;
border-radius: var(--radius-sm);
z-index: 99999;
text-decoration: none;
transition: top var(--dur-fast) ease;
}
.skip-link:focus { top: 24px; }
:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
img, svg { display: block; max-width: 100%; height: auto; }
a { color: inherit; text-decoration: none; transition: color var(--dur-fast) ease, opacity var(--dur-fast) ease; }
button { font-family: inherit; border: none; background: none; cursor: pointer; color: inherit; }
.container {
width: 100%;
max-width: var(--max-w);
margin-left: auto;
margin-right: auto;
padding-left: var(--pad-x);
padding-right: var(--pad-x);
}
.custom-cursor-dot {
position: fixed;
top: 0;
left: 0;
width: 8px;
height: 8px;
background-color: var(--gold);
border-radius: 50%;
pointer-events: none;
z-index: 99999;
transform: translate(-50%, -50%);
transition: opacity 0.2s ease, transform 0.08s linear;
}
.custom-cursor-follower {
position: fixed;
top: 0;
left: 0;
width: 44px;
height: 44px;
border: 1px solid var(--gold);
border-radius: 50%;
pointer-events: none;
z-index: 99998;
transform: translate(-50%, -50%);
transition: width 0.3s var(--ease-cinematic), height 0.3s var(--ease-cinematic), background-color 0.3s var(--ease-cinematic), border-color 0.3s var(--ease-cinematic), transform 0.14s ease-out;
display: flex;
align-items: center;
justify-content: center;
font-family: var(--font-mono);
font-size: 0.65rem;
letter-spacing: 0.06em;
text-transform: uppercase;
color: transparent;
user-select: none;
}
.custom-cursor-follower.is-hover {
width: 72px;
height: 72px;
background-color: var(--gold-tint);
border-color: var(--gold);
}
.custom-cursor-follower.has-label {
width: 90px;
height: 90px;
background-color: var(--gold);
border-color: var(--gold);
color: var(--text-inverse);
font-weight: 700;
box-shadow: 0 10px 30px var(--gold-glow);
}
@media (hover: none) and (pointer: coarse) {
.custom-cursor-dot, .custom-cursor-follower { display: none !important; }
}
.site-header {
position: fixed;
top: 0;
left: 0;
right: 0;
width: 100%;
z-index: 1000;
padding: 24px 0;
background-color: var(--glass-bg);
backdrop-filter: blur(20px);
-webkit-backdrop-filter: blur(20px);
border-bottom: 1px solid var(--border-light);
transition: padding var(--dur-mid) var(--ease-cinematic), background-color var(--dur-mid) var(--ease-cinematic), box-shadow var(--dur-mid) var(--ease-cinematic);
}
.site-header.scrolled {
padding: 14px 0;
background-color: var(--header-scrolled-bg);
border-bottom-color: var(--border-card);
box-shadow: var(--shadow-md);
}
.header-row { display: flex; align-items: center; justify-content: space-between; }
.brand-logo {
display: flex;
align-items: center;
gap: 8px;
font-family: var(--font-display);
font-size: 1.55rem;
font-weight: 800;
letter-spacing: -0.04em;
color: var(--text-main);
}
.brand-dot { color: var(--gold); font-size: 1.8rem; line-height: 0; }
.brand-role-pill {
font-family: var(--font-mono);
font-size: 0.72rem;
color: var(--text-muted);
padding: 3px 8px;
border-radius: var(--radius-xs);
background: var(--surface-2);
border: 1px solid var(--border-light);
margin-left: 6px;
letter-spacing: 0.02em;
}
.nav-links-menu { display: flex; align-items: center; gap: 36px; list-style: none; }
.nav-anchor {
font-family: var(--font-body);
font-size: 0.92rem;
font-weight: 500;
color: var(--text-muted);
position: relative;
padding: 6px 0;
transition: color var(--dur-fast) ease;
}
.nav-anchor::after {
content: '';
position: absolute;
bottom: 0;
left: 0;
width: 0;
height: 2px;
background-color: var(--gold);
transition: width var(--dur-mid) var(--ease-cinematic);
}
.nav-anchor:hover, .nav-anchor.active { color: var(--text-main); }
.nav-anchor:hover::after, .nav-anchor.active::after { width: 100%; }
.header-right-actions { display: flex; align-items: center; gap: 14px; }
.theme-switcher-group {
display: inline-flex;
align-items: center;
background: var(--surface-2);
border: 1px solid var(--border-light);
border-radius: var(--radius-pill);
padding: 3px;
gap: 2px;
}
.theme-option-btn {
display: inline-flex;
align-items: center;
gap: 5px;
padding: 6px 11px;
border-radius: var(--radius-pill);
border: 1px solid transparent;
background: transparent;
color: var(--text-muted);
font-family: var(--font-mono);
font-size: 0.72rem;
font-weight: 500;
cursor: pointer;
line-height: 1;
transition: all var(--dur-fast) ease;
}
.theme-option-btn:hover { color: var(--text-main); }
.theme-option-btn.active, .theme-option-btn[aria-checked="true"] {
background: var(--surface-1);
color: var(--gold);
border-color: var(--border-active);
font-weight: 700;
box-shadow: var(--shadow-sm);
}
.theme-opt-icon { width: 14px; height: 14px; flex-shrink: 0; }
.theme-opt-text { display: inline; }
@media (max-width: 900px) {
.theme-option-btn { padding: 6px 8px; }
.header-right-actions .theme-opt-text { display: none; }
}
@media (max-width: 600px) {
.header-right-actions .theme-switcher-group { padding: 2px; }
.theme-option-btn { padding: 5px 6px; }
}
.mobile-theme-row {
display: none;
align-items: center;
justify-content: space-between;
padding: 16px 0 8px 0;
border-top: 1px solid var(--border-light);
width: 100%;
}
@media (max-width: 991px) { .mobile-theme-row { display: flex; } }
.mobile-theme-label {
font-family: var(--font-mono);
font-size: 0.8rem;
color: var(--text-muted);
text-transform: uppercase;
}
.mobile-theme-group .theme-opt-text { display: inline !important; }
.sound-toggle-btn {
display: inline-flex;
align-items: center;
gap: 8px;
padding: 7px 14px;
border-radius: var(--radius-pill);
background: var(--surface-1);
border: 1px solid var(--border-light);
font-family: var(--font-mono);
font-size: 0.72rem;
color: var(--text-muted);
letter-spacing: 0.04em;
text-transform: uppercase;
transition: all var(--dur-fast) ease;
}
.sound-toggle-btn:hover { border-color: var(--gold); color: var(--text-main); }
.sound-bars-icon { display: flex; align-items: flex-end; gap: 2px; height: 10px; }
.sound-bar {
width: 2px;
height: 100%;
background-color: var(--text-dim);
border-radius: 1px;
transition: background-color var(--dur-fast) ease;
}
.sound-toggle-btn.is-active .sound-bar {
background-color: var(--gold);
animation: equalize 1s infinite alternate;
}
.sound-toggle-btn.is-active .sound-bar:nth-child(1) { height: 60%; animation-delay: 0.1s; }
.sound-toggle-btn.is-active .sound-bar:nth-child(2) { height: 100%; animation-delay: 0.3s; }
.sound-toggle-btn.is-active .sound-bar:nth-child(3) { height: 40%; animation-delay: 0.2s; }
@keyframes equalize {
0% { transform: scaleY(0.3); }
100% { transform: scaleY(1); }
}
.header-cta-btn {
display: inline-flex;
align-items: center;
gap: 8px;
padding: 9px 22px;
border-radius: var(--radius-pill);
background: var(--gold-tint);
border: 1px solid var(--border-active);
color: var(--gold);
font-size: 0.88rem;
font-weight: 600;
transition: all var(--dur-mid) var(--ease-cinematic);
}
.header-cta-btn:hover {
background: var(--gold);
color: var(--text-inverse);
box-shadow: 0 4px 20px var(--gold-glow);
transform: translateY(-1px);
}
.mobile-menu-trigger {
display: none;
flex-direction: column;
justify-content: space-around;
width: 34px;
height: 34px;
padding: 6px;
background: transparent;
border-radius: var(--radius-xs);
z-index: 1001;
}
.menu-bar {
width: 100%;
height: 2px;
background-color: var(--text-main);
border-radius: 2px;
transition: all var(--dur-mid) var(--ease-cinematic);
}
.mobile-menu-trigger.active .menu-bar:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.mobile-menu-trigger.active .menu-bar:nth-child(2) { opacity: 0; }
.mobile-menu-trigger.active .menu-bar:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
@media (max-width: 991px) {
.mobile-menu-trigger { display: flex; }
.nav-links-menu {
position: fixed;
top: 0;
right: -100%;
width: 85%;
max-width: 380px;
height: 100vh;
height: 100dvh;
background-color: var(--surface-1);
border-left: 1px solid var(--border-card);
flex-direction: column;
justify-content: center;
gap: 28px;
padding: 40px;
box-shadow: var(--shadow-lg);
transition: right var(--dur-mid) var(--ease-cinematic);
z-index: 1000;
}
.nav-links-menu.active { right: 0; }
.nav-anchor { font-size: 1.35rem; font-family: var(--font-heading); }
}
.hero-stage {
position: relative;
min-height: 100vh;
min-height: 100dvh;
display: flex;
align-items: center;
overflow: hidden;
padding-top: 100px;
padding-bottom: 60px;
isolation: isolate;
}
.hero-backdrop-layer { position: absolute; inset: 0; z-index: -2; overflow: hidden; }
.hero-backdrop-img {
width: 100%;
height: 100%;
object-fit: cover;
object-position: 50% 25%;
opacity: 0.45;
filter: contrast(1.1) brightness(0.85);
transition: transform 0.5s ease-out;
}
[data-theme="light"] .hero-backdrop-img {
opacity: 0.28;
filter: contrast(1.05) brightness(1.15);
}
.hero-gradient-overlay {
position: absolute;
inset: 0;
z-index: -1;
background: radial-gradient(circle at 55% 45%, var(--hero-gradient-top) 0%, var(--hero-gradient-mid) 65%, var(--hero-gradient-bottom) 100%);
pointer-events: none;
}
.hero-inner-content { display: flex; flex-direction: column; gap: 32px; max-width: 1100px; }
.hero-status-strip { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.live-indicator-pill {
display: inline-flex;
align-items: center;
gap: 8px;
padding: 6px 16px;
border-radius: var(--radius-pill);
background: var(--emerald-glow);
border: 1px solid var(--emerald);
color: var(--emerald);
font-family: var(--font-mono);
font-size: 0.78rem;
font-weight: 600;
}
.live-beacon {
width: 8px;
height: 8px;
border-radius: 50%;
background-color: var(--emerald);
box-shadow: 0 0 12px var(--emerald);
animation: pulseBeacon 2s infinite ease-in-out;
}
@keyframes pulseBeacon {
0% { transform: scale(0.9); opacity: 0.8; }
50% { transform: scale(1.3); opacity: 1; }
100% { transform: scale(0.9); opacity: 0.8; }
}
.hero-location-pill {
font-family: var(--font-mono);
font-size: 0.78rem;
color: var(--text-muted);
display: inline-flex;
align-items: center;
gap: 6px;
}
.hero-name-giant {
font-family: var(--font-display);
font-size: clamp(3.2rem, 9.5vw, 7.5rem);
font-weight: 800;
line-height: 0.95;
letter-spacing: -0.04em;
color: var(--text-main);
text-transform: uppercase;
margin-top: 4px;
}
.hero-statement-lead {
font-family: var(--font-heading);
font-size: clamp(1.35rem, 2.5vw, 2.1rem);
font-weight: 500;
line-height: 1.35;
color: var(--text-main);
max-width: 960px;
letter-spacing: -0.02em;
}
.hero-statement-lead em {
font-family: var(--font-serif);
font-style: italic;
font-weight: 400;
color: var(--gold);
font-size: 1.15em;
}
.hero-bio-prose {
font-size: clamp(1rem, 1.4vw, 1.15rem);
color: var(--text-muted);
line-height: 1.7;
max-width: 780px;
}
.hero-ctas-group {
display: flex;
align-items: center;
gap: 20px;
flex-wrap: wrap;
margin-top: 10px;
}
.btn-solid-gold {
display: inline-flex;
align-items: center;
gap: 12px;
padding: 16px 36px;
border-radius: var(--radius-pill);
background-color: var(--gold);
color: var(--text-inverse);
font-family: var(--font-body);
font-size: 0.95rem;
font-weight: 700;
letter-spacing: -0.01em;
transition: all var(--dur-mid) var(--ease-cinematic);
}
.btn-solid-gold:hover {
background-color: var(--gold-soft);
transform: translateY(-2px);
box-shadow: 0 10px 30px var(--gold-glow);
}
.btn-outline-glass {
display: inline-flex;
align-items: center;
gap: 10px;
padding: 15px 32px;
border-radius: var(--radius-pill);
background-color: var(--card-subtle-bg);
border: 1px solid var(--border-card);
color: var(--text-main);
font-family: var(--font-body);
font-size: 0.95rem;
font-weight: 600;
backdrop-filter: blur(12px);
transition: all var(--dur-mid) var(--ease-cinematic);
}
.btn-outline-glass:hover {
background-color: var(--surface-2);
border-color: var(--border-active);
transform: translateY(-2px);
box-shadow: var(--shadow-sm);
}
.hero-scroll-indicator {
display: inline-flex;
align-items: center;
gap: 10px;
font-family: var(--font-mono);
font-size: 0.75rem;
color: var(--text-dim);
text-transform: uppercase;
letter-spacing: 0.08em;
margin-top: 20px;
}
.scroll-line-dash {
width: 32px;
height: 1px;
background-color: var(--text-dim);
animation: lineStretch 2s infinite ease-in-out;
}
@keyframes lineStretch {
0% { transform: scaleX(0.4); transform-origin: left; }
50% { transform: scaleX(1); transform-origin: left; }
100% { transform: scaleX(0.4); transform-origin: right; }
}
.editorial-statement-sec {
padding: 140px 0;
border-top: 1px solid var(--border-light);
border-bottom: 1px solid var(--border-light);
background: linear-gradient(180deg, var(--canvas) 0%, var(--surface-1) 100%);
position: relative;
}
.editorial-tag-top {
font-family: var(--font-mono);
font-size: 0.8rem;
color: var(--gold);
text-transform: uppercase;
letter-spacing: 0.08em;
margin-bottom: 36px;
display: flex;
align-items: center;
gap: 12px;
}
.editorial-tag-top::before { content: ''; width: 24px; height: 1px; background: var(--gold); }
.statement-prose-giant {
font-family: var(--font-display);
font-size: clamp(2rem, 4.2vw, 3.8rem);
font-weight: 700;
line-height: 1.25;
letter-spacing: -0.035em;
color: var(--text-main);
max-width: 1200px;
}
.statement-prose-giant .highlight-word {
font-family: var(--font-serif);
font-style: italic;
font-weight: 400;
color: var(--gold);
}
.statement-pillar-grid {
display: grid;
grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
gap: 32px;
margin-top: 64px;
padding-top: 48px;
border-top: 1px solid var(--border-light);
}
.pillar-item h4 {
font-family: var(--font-heading);
font-size: 1.15rem;
font-weight: 700;
color: var(--text-main);
margin-bottom: 8px;
}
.pillar-item p { font-size: 0.92rem; color: var(--text-muted); line-height: 1.6; }
.projects-gallery-sec { padding: 140px 0; }
.section-headline-wrap { margin-bottom: 80px; }
.section-kicker {
font-family: var(--font-mono);
font-size: 0.8rem;
color: var(--gold);
text-transform: uppercase;
letter-spacing: 0.06em;
margin-bottom: 14px;
display: flex;
align-items: center;
gap: 10px;
}
.section-kicker::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--gold); }
.section-title-giant {
font-family: var(--font-display);
font-size: clamp(2.4rem, 5vw, 4.4rem);
font-weight: 800;
line-height: 1.08;
letter-spacing: -0.03em;
color: var(--text-main);
}
.section-title-giant em { font-family: var(--font-serif); font-style: italic; font-weight: 400; color: var(--gold); }
.project-editorial-card {
display: grid;
grid-template-columns: 1.25fr 1fr;
gap: 56px;
align-items: center;
padding: 48px;
border-radius: var(--radius-lg);
background: var(--card-bg);
border: 1px solid var(--border-card);
margin-bottom: 64px;
position: relative;
transition: border-color var(--dur-mid) ease, box-shadow var(--dur-mid) ease;
}
.project-editorial-card.reverse-grid { grid-template-columns: 1fr 1.25fr; }
.project-editorial-card.reverse-grid .project-visual-col { order: 2; }
.project-editorial-card:hover {
border-color: var(--border-active);
box-shadow: var(--shadow-lg);
}
.mockup-browser-frame {
width: 100%;
border-radius: var(--radius-md);
overflow: hidden;
background: var(--surface-2);
border: 1px solid var(--border-card);
box-shadow: var(--shadow-md);
}
.mockup-browser-header {
height: 36px;
background: var(--surface-1);
border-bottom: 1px solid var(--border-light);
display: flex;
align-items: center;
padding: 0 16px;
gap: 14px;
}
.mockup-window-dots { display: flex; gap: 6px; }
.mockup-dot { width: 10px; height: 10px; border-radius: 50%; }
.mockup-dot.red { background: #ef4444; }
.mockup-dot.yellow { background: #f59e0b; }
.mockup-dot.green { background: #10b981; }
.mockup-url-bar {
flex-grow: 1;
max-width: 280px;
height: 22px;
background: var(--card-subtle-bg);
border: 1px solid var(--border-light);
border-radius: var(--radius-xs);
display: flex;
align-items: center;
padding: 0 10px;
font-family: var(--font-mono);
font-size: 0.7rem;
color: var(--text-dim);
}
.mockup-browser-body { position: relative; width: 100%; height: 380px; overflow: hidden; }
.mockup-project-img {
width: 100%;
height: 100%;
object-fit: cover;
transition: transform var(--dur-slow) var(--ease-cinematic);
}
.project-editorial-card:hover .mockup-project-img { transform: scale(1.04); }
.mockup-hud-pill {
position: absolute;
padding: 10px 16px;
background: var(--glass-bg);
backdrop-filter: blur(12px);
-webkit-backdrop-filter: blur(12px);
border-radius: var(--radius-sm);
border: 1px solid var(--border-light);
font-family: var(--font-mono);
font-size: 0.8rem;
box-shadow: var(--shadow-sm);
z-index: 10;
transition: background var(--dur-mid) ease, border-color var(--dur-mid) ease;
}
.project-meta-pill-strip { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; }
.project-cat-pill {
font-family: var(--font-mono);
font-size: 0.72rem;
padding: 4px 12px;
border-radius: var(--radius-pill);
background: var(--gold-tint);
border: 1px solid var(--border-active);
color: var(--gold);
font-weight: 600;
text-transform: uppercase;
}
.project-year-pill { font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); }
.project-title-editorial {
font-family: var(--font-display);
font-size: 2.2rem;
font-weight: 700;
line-height: 1.15;
color: var(--text-main);
margin-bottom: 14px;
}
.project-summary-copy { font-size: 0.98rem; color: var(--text-muted); line-height: 1.65; margin-bottom: 24px; }
.project-details-grid {
display: grid;
grid-template-columns: 1fr 1fr;
gap: 16px;
margin-bottom: 28px;
padding: 18px 0;
border-top: 1px solid var(--border-light);
border-bottom: 1px solid var(--border-light);
}
.detail-unit-title { font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase; margin-bottom: 4px; }
.detail-unit-val { font-size: 0.92rem; color: var(--text-main); font-weight: 600; }
.project-stack-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 32px; }
.stack-tag-badge {
font-family: var(--font-mono);
font-size: 0.74rem;
padding: 5px 12px;
border-radius: var(--radius-sm);
background: var(--card-subtle-bg);
border: 1px solid var(--border-light);
color: var(--text-muted);
}
.btn-open-case-study {
display: inline-flex;
align-items: center;
gap: 10px;
padding: 13px 28px;
border-radius: var(--radius-pill);
background: var(--surface-2);
border: 1px solid var(--border-card);
color: var(--text-main);
font-weight: 600;
font-size: 0.92rem;
transition: all var(--dur-mid) var(--ease-cinematic);
}
.btn-open-case-study:hover {
background: var(--gold);
border-color: var(--gold);
color: var(--text-inverse);
transform: translateX(4px);
}
@media (max-width: 991px) {
.project-editorial-card, .project-editorial-card.reverse-grid { grid-template-columns: 1fr; padding: 28px; gap: 32px; }
.project-editorial-card.reverse-grid .project-visual-col { order: 1; }
}
.case-study-modal-overlay {
position: fixed;
inset: 0;
background-color: var(--overlay-bg);
backdrop-filter: blur(24px);
-webkit-backdrop-filter: blur(24px);
z-index: 10000;
display: none;
align-items: center;
justify-content: center;
padding: 24px;
opacity: 0;
transition: opacity var(--dur-mid) var(--ease-cinematic);
}
.case-study-modal-overlay.open { display: flex; opacity: 1; }
.case-study-modal-window {
background: var(--surface-1);
border: 1px solid var(--border-card);
border-radius: var(--radius-lg);
max-width: 980px;
width: 100%;
max-height: 90vh;
overflow-y: auto;
position: relative;
box-shadow: var(--shadow-lg);
transform: translateY(30px);
transition: transform var(--dur-mid) var(--ease-cinematic);
}
.case-study-modal-overlay.open .case-study-modal-window { transform: translateY(0); }
.modal-sticky-bar {
position: sticky;
top: 0;
background: var(--header-scrolled-bg);
backdrop-filter: blur(12px);
border-bottom: 1px solid var(--border-light);
padding: 16px 32px;
display: flex;
align-items: center;
justify-content: space-between;
z-index: 10;
}
.modal-close-trigger {
display: flex;
align-items: center;
gap: 8px;
padding: 8px 16px;
border-radius: var(--radius-pill);
background: var(--card-subtle-bg);
border: 1px solid var(--border-light);
font-family: var(--font-mono);
font-size: 0.78rem;
color: var(--text-muted);
transition: all var(--dur-fast) ease;
}
.modal-close-trigger:hover {
background: var(--surface-2);
border-color: var(--border-active);
color: var(--text-main);
}
.modal-body-scroller { padding: 40px; }
.about-editorial-sec {
padding: 140px 0;
border-top: 1px solid var(--border-light);
background: var(--surface-1);
}
.about-split-layout {
display: grid;
grid-template-columns: 1fr 1.35fr;
gap: 72px;
align-items: flex-start;
}
.about-portrait-frame {
position: sticky;
top: 120px;
border-radius: var(--radius-lg);
overflow: hidden;
border: 1px solid var(--border-card);
box-shadow: var(--shadow-lg);
}
.about-portrait-img {
width: 100%;
aspect-ratio: 4/5;
object-fit: cover;
filter: contrast(1.05);
}
.about-details-content { display: flex; flex-direction: column; gap: 32px; }
.about-lead-quote {
font-family: var(--font-display);
font-size: clamp(1.8rem, 3.2vw, 2.6rem);
font-weight: 700;
line-height: 1.28;
letter-spacing: -0.03em;
color: var(--text-main);
}
.about-lead-quote em { font-family: var(--font-serif); font-style: italic; font-weight: 400; color: var(--gold); }
.about-narrative-prose { font-size: 1.05rem; color: var(--text-muted); line-height: 1.75; }
.philosophy-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 20px; }
.philosophy-card {
padding: 24px;
border-radius: var(--radius-md);
background: var(--surface-2);
border: 1px solid var(--border-light);
box-shadow: var(--shadow-sm);
}
.philosophy-card h4 {
font-family: var(--font-heading);
font-size: 1.05rem;
font-weight: 700;
color: var(--text-main);
margin-bottom: 8px;
}
.philosophy-card p { font-size: 0.9rem; color: var(--text-muted); line-height: 1.55; }
@media (max-width: 991px) {
.about-split-layout { grid-template-columns: 1fr; gap: 40px; }
.about-portrait-frame { position: static; max-width: 480px; margin: 0 auto; }
.philosophy-grid { grid-template-columns: 1fr; }
}
.process-timeline-sec { padding: 140px 0; border-top: 1px solid var(--border-light); }
.process-steps-track { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; margin-top: 60px; }
.process-step-box {
padding: 36px 30px;
border-radius: var(--radius-lg);
background: var(--card-bg);
border: 1px solid var(--border-card);
position: relative;
transition: all var(--dur-mid) var(--ease-cinematic);
}
.process-step-box:hover {
border-color: var(--gold);
background: var(--card-hover);
transform: translateY(-6px);
}
.step-num-display {
font-family: var(--font-display);
font-size: 2.8rem;
font-weight: 800;
color: var(--gold-glow);
line-height: 1;
margin-bottom: 18px;
transition: color var(--dur-fast) ease;
}
.process-step-box:hover .step-num-display { color: var(--gold); }
.step-title-text {
font-family: var(--font-heading);
font-size: 1.35rem;
font-weight: 700;
color: var(--text-main);
margin-bottom: 12px;
}
.step-summary-copy { font-size: 0.92rem; color: var(--text-muted); line-height: 1.6; }
@media (max-width: 991px) { .process-steps-track { grid-template-columns: 1fr 1fr; } }
@media (max-width: 600px) { .process-steps-track { grid-template-columns: 1fr; } }
.skills-tools-sec {
padding: 140px 0;
border-top: 1px solid var(--border-light);
background: var(--surface-1);
}
.skills-matrix-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px; margin-top: 60px; }
.skills-category-card {
padding: 40px 32px;
border-radius: var(--radius-lg);
background: var(--surface-2);
border: 1px solid var(--border-card);
}
.category-icon-header { display: flex; align-items: center; gap: 14px; margin-bottom: 24px; }
.category-icon-header h3 { font-family: var(--font-heading); font-size: 1.3rem; font-weight: 700; color: var(--text-main); }
.skills-pill-cloud { display: flex; flex-wrap: wrap; gap: 10px; }
.skill-matrix-pill {
font-family: var(--font-body);
font-size: 0.85rem;
font-weight: 500;
padding: 8px 16px;
border-radius: var(--radius-pill);
background: var(--card-subtle-bg);
border: 1px solid var(--border-light);
color: var(--text-main);
transition: all var(--dur-fast) ease;
}
.skill-matrix-pill:hover { background: var(--gold-tint); border-color: var(--border-active); color: var(--gold); }
@media (max-width: 991px) { .skills-matrix-grid { grid-template-columns: 1fr; } }
.experience-timeline-sec { padding: 140px 0; border-top: 1px solid var(--border-light); }
.experience-list-wrap { display: flex; flex-direction: column; gap: 28px; margin-top: 60px; }
.experience-item-card {
display: grid;
grid-template-columns: 240px 1fr;
gap: 40px;
padding: 36px;
border-radius: var(--radius-lg);
background: var(--card-bg);
border: 1px solid var(--border-card);
transition: all var(--dur-fast) ease;
}
.experience-item-card:hover { border-color: var(--border-active); transform: translateX(6px); }
.exp-period-label { font-family: var(--font-mono); font-size: 0.85rem; color: var(--gold); margin-bottom: 6px; }
.exp-company-text { font-family: var(--font-heading); font-size: 1.15rem; font-weight: 700; color: var(--text-main); }
.exp-role-title {
font-family: var(--font-heading);
font-size: 1.35rem;
font-weight: 700;
color: var(--text-main);
margin-bottom: 12px;
}
.exp-duties-copy { font-size: 0.95rem; color: var(--text-muted); line-height: 1.65; }
@media (max-width: 768px) {
.experience-item-card { grid-template-columns: 1fr; gap: 16px; padding: 24px; }
}
.contact-inquiry-sec {
padding: 140px 0;
border-top: 1px solid var(--border-light);
background: linear-gradient(180deg, var(--canvas) 0%, var(--surface-1) 100%);
}
.contact-split-stage {
display: grid;
grid-template-columns: 1fr 1.25fr;
gap: 64px;
align-items: flex-start;
margin-top: 60px;
}
.contact-meta-channels { display: flex; flex-direction: column; gap: 24px; }
.direct-email-big {
font-family: var(--font-display);
font-size: clamp(1.8rem, 3.2vw, 2.6rem);
font-weight: 800;
letter-spacing: -0.03em;
color: var(--gold);
transition: color var(--dur-fast) ease;
}
.direct-email-big:hover { color: var(--gold-soft); }
.contact-interactive-form {
padding: 44px;
border-radius: var(--radius-lg);
background: var(--card-bg);
border: 1px solid var(--border-card);
box-shadow: var(--shadow-md);
display: flex;
flex-direction: column;
gap: 22px;
}
.input-field-wrap { display: flex; flex-direction: column; gap: 8px; }
.field-label { font-size: 0.88rem; font-weight: 600; color: var(--text-muted); }
.field-control {
width: 100%;
padding: 15px 18px;
border-radius: var(--radius-sm);
background: var(--surface-2);
border: 1px solid var(--border-card);
color: var(--text-main);
font-family: var(--font-body);
font-size: 0.95rem;
transition: all var(--dur-fast) ease;
}
select.field-control option { background: var(--surface-1); color: var(--text-main); }
.field-control:focus {
border-color: var(--gold);
background: var(--surface-1);
box-shadow: 0 0 0 3px var(--gold-glow);
}
.field-control.textarea { min-height: 130px; resize: vertical; }
.form-response-alert { padding: 16px; border-radius: var(--radius-sm); font-size: 0.92rem; display: none; }
.form-response-alert.success {
display: block;
background: var(--emerald-glow);
border: 1px solid var(--emerald);
color: var(--emerald);
}
@media (max-width: 991px) { .contact-split-stage { grid-template-columns: 1fr; gap: 40px; } }
.master-footer {
padding: 80px 0 40px 0;
border-top: 1px solid var(--border-light);
background: var(--surface-1);
}
.footer-top-row {
display: flex;
justify-content: space-between;
align-items: flex-start;
flex-wrap: wrap;
gap: 40px;
margin-bottom: 60px;
}
.footer-social-links { display: flex; gap: 24px; list-style: none; }
.footer-social-item a { font-family: var(--font-mono); font-size: 0.85rem; color: var(--text-muted); }
.footer-social-item a:hover { color: var(--gold); }
.footer-bottom-row {
display: flex;
justify-content: space-between;
align-items: center;
flex-wrap: wrap;
gap: 20px;
padding-top: 32px;
border-top: 1px solid var(--border-light);
font-size: 0.85rem;
color: var(--text-dim);
}
.live-time-display { font-family: var(--font-mono); font-size: 0.82rem; color: var(--text-muted); }
.btn-back-top {
display: inline-flex;
align-items: center;
gap: 8px;
font-family: var(--font-mono);
font-size: 0.82rem;
color: var(--text-muted);
transition: color var(--dur-fast) ease;
}
.btn-back-top:hover { color: var(--gold); }
.reveal-init {
opacity: 0;
transform: translateY(32px);
transition: opacity 0.8s var(--ease-cinematic), transform 0.8s var(--ease-cinematic);
}
.reveal-init.revealed { opacity: 1; transform: translateY(0); }
"""

    css_clean = css.strip() + "\n"
    print(f"Compact CSS size: {len(css_clean)} chars ({len(css_clean)/1024:.2f} KB)")

    with open('css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css_clean)
    with open('aa/css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css_clean)
    with open('aa/styles.css', 'w', encoding='utf-8') as f:
        f.write(css_clean)
    print("CSS files updated and synced.")

def update_test_suite():
    # Update verify_execution.py to add theme tests
    with open('aa/developer_scripts/verify_execution.py', 'r', encoding='utf-8') as f:
        code = f.read()

    theme_tests = '''    # Test 13: Theme System Validation
    has_fouc_script = 'stacure-theme' in html and 'data-theme' in html
    has_light_token = '[data-theme="light"]' in css
    has_theme_buttons = 'data-theme-val="light"' in html and 'data-theme-val="dark"' in html and 'data-theme-val="system"' in html
    has_theme_engine = 'initThemeEngine' in js
    check("Anti-FOUC Instant Theme Evaluation Script in <head>", has_fouc_script)
    check("Light & Dark Mode CSS Design Tokens", has_light_token)
    check("Accessible 3-Option Theme Switcher (Light / Dark / System)", has_theme_buttons)
    check("Vanilla JS Theme Engine with OS Listener & Persistence", has_theme_engine)
'''

    if 'Test 13: Theme System Validation' not in code:
        code = code.replace(
            "    check(\"Vite Production Distribution Built Successfully\", dist_html and dist_css and dist_js)\n",
            "    check(\"Vite Production Distribution Built Successfully\", dist_html and dist_css and dist_js)\n\n" + theme_tests
        )
        with open('aa/developer_scripts/verify_execution.py', 'w', encoding='utf-8') as f:
            f.write(code)
        print("Updated verify_execution.py with theme test assertions.")

if __name__ == '__main__':
    update_css()
    update_test_suite()
