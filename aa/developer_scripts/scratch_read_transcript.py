import json
import sys

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"
sys.stdout.reconfigure(encoding='utf-8')

with open(path, "r", encoding="utf-8") as f:
    lines = f.readlines()

print(f"Total lines: {len(lines)}")
# Print details for all lines from index 310 onwards
for idx in range(300, len(lines)):
    line = lines[idx]
    data = json.loads(line)
    step = data.get('step_index')
    stype = data.get('type')
    content = data.get('content', '')
    print(f"\n=================== STEP {step} (Type: {stype}) ===================")
    if len(content) > 2000:
        print(content[:1000] + "\n... [TRUNCATED] ...\n" + content[-1000:])
    else:
        print(content)
    if 'tool_calls' in data:
        print("Tool Calls:", json.dumps(data['tool_calls'], indent=2))
