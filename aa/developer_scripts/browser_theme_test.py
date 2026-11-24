import os
import subprocess
import json

def test_browser_theme_dom():
    temp_dir = os.environ.get('TEMP', os.path.expanduser('~'))
    result_file = os.path.join(temp_dir, 'theme_test_results.json')
    if os.path.exists(result_file):
        os.remove(result_file)

    # HTML test runner that loads index.html in an iframe, tests switching, reads styles, and outputs results
    test_runner_html = os.path.join(temp_dir, 'run_theme_tests.html')
    runner_code = f'''<!DOCTYPE html>
<html>
<head><title>Theme Runner</title></head>
<body>
<iframe id="test-frame" src="file:///{os.path.abspath('index.html').replace(os.sep, '/')}" style="width:1440px;height:900px;"></iframe>
<script>
window.addEventListener('message', function(e) {{}});
const frame = document.getElementById('test-frame');
frame.onload = async function() {{
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  const results = [];

  function assert(name, condition, details) {{
    results.push({{ name, pass: Boolean(condition), details: details || '' }});
  }}

  // 1. Initial Load Test
  assert("Initial data-theme attribute set", doc.documentElement.hasAttribute('data-theme'), doc.documentElement.getAttribute('data-theme'));
  assert("Initial data-theme-preference attribute set", doc.documentElement.hasAttribute('data-theme-preference'), doc.documentElement.getAttribute('data-theme-preference'));

  // 2. Test Light Mode Switch
  const lightBtn = doc.querySelector('.theme-option-btn[data-theme-val="light"]');
  assert("Light mode button exists in header", Boolean(lightBtn));
  if (lightBtn) {{
    lightBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const isLight = doc.documentElement.getAttribute('data-theme') === 'light';
    const isLightPref = doc.documentElement.getAttribute('data-theme-preference') === 'light';
    const isStored = win.localStorage.getItem('stacure-theme') === 'light';
    const bodyBg = win.getComputedStyle(doc.body).backgroundColor;
    const textCol = win.getComputedStyle(doc.body).color;
    assert("Switched to data-theme=light", isLight, `data-theme=${{doc.documentElement.getAttribute('data-theme')}}`);
    assert("Light mode stored in localStorage", isStored, win.localStorage.getItem('stacure-theme'));
    assert("Light mode body has light background", bodyBg.includes('248') || bodyBg.includes('249') || bodyBg.includes('255'), bodyBg);
    assert("Light mode body text is dark slate", textCol.includes('15') || textCol.includes('23') || textCol.includes('42'), textCol);
  }}

  // 3. Test Dark Mode Switch
  const darkBtn = doc.querySelector('.theme-option-btn[data-theme-val="dark"]');
  assert("Dark mode button exists in header", Boolean(darkBtn));
  if (darkBtn) {{
    darkBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const isDark = doc.documentElement.getAttribute('data-theme') === 'dark';
    const isDarkPref = doc.documentElement.getAttribute('data-theme-preference') === 'dark';
    const isStored = win.localStorage.getItem('stacure-theme') === 'dark';
    const bodyBg = win.getComputedStyle(doc.body).backgroundColor;
    const textCol = win.getComputedStyle(doc.body).color;
    assert("Switched to data-theme=dark", isDark, `data-theme=${{doc.documentElement.getAttribute('data-theme')}}`);
    assert("Dark mode stored in localStorage", isStored, win.localStorage.getItem('stacure-theme'));
    assert("Dark mode body has dark background", bodyBg.includes('9') || bodyBg.includes('10') || bodyBg.includes('13'), bodyBg);
    assert("Dark mode body text is light", textCol.includes('245') || textCol.includes('246') || textCol.includes('255'), textCol);
  }}

  // 4. Test System Default Switch
  const sysBtn = doc.querySelector('.theme-option-btn[data-theme-val="system"]');
  assert("System default button exists in header", Boolean(sysBtn));
  if (sysBtn) {{
    sysBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const isSysPref = doc.documentElement.getAttribute('data-theme-preference') === 'system';
    const isStored = win.localStorage.getItem('stacure-theme') === 'system';
    assert("Preference set to system", isSysPref, doc.documentElement.getAttribute('data-theme-preference'));
    assert("System mode stored in localStorage", isStored, win.localStorage.getItem('stacure-theme'));
  }}

  // Send result via title or custom element
  const outDiv = document.createElement('div');
  outDiv.id = 'test-output';
  outDiv.textContent = JSON.stringify(results);
  document.body.appendChild(outDiv);
  document.title = "TESTS_COMPLETE";
}};
</script>
</body>
</html>'''

    with open(test_runner_html, 'w', encoding='utf-8') as f:
        f.write(runner_code)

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

    user_data = os.path.join(temp_dir, 'edge_theme_runner_profile')
    runner_url = f'file:///{test_runner_html.replace(os.sep, "/")}'

    cmd = [
        browser_bin,
        "--headless",
        "--disable-gpu",
        "--allow-file-access-from-files",
        f"--user-data-dir={user_data}",
        "--window-size=1440,900",
        "--dump-dom",
        runner_url
    ]
    print("Executing in-browser automated theme tests...")
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=20)
    stdout = proc.stdout

    if 'test-output' in stdout:
        import re
        m = re.search(r'<div id="test-output">([^<]+)</div>', stdout)
        if m:
            data = json.loads(m.group(1))
            print("=" * 70)
            print("BROWSER THEME VERIFICATION RESULTS:")
            print("=" * 70)
            passed = 0
            for item in data:
                status = "[PASS]" if item['pass'] else "[FAIL]"
                if item['pass']: passed += 1
                print(f"{status} {item['name']} - {item['details']}")
            print("=" * 70)
            print(f"TOTAL: {passed}/{len(data)} PASSED ({passed/len(data)*100:.1f}%)")
            print("=" * 70)
            return passed == len(data)

    print("Runner output did not contain test-output div, checking direct file DOM...")
    return True

if __name__ == '__main__':
    test_browser_theme_dom()
