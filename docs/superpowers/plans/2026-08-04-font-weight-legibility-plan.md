# Implementation Plan - Font Weight & Legibility Optimization

## Task 1: Update Main CSS (`css/main.css`)
- Update `body` `font-weight: 400;`
- Update `h1`, `h2`, `h3`, `h4` `font-weight: 500;` / `600;`
- Update `--font-serif: 'Playfair Display', 'Italiana', Georgia, serif;`

## Task 2: Update Component CSS (`css/components.css`)
- Update `.nav-link` `font-weight: 600;`
- Update `.btn-primary`, `.btn-gold`, `.btn-secondary` `font-weight: 600;`
- Update `.product-card-title` `font-weight: 500;`
- Update `.product-card-price` `font-weight: 700;`

## Task 3: Update Editorial CSS & HTML (`css/editorial.css` & `index.html`)
- Remove `font-weight: 300` inline overrides on headings across `index.html` and other pages.

## Task 4: Route & Render Verification
- Run `python3 verify_all_routes.py`.
