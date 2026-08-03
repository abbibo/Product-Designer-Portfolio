with open("index.html", "r", encoding="utf-8") as f:
    content = f.read()

# Replace the CDN link tag with local styles.css
old_link = '<link href="https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/css/genxell.webflow.shared.0f470a2f2.css" rel="stylesheet" type="text/css" />'
new_link = '<link href="styles.css" rel="stylesheet" type="text/css" />'

if old_link in content:
    content = content.replace(old_link, new_link)
    print("Replaced CDN CSS link with local styles.css")
else:
    # If the exact link string was formatted differently by BeautifulSoup (e.g. double quotes or spacing)
    # Let's use regex to find and replace it
    import re
    content, count = re.subn(r'<link[^>]+genxell\.webflow\.shared[^>]+>', new_link, content)
    print(f"Replaced {count} matching CSS links using regex")

with open("index.html", "w", encoding="utf-8") as f:
    f.write(content)
