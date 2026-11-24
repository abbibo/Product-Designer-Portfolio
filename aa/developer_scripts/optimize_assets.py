import os
import re

def main():
    with open('css/stacure.css', 'r', encoding='utf-8') as f:
        css = f.read()

    orig_len = len(css)
    # Strip multiline comment blocks
    css_clean = re.sub(r'/\*[\s\S]*?\*/', '', css)
    # Remove leading spaces on lines
    lines = [line.strip() for line in css_clean.splitlines() if line.strip()]
    css_clean = '\n'.join(lines)
    css_clean = "/* Stacure Design System CSS v2.0 | Abey Paul Portfolio */\n" + css_clean.strip() + "\n"

    new_len = len(css_clean)
    print(f"CSS size reduced from {orig_len} to {new_len} chars ({new_len/1024:.2f} KB)")

    with open('css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css_clean)
    with open('aa/css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css_clean)
    with open('aa/styles.css', 'w', encoding='utf-8') as f:
        f.write(css_clean)
    print("CSS files synchronized successfully.")

if __name__ == '__main__':
    main()
