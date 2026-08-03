with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

html = html.replace('href="styles.css"', 'href="styles.css?v=3"')

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html)

print("Added cache buster to styles.css link in index.html")
