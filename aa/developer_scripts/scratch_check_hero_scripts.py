with open(r"d:\Product Designer Portfolio\components\hero-section.html", "r", encoding="utf-8") as f:
    text = f.read()

import re
for m in re.finditer(r'<script.*?>.*?</script>', text, re.DOTALL | re.IGNORECASE):
    print(m.group(0)[:300] + "...\n")
