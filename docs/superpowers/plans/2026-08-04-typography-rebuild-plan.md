# Implementation Plan - SAVIAA Boutique Typography & Design Rebuild

This plan outlines the systematic update of typography, layout spacing, and visual styling across all 9 pages of **SAVIAA Boutique**.

## Task 1: Update CSS Design Tokens (`css/main.css`)
- Import Google Fonts: `Italiana`, `Playfair Display`, and `Montserrat`.
- Define `--font-serif: 'Italiana', 'Playfair Display', Georgia, serif;`
- Define `--font-sans: 'Montserrat', -apple-system, sans-serif;`
- Update letter spacing and line heights for editorial typography.

## Task 2: Refine Component Typography (`css/components.css` & `css/editorial.css`)
- Update `.brand-logo`, `.nav-link`, `.btn-primary`, `.btn-gold`, `.subheading`, and card headings with new letter spacing and font stacks.
- Enhance quote typography, hero text scaling, and section breathing room.

## Task 3: Apply & Verify HTML Pages
- Verify all 9 HTML pages (`index.html`, `shop.html`, `custom.html`, `bridal.html`, `about.html`, `contact.html`, `product.html`, `cart.html`, `wishlist.html`) include the updated stylesheet links.

## Task 4: Route & Render Verification
- Run `python3 verify_all_routes.py` to confirm zero missing assets or broken routes.
