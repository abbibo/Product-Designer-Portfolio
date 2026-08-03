import os
import shutil

src = r"c:\Users\ASUS\Downloads\Section 1.png"
dst = r"C:\Users\ASUS\.gemini\antigravity-ide\brain\a085918b-f154-43f3-bc3d-0f7587a4df74\Section_1.png"

if os.path.exists(src):
    shutil.copy(src, dst)
    print("Copied Section 1.png to artifact directory!")
else:
    print("Section 1.png not found")
