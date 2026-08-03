# Let's extract the :root block from original_styles.css and prepend it to styles.css
with open("original_styles.css", "r", encoding="utf-8", errors="ignore") as f:
    orig = f.read()

import re
match = re.search(r':root\s*\{[^}]*\}', orig)
if match:
    root_block = match.group(0)
    print("Found :root block!")
else:
    print("Error: :root block not found in original_styles.css")
    # Let's search using brace tracking if regex failed due to nested structures (though :root shouldn't have nested)
    idx = orig.find(':root')
    if idx != -1:
        brace = orig.find('{', idx)
        depth = 1
        i = brace + 1
        while i < len(orig) and depth > 0:
            if orig[i] == '{':
                depth += 1
            elif orig[i] == '}':
                depth -= 1
            i += 1
        root_block = orig[idx:i]
        print("Found :root block via brace tracking!")

with open("styles.css", "r", encoding="utf-8") as f:
    current_css = f.read()

# Insert root block at the beginning
new_css = root_block + "\n\n" + current_css

with open("styles.css", "w", encoding="utf-8") as f:
    f.write(new_css)

print("Prepend :root block to styles.css successfully!")
