with open(r"d:\Product Designer Portfolio\index.html", "r", encoding="utf-8") as f:
    text = f.read()

import re
print("Found plan/design occurrences:")
for m in re.finditer(r"plan|design|build|launch", text, re.IGNORECASE):
    start = max(0, m.start() - 30)
    end = min(len(text), m.end() + 50)
    print(text[start:end].replace('\n', ' '))
