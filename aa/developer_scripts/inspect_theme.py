import re

def main():
    with open('index.html', 'r', encoding='utf-8') as f:
        html = f.read()

    styles = re.findall(r'style="([^"]+)"', html)
    print(f'Total style attributes in index.html: {len(styles)}')
    for s in styles:
        if '#' in s or 'rgb' in s or 'color' in s or 'background' in s:
            print('STYLE:', s)

    with open('js/stacure.js', 'r', encoding='utf-8') as f:
        js = f.read()

    js_colors = set(re.findall(r'#(?:[0-9a-fA-F]{3,8})|rgba?\([^)]+\)', js))
    print(f'\nColors found in js/stacure.js ({len(js_colors)}):')
    for c in sorted(js_colors):
        print('JS COLOR:', c)

    with open('css/stacure.css', 'r', encoding='utf-8') as f:
        css = f.read()

    # Find hardcoded colors outside :root
    # Split :root
    parts = re.split(r'}\s*', css, maxsplit=1)
    if len(parts) > 1:
        rest = parts[1]
        css_hardcoded = set(re.findall(r'#(?:[0-9a-fA-F]{3,8})|rgba?\([^)]+\)', rest))
        print(f'\nHardcoded colors in CSS body ({len(css_hardcoded)}):')
        for c in sorted(css_hardcoded):
            print('CSS COLOR:', c)

if __name__ == '__main__':
    main()
