with open("styles.css", "r", encoding="utf-8") as f:
    css = f.read()

import re
# We want to replace background-color inside .section.plan-design
pattern = r'(\.section\.plan-design\s*\{[^}]*background-color:\s*[^;!]+)'
# We replace it by appending !important
css, count = re.subn(pattern, r'\1 !important', css)
print(f"Replaced {count} occurrences")

with open("styles.css", "w", encoding="utf-8") as f:
    f.write(css)
