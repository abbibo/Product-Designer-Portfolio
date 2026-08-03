from PIL import Image
from collections import Counter
import os

path = r"c:\Users\ASUS\Downloads"
for f in os.listdir(path):
    if f.startswith("Screenshot_2025-11-15-") and f.endswith(".jpg"):
        fullpath = os.path.join(path, f)
        img = Image.open(fullpath)
        img_small = img.resize((50, 50))
        colors = list(img_small.getdata())
        common = Counter(colors).most_common(3)
        print(f"File: {f}, Size: {img.size}")
        for c, count in common:
            print(f"  Color: {c}, Count: {count}")
