import json

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"

with open(path, "r", encoding="utf-8") as f:
    for i, line in enumerate(f):
        data = json.loads(line)
        tcalls = data.get('tool_calls', [])
        for tc in tcalls:
            name = tc.get('name')
            if name in ('replace_file_content', 'write_to_file', 'multi_replace_file_content'):
                args = tc.get('args', {})
                print(f"Line {i}: Step {data.get('step_index')} (Tool: {name}) -> Target: {args.get('TargetFile')}")
