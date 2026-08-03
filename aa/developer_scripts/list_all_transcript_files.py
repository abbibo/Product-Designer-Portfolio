import os

# Let's search for any jsonl file in the appDataDir
base_path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715"
for root, dirs, files in os.walk(base_path):
    for f in files:
        if f.endswith('.jsonl'):
            print(os.path.join(root, f))
