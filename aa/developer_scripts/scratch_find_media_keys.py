import json

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"

with open(path, "r", encoding="utf-8") as f:
    for i, line in enumerate(f):
        data = json.loads(line)
        content = data.get('content', '')
        # Check if there are keys related to files or media in the root or in user requests
        # e.g., 'parts', 'media', 'files'
        for key in data.keys():
            if key not in ('content', 'thinking', 'tool_calls', 'type', 'status', 'source', 'step_index', 'created_at'):
                print(f"Line {i}, Step {data.get('step_index')} has key: {key} -> {str(data[key])[:200]}")
