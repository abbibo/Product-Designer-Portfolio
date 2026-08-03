import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    css = f.read()

# Find all occurrences of "background" in styles.css and print the rule (selector and value)
matches = [m.start() for m in re.finditer(r"background", css)]
print(f"Found {len(matches)} background occurrences in styles.css:")
for m in matches:
    # find selector and rule body
    brace_start = css.rfind('}', 0, m)
    if brace_start == -1:
        brace_start = 0
    else:
        brace_start += 1
    
    brace_end = css.find('}', m)
    rule = css[brace_start:brace_end+1].strip().replace('\n', ' ')
    # If the rule contains any of the plan-design class names or is a general selector
    # like body, section, container, etc., print it.
    if any(x in rule for x in ['plan-design', 'section', 'container', 'body', 'inner-section', 'borderbox']):
        print(rule[:300])
