with open(r"d:\Product Designer Portfolio\components\hero-section.html", "r", encoding="utf-8") as f:
    text = f.read()

import re
print("Found style tags:", len(re.findall(r'<style', text, re.IGNORECASE)))
print("Found script tags:", len(re.findall(r'<script', text, re.IGNORECASE)))
