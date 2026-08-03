with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    css = f.read()

open_braces = 0
close_braces = 0
mismatches = []

for idx, char in enumerate(css):
    if char == '{':
        open_braces += 1
    elif char == '}':
        close_braces += 1
        if close_braces > open_braces:
            mismatches.append(idx)

print("Total '{':", open_braces)
print("Total '}':", close_braces)
if open_braces != close_braces:
    print("WARNING: Braces are mismatched!")
else:
    print("Braces match perfectly.")
