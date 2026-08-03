import json
import sys

sys.stdout.reconfigure(encoding='utf-8')
path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"

with open(path, "r", encoding="utf-8") as f:
    for line in f:
        data = json.loads(line)
        step = data.get('step_index')
        if step is not None and 140 <= step <= 170:
            stype = data.get('type')
            thinking = data.get('thinking', '')
            content = data.get('content', '')
            if stype == "PLANNER_RESPONSE":
                print(f"\n=================== STEP {step} (PLANNER_RESPONSE) ===================")
                if thinking:
                    print(f"Thinking: {thinking[:1000]}")
                if content:
                    print(f"Content: {content[:1000]}")
                tcalls = data.get('tool_calls', [])
                if tcalls:
                    print(f"Tool calls: {json.dumps(tcalls, indent=2)}")
