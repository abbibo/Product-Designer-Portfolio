import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

# Let's search for --_colors---button-color
matches = [m.start() for m in re.finditer(r"--_colors---button-color", text)]
print(f"Found {len(matches)} matches for --_colors---button-color:")
for m in matches:
    print(text[max(0, m-50):min(len(text), m+100)].replace('\n', ' '))
