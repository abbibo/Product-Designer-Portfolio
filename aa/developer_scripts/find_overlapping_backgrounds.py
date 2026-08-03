with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

import re
classes = [
    r'\.inner-section',
    r'\.section-borderbox',
    r'\.plan-design-cercle-main-vh',
    r'\.plan-design-cercle-main-box',
    r'\.plan-design-border-box'
]

for cls in classes:
    print(f"=== Matches for {cls} ===")
    matches = [m.start() for m in re.finditer(cls, text)]
    for m in matches:
        brace_pos = text.find('{', m)
        depth = 1
        i = brace_pos + 1
        while i < len(text) and depth > 0:
            if text[i] == '{':
                depth += 1
            elif text[i] == '}':
                depth -= 1
            i += 1
        rule = text[m:i]
        if "background" in rule:
            print(rule.replace('\n', ' '))
