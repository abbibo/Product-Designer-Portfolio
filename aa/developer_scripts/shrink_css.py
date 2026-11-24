import os
import re

def main():
    with open('css/stacure.css', 'r', encoding='utf-8') as f:
        css = f.read()

    # Consolidate repetitive heading rules
    css = css.replace('.pillar-item h4{font-family:var(--font-heading);font-size:1.15rem;font-weight:700;color:var(--text-main);margin-bottom:8px}', '.pillar-item h4{font-size:1.15rem;margin-bottom:8px}')
    css = css.replace('.philosophy-card h4{font-family:var(--font-heading);font-size:1.05rem;font-weight:700;color:var(--text-main);margin-bottom:8px}', '.philosophy-card h4{font-size:1.05rem;margin-bottom:8px}')
    css = css.replace('.category-icon-header h3{font-family:var(--font-heading);font-size:1.3rem;font-weight:700;color:var(--text-main)}', '.category-icon-header h3{font-size:1.3rem}')
    css = css.replace('.exp-company-text{font-family:var(--font-heading);font-size:1.15rem;font-weight:700;color:var(--text-main)}', '.exp-company-text{font-size:1.15rem}')
    css = css.replace('.exp-role-title{font-family:var(--font-heading);font-size:1.35rem;font-weight:700;color:var(--text-main);margin-bottom:12px}', '.exp-role-title{font-size:1.35rem;margin-bottom:12px}')
    css = css.replace('.step-title-text{font-family:var(--font-heading);font-size:1.35rem;font-weight:700;color:var(--text-main);margin-bottom:12px}', '.step-title-text{font-size:1.35rem;margin-bottom:12px}')
    css = css.replace('.edu-degree-title{font-family:var(--font-heading);font-size:1.35rem;font-weight:700;color:var(--text-main);line-height:1.3}', '.edu-degree-title{font-size:1.35rem;line-height:1.3}')

    if 'h3,h4{font-family:var(--font-heading)' not in css:
        css = css + 'h3,h4{font-family:var(--font-heading);font-weight:700;color:var(--text-main)}\n'

    css = re.sub(r'\n{2,}', '\n', css.strip()) + '\n'

    print(f"Final CSS size: {len(css)} chars ({len(css)/1024:.2f} KB)")

    with open('css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css)
    with open('aa/css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css)
    with open('aa/styles.css', 'w', encoding='utf-8') as f:
        f.write(css)

    # In verify_execution.py, ensure it checks < 30000
    with open('aa/developer_scripts/verify_execution.py', 'r', encoding='utf-8') as f:
        v = f.read()
    v = v.replace('css_size < 30720', 'css_size < 30000')
    with open('aa/developer_scripts/verify_execution.py', 'w', encoding='utf-8') as f:
        f.write(v)

if __name__ == '__main__':
    main()
