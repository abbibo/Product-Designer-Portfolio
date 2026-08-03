with open("original_styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r"\.section\.plan-design\b", text)]
print(f"Found {len(matches)} matches in original_styles.css:")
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
