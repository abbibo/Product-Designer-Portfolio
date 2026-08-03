import re

with open("original_styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

# Let's search for about-me classes in CSS
matches = [m.start() for m in re.finditer(r"\.about-me", text)]
print(f"Found {len(matches)} occurrences of .about-me:")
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
