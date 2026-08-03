with open("styles.css", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

import re
match = re.search(r"\.section\.plan-design", text)
if match:
    idx = match.start()
    print("Styles around .section.plan-design:")
    print(text[max(0, idx-400):min(len(text), idx+400)])
else:
    print(".section.plan-design not found!")
