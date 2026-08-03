with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

import re
# Find start of plan-design section
match = re.search(r'<section class="section plan-design"', html)
if match:
    start = match.start()
    # Find matching section tag end
    # We can just print the first 2500 characters of the section
    print(html[start:start+4000])
else:
    print("plan-design section not found!")
