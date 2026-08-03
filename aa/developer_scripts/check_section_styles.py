import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

target_classes = [
    r'^\.section\s*\{',
    r'\.inner-section\s*\{',
    r'\.section-borderbox\s*\{'
]

for tc in target_classes:
    print(f"--- Matches for {tc} ---")
    matches = [m.start() for m in re.finditer(tc, text, re.MULTILINE)]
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
