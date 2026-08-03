import os
path = r"c:\Users\ASUS\Downloads"
for f in os.listdir(path):
    if os.path.isfile(os.path.join(path, f)):
        if any(x in f.lower() for x in ["plan", "design", "build", "launch", "reference", "screenshot", "clone", "temp"]):
            print(f)
