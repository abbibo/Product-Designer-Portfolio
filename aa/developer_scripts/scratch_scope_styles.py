import re

with open("scratch_plan_design_styles.css", "r", encoding="utf-8") as f:
    css = f.read()

# We want to replace selectors to prefix them with #{{section_id}}
# A CSS rule can be top-level or inside a media query.
# Let's parse the CSS rules and scope them.

def scope_selector(selector, prefix="#{{section_id}}"):
    # Split by comma for multiple selectors
    parts = selector.split(',')
    scoped_parts = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        # If selector starts with @media or @keyframes, don't change it
        if p.startswith('@'):
            scoped_parts.append(p)
            continue
        
        # If it refers to the section itself (like .section.plan-design or .plan-design)
        # we change it to prefix.class or just prefix
        # We can replace .plan-design with prefix
        if '.plan-design' in p:
            # check if it is exactly .section.plan-design or similar
            scoped = p.replace('.plan-design', prefix)
            scoped_parts.append(scoped)
        else:
            scoped_parts.append(f"{prefix} {p}")
    return ", ".join(scoped_parts)

# Let's find braces and scope the selectors before them
output = []
i = 0
open_braces = []
in_media = False
media_start = 0

while i < len(css):
    if css[i] == '{':
        open_braces.append(i)
    elif css[i] == '}':
        if open_braces:
            start = open_braces.pop()
            if not open_braces: # top-level block
                selector_start = css.rfind('}', 0, start)
                if selector_start == -1:
                    selector_start = 0
                else:
                    selector_start += 1
                selector = css[selector_start:start].strip()
                body = css[start:i+1].strip()
                
                if selector.startswith('@media'):
                    # Parse rules inside media query
                    inner_css = body[1:-1].strip()
                    # Parse inner rules
                    inner_rules = []
                    j = 0
                    inner_open = []
                    while j < len(inner_css):
                        if inner_css[j] == '{':
                            inner_open.append(j)
                        elif inner_css[j] == '}':
                            if inner_open:
                                s = inner_open.pop()
                                if not inner_open:
                                    sel_start = inner_css.rfind('}', 0, s)
                                    if sel_start == -1:
                                        sel_start = 0
                                    else:
                                        sel_start += 1
                                    sel = inner_css[sel_start:s].strip()
                                    b = inner_css[s:j+1].strip()
                                    scoped_sel = scope_selector(sel)
                                    inner_rules.append(f"  {scoped_sel} {b}")
                        j += 1
                    
                    output.append(f"{selector} {{\n" + "\n".join(inner_rules) + "\n}")
                else:
                    scoped_sel = scope_selector(selector)
                    output.append(f"{scoped_sel} {body}")
    i += 1

scoped_css = "\n\n".join(output)
with open("scratch_plan_design_scoped.css", "w", encoding="utf-8") as f:
    f.write(scoped_css)

print("Scoped styles written to scratch_plan_design_scoped.css")
