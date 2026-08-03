import re

with open("extracted_styles.css", "r", encoding="utf-8") as f:
    css_content = f.read()

# Let's search for hover and transition
hover_matches = [m.start() for m in re.finditer(r":hover", css_content)]
print(f"Number of ':hover' selectors: {len(hover_matches)}")
for m in hover_matches[:10]:
    print(css_content[max(0, m-50):min(len(css_content), m+150)].replace('\n', ' '))

transition_matches = [m.start() for m in re.finditer(r"transition", css_content)]
print(f"\nNumber of 'transition' properties: {len(transition_matches)}")
for m in transition_matches[:10]:
    print(css_content[max(0, m-50):min(len(css_content), m+150)].replace('\n', ' '))
