import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

# Let's search for variables declaration (like :root or similar block)
matches = [m.start() for m in re.finditer(r":root", text)]
print(f"Found {len(matches)} matches for :root:")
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

# Let's search for html variable declarations
matches_html = [m.start() for m in re.finditer(r"html\s*\{", text)]
print(f"Found {len(matches_html)} matches for html selector:")
for m in matches_html:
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
