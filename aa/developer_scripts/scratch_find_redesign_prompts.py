import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"

with open(path, "r", encoding="utf-8") as f:
    for i, line in enumerate(f):
        data = json.loads(line)
        step = data.get('step_index')
        if step is not None and step >= 135:
            if data.get('type') == 'USER_INPUT':
                print(f"\n=================== STEP {step} (USER_INPUT) ===================")
                print(json.dumps(data, indent=2))
