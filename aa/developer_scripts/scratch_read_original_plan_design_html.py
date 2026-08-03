import sys
import re

sys.stdout.reconfigure(encoding='utf-8')

with open("index_original.html", "r", encoding="utf-8") as f:
    html = f.read()

match = re.search(r'<section\s+[^>]*class="[^"]*plan-design[^"]*"', html)
if not match:
    # try section 1
    match = re.search(r'plan-design', html)

if match:
    start = match.start()
    # Print 5000 characters
    print(html[start:start+6000])
else:
    print("Section containing plan-design not found in index_original.html")
