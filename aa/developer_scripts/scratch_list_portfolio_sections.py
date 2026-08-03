from bs4 import BeautifulSoup
with open(r"d:\Product Designer Portfolio\index.html", "r", encoding="utf-8") as f:
    html = f.read()

soup = BeautifulSoup(html, 'html.parser')
sections = soup.find_all('section')
print(f"Found {len(sections)} sections in index.html:")
for idx, sec in enumerate(sections):
    print(f"Section {idx}: id={sec.get('id')}, class={sec.get('class')}")
