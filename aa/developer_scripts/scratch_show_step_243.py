import json
import sys

sys.stdout.reconfigure(encoding='utf-8')
path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"

with open(path, "r", encoding="utf-8") as f:
    for line in f:
        data = json.loads(line)
        step = data.get('step_index')
        if step in (243, 244):
            print(f"\n=================== STEP {step} ({data.get('type')}) ===================")
            print(data.get('content', ''))
