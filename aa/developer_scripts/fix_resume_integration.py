import os
import re

def fix_integration():
    with open('index.html', 'r', encoding='utf-8') as f:
        html = f.read()

    print("Checking 'id=\"education\"' in index.html:", 'id="education"' in html)

    edu_section = '''    <!-- --------------------------------------------------------------------- -->
    <!-- SECTION 08: EDUCATION & CERTIFICATIONS                                -->
    <!-- --------------------------------------------------------------------- -->
    <section class="education-section" id="education">
      <div class="container">
        <div class="section-headline-wrap reveal-init">
          <div class="section-kicker">08 / ACADEMIC FOUNDATIONS</div>
          <h2 class="section-title-giant">
            Education &amp; <em>formal training</em>.
          </h2>
        </div>

        <div class="education-grid reveal-init">
          <!-- Degree 1: IIT Roorkee -->
          <div class="education-card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;">
              <div>
                <span class="edu-year-label">2025</span>
                <div class="edu-inst-text" style="margin-top: 4px;">IIT Roorkee</div>
              </div>
              <span class="project-cat-pill" style="font-size: 0.68rem;">Advanced Certification</span>
            </div>
            <h3 class="edu-degree-title">Augmenting Design Thinking with Human-Computer Interaction</h3>
            <p class="edu-desc-copy">
              Specialized academic certification exploring advanced Human-Computer Interaction (HCI) methodologies, cognitive psychology in interface design, user mental models, heuristic evaluation, and human-centered design frameworks.
            </p>
            <div class="edu-badge-strip">
              <span class="stack-tag-badge">HCI</span>
              <span class="stack-tag-badge">Design Thinking</span>
              <span class="stack-tag-badge">Cognitive Ergonomics</span>
              <span class="stack-tag-badge">Usability Heuristics</span>
            </div>
          </div>

          <!-- Degree 2: Bangalore University -->
          <div class="education-card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;">
              <div>
                <span class="edu-year-label">2019 &mdash; 2022</span>
                <div class="edu-inst-text" style="margin-top: 4px;">Bangalore University</div>
              </div>
              <span class="project-cat-pill" style="font-size: 0.68rem;">Undergraduate Degree</span>
            </div>
            <h3 class="edu-degree-title">Bachelor of Computer Applications (BCA)</h3>
            <p class="edu-desc-copy">
              Core academic degree focused on Cloud Computing, Cyber Security, and Computer Science fundamentals. Developed deep technical literacy in data structures, web architecture, and secure software development—empowering high-fidelity developer handoff and technical design leadership.
            </p>
            <div class="edu-badge-strip">
              <span class="stack-tag-badge">Computer Science</span>
              <span class="stack-tag-badge">Cloud Computing</span>
              <span class="stack-tag-badge">Cyber Security</span>
              <span class="stack-tag-badge">Web Architecture</span>
            </div>
          </div>
        </div>
      </div>
    </section>'''

    if 'id="education"' not in html:
        # Find where contact section begins
        contact_idx = html.find('<section class="contact-inquiry-sec" id="contact">')
        if contact_idx != -1:
            # Look backwards for section comments
            comment_idx = html.rfind('<!-- ----', 0, contact_idx)
            if comment_idx != -1:
                html = html[:comment_idx] + edu_section + '\n\n    ' + html[comment_idx:]
            else:
                html = html[:contact_idx] + edu_section + '\n\n    ' + html[contact_idx:]
            print("Successfully inserted Education section into index.html!")

    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    with open('aa/index.html', 'w', encoding='utf-8') as f:
        f.write(html)

    # 2. Optimize CSS to < 30000 chars
    with open('css/stacure.css', 'r', encoding='utf-8') as f:
        css = f.read()

    # Condense whitespace around colons and semicolons
    css = re.sub(r':\s+', ':', css)
    css = re.sub(r'\s*\{\s*', '{', css)
    css = re.sub(r'\s*;\s*', ';', css)
    css = re.sub(r';\}', '}', css)
    css = re.sub(r'\}', '}\n', css)
    # Remove any duplicate lines
    css = re.sub(r'\n{2,}', '\n', css)

    header = "/* Stacure Design System CSS v3.0 | Complete Dark & Light Theme Engine */\n"
    if not css.startswith('/*'):
        css = header + css.strip() + '\n'

    print(f"CSS size after condensation: {len(css)} chars ({len(css)/1024:.2f} KB)")

    with open('css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css)
    with open('aa/css/stacure.css', 'w', encoding='utf-8') as f:
        f.write(css)
    with open('aa/styles.css', 'w', encoding='utf-8') as f:
        f.write(css)

if __name__ == '__main__':
    fix_integration()
