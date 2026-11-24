import re

with open('aa/styles.css', 'r', encoding='utf-8') as f:
    css = f.read()

# Search for hero styles
selectors = [
    'hero-text-block',
    'hero-middle-content',
    'hero-middle-row',
    'hero-overflow-hidden-for-animate',
    'service-list-block',
    'hero-min-height',
    'section-spacing'
]

for s in selectors:
    matches = re.findall(rf'(\.[^{{\n]*{s}[^{{\n]*\{{[^}}]+\}})', css)
    print(f"=== Matches for {s} ({len(matches)}) ===")
    for m in matches[:3]:
        print(m[:200] + '...')
