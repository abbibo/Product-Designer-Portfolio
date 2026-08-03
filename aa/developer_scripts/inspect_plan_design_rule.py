with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r"\.plan-design\b", text)]
print("Found matches:")
for m in matches:
    # Find selector start by going back to '{' or ';' or '}'
    start = max(0, m - 50)
    # Find end of block
    brace = text.find('{', m)
    if brace == -1:
        continue
    depth = 1
    i = brace + 1
    while i < len(text) and depth > 0:
        if text[i] == '{':
            depth += 1
        elif text[i] == '}':
            depth -= 1
        i += 1
    # Print from start to end of block
    print(text[m-20:i].replace('\n', ' '))
