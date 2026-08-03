import json

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"
with open(path, "r", encoding="utf-8") as f:
    for line in f:
        data = json.loads(line)
        if "console" in line.lower() or "log" in line.lower():
            if "CORTEX_STEP_TYPE_BROWSER_GET_CONSOLE_LOGS" in line or "capture_browser_console_logs" in line:
                print(f"Step {data.get('step_index')}:")
                # Print the content or result of the console logs tool call
                print(json.dumps(data, indent=2)[:2000])
