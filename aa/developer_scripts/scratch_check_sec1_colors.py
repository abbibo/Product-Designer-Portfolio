from PIL import Image
from collections import Counter

img = Image.open(r"c:\Users\ASUS\Downloads\Section 1.png")
# Resize to a smaller image to quickly find dominant colors
img_small = img.resize((100, 100))
colors = list(img_small.getdata())
most_common = Counter(colors).most_common(10)
print("10 most common colors in Section 1.png:")
for color, count in most_common:
    print(f"Color: {color}, Count: {count}")
