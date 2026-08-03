import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    css = f.read()

# We want to extract every CSS rule (including media queries if they contain relevant classes)
# Let's search for keywords: plan-design, plan-title, plan-details, border-shape, step-text, shape
keywords = ['plan-design', 'plan-title', 'plan-details', 'border-shape', 'step-text', 'shape']

# A simple parser to extract rules. CSS rules are separated by curly braces.
# We can find all brace blocks and see if their selector or body contains any of our keywords.
# Let's trace braces.
open_indices = []
rules = []

i = 0
while i < len(css):
    if css[i] == '{':
        open_indices.append(i)
    elif css[i] == '}':
        if open_indices:
            start = open_indices.pop()
            if not open_indices: # top-level rule or media query block
                # Let's find the selector before '{'
                selector_start = css.rfind('}', 0, start)
                if selector_start == -1:
                    selector_start = 0
                else:
                    selector_start += 1
                selector = css[selector_start:start].strip()
                rule_body = css[start:i+1].strip()
                
                # Check if this rule is a media query
                if selector.startswith('@media'):
                    # It's a media query block, let's parse inside it
                    # (For simplicity, we keep the media query if it contains any keyword)
                    full_rule = selector + " " + rule_body
                    if any(kw in full_rule for kw in keywords):
                        rules.append((selector, rule_body))
                else:
                    full_rule = selector + " " + rule_body
                    if any(kw in full_rule for kw in keywords):
                        rules.append((selector, rule_body))
    i += 1

print(f"Extracted {len(rules)} rules containing plan-design/shape/etc. keywords:")
for selector, body in rules[:20]:
    print(f"Selector: {selector}\nBody snippet: {body[:150]}...\n")
