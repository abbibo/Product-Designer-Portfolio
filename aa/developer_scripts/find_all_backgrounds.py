with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r"background(-color)?\s*:", text)]
print(f"Found {len(matches)} background properties:")
for m in matches:
    # Find selector start by going back to '{' or ';' or '}'
    start_block = text.rfind('}', 0, m)
    if start_block == -1:
        start_block = 0
    else:
        start_block += 1
    
    # Find end of block
    end_block = text.find('}', m)
    rule = text[start_block:end_block+1].strip()
    if "plan-design" in rule or "section" in rule or "body" in rule or "html" in rule or "pages-wrapper" in rule:
        print(rule.replace('\n', ' '))
