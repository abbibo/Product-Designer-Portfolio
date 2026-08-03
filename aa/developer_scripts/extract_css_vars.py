import re

with open("original_styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

# Let's search for variables (starting with --)
vars_found = re.findall(r'--[a-zA-Z0-9_\-]+:[^;]+;', text)
print(f"Total variables found: {len(vars_found)}")
unique_vars = sorted(list(set(vars_found)))
for v in unique_vars:
    if "color" in v or "font" in v or "background" in v:
        print(v)
