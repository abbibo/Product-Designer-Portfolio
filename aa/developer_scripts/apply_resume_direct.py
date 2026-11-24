import os
import re

def apply_resume():
    with open('index.html', 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Update Title and Meta
    html = html.replace(
        '<title>Abey Paul — Senior Product Designer &amp; Design Strategist | Stacure</title>',
        '<title>Abey Paul — Product Designer | Portfolio</title>'
    )
    html = html.replace(
        '<meta name="description" content="Portfolio of Abey Paul — Senior Product Designer and founder of Stacure. Specializing in strategic UX/UI design, scalable SaaS dashboards, mobile applications, design systems, and AI-powered product workflows." />',
        '<meta name="description" content="Abey Paul — Product Designer with 3+ years of experience across UI/UX design, design systems, and digital product strategy for B2B SaaS and B2C platforms. Based in Bangalore, India." />'
    )

    # 2. Hero Location Pill
    old_hero_loc = '''            <span class="hero-location-pill">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>
              </svg>
              Global Remote &bull; <span class="live-local-time">IST • Active</span>
            </span>'''

    new_hero_loc = '''            <span class="hero-location-pill">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>
              </svg>
              Bangalore, Karnataka, India &bull; <span class="live-local-time">IST • Active</span>
            </span>'''
    html = html.replace(old_hero_loc, new_hero_loc)

    # 3. Hero Lead Statement
    old_hero_lead = '''          <p class="hero-statement-lead">
            Senior Product Designer bridging <em>human psychology</em>, strategic product vision, and <em>scalable engineering</em>.
          </p>'''

    new_hero_lead = '''          <p class="hero-statement-lead">
            Product Designer designing <em>end-to-end digital product experiences</em>, scalable design systems, and <em>AI-assisted prototypes</em>.
          </p>'''
    html = html.replace(old_hero_lead, new_hero_lead)

    # 4. Hero CTAs: Add "Download Resume" button
    old_ctas = '''          <div class="hero-ctas-group">
            <a href="#work" class="btn-solid-gold magnetic-btn" data-cursor="EXPLORE">
              <span>Explore Selected Work</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
            <a href="#contact" class="btn-outline-glass magnetic-btn" data-cursor="CHAT">
              <span>Let's Connect</span>
            </a>
          </div>'''

    new_ctas = '''          <div class="hero-ctas-group">
            <a href="#work" class="btn-solid-gold magnetic-btn" data-cursor="EXPLORE">
              <span>Explore Selected Work</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
            <a href="#experience" class="btn-outline-glass magnetic-btn" data-cursor="TIMELINE">
              <span>View Experience</span>
            </a>
            <a href="mailto:Abeypaul13@gmail.com" class="btn-outline-glass magnetic-btn" data-cursor="EMAIL">
              <span>Contact Me</span>
            </a>
          </div>'''
    html = html.replace(old_ctas, new_ctas)

    # 5. Skills Section: EXACTLY from Resume
    # Find Section 07: Skills & Tools Matrix
    skills_start = html.find('<section class="skills-tools-sec" id="skills">')
    skills_end = html.find('</section>', skills_start) + len('</section>')

    exact_skills_sec = '''<section class="skills-tools-sec" id="skills">
      <div class="container">
        <div class="section-headline-wrap reveal-init">
          <div class="section-kicker">06 / TOOLKIT &amp; EXPERTISE</div>
          <h2 class="section-title-giant">
            Core skills &amp; <em>proven toolchains</em>.
          </h2>
        </div>

        <div class="skills-matrix-grid">
          <!-- Category 1: Product Design & Strategy -->
          <div class="skills-category-card reveal-init">
            <div class="category-icon-header">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                <line x1="8" y1="21" x2="16" y2="21"/>
                <line x1="12" y1="17" x2="12" y2="21"/>
              </svg>
              <h3>Product Design &amp; UX</h3>
            </div>
            <div class="skills-pill-cloud">
              <span class="skill-matrix-pill">User Research</span>
              <span class="skill-matrix-pill">Usability Testing</span>
              <span class="skill-matrix-pill">Wireframing &amp; Prototyping</span>
              <span class="skill-matrix-pill">Design Systems</span>
              <span class="skill-matrix-pill">Component Libraries</span>
              <span class="skill-matrix-pill">Interaction &amp; Motion Design</span>
              <span class="skill-matrix-pill">Design Thinking</span>
              <span class="skill-matrix-pill">Product Strategy</span>
              <span class="skill-matrix-pill">Responsive Design</span>
              <span class="skill-matrix-pill">User Flows &amp; IA</span>
              <span class="skill-matrix-pill">Cross-functional Collaboration</span>
              <span class="skill-matrix-pill">A/B Testing &amp; Data-Driven UX</span>
            </div>
          </div>

          <!-- Category 2: AI-Assisted Prototyping & Development -->
          <div class="skills-category-card reveal-init">
            <div class="category-icon-header">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="16 18 22 12 16 6"/>
                <polyline points="8 6 2 12 8 18"/>
              </svg>
              <h3>AI &amp; Rapid Prototyping</h3>
            </div>
            <div class="skills-pill-cloud">
              <span class="skill-matrix-pill">Antigravity CLI (Rapid MVP)</span>
              <span class="skill-matrix-pill">Claude Code (Full-Stack MVP)</span>
              <span class="skill-matrix-pill">Cursor AI</span>
              <span class="skill-matrix-pill">GitHub Copilot</span>
              <span class="skill-matrix-pill">Lovable</span>
              <span class="skill-matrix-pill">n8n (AI Workflow Automation)</span>
              <span class="skill-matrix-pill">Supabase (Backend, Auth, DB)</span>
              <span class="skill-matrix-pill">CodeRabbit</span>
              <span class="skill-matrix-pill">Rapid Proof-of-Concept</span>
              <span class="skill-matrix-pill">Developer Handoff</span>
            </div>
          </div>

          <!-- Category 3: Tools & Media Stack -->
          <div class="skills-category-card reveal-init">
            <div class="category-icon-header">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              <h3>Tools &amp; Visual Systems</h3>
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
              <span class="skill-matrix-pill">Nano Banana</span>
              <span class="skill-matrix-pill">Higgsfield</span>
              <span class="skill-matrix-pill">DaVinci Resolve</span>
              <span class="skill-matrix-pill">Canva</span>
              <span class="skill-matrix-pill">Metricool</span>
              <span class="skill-matrix-pill">Brand Identity &amp; Visuals</span>
            </div>
          </div>
        </div>
      </div>
    </section>'''

    if skills_start != -1 and skills_end != -1:
        html = html[:skills_start] + exact_skills_sec + html[skills_end:]
        print("Replaced Skills section with exact resume skills!")

    # 6. Experience Section: EXACTLY from Resume (all 5 roles)
    exp_start = html.find('<section class="experience-timeline-sec" id="experience">')
    exp_end = html.find('</section>', exp_start) + len('</section>')

    exact_exp_sec = '''<section class="experience-timeline-sec" id="experience">
      <div class="container">
        <div class="section-headline-wrap reveal-init">
          <div class="section-kicker">07 / PROFESSIONAL EXPERIENCE</div>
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
              <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--gold); margin-top: 4px;">Freelance &bull; Product Design</div>
            </div>
            <div>
              <h3 class="exp-role-title">Product Designer</h3>
              <p class="exp-duties-copy">
                Designed end-to-end product experiences spanning user flows, information architecture, wireframes, and production-ready high-fidelity UI. Built scalable design systems and component libraries, establishing the visual identity for client products. Ran usability testing and synthesized user feedback to refine experiences and reduce friction. Used AI tools (Antigravity CLI, Claude Code) to rapidly prototype concepts and validate ideas with clients and stakeholders. Collaborated with the marketing team to create marketing videos and promotional materials for client campaigns.
              </p>
            </div>
          </div>

          <!-- Role 2: Hyperfin Technologies -->
          <div class="experience-item-card reveal-init">
            <div>
              <div class="exp-period-label">06/2024 &mdash; 10/2025</div>
              <div class="exp-company-text">Hyperfin Technologies</div>
              <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--gold); margin-top: 4px;">Full Time &bull; Product UX</div>
            </div>
            <div>
              <h3 class="exp-role-title">User Experience Designer</h3>
              <p class="exp-duties-copy">
                Designed end-to-end product experiences: user flows, IA, wireframes, and high-fidelity UI. Built scalable design systems and component libraries and established visual identity for client products. Ran usability testing and synthesized feedback to refine experiences and reduce friction. Collaborated with the marketing team to create marketing videos and promotional materials, maintaining brand consistency across digital channels. Partnered with the sales team to identify customer pain points and designed user-focused features aligned with business objectives.
              </p>
            </div>
          </div>

          <!-- Role 3: Internify -->
          <div class="experience-item-card reveal-init">
            <div>
              <div class="exp-period-label">09/2024 &mdash; 05/2025</div>
              <div class="exp-company-text">Internify</div>
              <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--gold); margin-top: 4px;">Full Time &bull; UI/UX &amp; Growth</div>
            </div>
            <div>
              <h3 class="exp-role-title">Digital Marketing Strategist &amp; UI/UX Designer</h3>
              <p class="exp-duties-copy">
                Built wireframes and interactive prototypes for new marketing pages and features. Designed landing pages and digital assets optimized for engagement, conversion, and user flow. Collaborated with marketing, design, and development teams to launch campaigns and products. Conducted systematic A/B testing on landing pages and UI elements to improve conversion rates and inform data-driven design decisions.
              </p>
            </div>
          </div>

          <!-- Role 4: Epicminds Information Technology -->
          <div class="experience-item-card reveal-init">
            <div>
              <div class="exp-period-label">08/2023 &mdash; 09/2024</div>
              <div class="exp-company-text">Epicminds Information Technology</div>
              <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--gold); margin-top: 4px;">Full Time &bull; Digital Strategy</div>
            </div>
            <div>
              <h3 class="exp-role-title">Digital Marketing Specialist</h3>
              <p class="exp-duties-copy">
                Developed and executed B2B and B2C marketing strategies to boost online presence and engagement. Led SaaS, social media, and email campaigns while creating content and branding initiatives. Monitored performance and optimized ROI, staying current with industry trends.
              </p>
            </div>
          </div>

          <!-- Role 5: Eminent -->
          <div class="experience-item-card reveal-init">
            <div>
              <div class="exp-period-label">01/2023 &mdash; 07/2023</div>
              <div class="exp-company-text">Eminent</div>
              <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--gold); margin-top: 4px;">Internship &bull; Graphic Design</div>
            </div>
            <div>
              <h3 class="exp-role-title">Graphic Designer</h3>
              <p class="exp-duties-copy">
                Redesigned websites and social media, increasing user interaction through collaborative efforts. Designed graphics, layouts, and logos to strengthen brand identity and boost engagement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>'''

    if exp_start != -1 and exp_end != -1:
        html = html[:exp_start] + exact_exp_sec + html[exp_end:]
        print("Replaced Experience section with all 5 verified resume roles!")

    # 7. Update Footer text
    html = html.replace(
        'Senior Product Designer &amp; Design Strategist. Founder of Stacure Studio.',
        'Product Designer &amp; Design Strategist. Specialized in B2B SaaS, scalable design systems, and AI-assisted workflows.'
    )
    html = html.replace(
        'Kochi, India &bull; <span class="live-local-time">IST • Active</span>',
        'Bangalore, Karnataka, India &bull; <span class="live-local-time">IST • Active</span>'
    )

    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    with open('aa/index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    print("Updated index.html and aa/index.html with 100% exact resume content!")

if __name__ == '__main__':
    apply_resume()
