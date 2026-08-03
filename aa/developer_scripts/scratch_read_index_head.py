with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

head_start = html.find('<head>')
head_end = html.find('</head>')
if head_start != -1 and head_end != -1:
    print(html[head_start:head_end+7])
else:
    print("Could not find head tag")
