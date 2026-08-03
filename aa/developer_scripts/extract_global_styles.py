import re

with open("original_styles.css", "r", encoding="utf-8") as f:
    css_content = f.read()

# Let's search for global style elements in CSS
global_selectors = [
    r'body', r'html', r'\*', r'@font-face', r'\.w-', r'img'
]

# Let's find any rules that match these global selectors
rules_found = []
pos = 0
length = len(css_content)

while pos < length:
    brace_pos = css_content.find('{', pos)
    if brace_pos == -1:
        break
    
    selector = css_content[pos:brace_pos].strip()
    
    # Find matching closing brace
    depth = 1
    i = brace_pos + 1
    while i < length and depth > 0:
        if css_content[i] == '{':
            depth += 1
        elif css_content[i] == '}':
            depth -= 1
        i += 1
    
    block_content = css_content[brace_pos:i]
    full_rule = selector + " " + block_content
    
    is_global = False
    # If the selector is exactly body, html, *, or matches @font-face, or starts with .w-
    if selector in ['body', 'html', '*'] or selector.startswith('@font-face') or any(re.search(r'\b' + re.escape(g) + r'\b', selector) for g in ['body', 'html', 'img']):
        is_global = True
    elif selector.startswith('.w-'):
        is_global = True
        
    if is_global:
        rules_found.append(full_rule)
        
    pos = i

print(f"Extracted {len(rules_found)} global CSS rules.")

with open("global_styles.css", "w", encoding="utf-8") as f:
    f.write("\n\n".join(rules_found))

print("Saved global_styles.css")
