with open("styles.css", "r", encoding="utf-8") as f:
    css = f.read()

css = css.replace(
    '.section.plan-design {   background-color: var(--_colors---button-color);   padding-top: 0;   padding-bottom: 0; }',
    '.section.plan-design {   background-color: var(--_colors---button-color) !important;   padding-top: 0;   padding-bottom: 0; }'
)

with open("styles.css", "w", encoding="utf-8") as f:
    f.write(css)

print("Added !important to .section.plan-design background-color")
