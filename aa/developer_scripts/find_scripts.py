import re

with open("index_original.html", "r", encoding="utf-8", errors="ignore") as f:
    text = f.read()

# Let's find all script tags
scripts = re.findall(r'<script[^>]*>.*?</script>', text, re.DOTALL)
print(f"Total script tags found: {len(scripts)}")
for idx, s in enumerate(scripts):
    print(f"\n--- Script {idx} (length {len(s)}) ---")
    if len(s) < 1000:
        print(s)
    else:
        print(s[:200] + " ... [TRUNCATED] ... " + s[-200:])
