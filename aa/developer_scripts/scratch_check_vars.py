with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

import re
# Find all occurrences of the variables inside :root or anywhere
vars_to_check = ['--_colors---button-color', '--_colors---page-background', '--_colors---white-color', '--_colors---primary-color']
for v in vars_to_check:
    print(f"--- Matches for {v} ---")
    for m in re.finditer(re.escape(v) + r'\s*:\s*([^;]+);', text):
        print(m.group(0))
