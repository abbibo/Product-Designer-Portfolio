import os
import time
import subprocess
import json

def test_headless_themes():
    # Test file path
    html_path = os.path.abspath('index.html')
    file_url = f'file:///{html_path.replace(os.sep, "/")}'
    temp_dir = os.environ.get('TEMP', os.path.expanduser('~'))
    screenshot_dark = os.path.join(temp_dir, 'stacure_theme_dark.png')
    screenshot_light = os.path.join(temp_dir, 'stacure_theme_light.png')

    print(f"Testing URL: {file_url}")

    # Edge / Chrome headless execution
    edge_paths = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    ]
    browser_bin = None
    for p in edge_paths:
        if os.path.exists(p):
            browser_bin = p
            break

    if not browser_bin:
        print("No browser binary found for headless screenshot.")
        return

    user_data = os.path.join(temp_dir, 'edge_theme_test_profile')

    # 1. Dark Mode Screenshot
    cmd_dark = [
        browser_bin,
        "--headless",
        "--disable-gpu",
        "--hide-scrollbars",
        f"--user-data-dir={user_data}",
        "--window-size=1440,900",
        f"--screenshot={screenshot_dark}",
        file_url
    ]
    print("Capturing Dark Mode...")
    subprocess.run(cmd_dark, capture_output=True, timeout=15)
    print(f"Dark mode screenshot created: {os.path.exists(screenshot_dark)} ({os.path.getsize(screenshot_dark) if os.path.exists(screenshot_dark) else 0} bytes)")

    # 2. Light Mode Test via an inline injected file or hash
    # Create a small wrapper that sets localStorage('stacure-theme', 'light') before loading
    wrapper_html = os.path.join(temp_dir, 'test_light.html')
    with open('index.html', 'r', encoding='utf-8') as f:
        src = f.read()

    # Pre-set theme to light
    src_light = src.replace('var preference = localStorage.getItem(\'stacure-theme\') || \'system\';', 'var preference = \'light\';')
    with open(wrapper_html, 'w', encoding='utf-8') as f:
        f.write(src_light)

    wrapper_url = f'file:///{wrapper_html.replace(os.sep, "/")}'
    cmd_light = [
        browser_bin,
        "--headless",
        "--disable-gpu",
        "--hide-scrollbars",
        f"--user-data-dir={user_data}",
        "--window-size=1440,900",
        f"--screenshot={screenshot_light}",
        wrapper_url
    ]
    print("Capturing Light Mode...")
    subprocess.run(cmd_light, capture_output=True, timeout=15)
    print(f"Light mode screenshot created: {os.path.exists(screenshot_light)} ({os.path.getsize(screenshot_light) if os.path.exists(screenshot_light) else 0} bytes)")

if __name__ == '__main__':
    test_headless_themes()
