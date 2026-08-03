import sys
from bs4 import BeautifulSoup

with open("index_original.html", "r", encoding="utf-8", errors="ignore") as f:
    html = f.read()

soup = BeautifulSoup(html, 'html.parser')
sections = soup.find_all('section', class_='plan-design')

sys.stdout.reconfigure(encoding='utf-8')
print(f"Found {len(sections)} sections with class plan-design:")
for idx, sec in enumerate(sections):
    print(f"\n--- Section {idx} ---")
    print("ID:", sec.get('id', 'None'))
    print("Classes:", sec.get('class'))
    text_content = sec.get_text()[:300].strip().replace('\n', ' ')
    print("Content snippet:", text_content)
