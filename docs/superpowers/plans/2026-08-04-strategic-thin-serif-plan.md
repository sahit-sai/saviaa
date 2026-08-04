# Implementation Plan - Strategic Limited Use of Thin Serif Fonts

## Task 1: Update Main CSS (`css/main.css`)
- Assign `--font-serif-thin: 'Italiana', Georgia, serif;` for Hero headlines and main section titles (`.hero-title`, `h1`, `h2.section-title`).
- Set `h1` and `h2` to `font-weight: 300; font-family: var(--font-serif-thin);` for that high-fashion magazine statement.
- Keep `h3`, `h4`, `p`, `.product-card-title`, `.btn-primary`, etc., in solid readable weights (`400`, `500`, `600`, `700`).

## Task 2: Route & Syntax Verification
- Run `python3 verify_all_routes.py`.
