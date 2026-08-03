import json
import re

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"

with open(path, "r", encoding="utf-8") as f:
    for i, line in enumerate(f):
        data = json.loads(line)
        content = data.get('content', '')
        # Check if "Screenshot" or ".png" or ".jpg" is in content
        matches = re.findall(r'(\b\w*\.(?:png|jpg|jpeg|webp)\b|Screenshot[^\s]*)', content, re.IGNORECASE)
        if matches:
            print(f"Line {i}, Step {data.get('step_index')} (Type: {data.get('type')}): {matches}")
