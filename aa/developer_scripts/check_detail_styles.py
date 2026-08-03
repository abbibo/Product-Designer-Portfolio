import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    css = f.read()

target_classes = [
    r'\.plan-design-main-wrap',
    r'\.plan-design-wrap',
    r'\.plan-design-single-flex',
    r'\.plan-design-single-inner-card',
    r'\.plan-design-cercle-box',
    r'\.border-shape-number-box',
    r'\.step-text-box',
    r'\.step-text',
    r'\.border-shape'
]

for tc in target_classes:
    print(f"--- Matches for {tc} ---")
    matches = [m.start() for m in re.finditer(tc, css)]
    for m in matches:
        brace_pos = css.find('{', m)
        depth = 1
        i = brace_pos + 1
        while i < len(css) and depth > 0:
            if css[i] == '{':
                depth += 1
            elif css[i] == '}':
                depth -= 1
            i += 1
        print(css[m:i].replace('\n', ' '))
