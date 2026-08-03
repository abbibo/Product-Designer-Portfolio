import json

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"

with open(path, "r", encoding="utf-8") as f:
    for i, line in enumerate(f):
        data = json.loads(line)
        tcalls = data.get('tool_calls', [])
        for tc in tcalls:
            args = tc.get('args', {})
            # convert args to string and look for styles.css or index.html
            arg_str = json.dumps(args)
            if 'styles.css' in arg_str or 'index.html' in arg_str:
                print(f"Line {i}: Step {data.get('step_index')} (Tool: {tc.get('name')})")
                print("Args:", arg_str[:200])
