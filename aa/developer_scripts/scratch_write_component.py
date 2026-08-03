import os

metadata = """<!--
================================================================================
COMPONENT METADATA & CONFIGURATION (YAML Format)
================================================================================
name: Plan Design Section
description: Interactive timeline showing the product design and development process.
category: Process
version: 1.0.0

variables:
  - id: section_id
    label: Section ID
    type: text
    default: "plan-design"
  - id: section_class
    label: Section Class
    type: text
    default: ""
  - id: heading_text_part1
    label: Heading Part 1
    type: text
    default: "Plan → Design →"
  - id: heading_text_part2
    label: Heading Part 2 (Highlighted)
    type: text
    default: "Build → Launch."
  - id: step1_title
    label: Step 1 Title
    type: text
    default: "Discovery & Strategy"
  - id: step1_details
    label: Step 1 Details
    type: textarea
    default: "We start by understanding your goals, target audience, and project scope to create a clear Concept and roadmap."
  - id: step2_title
    label: Step 2 Title
    type: text
    default: "AI-Powered Design"
  - id: step2_details
    label: Step 2 Details
    type: textarea
    default: "Using AI tools and creative expertise, we craft modern UI/UX designs that are user-friendly and conversion-focused."
  - id: step3_title
    label: Step 3 Title
    type: text
    default: "No-Code / Development"
  - id: step3_details
    label: Step 3 Details
    type: textarea
    default: "We build fast, scalable websites and apps using platforms like Webflow no-code tools and also code."
  - id: step4_title
    label: Step 4 Title
    type: text
    default: "Launch & Support"
  - id: step4_details
    label: Step 4 Details
    type: textarea
    default: "Your product goes live quickly, with ongoing support and optimization to ensure long-term success."

dependencies:
  css: []
  js:
    - "https://d3e54v103j8qbb.cloudfront.net/js/jquery-3.5.1.min.dc5e7f18c8.js?site=69bd734798c067ce7bccf62f"
    - "https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/js/webflow.schunk.f2efb3c5440a81cf.js"
    - "https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/js/webflow.schunk.fc65179938bbaeb0.js"
    - "https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/js/webflow.schunk.61b534daaaeddbc7.js"
    - "https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/js/webflow.schunk.9dfb96661114d3db.js"
    - "https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/js/webflow.373f62e2.9c9cd1e89c6f6d58.js"
================================================================================
-->
"""

markup = """
<section id="{{section_id}}" class="section plan-design {{section_class}}" style="background-color: #23252a !important;">
 <div class="inner-section">
  <div class="section-borderbox plan-design">
   <div class="plan-design-cercle-main-vh" data-w-id="8874e163-bcaf-af28-22e6-ee878ab7bb73">
    <div class="plan-design-cercle-main-box">
     <div class="plan-design-border-box">
      <div class="w-layout-blockcontainer container w-container">
       <div class="plan-design-title-box">
        <h2 class="plan-design-title" data-w-id="8874e163-bcaf-af28-22e6-ee878ab7bb78" style="opacity:0">
         {{heading_text_part1}}
         <span class="span-title">
          {{heading_text_part2}}
         </span>
        </h2>
       </div>
      </div>
      <div class="shape lb">
      </div>
      <div class="shape rb">
      </div>
      <div class="step-text-box">
       <div class="step-text">
        Step
       </div>
      </div>
     </div>
     <div class="plan-design-main-wrap">
      <div class="plan-design-wrap">
       <div class="plan-design-single-flex">
        <div class="plan-design-single-inner-card one" id="w-node-_8874e163-bcaf-af28-22e6-ee878ab7bb84-7bccf60f">
         <div class="border-shape">
         </div>
         <div class="plan-design-title-inner">
          <h3 class="plan-title">
           {{step1_title}}
          </h3>
          <p class="plan-details">
           {{step1_details}}
          </p>
         </div>
        </div>
        <div class="plan-design-single-inner-card two">
         <div class="border-shape">
         </div>
         <div class="plan-design-title-inner">
          <h3 class="plan-title">
           {{step2_title}}
          </h3>
          <p class="plan-details">
           {{step2_details}}
          </p>
         </div>
        </div>
        <div class="plan-design-single-inner-card three">
         <div class="border-shape">
         </div>
         <div class="plan-design-title-inner">
          <h2 class="plan-title">
           {{step3_title}}
          </h2>
          <p class="plan-details">
           {{step3_details}}
          </p>
         </div>
        </div>
        <div class="plan-design-single-inner-card four">
         <div class="border-shape">
         </div>
         <div class="plan-design-title-inner">
          <h3 class="plan-title">
           {{step4_title}}
          </h3>
          <p class="plan-details">
           {{step4_details}}
          </p>
         </div>
        </div>
       </div>
      </div>
      <div class="plan-design-cercle-box">
       <div class="border-shape-number-box one">
        <div class="plan-design-single-number-box">
         <div class="plan-design-single-number">
          01
         </div>
        </div>
        <img alt="Plus Icon" class="image" loading="lazy" src="https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/69bd734798c067ce7bccf662_Pl.svg"/>
       </div>
       <div class="border-shape-number-box two">
        <div class="plan-design-single-number-box">
         <div class="plan-design-single-number">
          02
         </div>
        </div>
        <img alt="Plus Icon" class="image" loading="lazy" src="https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/69bd734798c067ce7bccf662_Pl.svg"/>
       </div>
       <div class="border-shape-number-box three">
        <div class="plan-design-single-number-box">
         <div class="plan-design-single-number">
          03
         </div>
        </div>
        <img alt="Plus Icon" class="image" loading="lazy" src="https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/69bd734798c067ce7bccf662_Pl.svg"/>
       </div>
       <div class="border-shape-number-box four">
        <div class="plan-design-single-number-box">
         <div class="plan-design-single-number">
          04
         </div>
        </div>
        <img alt="Plus Icon" class="image" loading="lazy" src="https://cdn.prod.website-files.com/69bd734798c067ce7bccf62f/69bd734798c067ce7bccf662_Pl.svg"/>
       </div>
      </div>
     </div>
     <div class="plan-design-shape">
     </div>
    </div>
   </div>
  </div>
 </div>
</section>
"""

with open("scratch_plan_design_scoped_correct.css", "r", encoding="utf-8") as f:
    scoped_css = f.read()

# Let's wrap scoped_css inside a <style> tag
styles_block = f"""
<style>
/* Scoped styles using the section ID prefix */
#{{{{section_id}}}} {{
  --_colors---page-background: #f8f7eb;
  --_colors---primary-color: #0f1013;
  --_colors---border-color: #d5d1b399;
  --_colors---button-color: #23252a;
  --_colors---white-color: white;
  --_colors---paragraph-color-opasity60: #fff9;
  --_colors---accent-color: #a29c5d;
  --_typography---font-family--primary-font: "Bdogrotesk Vf Bf 648 A 657078401", Arial, sans-serif;
  --_typography---font-family--seckencry-font: "Librecasloncondensed Wght", Arial, sans-serif;
  --_typography---font-family--undefined-font: Satoshi, Arial, sans-serif;
  --_typography---weights--light: 300;
  --_typography---weights--regular: 400;
  --_typography---weights--medium: 500;
  --_typography---weights--semi-bold: 600;
  --_typography---weights--bold: 700;
  --_typography---title-size--h2: 80px;
  --_typography---title-size--h5: 34px;
  --_typography---title-size--lebel-text-undefined: 14px;
  --_typography---paragraph-size--paragraph-large: 20px;
  --_typography---paragraph-size--paragraph-big: 18px;
  --_typography---paragraph-size--body-text-one: 16px;
  --_typography---paragraph-size--body-text-two: 14px;
  --_typography---line-height--line-height-large: 120%;
  --_typography---line-height--line-height-medium: 114%;
  --_typography---line-height--line-height-regular: 100%;
  --_typography---line-height--line-height-small: 110%;
  --_typography---line-height--line-height-xlarge: 130%;
  --_typography---line-height--line-height-xxlarge: 140%;
  --_typography---line-height--line-height-xxxlarge: 150%;
  --_typography---letter-spacing--h2-letter-spacing: -4.8px;
  --_typography---letter-spacing--h5-letter-spacing: -1.7px;
  --_typography---letter-spacing--h6-letter-spacing: -.84px;
  --_typography---letter-spacing--label: .56px;
  --_typography---letter-spacing--paragraph-ragular: -.32px;
  --_typography---letter-spacing--paragraph-small: -.36px;
  --_typography---letter-spacing--paragraph-medium: -.72px;
  --_typography---letter-spacing--h1-letter-spacing: -8.4px;
  --_typography---letter-spacing--paragraph-small-plus: -.72px;
  
  --section-gap-large: 180px;
  --section-gap-medium: 160px;
  --section-gap-small: 120px;
  --section-gap-ragular: 100px;
  --section-zero: 0px;
  --radius--border-radius-tiny: 10px;
  --radius--border-radius-medium-rare: 20px;
  --radius--border-radius-small: 15px;
  --radius--border-radius-regular: 24px;
  --radius--border-radius-medium: 18px;
  --radius--border-radius-small-plus: 16px;
  --radius--border-radius-xsmall: 14px;
  --radius--border-radius-xxsmall: 12px;
  
  /* Redesign overrides */
  background-color: #23252a !important;
}}

{scoped_css}
</style>
"""

# Script block can be empty or print component load
script_block = """
<script>
  (function() {
    document.addEventListener("DOMContentLoaded", function() {
      console.log("Component loaded: Plan Design Section (ID: {{section_id}})");
    });
  })();
</script>
"""

full_component = metadata + markup + styles_block + script_block

# Write to file
target_path = r"d:\Product Designer Portfolio\components\plan-design-section.html"
with open(target_path, "w", encoding="utf-8") as f:
    f.write(full_component)

print(f"Component file plan-design-section.html successfully written to: {target_path}")
