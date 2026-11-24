import re
import os
import json
from collections import Counter

def audit_html(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    print(f"=== AUDIT OF {file_path} ===")
    print(f"File size: {len(html)} bytes ({len(html.splitlines())} lines)")

    # 1. External URLs
    urls = set(re.findall(r'(?:src|href|url\()[\s="\']*?(https?://[^"\'\)\s>]+)', html))
    print(f"\n[1] External URLs ({len(urls)} found):")
    for u in sorted(urls):
        print(f"  - {u}")

    # 2. Broken internal links
    links = re.findall(r'<a\s+[^>]*?href=["\']([^"\']+)["\']', html)
    print(f"\n[2] All Anchor Links ({len(links)} found):")
    for l in links:
        print(f"  - {l}")

    # 3. Heading Hierarchy
    headings = re.findall(r'<(h[1-6]|div\s+class="[^"]*?(?:title|heading|name)[^"]*?")[^>]*>(.*?)</\1>', html, re.DOTALL | re.IGNORECASE)
    print(f"\n[3] Heading tags:")
    h_tags = re.findall(r'<(h[1-6])[^>]*>(.*?)</\1>', html, re.DOTALL | re.IGNORECASE)
    if not h_tags:
        print("  WARNING: No standard h1-h6 tags found!")
    for tag, content in h_tags:
        clean_content = re.sub(r'<[^>]+>', '', content).strip()
        print(f"  <{tag}>: {clean_content[:60]}")

    has_h1 = any(tag.lower() == 'h1' for tag, _ in h_tags)
    print(f"  Has H1 tag: {has_h1}")

    # 4. Images and Alt text
    images = re.findall(r'<img\s+([^>]+)>', html, re.IGNORECASE)
    print(f"\n[4] Images ({len(images)} found):")
    for img_attr in images:
        src_match = re.search(r'src=["\']([^"\']+)["\']', img_attr)
        alt_match = re.search(r'alt=["\']([^"\']*)["\']', img_attr)
        src = src_match.group(1) if src_match else "MISSING SRC"
        alt = alt_match.group(1) if alt_match else "MISSING ALT"
        print(f"  src: {src[:50]}... | alt: '{alt}'")

    # 5. Embedded <style> and <script> tags
    style_blocks = re.findall(r'<style[^>]*>(.*?)</style>', html, re.DOTALL | re.IGNORECASE)
    script_blocks = re.findall(r'<script[^>]*>(.*?)</script>', html, re.DOTALL | re.IGNORECASE)
    print(f"\n[5] Embedded blocks:")
    print(f"  Inline <style> tags: {len(style_blocks)} ({sum(len(s) for s in style_blocks)} bytes)")
    print(f"  Inline <script> tags: {len(script_blocks)} ({sum(len(s) for s in script_blocks)} bytes)")

    # 6. Check for undefined CSS variables
    undef_vars = re.findall(r'var\((--[^,\)]+)', html)
    print(f"\n[6] CSS Variables used in HTML style blocks ({len(undef_vars)}):")
    print(f"  Unique: {sorted(set(undef_vars))}")

    # 7. IDs in document (for anchor link verification)
    ids = re.findall(r'id=["\']([^"\']+)["\']', html)
    print(f"\n[7] Defined IDs ({len(ids)}): {ids}")

audit_html('index.html')
