import os
import re

base_dir = "/Users/sahit/.gemini/antigravity-ide/scratch/saviaa"
html_files = [f for f in os.listdir(base_dir) if f.endswith(".html")]

print(f"Checking {len(html_files)} HTML pages in workspace...")

errors = []

for html in html_files:
    filepath = os.path.join(base_dir, html)
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    # Check CSS links
    css_matches = re.findall(r'href=["\'](css/[^"\']+)["\']', content)
    for css in css_matches:
        if not os.path.exists(os.path.join(base_dir, css)):
            errors.append(f"[{html}] Missing CSS: {css}")

    # Check JS links
    js_matches = re.findall(r'src=["\'](js/[^"\']+)["\']', content)
    for js in js_matches:
        if not os.path.exists(os.path.join(base_dir, js)):
            errors.append(f"[{html}] Missing JS: {js}")

    # Check Image links
    img_matches = re.findall(r'src=["\'](assets/[^"\']+)["\']', content)
    for img in img_matches:
        if not os.path.exists(os.path.join(base_dir, img)):
            errors.append(f"[{html}] Missing Image: {img}")

    # Check Page href links
    page_matches = re.findall(r'href=["\']([a-zA-Z0-9_-]+\.html[^"\']*)["\']', content)
    for page in page_matches:
        clean_page = page.split("?")[0].split("#")[0]
        if clean_page and not os.path.exists(os.path.join(base_dir, clean_page)):
            errors.append(f"[{html}] Broken Page Link: {page}")

if errors:
    print(f"FAILED: Found {len(errors)} route errors:")
    for err in errors:
        print("  -", err)
    exit(1)
else:
    print(f"SUCCESS: All {len(html_files)} HTML pages, stylesheets, scripts, images, and page links verified cleanly!")
