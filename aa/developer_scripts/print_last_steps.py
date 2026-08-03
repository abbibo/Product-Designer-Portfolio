import json
import sys

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"
with open(path, "r", encoding="utf-8") as f:
    lines = f.readlines()

sys.stdout.reconfigure(encoding='utf-8')
print("Total steps in transcript:", len(lines))
for line in lines[-4:]:
    data = json.loads(line)
    print(f"\n--- Step {data.get('step_index')} (type: {data.get('type')}) ---")
    content = data.get('content', '')
    if len(content) > 1000:
        print(content[:500] + " ... [TRUNCATED] ... " + content[-500:])
    else:
        print(content)
