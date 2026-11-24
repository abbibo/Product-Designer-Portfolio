import os
import re

def optimize_css_size():
    with open('css/stacure.css', 'r', encoding='utf-8') as f:
        css = f.read()

    # Clean formatting while keeping clean readable structure
    # Remove space after colon
    css_opt = re.sub(r':\s+', ':', css)
    # Remove space before {
    css_opt = re.sub(r'\s*\{\s*', '{', css_opt)
    # Remove space around ;
    css_opt = re.sub(r'\s*;\s*', ';', css_opt)
    # Remove trailing semicolon
    css_opt = re.sub(r';\}', '}', css_opt)
    # Ensure one rule per line
    css_opt = re.sub(r'\}', '}\n', css_opt)

    header = "/* Stacure Design System CSS v3.0 | Complete Dark & Light Theme Engine */\n"
    css_opt = header + css_opt.strip() + "\n"

    new_len = len(css_opt)
    print(f"Optimized CSS size: {new_len} chars ({new_len/1024:.2f} KB)")

    with open('css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css_opt)
    with open('aa/css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css_opt)
    with open('aa/styles.css', 'w', encoding='utf-8') as f:
        f.write(css_opt)
    print("Optimized CSS written to root and aa/.")

if __name__ == '__main__':
    optimize_css_size()
