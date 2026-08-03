with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

import re
matches = [m.start() for m in re.finditer(r"<section", html)]
print(f"Found {len(matches)} sections in index.html:")
for m in matches:
    # Print the tag opening
    end = html.find('>', m)
    print(html[m:end+1])
