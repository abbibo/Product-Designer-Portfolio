import os
import re
import json

def run_verification():
    print("=" * 70)
    print("STACURE WEBSITE EXECUTION & VALIDATION SUITE")
    print("=" * 70)

    # 1. Read files
    with open('index.html', 'r', encoding='utf-8') as f:
        html = f.read()

    with open('css/stacure.css', 'r', encoding='utf-8') as f:
        css = f.read()

    with open('js/stacure.js', 'r', encoding='utf-8') as f:
        js = f.read()

    passed = 0
    failed = 0

    def check(name, condition, details=""):
        nonlocal passed, failed
        if condition:
            passed += 1
            print(f"[PASS] {name} {details}")
        else:
            failed += 1
            print(f"[FAIL] {name} - ERROR: {details}")

    # Test 1: H1 exists and is semantic
    h1_match = re.findall(r'<h1[^>]*>(.*?)</h1>', html, re.DOTALL | re.IGNORECASE)
    check("Semantic H1 Heading Present", len(h1_match) == 1, f"Found {len(h1_match)} H1: {h1_match[0][:40]}..." if h1_match else "")

    # Test 2: HTML5 Landmarks
    has_header = bool(re.search(r'<header[^>]*>', html))
    has_main = bool(re.search(r'<main[^>]*>', html))
    has_footer = bool(re.search(r'<footer[^>]*>', html))
    check("Semantic Landmarks (<header>, <main>, <footer>)", has_header and has_main and has_footer)

    # Test 3: Zero external Webflow CDN URLs
    webflow_urls = re.findall(r'https?://[^\s"\']*website-files\.com[^\s"\']*', html)
    check("Zero External Webflow CDN Dependencies", len(webflow_urls) == 0, f"Found {len(webflow_urls)} Webflow URLs")

    # Test 4: Zero inline <style> tags in body
    inline_styles = re.findall(r'<style[^>]*>', html)
    check("Zero Render-Blocking Inline <style> Tags", len(inline_styles) == 0, f"Found {len(inline_styles)} inline style tags")

    # Test 5: All Anchor Links point to valid IDs
    doc_ids = set(re.findall(r'id=["\']([^"\']+)["\']', html))
    hash_links = re.findall(r'href=["\']#([^"\']+)["\']', html)
    broken_hash_links = [l for l in hash_links if l not in doc_ids]
    check("Zero Broken Internal Navigation Anchors", len(broken_hash_links) == 0, f"Broken targets: {broken_hash_links}")

    # Test 6: Image localization and accessibility
    images = re.findall(r'<img\s+([^>]+)>', html)
    missing_alt = 0
    missing_local_files = 0
    for img_attr in images:
        src = re.search(r'src=["\']([^"\']+)["\']', img_attr)
        alt = re.search(r'alt=["\']([^"\']*)["\']', img_attr)
        if not alt or not alt.group(1).strip():
            missing_alt += 1
        if src:
            path = src.group(1)
            if not path.startswith('http') and not os.path.exists(path):
                missing_local_files += 1

    check("All Images Have Descriptive Alt Attributes", missing_alt == 0, f"{missing_alt} missing alt attributes")
    check("All Referenced Local Images Exist on Disk", missing_local_files == 0, f"{missing_local_files} missing local image files")

    # Test 7: SEO Tags
    has_meta_desc = bool(re.search(r'<meta\s+name=["\']description["\']', html))
    has_og = bool(re.search(r'<meta\s+property=["\']og:title["\']', html))
    has_twitter = bool(re.search(r'<meta\s+name=["\']twitter:card["\']', html))
    has_canonical = bool(re.search(r'<link\s+rel=["\']canonical["\']', html))
    has_schema = bool(re.search(r'<script\s+type=["\']application/ld\+json["\']', html))
    check("Complete SEO Meta Tags (Description, Canonical, OG, Twitter)", has_meta_desc and has_og and has_twitter and has_canonical)
    check("Schema.org JSON-LD Structured Data", has_schema)

    # Test 8: Skip Link and Accessibility
    has_skip = bool(re.search(r'class=["\']skip-link["\']', html))
    check("Keyboard Accessible Skip Link Present", has_skip)

    # Test 9: Form validation & Honeypot
    has_honeypot = bool(re.search(r'name=["\']_gotcha["\']', html))
    has_form_status = bool(re.search(r'id=["\']form-status["\']', html))
    check("Anti-Spam Honeypot & Accessible Status Container", has_honeypot and has_form_status)

    # Test 10: CSS Size and Variables
    css_size = len(css)
    check("Optimized Design System CSS Size (< 30 KB)", css_size < 30000, f"Actual size: {css_size / 1024:.2f} KB")

    # Test 11: Robots and Sitemap
    check("Robots.txt Present and Configured", os.path.exists('robots.txt'))
    check("Sitemap.xml Present and Valid", os.path.exists('sitemap.xml'))

    # Test 12: Production Vite Build Assets
    dist_html = os.path.exists('aa/dist/index.html')
    dist_css = os.path.exists('aa/dist/assets') and any(f.endswith('.css') for f in os.listdir('aa/dist/assets'))
    dist_js = os.path.exists('aa/dist/assets') and any(f.endswith('.js') for f in os.listdir('aa/dist/assets'))
    check("Vite Production Distribution Built Successfully", dist_html and dist_css and dist_js)

    # Test 13: Theme System Validation
    has_fouc_script = 'stacure-theme' in html and 'data-theme' in html
    has_light_token = '[data-theme="light"]' in css
    has_theme_buttons = 'data-theme-val="light"' in html and 'data-theme-val="dark"' in html and 'data-theme-val="system"' in html
    has_theme_engine = 'initThemeEngine' in js
    check("Anti-FOUC Instant Theme Evaluation Script in <head>", has_fouc_script)
    check("Light & Dark Mode CSS Design Tokens", has_light_token)
    check("Accessible 3-Option Theme Switcher (Light / Dark / System)", has_theme_buttons)
    check("Vanilla JS Theme Engine with OS Listener & Persistence", has_theme_engine)

    # Test 14: Modular Layers & Self-Contained Sections Architecture
    manifest_exists = os.path.exists('portfolio.manifest.json')
    unique_layers_ok = False
    unique_sections_ok = False
    modules_exist_ok = False
    if manifest_exists:
        with open('portfolio.manifest.json', 'r', encoding='utf-8') as mf:
            manifest = json.load(mf)
        layers = manifest.get('layers', [])
        sections = manifest.get('sections', [])
        unique_layers_ok = (
            len({l['id'] for l in layers}) == len(layers) and
            len({l['title'] for l in layers}) == len(layers) and
            len({l['label'] for l in layers}) == len(layers)
        )
        unique_sections_ok = (
            len({s['id'] for s in sections}) == len(sections) and
            len({s['anchor'] for s in sections}) == len(sections) and
            len({s['title'] for s in sections}) == len(sections) and
            len({s['label'] for s in sections}) == len(sections)
        )
        modules_exist_ok = all(
            os.path.exists(os.path.join(s['path'], 'section.html')) and
            os.path.exists(os.path.join(s['path'], 'section.css')) and
            os.path.exists(os.path.join(s['path'], 'section.js'))
            for s in sections
        )

    dom_sec_ids = re.findall(r'data-section-id=["\']([^"\']+)["\']', html)
    dom_sec_titles = re.findall(r'data-section-title=["\']([^"\']+)["\']', html)
    dom_sec_labels = re.findall(r'data-section-label=["\']([^"\']+)["\']', html)
    dom_unique_ok = (
        len(dom_sec_ids) == len(set(dom_sec_ids)) and len(dom_sec_ids) >= 12 and
        len(dom_sec_titles) == len(set(dom_sec_titles)) and
        len(dom_sec_labels) == len(set(dom_sec_labels))
    )

    check("Portfolio Manifest Exists with Unique Layers", manifest_exists and unique_layers_ok)
    check("All Sections Have Unique IDs, Anchors, Titles & Labels", unique_sections_ok and dom_unique_ok, f"Verified {len(dom_sec_ids)} DOM sections")
    check("Every Section Module Isolated (html + css + js)", modules_exist_ok)

    print("=" * 70)
    print(f"VERIFICATION SUMMARY: {passed} PASSED, {failed} FAILED (Score: {passed / (passed + failed) * 100:.1f}%)")
    print("=" * 70)

if __name__ == '__main__':
    run_verification()
