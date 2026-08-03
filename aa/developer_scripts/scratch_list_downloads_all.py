import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

path = r"c:\Users\ASUS\Downloads"
for f in os.listdir(path):
    if os.path.isfile(os.path.join(path, f)):
        print(f)
