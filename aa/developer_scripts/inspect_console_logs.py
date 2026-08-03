import json

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.system_generated\logs\transcript_full.jsonl"
with open(path, "r", encoding="utf-8") as f:
    for line in f:
        data = json.loads(line)
        if data.get('step_index') == 195: # Subagent step
            content = data.get('content', '')
            # Look for console logs step output
            if "console_logs" in content or "console" in content:
                print("Found subagent console logs block in content!")
                # Print occurrences of step output containing console logs
                for part in content.split("### Step"):
                    if "console_logs" in part or "console" in part:
                        print("--- Step Part ---")
                        print(part[:1500])
