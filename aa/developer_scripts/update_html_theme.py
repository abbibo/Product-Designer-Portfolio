import os
import re

def update_index_html():
    with open('index.html', 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Anti-flicker script in <head>
    anti_flicker = '''  <!-- Instant Theme Evaluation Script (Prevents FOUC) -->
  <script>
    (function() {
      try {
        var preference = localStorage.getItem('stacure-theme') || 'system';
        var theme = preference;
        if (preference === 'system') {
          theme = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
        }
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.setAttribute('data-theme-preference', preference);
      } catch (e) {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.documentElement.setAttribute('data-theme-preference', 'system');
      }
    })();
  </script>
</head>'''

    if 'stacure-theme' not in html:
        html = html.replace('</head>', anti_flicker)

    # 2. Add theme switcher to header and mobile menu
    header_switcher = '''      <div class="header-right-actions">
        <!-- 3-Option Theme Switcher (Light / Dark / System) -->
        <div class="theme-switcher-group" role="radiogroup" aria-label="Color theme selection">
          <button type="button" class="theme-option-btn" data-theme-val="light" role="radio" aria-checked="false" aria-label="Light Mode" title="Light Mode" data-cursor="LIGHT">
            <svg class="theme-opt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
            <span class="theme-opt-text">Light</span>
          </button>
          <button type="button" class="theme-option-btn" data-theme-val="dark" role="radio" aria-checked="false" aria-label="Dark Mode" title="Dark Mode" data-cursor="DARK">
            <svg class="theme-opt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
            <span class="theme-opt-text">Dark</span>
          </button>
          <button type="button" class="theme-option-btn" data-theme-val="system" role="radio" aria-checked="false" aria-label="System Default" title="System Default" data-cursor="AUTO">
            <svg class="theme-opt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
              <line x1="8" y1="21" x2="16" y2="21"></line>
              <line x1="12" y1="17" x2="12" y2="21"></line>
            </svg>
            <span class="theme-opt-text">Auto</span>
          </button>
        </div>

        <!-- Interactive Sound Design Toggle -->'''

    if 'theme-switcher-group' not in html:
        html = html.replace('      <div class="header-right-actions">\n        <!-- Interactive Sound Design Toggle -->', header_switcher)

    # 3. Add mobile theme row in #nav-menu
    mobile_theme_row = '''          <li><a href="#contact" class="nav-anchor">Contact</a></li>
          <li class="mobile-theme-row">
            <span class="mobile-theme-label">Appearance</span>
            <div class="theme-switcher-group mobile-theme-group" role="radiogroup" aria-label="Mobile color theme selection">
              <button type="button" class="theme-option-btn" data-theme-val="light" role="radio" aria-checked="false" aria-label="Light Mode" title="Light Mode">
                <svg class="theme-opt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                <span class="theme-opt-text">Light</span>
              </button>
              <button type="button" class="theme-option-btn" data-theme-val="dark" role="radio" aria-checked="false" aria-label="Dark Mode" title="Dark Mode">
                <svg class="theme-opt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                <span class="theme-opt-text">Dark</span>
              </button>
              <button type="button" class="theme-option-btn" data-theme-val="system" role="radio" aria-checked="false" aria-label="System Default" title="System Default">
                <svg class="theme-opt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                <span class="theme-opt-text">Auto</span>
              </button>
            </div>
          </li>'''

    if 'mobile-theme-row' not in html:
        html = html.replace('          <li><a href="#contact" class="nav-anchor">Contact</a></li>', mobile_theme_row)

    # 4. Replace hardcoded mockup hud styles with .mockup-hud-pill
    html = re.sub(
        r'<div style="position: absolute; bottom: 16px; left: 16px; padding: 10px 16px; background: rgba\(9,10,13,0\.85\); backdrop-filter: blur\(8px\); border-radius: var\(--radius-sm\); border: 1px solid var\(--border-light\); font-family: var\(--font-mono\); font-size: 0\.8rem; display: flex; gap: 12px; align-items: center;">',
        '<div class="mockup-hud-pill" style="bottom: 16px; left: 16px; display: flex; gap: 12px; align-items: center;">',
        html
    )
    html = re.sub(
        r'<div style="position: absolute; bottom: 16px; right: 16px; padding: 10px 16px; background: rgba\(9,10,13,0\.85\); backdrop-filter: blur\(8px\); border-radius: var\(--radius-sm\); border: 1px solid var\(--border-light\); font-family: var\(--font-mono\); font-size: 0\.8rem; display: flex; flex-direction: column; gap: 4px; text-align: right;">',
        '<div class="mockup-hud-pill" style="bottom: 16px; right: 16px; display: flex; flex-direction: column; gap: 4px; text-align: right;">',
        html
    )

    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    with open('aa/index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    print("Updated index.html and aa/index.html with Theme Switcher and anti-flicker script.")

if __name__ == '__main__':
    update_index_html()
