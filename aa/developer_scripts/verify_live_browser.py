import http.server
import socketserver
import threading
import subprocess
import os
import json
import re

def run_interactive_browser_check():
    dist_dir = os.path.abspath('aa/dist')
    temp_dir = os.environ.get('TEMP', os.path.expanduser('~'))
    user_data = os.path.join(temp_dir, 'edge_live_modular_check2')

    # Inject a temporary check script? No, do NOT alter dist! Use an external test harness page on same HTTP origin or check dist/index.html cleanly.
    # Let's serve dist_dir AND a virtual /__test.html harness in memory via custom handler!
    class TestHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=dist_dir, **kwargs)
        def do_GET(self):
            if self.path == '/__verify_harness.html':
                harness = """<!DOCTYPE html><html><head><title>Harness</title></head><body>
                <iframe id="app" src="/index.html" style="width:1440px;height:900px;border:0;"></iframe>
                <script>
                const frame = document.getElementById('app');
                frame.onload = async () => {
                  const win = frame.contentWindow;
                  const doc = frame.contentDocument;
                  await new Promise(r => setTimeout(r, 350));
                  const report = {};
                  report.arch = win.StacureArchitecture ? {
                    layers: win.StacureArchitecture.layers.length,
                    sections: win.StacureArchitecture.sections.length,
                    sectionIds: win.StacureArchitecture.sections.map(s => s.id)
                  } : null;

                  // Test Dark Mode switch (trigger transition completion)
                  doc.querySelector('[data-theme-val="dark"]').click();
                  await new Promise(r => setTimeout(r, 420));
                  doc.body.offsetHeight;
                  report.darkThemeAttr = doc.documentElement.getAttribute('data-theme');
                  report.darkCanvasVar = win.getComputedStyle(doc.documentElement).getPropertyValue('--canvas').trim();
                  report.darkTextVar = win.getComputedStyle(doc.documentElement).getPropertyValue('--text-main').trim();

                  // Test Light Mode switch
                  doc.querySelector('[data-theme-val="light"]').click();
                  await new Promise(r => setTimeout(r, 420));
                  doc.body.offsetHeight;
                  report.lightThemeAttr = doc.documentElement.getAttribute('data-theme');
                  report.lightCanvasVar = win.getComputedStyle(doc.documentElement).getPropertyValue('--canvas').trim();
                  report.lightTextVar = win.getComputedStyle(doc.documentElement).getPropertyValue('--text-main').trim();

                  // Test Alternating Section Surfaces in Light Mode (--background custom vars resolve cleanly)
                  const secBg = id => win.getComputedStyle(doc.getElementById(id)).backgroundColor;
                  await new Promise(r => setTimeout(r, 50));
                  report.surfaces = {
                    philosophy: secBg('philosophy'),
                    work: secBg('work'),
                    about: secBg('about'),
                    process: secBg('process'),
                    skills: secBg('skills'),
                    experience: secBg('experience'),
                    education: secBg('education'),
                    contact: secBg('contact')
                  };

                  // Test Interactive Mockups (Crypto Rock + Wowra Ring)
                  doc.querySelector('[data-crypto-tf="1W"]').click();
                  report.cryptoPrice = doc.getElementById('crypto-live-price').textContent;
                  doc.querySelector('[data-ring-metric="readiness"]').click();
                  report.ringScore = doc.getElementById('ring-score-val').textContent;

                  // Test Decoupled Event Bus -> Modal Open & Hash Asset Image
                  doc.querySelector('[data-case-trigger="crypto-rock"]').click();
                  await new Promise(r => setTimeout(r, 150));
                  const modal = doc.getElementById('case-study-modal');
                  report.modalOpened = modal.classList.contains('open');
                  const modalImg = doc.querySelector('#modal-content-area img');
                  report.modalImgSrc = modalImg ? modalImg.getAttribute('src') : null;
                  doc.getElementById('modal-close-trigger').click();
                  await new Promise(r => setTimeout(r, 150));
                  report.modalClosed = !modal.classList.contains('open');

                  // Test Hero gradient defined properly (no broken var(--hero-gradient-top))
                  report.heroGradBg = win.getComputedStyle(doc.querySelector('.hero-gradient-overlay')).backgroundImage;

                  const out = doc.createElement('pre');
                  out.id = 'harness-json';
                  out.textContent = JSON.stringify(report);
                  document.body.appendChild(out);
                };
                </script></body></html>"""
                data = harness.encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            else:
                super().do_GET()
        def log_message(self, format, *args):
            pass

    httpd = socketserver.TCPServer(("127.0.0.1", 0), TestHandler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()

    edge_bin = next((p for p in [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    ] if os.path.exists(p)), None)

    try:
        url = f"http://127.0.0.1:{port}/__verify_harness.html"
        proc = subprocess.run([
            edge_bin, "--headless", "--disable-gpu",
            f"--user-data-dir={user_data}", "--window-size=1440,900",
            "--virtual-time-budget=3500", "--dump-dom", url
        ], capture_output=True, text=True, timeout=20)

        m = re.search(r'<pre id="harness-json">([^<]+)</pre>', proc.stdout)
        if not m:
            raise RuntimeError("Harness JSON not produced in DOM dump")
        res = json.loads(m.group(1))
        print(json.dumps(res, indent=2))

        assert res['arch']['layers'] == 5
        assert res['arch']['sections'] == 12
        assert res['darkThemeAttr'] == 'dark'
        assert res['lightThemeAttr'] == 'light'
        assert res['darkCanvasVar'] == '#090a0d'
        assert res['lightCanvasVar'] == '#f8f9fc'
        assert res['darkTextVar'] == '#f5f6f8'
        assert res['lightTextVar'] == '#0f172a'
        # Confirm automatic alternating surfaces in <main>
        assert res['surfaces']['philosophy'] != res['surfaces']['work']
        assert res['surfaces']['work'] != res['surfaces']['about']
        assert res['surfaces']['about'] != res['surfaces']['process']
        assert res['surfaces']['process'] != res['surfaces']['skills']
        assert res['surfaces']['skills'] != res['surfaces']['experience']
        assert res['surfaces']['experience'] != res['surfaces']['education']
        assert res['surfaces']['education'] != res['surfaces']['contact']
        assert res['cryptoPrice'] == '$72,110.80'
        assert res['ringScore'] == '95'
        assert res['modalOpened'] is True and res['modalClosed'] is True
        assert 'assets/' in res['modalImgSrc']  # Proves modal dynamically resolves Vite hashed asset path!
        assert 'radial-gradient' in res['heroGradBg']
        print("\n[SUCCESS] ALL LIVE INTERACTIVE, MODULAR, THEME, AND SURFACE CHECKS PASSED!")
    finally:
        httpd.shutdown()
        httpd.server_close()

if __name__ == '__main__':
    run_interactive_browser_check()
