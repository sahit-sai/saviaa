# Design Specification: Strategic Limited Use of Thin Serif Fonts

**Date:** 2026-08-04  
**Goal:** Apply the signature luxury thin serif font (`Italiana`, `font-weight: 300` / `400`) in *very limited, strategic places* (Hero Headline & Main Section Titles) while keeping all functional body text, product titles, buttons, prices, and forms crisp and highly readable (`font-weight: 400 - 700`).

---

## 1. Typography Hierarchy & Scope

### Limited Places for Thin Luxury Serif (`Italiana`, `font-weight: 300` / `400`):
1. **Hero Title (`.hero-title`)**: Large dramatic editorial serif for maximum brand impression.
2. **Main Section Headers (`.section-title`, `section h2`)**: Elegant high-fashion section titles.
3. **Editorial Quotes (`.editorial-quote`)**: Magazine quote callouts.

### Functional UI & Content (`Montserrat` / `Playfair`, `font-weight: 400` - `700`):
1. **Body Text (`p`, `span`)**: `font-weight: 400` (Regular) for easy reading.
2. **Subheadings (`.subheading`)**: `font-weight: 700` (Bold) uppercase tracking.
3. **Product Card Titles (`.product-card-title`)**: `font-weight: 500` (Medium).
4. **Product Card Prices (`.product-card-price`)**: `font-weight: 700` (Bold).
5. **Buttons (`.btn-primary`, `.btn-gold`, `.btn-secondary`)**: `font-weight: 600` (SemiBold).
6. **Navigation Links (`.nav-link`)**: `font-weight: 600` (SemiBold).
7. **Form Labels & Inputs**: `font-weight: 600` & `400`.

---

## 2. File Updates

- Update `css/main.css`, `css/editorial.css`, and `css/components.css`.

---

## 3. Verification Plan

- Run `verify_all_routes.py`.
- Verify the luxury visual balance.
