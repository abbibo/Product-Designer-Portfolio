with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

import re
matches = [m.start() for m in re.finditer(r'section-overlay', html)]
print(f"Found {len(matches)} section-overlay occurrences in index.html:")
for m in matches:
    start = max(0, m - 50)
    end = min(len(html), m + 100)
    print(html[start:end].replace('\n', ' '))
