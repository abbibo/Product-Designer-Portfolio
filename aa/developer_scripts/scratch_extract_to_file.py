import re

with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    css = f.read()

keywords = ['plan-design', 'plan-title', 'plan-details', 'border-shape', 'step-text']

# A parser to extract rules, including nested braces inside @media queries
open_indices = []
rules = []

i = 0
while i < len(css):
    if css[i] == '{':
        open_indices.append(i)
    elif css[i] == '}':
        if open_indices:
            start = open_indices.pop()
            if not open_indices: # top-level block
                selector_start = css.rfind('}', 0, start)
                if selector_start == -1:
                    selector_start = 0
                else:
                    selector_start += 1
                selector = css[selector_start:start].strip()
                rule_body = css[start:i+1].strip()
                
                full_rule = selector + " " + rule_body
                if any(kw in full_rule for kw in keywords):
                    rules.append(full_rule)
    i += 1

with open("scratch_plan_design_styles.css", "w", encoding="utf-8") as f:
    f.write("\n\n".join(rules))

print(f"Extracted {len(rules)} rules to scratch_plan_design_styles.css")
