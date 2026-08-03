import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    css = f.read()

targets = [r'\.plan-title\b', r'\.plan-details\b', r'\.plan-design-title\b']
for t in targets:
    print(f"--- Matches for {t} ---")
    for m in re.finditer(t, css):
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
