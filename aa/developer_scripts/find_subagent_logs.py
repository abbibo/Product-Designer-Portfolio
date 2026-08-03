import json
import sys

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"
with open(path, "r", encoding="utf-8") as f:
    for line in f:
        data = json.loads(line)
        if data.get('step_index') == 195:
            content = data.get('content', '')
            sys.stdout.reconfigure(encoding='utf-8')
            for l in content.split('\n'):
                if any(x in l.lower() for x in ["error", "failed", "warn", "http", "css"]):
                    print(l)
