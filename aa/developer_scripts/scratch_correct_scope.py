import re

with open("scratch_plan_design_styles.css", "r", encoding="utf-8") as f:
    css = f.read()

keywords = ['plan-design', 'plan-title', 'plan-details', 'border-shape', 'step-text']

def correct_scope_selector(selector, prefix="#{{section_id}}"):
    parts = selector.split(',')
    scoped_parts = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        if p.startswith('@'):
            scoped_parts.append(p)
            continue
        if p == '.section.plan-design' or p == '.plan-design':
            scoped_parts.append(prefix)
        elif p.startswith('.section.plan-design') or p.startswith('.plan-design '):
            scoped = p.replace('.section.plan-design', prefix).replace('.plan-design', prefix)
            scoped_parts.append(scoped)
        else:
            scoped_parts.append(f"{prefix} {p}")
    return ", ".join(scoped_parts)

output = []
i = 0
open_braces = []

while i < len(css):
    if css[i] == '{':
        open_braces.append(i)
    elif css[i] == '}':
        if open_braces:
            start = open_braces.pop()
            if not open_braces:
                selector_start = css.rfind('}', 0, start)
                if selector_start == -1:
                    selector_start = 0
                else:
                    selector_start += 1
                selector = css[selector_start:start].strip()
                body = css[start:i+1].strip()
                
                if selector.startswith('@media'):
                    inner_css = body[1:-1].strip()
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
                                    
                                    # ONLY copy if this specific inner rule contains one of the keywords
                                    full_inner = sel + " " + b
                                    if any(kw in full_inner for kw in keywords):
                                        scoped_sel = correct_scope_selector(sel)
                                        inner_rules.append(f"  {scoped_sel} {b}")
                        j += 1
                    if inner_rules:
                        output.append(f"{selector} {{\n" + "\n".join(inner_rules) + "\n}")
                else:
                    scoped_sel = correct_scope_selector(selector)
                    output.append(f"{scoped_sel} {body}")
    i += 1

scoped_css = "\n\n".join(output)
with open("scratch_plan_design_scoped_correct.css", "w", encoding="utf-8") as f:
    f.write(scoped_css)

print("Scoped styles written to scratch_plan_design_scoped_correct.css")
