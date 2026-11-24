import re

with open('aa/styles.css', 'r', encoding='utf-8') as f:
    css = f.read()

print(f"=== CSS AUDIT (aa/styles.css) ===")
print(f"File size: {len(css)} bytes ({len(css.splitlines())} lines)")

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Extract all classes from html
html_classes = set()
for match in re.finditer(r'class=["\']([^"\']+)["\']', html):
    for cls in match.group(1).split():
        html_classes.add(cls)

print(f"Classes used in index.html: {len(html_classes)}")

# Extract class selectors from css
css_classes = set(re.findall(r'\.([a-zA-Z0-9_\-]+)', css))
print(f"Class selectors defined in aa/styles.css: {len(css_classes)}")

used_classes = html_classes.intersection(css_classes)
unused_classes = css_classes - html_classes

print(f"Used classes from css in index.html: {len(used_classes)}")
print(f"Unused classes in aa/styles.css: {len(unused_classes)}")
print(f"Percentage unused classes in aa/styles.css: {len(unused_classes) / len(css_classes) * 100:.1f}%")

# Check for font declarations
font_faces = re.findall(r'@font-face\s*\{([^}]+)\}', css)
print(f"@font-face rules: {len(font_faces)}")

# Check media queries
media_queries = re.findall(r'@media[^{]+\{', css)
print(f"@media rules: {len(media_queries)}")
