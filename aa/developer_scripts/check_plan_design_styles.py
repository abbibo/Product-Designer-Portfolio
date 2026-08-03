with open("styles.css", "r", encoding="utf-8") as f:
    css = f.read()

import re
matches = [m.start() for m in re.finditer(r"\.plan-design", css)]
print(f"Found {len(matches)} rules:")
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
