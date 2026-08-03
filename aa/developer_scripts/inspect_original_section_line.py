with open("index_original.html", "r", encoding="utf-8", errors="ignore") as f:
    html = f.read()

import re
matches = [m.start() for m in re.finditer(r"<section", html)]
print(f"Found {len(matches)} sections in index_original.html:")
for m in matches:
    end = html.find('>', m)
    print(html[m:end+1])
