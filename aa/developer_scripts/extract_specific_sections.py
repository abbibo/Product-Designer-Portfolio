import re
from bs4 import BeautifulSoup

with open("index_original.html", "r", encoding="utf-8") as f:
    html_content = f.read()

soup = BeautifulSoup(html_content, 'html.parser')

# Find sections by tag
sections = soup.find_all('section')

print(f"Total sections found: {len(sections)}")

start_recording = False
extracted_sections = []

for idx, sec in enumerate(sections):
    sec_id = sec.get('id', '')
    sec_class = ' '.join(sec.get('class', []))
    
    # Check if this is the start section (Webflow-Work or Recent Works)
    if sec_id == 'Webflow-Work' or 'work-section' in sec_class:
        start_recording = True
        
    if start_recording:
        extracted_sections.append(sec)
        print(f"Section {idx}: ID={sec_id}, Class={sec_class}")
        
    # Check if this is the end section (about-me-section)
    if 'about-me-section' in sec_class:
        start_recording = False
        break

print(f"\nExtracted {len(extracted_sections)} sections.")

# Let's save each section to a separate file to analyze
for idx, sec in enumerate(extracted_sections):
    filename = f"section_{idx}_{sec.get('id', 'no_id')}_{'_'.join(sec.get('class', []))}.html"
    with open(filename, "w", encoding="utf-8") as f:
        f.write(sec.prettify())
    print(f"Saved {filename}")
