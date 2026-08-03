import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

classes = [
    r'\.plan-design-border-box',
    r'\.plan-design-title-box',
    r'\.step-text-box',
    r'\.step-text',
    r'\.plan-design-cercle-main-box'
]

for cls in classes:
    print(f"=== {cls} ===")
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
        print(text[m:i].replace('\n', ' '))
