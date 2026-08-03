with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

import re
# Let's search for "background" in all CSS rules and print matches
matches = [m.start() for m in re.finditer(r"background", text, re.IGNORECASE)]
print(f"Found {len(matches)} background occurrences:")
for m in matches:
    # Print the line or surrounding characters
    start = max(0, m - 50)
    end = min(len(text), m + 100)
    print(text[start:end].replace('\n', ' '))
