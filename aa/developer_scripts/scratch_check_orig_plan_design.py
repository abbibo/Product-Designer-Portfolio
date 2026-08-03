with open("original_styles.css", "r", encoding="utf-8", errors="ignore") as f:
    orig = f.read()

import re
matches = [m.start() for m in re.finditer(r"\.section\.plan-design\b", orig)]
print(f"Found {len(matches)} matches in original_styles.css:")
for m in matches:
    brace_pos = orig.find('{', m)
    depth = 1
    i = brace_pos + 1
    while i < len(orig) and depth > 0:
        if orig[i] == '{':
            depth += 1
        elif orig[i] == '}':
            depth -= 1
        i += 1
    print(orig[m:i].replace('\n', ' '))
