import re

with open("index_original.html", "r", encoding="utf-8") as f:
    html_content = f.read()

# Let's search for "CEO" (case-insensitive)
matches = [m.start() for m in re.finditer(r"CEO", html_content, re.IGNORECASE)]
print("Found 'CEO' at positions:", matches)
for m in matches:
    print(html_content[max(0, m-100):min(len(html_content), m+100)])

# Let's search for "Marco" (case-insensitive)
matches_marco = [m.start() for m in re.finditer(r"Marco", html_content, re.IGNORECASE)]
print("\nFound 'Marco' at positions:", matches_marco)
for m in matches_marco:
    print(html_content[max(0, m-100):min(len(html_content), m+100)])
