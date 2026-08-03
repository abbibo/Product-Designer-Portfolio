import os

path = r"d:\Product Designer Portfolio"
for root, dirs, files in os.walk(path):
    for f in files:
        if any(x in f.lower() for x in ["plan", "design", "build", "launch"]):
            print(os.path.join(root, f))
