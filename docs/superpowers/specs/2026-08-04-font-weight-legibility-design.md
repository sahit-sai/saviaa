# Design Specification: Font Weight & Legibility Optimization

**Date:** 2026-08-04  
**Goal:** Increase font weights across body copy, headings, product cards, buttons, and navigation links to ensure crisp, highly legible typography while reserving thin weights strictly for decorative subheadings.

---

## 1. Typography Weight Updates

- **Body Copy (`body`, `p`)**:
  - `font-weight`: Update from `300` (light) to `400` (regular) / `500` (medium).
  - Ensures clean contrast, solid character definition, and high readability across all screen sizes.

- **Headings (`h1`, `h2`, `h3`, `h4`)**:
  - `font-weight`: Update from `300` to `500` / `600` (Playfair Display / Cormorant Garamond / Montserrat Medium & SemiBold).
  - Retains editorial luxury while adding strong visual structure.

- **Buttons & Interactive Controls (`.btn-primary`, `.btn-gold`, `.btn-secondary`, `.nav-link`)**:
  - `font-weight`: Update from `500` to `600` (SemiBold) with `letter-spacing: 0.18em`.

- **Product Card Titles & Prices (`.product-card-title`, `.product-card-price`)**:
  - `font-weight`: `500` (Medium) / `600` (SemiBold) for crisp, clear visibility.

- **Selective Thin Use**:
  - `font-weight: 300` / light style will be reserved *only* for decorative quotes (`.editorial-quote`) or secondary floating badge tags.

---

## 2. File Updates

- Update `css/main.css`, `css/components.css`, `css/editorial.css`, and inline header styles across HTML pages.

---

## 3. Verification Plan

- Run `verify_all_routes.py`.
- Verify clear font legibility and solid contrast.
