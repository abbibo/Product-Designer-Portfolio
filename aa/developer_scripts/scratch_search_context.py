import json
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"

with open(path, "r", encoding="utf-8") as f:
    for i, line in enumerate(f):
        data = json.loads(line)
        content = data.get('content', '')
        # Search for "reference" or "image" or "screenshot"
        matches = re.finditer(r'(?:reference|image|screenshot|img_)', content, re.IGNORECASE)
        for m in matches:
            start = max(0, m.start() - 100)
            end = min(len(content), m.end() + 100)
            snippet = content[start:end].replace('\n', ' ')
            print(f"Line {i}, Step {data.get('step_index')}: ...{snippet}...")
