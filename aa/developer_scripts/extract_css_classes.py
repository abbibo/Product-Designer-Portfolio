import re

with open("original_styles.css", "r", encoding="utf-8") as f:
    css_content = f.read()

# Let's write a script that finds rules containing specific class name keywords
target_keywords = [
    r'work-section', r'work-flex', r'work-grid', r'work-single-card', r'works-img', r'works-brand', r'works-inner',
    r'plan-design', r'plan-title', r'plan-details', r'step-text', r'border-shape',
    r'expertise', r'section expertise',
    r'about-me', r'shape-white'
]

# A simple parser for CSS rules
# We can search for classes in the CSS.
# Webflow CSS compiles to nested rules, media queries, etc.
# Let's find matches and print some context.

# Let's find all class names used in our HTML sections
html_files = [
    "section_0_Webflow-Work_work-section.html",
    "section_1_no_id_section_plan-design.html",
    "section_2_Services_section_expertise.html",
    "section_3_no_id_section_about-me-section.html"
]

all_classes = set()
for html_file in html_files:
    with open(html_file, "r", encoding="utf-8") as f:
        content = f.read()
    # Find all class="..." occurrences
    classes = re.findall(r'class="([^"]+)"', content)
    for c_str in classes:
        for c in c_str.split():
            all_classes.add(c)

print(f"Total unique classes in HTML sections: {len(all_classes)}")
print(sorted(list(all_classes)))

# Now, let's extract all CSS rules matching these class names from original_styles.css.
# Since CSS parsing is tricky with media queries, let's write a simple selector extractor.
# We will match blocks in CSS. A block starts with selectors and has { ... }.
# Note: CSS can have media queries like @media ... { selectors { ... } } which have nested braces!
# We can parse the CSS by tracking brace depth.

rules_found = []
pos = 0
length = len(css_content)

while pos < length:
    # Find next selector opening brace
    brace_pos = css_content.find('{', pos)
    if brace_pos == -1:
        break
    
    # Extract selector
    selector = css_content[pos:brace_pos].strip()
    
    # Find matching closing brace (handling nested braces for media queries)
    depth = 1
    i = brace_pos + 1
    while i < length and depth > 0:
        if css_content[i] == '{':
            depth += 1
        elif css_content[i] == '}':
            depth -= 1
        i += 1
    
    block_content = css_content[brace_pos:i]
    full_rule = selector + " " + block_content
    
    # Check if this rule is relevant to our classes
    # A rule is relevant if it contains any of the target classes as word matches in the selector
    is_relevant = False
    for cls in all_classes:
        # Match class name with word boundary (or dot/colon/etc.)
        if re.search(r'\.' + re.escape(cls) + r'\b', selector):
            is_relevant = True
            break
            
    if is_relevant or selector.startswith('@media'):
        # For media queries, we might want to check if the inner content has our classes.
        if selector.startswith('@media'):
            inner_has_class = False
            for cls in all_classes:
                if re.search(r'\.' + re.escape(cls) + r'\b', block_content):
                    inner_has_class = True
                    break
            if inner_has_class:
                rules_found.append(full_rule)
        else:
            rules_found.append(full_rule)
            
    pos = i

print(f"Extracted {len(rules_found)} CSS rules/media query blocks.")

# Save the extracted rules to a CSS file
with open("extracted_styles.css", "w", encoding="utf-8") as f:
    f.write("\n\n".join(rules_found))

print("Saved extracted_styles.css")
