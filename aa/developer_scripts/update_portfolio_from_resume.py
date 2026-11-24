import os
import re

def update_portfolio():
    print("Beginning Resume Integration for Abey Paul...")

    # =========================================================================
    # 1. READ EXISTING INDEX.HTML
    # =========================================================================
    with open('index.html', 'r', encoding='utf-8') as f:
        html = f.read()

    # Update Schema.org JSON-LD
    schema_old = re.search(r'<script type="application/ld\+json">.*?</script>', html, re.DOTALL)
    new_schema = '''<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Abey Paul",
    "jobTitle": "Product Designer",
    "description": "Product Designer with 3+ years of experience across UI/UX design, design systems, and digital product strategy for B2B SaaS and consumer platforms.",
    "url": "https://stacure.com/",
    "email": "mailto:Abeypaul13@gmail.com",
    "telephone": "+917306788491",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Bangalore",
      "addressRegion": "Karnataka",
      "addressCountry": "India"
    },
    "alumniOf": [
      {
        "@type": "CollegeOrUniversity",
        "name": "IIT Roorkee"
      },
      {
        "@type": "CollegeOrUniversity",
        "name": "Bangalore University"
      }
    ],
    "sameAs": [
      "https://www.linkedin.com/in/abeypaul",
      "https://github.com/abbibo"
    ],
    "knowsAbout": [
      "Product Design",
      "UI/UX Design",
      "Design Systems",
      "User Research & Usability Testing",
      "Human-Computer Interaction",
      "B2B SaaS Architecture",
      "Rapid MVP Prototyping (Antigravity CLI, Claude Code)",
      "AI Workflow Automation (n8n)"
    ]
  }
  </script>'''
    if schema_old:
        html = html.replace(schema_old.group(0), new_schema)

    # Update Header Navigation Links
    # Ensure #education is in nav menu
    old_nav = '''          <li><a href="#work" class="nav-anchor">Work</a></li>
          <li><a href="#statement" class="nav-anchor">Philosophy</a></li>
          <li><a href="#about" class="nav-anchor">About</a></li>
          <li><a href="#process" class="nav-anchor">Process</a></li>
          <li><a href="#skills" class="nav-anchor">Skills</a></li>
          <li><a href="#experience" class="nav-anchor">Experience</a></li>
          <li><a href="#contact" class="nav-anchor">Contact</a></li>'''

    new_nav = '''          <li><a href="#work" class="nav-anchor">Work</a></li>
          <li><a href="#about" class="nav-anchor">About</a></li>
          <li><a href="#process" class="nav-anchor">Process</a></li>
          <li><a href="#skills" class="nav-anchor">Skills</a></li>
          <li><a href="#experience" class="nav-anchor">Experience</a></li>
          <li><a href="#education" class="nav-anchor">Education</a></li>
          <li><a href="#contact" class="nav-anchor">Contact</a></li>'''

    if old_nav in html:
        html = html.replace(old_nav, new_nav)

    # Update Hero Section
    # Replace location text and bio prose
    html = re.sub(
        r'<span class="hero-location-pill">.*?</span>',
        '<span class="hero-location-pill"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg> Bangalore, Karnataka, India</span>',
        html,
        count=1
    )

    hero_bio_new = '''          <p class="hero-bio-prose">
            Product Designer with 3+ years of experience across UI/UX design, design systems, and digital product strategy. Proven track record designing end-to-end product experiences from user research and wireframing to high-fidelity prototyping and dev handoff for B2B SaaS and B2C driven platforms. Combining a Computer Science foundation with Human-Computer Interaction to ship user-centred solutions and rapid AI-assisted prototypes.
          </p>'''
    html = re.sub(r'<p class="hero-bio-prose">.*?</p>', hero_bio_new, html, flags=re.DOTALL)

    # Update About Section prose
    about_quote_new = '''          <h3 class="about-lead-quote">
            "Merging <em>Computer Science rigor</em> with <em>Human-Computer Interaction</em> to design scalable, high-impact products."
          </h3>'''
    html = re.sub(r'<h3 class="about-lead-quote">.*?</h3>', about_quote_new, html, flags=re.DOTALL)

    about_prose_new = '''          <p class="about-narrative-prose">
            I am a Product Designer based in Bangalore, India, with over 3 years of hands-on experience designing end-to-end user experiences for high-growth B2B SaaS and B2C platforms. Holding a Bachelor of Computer Applications in Cloud Computing and Cyber Security from Bangalore University, complemented by advanced Human-Computer Interaction training from IIT Roorkee, I bridge user empathy, technical reality, and strategic product goals.
          </p>
          <p class="about-narrative-prose" style="margin-top: 16px;">
            Throughout my career at Biarmor, Hyperfin Technologies, and Internify, I have built production design systems from the ground up, led usability studies to reduce product friction, and collaborated with cross-functional teams (PMs, engineering, and sales). I increasingly leverage AI-accelerated workflows (Antigravity CLI, Claude Code, Cursor, n8n) to prototype rapidly, validate concepts early, and de-risk product decisions.
          </p>'''
    html = re.sub(r'<p class="about-narrative-prose">.*?</p>\s*<p class="about-narrative-prose">.*?</p>', about_prose_new, html, flags=re.DOTALL)

    # Update Philosophy Cards in About section
    new_philosophy_cards = '''            <div class="philosophy-card">
              <h4>HCI & User Research</h4>
              <p>Translating cognitive psychology and user testing into intuitive, low-friction digital interfaces.</p>
            </div>
            <div class="philosophy-card">
              <h4>Design System Rigor</h4>
              <p>Constructing scalable component libraries and design tokens that bridge Figma and frontend code.</p>
            </div>
            <div class="philosophy-card">
              <h4>AI-Assisted Prototyping</h4>
              <p>Using Antigravity CLI, Claude Code, and Cursor to rapidly build and validate interactive MVPs.</p>
            </div>
            <div class="philosophy-card">
              <h4>Cross-Functional Alignment</h4>
              <p>Partnering closely with engineering, product managers, and sales to deliver high-converting products.</p>
            </div>'''
    html = re.sub(r'<div class="philosophy-grid">.*?</div>\s*</div>\s*</div>\s*</div>\s*</section>', f'<div class="philosophy-grid">\n{new_philosophy_cards}\n          </div>\n        </div>\n      </div>\n    </section>', html, flags=re.DOTALL)

    # Update Skills Section with EXACT categories and skills from resume
    skills_sec_new = '''    <!-- --------------------------------------------------------------------- -->
    <!-- SECTION 06: TECHNICAL SKILLS & TOOLS                                  -->
    <!-- --------------------------------------------------------------------- -->
    <section class="skills-tools-sec" id="skills">
      <div class="container">
        <div class="section-headline-wrap reveal-init">
          <div class="section-kicker">06 / EXPERTISE &amp; STACK</div>
          <h2 class="section-title-giant">
            Core skills and <em>proven toolchains</em>.
          </h2>
        </div>

        <div class="skills-matrix-grid reveal-init">
          <!-- Category 1: Product Design & Strategy -->
          <div class="skills-category-card">
            <div class="category-icon-header">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
              <h3>Product Design &amp; UX</h3>
            </div>
            <div class="skills-pill-cloud">
              <span class="skill-matrix-pill">User Research</span>
              <span class="skill-matrix-pill">Usability Testing</span>
              <span class="skill-matrix-pill">Wireframing</span>
              <span class="skill-matrix-pill">High-Fidelity UI</span>
              <span class="skill-matrix-pill">Design Systems</span>
              <span class="skill-matrix-pill">Component Libraries</span>
              <span class="skill-matrix-pill">Interaction Design</span>
              <span class="skill-matrix-pill">Motion Design</span>
              <span class="skill-matrix-pill">Design Thinking</span>
              <span class="skill-matrix-pill">Product Strategy</span>
              <span class="skill-matrix-pill">Responsive Design</span>
              <span class="skill-matrix-pill">User Flows &amp; IA</span>
            </div>
          </div>

          <!-- Category 2: AI-Assisted Prototyping & Development -->
          <div class="skills-category-card">
            <div class="category-icon-header">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
              <h3>AI &amp; Rapid Prototyping</h3>
            </div>
            <div class="skills-pill-cloud">
              <span class="skill-matrix-pill">Antigravity CLI</span>
              <span class="skill-matrix-pill">Claude Code</span>
              <span class="skill-matrix-pill">Cursor AI</span>
              <span class="skill-matrix-pill">GitHub Copilot</span>
              <span class="skill-matrix-pill">Lovable</span>
              <span class="skill-matrix-pill">n8n Automation</span>
              <span class="skill-matrix-pill">Supabase</span>
              <span class="skill-matrix-pill">Rapid MVP Prototyping</span>
              <span class="skill-matrix-pill">Full-Stack PoC</span>
              <span class="skill-matrix-pill">A/B Testing</span>
              <span class="skill-matrix-pill">Developer Handoff</span>
              <span class="skill-matrix-pill">CodeRabbit</span>
            </div>
          </div>

          <!-- Category 3: Tools & Motion Software -->
          <div class="skills-category-card">
            <div class="category-icon-header">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
              <h3>Tools &amp; Media Production</h3>
            </div>
            <div class="skills-pill-cloud">
              <span class="skill-matrix-pill">Figma</span>
              <span class="skill-matrix-pill">FigJam</span>
              <span class="skill-matrix-pill">Framer</span>
              <span class="skill-matrix-pill">ProtoPie</span>
              <span class="skill-matrix-pill">Miro</span>
              <span class="skill-matrix-pill">Notion</span>
              <span class="skill-matrix-pill">Jira</span>
              <span class="skill-matrix-pill">LottieFiles</span>
              <span class="skill-matrix-pill">Rive</span>
              <span class="skill-matrix-pill">DaVinci Resolve</span>
              <span class="skill-matrix-pill">Canva</span>
              <span class="skill-matrix-pill">Metricool</span>
            </div>
          </div>
        </div>
      </div>
    </section>'''

    html = re.sub(r'<!-- -+ -->\s*<!-- SECTION 06: TECHNICAL SKILLS & TOOLS.*?<!-- -+ -->\s*<!-- SECTION 07: EXPERIENCE', skills_sec_new + '\n\n    <!-- --------------------------------------------------------------------- -->\n    <!-- SECTION 07: EXPERIENCE', html, flags=re.DOTALL)

    # Update Experience Section with EXACT 5 roles from resume
    exp_sec_new = '''    <!-- --------------------------------------------------------------------- -->
    <!-- SECTION 07: PROFESSIONAL EXPERIENCE                                   -->
    <!-- --------------------------------------------------------------------- -->
    <section class="experience-timeline-sec" id="experience">
      <div class="container">
        <div class="section-headline-wrap reveal-init">
          <div class="section-kicker">07 / CAREER HISTORY</div>
          <h2 class="section-title-giant">
            Work experience &amp; <em>proven impact</em>.
          </h2>
        </div>

        <div class="experience-list-wrap">
          <!-- Role 1: Biarmor -->
          <div class="experience-item-card reveal-init">
            <div>
              <div class="exp-period-label">11/2025 &mdash; 06/2026</div>
              <div class="exp-company-text">Biarmor</div>
              <div style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); margin-top: 4px;">Freelance &bull; Product Design</div>
            </div>
            <div>
              <h3 class="exp-role-title">Product Designer</h3>
              <p class="exp-duties-copy">
                Designed end-to-end product experiences spanning user flows, information architecture, wireframes, and production-ready high-fidelity UI. Built scalable design systems and component libraries, establishing the visual identity for client products. Ran usability testing and synthesized qualitative feedback to eliminate cognitive friction. Leveraged AI tools (Antigravity CLI, Claude Code) to rapidly prototype concepts and validate ideas with clients and stakeholders. Collaborated with the marketing team to create promotional materials for client campaigns.
              </p>
            </div>
          </div>

          <!-- Role 2: Hyperfin Technologies -->
          <div class="experience-item-card reveal-init">
            <div>
              <div class="exp-period-label">06/2024 &mdash; 10/2025</div>
              <div class="exp-company-text">Hyperfin Technologies</div>
              <div style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); margin-top: 4px;">Full Time &bull; Product UX</div>
            </div>
            <div>
              <h3 class="exp-role-title">User Experience Designer</h3>
              <p class="exp-duties-copy">
                Designed end-to-end product experiences across user flows, IA, wireframes, and high-fidelity UI. Built scalable design systems and component libraries, standardizing visual identity across multiple products. Conducted iterative usability testing, synthesizing user feedback to streamline workflows. Collaborated with marketing teams to produce marketing videos and promotional assets while maintaining brand consistency. Partnered with sales teams to identify customer pain points and engineered user-focused features aligned with core business objectives.
              </p>
            </div>
          </div>

          <!-- Role 3: Internify -->
          <div class="experience-item-card reveal-init">
            <div>
              <div class="exp-period-label">09/2024 &mdash; 05/2025</div>
              <div class="exp-company-text">Internify</div>
              <div style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); margin-top: 4px;">Full Time &bull; UI/UX &amp; Growth</div>
            </div>
            <div>
              <h3 class="exp-role-title">Digital Marketing Strategist &amp; UI/UX Designer</h3>
              <p class="exp-duties-copy">
                Built wireframes and interactive prototypes for new marketing pages and core product features. Designed high-converting landing pages and digital assets optimized for engagement, conversion, and user flow. Collaborated closely with cross-functional marketing, design, and engineering teams to launch campaigns and products. Conducted systematic A/B testing on landing pages and UI elements to improve conversion rates and inform data-driven design decisions.
              </p>
            </div>
          </div>

          <!-- Role 4: Epicminds Information Technology -->
          <div class="experience-item-card reveal-init">
            <div>
              <div class="exp-period-label">08/2023 &mdash; 09/2024</div>
              <div class="exp-company-text">Epicminds Information Technology</div>
              <div style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); margin-top: 4px;">Full Time &bull; Digital Growth</div>
            </div>
            <div>
              <h3 class="exp-role-title">Digital Marketing Specialist</h3>
              <p class="exp-duties-copy">
                Developed and executed B2B and B2C marketing strategies to boost online presence and platform engagement. Led SaaS product marketing, social media campaigns, and email sequences while spearheading content and branding initiatives. Monitored campaign performance metrics and optimized ROI while staying current with emerging industry trends.
              </p>
            </div>
          </div>

          <!-- Role 5: Eminent -->
          <div class="experience-item-card reveal-init">
            <div>
              <div class="exp-period-label">01/2023 &mdash; 07/2023</div>
              <div class="exp-company-text">Eminent</div>
              <div style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); margin-top: 4px;">Internship &bull; Visual Identity</div>
            </div>
            <div>
              <h3 class="exp-role-title">Graphic Designer</h3>
              <p class="exp-duties-copy">
                Redesigned digital interfaces, websites, and social media touchpoints, increasing user interaction through collaborative design efforts. Designed brand graphics, marketing layouts, and visual identity systems that strengthened client presence and elevated audience engagement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>'''

    html = re.sub(r'<!-- -+ -->\s*<!-- SECTION 07: EXPERIENCE.*?<!-- -+ -->\s*<!-- SECTION 08: CONTACT', exp_sec_new + '\n\n    <!-- --------------------------------------------------------------------- -->\n    <!-- SECTION 08: EDUCATION', html, flags=re.DOTALL)

    # Insert Section 08: Education & Academic Qualifications
    edu_sec_new = '''    <!-- --------------------------------------------------------------------- -->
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

    # Replace Section 08: EDUCATION placeholder with actual section before CONTACT
    html = re.sub(
        r'<!-- -+ -->\s*<!-- SECTION 08: EDUCATION.*?(<!-- -+ -->\s*<section class="contact-inquiry-sec" id="contact">)',
        edu_sec_new + '\n\n    <!-- --------------------------------------------------------------------- -->\n    \\1',
        html,
        flags=re.DOTALL
    )

    # Update Contact Section info
    html = html.replace('mailto:abey@stacure.com', 'mailto:Abeypaul13@gmail.com')
    html = html.replace('>abey@stacure.com<', '>Abeypaul13@gmail.com<')

    # Add Phone & Location details to contact sidebar
    old_contact_meta = '''            <div>
              <p style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--gold); text-transform: uppercase; margin-bottom: 8px;">Direct Inquiries</p>
              <a href="mailto:Abeypaul13@gmail.com" class="direct-email-big" data-cursor="EMAIL">Abeypaul13@gmail.com</a>
            </div>'''

    new_contact_meta = '''            <div>
              <p style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--gold); text-transform: uppercase; margin-bottom: 8px;">Direct Inquiries</p>
              <a href="mailto:Abeypaul13@gmail.com" class="direct-email-big" data-cursor="EMAIL">Abeypaul13@gmail.com</a>
              <div style="margin-top: 14px; display: flex; flex-direction: column; gap: 8px;">
                <a href="tel:+917306788491" style="font-family: var(--font-mono); font-size: 0.95rem; color: var(--text-main); display: inline-flex; align-items: center; gap: 8px;" data-cursor="CALL">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  +91 7306788491
                </a>
                <span style="font-family: var(--font-mono); font-size: 0.85rem; color: var(--text-muted); display: inline-flex; align-items: center; gap: 8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  Bangalore, Karnataka, India
                </span>
                <a href="https://www.linkedin.com/in/abeypaul" target="_blank" rel="noopener noreferrer" style="font-family: var(--font-mono); font-size: 0.85rem; color: var(--gold); display: inline-flex; align-items: center; gap: 8px;" data-cursor="LINKEDIN">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                  linkedin.com/in/abeypaul
                </a>
              </div>
            </div>'''
    html = html.replace(old_contact_meta, new_contact_meta)

    # Footer social links update
    html = re.sub(
        r'<li class="footer-social-item"><a href="https://linkedin\.com".*?>LinkedIn</a></li>',
        '<li class="footer-social-item"><a href="https://www.linkedin.com/in/abeypaul" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>',
        html
    )

    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    with open('aa/index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    print("index.html and aa/index.html updated successfully with complete resume information.")

if __name__ == '__main__':
    update_portfolio()
