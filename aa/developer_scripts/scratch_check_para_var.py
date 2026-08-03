with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

import re
v = '--_colors---paragraph-color-opasity60'
print(f"--- Matches for {v} ---")
for m in re.finditer(re.escape(v) + r'\s*:\s*([^;]+);', text):
    print(m.group(0))
