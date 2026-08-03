# Let's merge CSS files
with open("global_styles.css", "r", encoding="utf-8") as f:
    globals_css = f.read()

with open("extracted_styles.css", "r", encoding="utf-8") as f:
    extracted_css = f.read()

# Let's add standard box-sizing reset at the top if not present
reset = """
* {
  box-sizing: border-box;
}
html, body {
  margin: 0;
  padding: 0;
  background-color: #f8f7eb;
}
"""

full_css = reset + "\n\n/* GLOBAL STYLES & RESETS */\n" + globals_css + "\n\n/* SECTION SPECIFIC STYLES */\n" + extracted_css

with open("styles.css", "w", encoding="utf-8") as f:
    f.write(full_css)

print("Saved merged styles.css")
