import re

with open("index_draft.html", "r", encoding="utf-8") as f:
    draft = f.read()

# Let's find all include comments: <!--#include file="filename"-->
pattern = r'<!--#include file="([^"]+)"-->'

def replacer(match):
    filename = match.group(1)
    try:
        with open(filename, "r", encoding="utf-8") as f:
            return f.read()
    except Exception as e:
        print(f"Error reading {filename}: {e}")
        return ""

merged_html = re.sub(pattern, replacer, draft)

with open("index.html", "w", encoding="utf-8") as f:
    f.write(merged_html)

print("Saved merged index.html")
