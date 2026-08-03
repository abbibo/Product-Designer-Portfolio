with open("original_styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r"--_colors---button-color\s*:", text)]
print(f"Found {len(matches)} matches for declaration of --_colors---button-color:")
for m in matches:
    # Find the selector enclosing this match by going backwards to find the previous '}'
    start_block = text.rfind('}', 0, m)
    if start_block == -1:
        start_block = 0
    else:
        start_block += 1
    
    # Find the end of the block
    end_block = text.find('}', m)
    print("Block:")
    print(text[start_block:end_block+1].replace('\n', ' '))
