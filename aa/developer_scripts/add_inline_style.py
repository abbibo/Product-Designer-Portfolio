with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

# Replace the tag
old_tag = '<section class="section plan-design">'
new_tag = '<section class="section plan-design" style="background-color: #23252a !important;">'

if old_tag in html:
    html = html.replace(old_tag, new_tag)
    print("Replaced with inline style")
else:
    import re
    html, count = re.subn(r'<section\s+class="section plan-design"[^>]*>', new_tag, html)
    print(f"Replaced {count} occurrences using regex")

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html)
