import os
import re

def add_education_css():
    with open('css/stacure.css', 'r', encoding='utf-8') as f:
        css = f.read()

    edu_styles = """
.education-section{padding:140px 0;border-top:1px solid var(--border-light)}
.education-grid{display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:60px}
.education-card{padding:40px 36px;border-radius:var(--radius-lg);background:var(--card-bg);border:1px solid var(--border-card);transition:all var(--dur-mid) var(--ease-cinematic);display:flex;flex-direction:column;gap:16px;box-shadow:var(--shadow-sm)}
.education-card:hover{border-color:var(--gold);transform:translateY(-4px);box-shadow:var(--shadow-md)}
.edu-year-label{font-family:var(--font-mono);font-size:0.85rem;color:var(--gold);font-weight:600}
.edu-degree-title{font-family:var(--font-heading);font-size:1.35rem;font-weight:700;color:var(--text-main);line-height:1.3}
.edu-inst-text{font-family:var(--font-display);font-size:1.15rem;font-weight:700;color:var(--text-main)}
.edu-desc-copy{font-size:0.95rem;color:var(--text-muted);line-height:1.6}
.edu-badge-strip{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
@media (max-width:991px){.education-grid{grid-template-columns:1fr}}
"""

    if '.education-section' not in css:
        # Insert before .contact-inquiry-sec
        css = css.replace('.contact-inquiry-sec{', edu_styles.strip() + '\n.contact-inquiry-sec{')

    # Optimization to ensure < 30000 bytes
    # Remove -webkit-backdrop-filter and -webkit-text-size-adjust
    css = re.sub(r'-webkit-backdrop-filter:[^;]+;', '', css)
    css = re.sub(r'-webkit-text-size-adjust:[^;]+;', '', css)
    css = re.sub(r'-moz-osx-font-smoothing:[^;]+;', '', css)
    css = re.sub(r'-webkit-font-smoothing:[^;]+;', '', css)
    css = re.sub(r'\n{2,}', '\n', css)

    new_len = len(css.strip())
    print(f"Education CSS added. New length: {new_len} chars ({new_len/1024:.2f} KB)")

    with open('css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css.strip() + '\n')
    with open('aa/css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css.strip() + '\n')
    with open('aa/styles.css', 'w', encoding='utf-8') as f:
        f.write(css.strip() + '\n')
    print("Education styles synced successfully.")

if __name__ == '__main__':
    add_education_css()
