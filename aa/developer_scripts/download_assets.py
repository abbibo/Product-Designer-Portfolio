import os
import re
import urllib.request

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Add images from expertise-section.html and plan-design
for extra_file in ['components/expertise-section.html', 'aa/drafts/section_1_no_id_section_plan-design.html', 'aa/drafts/section_2_Services_section_expertise.html']:
    if os.path.exists(extra_file):
        with open(extra_file, 'r', encoding='utf-8') as f:
            html += f.read()

# Find all Webflow CDN URLs
img_urls = set(re.findall(r'https://cdn\.prod\.website-files\.com/[^\s"\'\)]+', html))
print(f"Found {len(img_urls)} Webflow CDN URLs")

os.makedirs('images/cdn', exist_ok=True)
os.makedirs('aa/images/cdn', exist_ok=True)

url_to_local = {}

for url in sorted(img_urls):
    # Only download images/svgs
    if any(ext in url.lower() for ext in ['.jpg', '.jpeg', '.png', '.svg', '.webp']):
        filename = url.split('/')[-1].replace('%20', '_')
        local_path = os.path.join('images/cdn', filename)
        aa_local_path = os.path.join('aa/images/cdn', filename)
        
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = resp.read()
                with open(local_path, 'wb') as out_f:
                    out_f.write(data)
                with open(aa_local_path, 'wb') as out_f:
                    out_f.write(data)
                print(f"Downloaded: {filename} ({len(data)} bytes)")
                url_to_local[url] = f"images/cdn/{filename}"
        except Exception as e:
            print(f"Failed to download {url}: {e}")

print(f"\nSuccessfully downloaded {len(url_to_local)} assets.")
