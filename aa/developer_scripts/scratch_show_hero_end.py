with open(r"d:\Product Designer Portfolio\components\hero-section.html", "r", encoding="utf-8") as f:
    lines = f.readlines()
print("Total lines:", len(lines))
for idx in range(max(0, len(lines)-80), len(lines)):
    print(f"{idx+1}: {lines[idx]}", end="")
