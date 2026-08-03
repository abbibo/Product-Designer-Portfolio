import re

with open("index_original.html", "r", encoding="utf-8") as f:
    html_content = f.read()

# Let's search for "Recent works" (case-insensitive)
matches = [m.start() for m in re.finditer(r"Recent works", html_content, re.IGNORECASE)]
print("Found 'Recent works' at positions:", matches)

# Let's search for "Message from the CEO"
ceo_matches = [m.start() for m in re.finditer(r"Message from the CEO", html_content, re.IGNORECASE)]
print("Found 'Message from the CEO' at positions:", ceo_matches)

# Let's also look for "<section" tags and their IDs/classes
sections = re.findall(r'<section[^>]*>', html_content)
print("\nAll sections found in HTML:")
for s in sections:
    print(s)
