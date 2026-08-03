import os
import time

path = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\df270f81-b400-4ecd-a362-455c827b8715\.tempmediaStorage"
files = [os.path.join(path, f) for f in os.listdir(path)]
files.sort(key=os.path.getmtime)

for f in files:
    mtime = time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(os.path.getmtime(f)))
    print(f"{mtime} - {os.path.basename(f)} - {os.path.getsize(f)} bytes")
