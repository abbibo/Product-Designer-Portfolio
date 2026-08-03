with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

# Print everything in the <head> tag
import re
match = re.search(r'<head>(.*?)</head>', html, re.DOTALL)
if match:
    print("Head content:")
    print(match.group(1))
else:
    print("Head not found!")
