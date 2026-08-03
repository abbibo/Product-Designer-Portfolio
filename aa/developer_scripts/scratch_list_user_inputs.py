import json
import sys

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"
sys.stdout.reconfigure(encoding='utf-8')

with open(path, "r", encoding="utf-8") as f:
    for i, line in enumerate(f):
        data = json.loads(line)
        if data.get('type') == 'USER_INPUT':
            print(f"--- Line {i}: Step {data.get('step_index')} (USER_INPUT) ---")
            print(data.get('content'))
