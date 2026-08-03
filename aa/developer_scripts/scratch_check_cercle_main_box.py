import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    css = f.read()

target = r'\.plan-design-cercle-main-box\b'
print(f"--- Matches for {target} ---")
for m in re.finditer(target, css):
    idx = m.start()
    brace_pos = css.find('{', idx)
    depth = 1
    i = brace_pos + 1
    while i < len(css) and depth > 0:
        if css[i] == '{':
            depth += 1
        elif css[i] == '}':
            depth -= 1
        i += 1
    print(css[idx:i].replace('\n', ' '))
