from bs4 import BeautifulSoup

with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

soup = BeautifulSoup(html, 'html.parser')

print("CSS Links:")
for link in soup.find_all('link', rel='stylesheet'):
    print(link.get('href'))

print("\nJS Scripts:")
for script in soup.find_all('script'):
    src = script.get('src')
    if src:
        print(src)
