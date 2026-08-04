# Design Specification: Transparent Editorial Campaign Hero

**Date:** 2026-08-04  
**Goal:** Implement a 100vh full-screen, edge-to-edge luxury fashion campaign hero with transparent floating top navigation, left-third model framing, right-side minimalist thin serif text, and zero distracting cards or dark block overlays.

---

## 1. Hero Layout & Architecture

- **Viewport & Background**: `min-height: 100vh`, `width: 100vw`. Full-screen edge-to-edge background photograph (`assets/saviaa_hero_editorial.png` with `object-position: left center`).
- **Transparent Floating Navigation Bar**:
  - `position: absolute; top: 0; left: 0; width: 100%; z-index: 100; background: transparent; padding: 2rem 0;`.
  - **Top-Left Logo**: `SAVIAA BOUTIQUE` in `Italiana` 300 thin serif (`color: #FFFFFF; letter-spacing: 0.28em;`).
  - **Horizontal Navigation Row (White Text)**:
    - `Collection`
    - `Categories`
    - `Shop`
    - `Designer Collection`
    - `About the Brand`
    - `Visit Store`
    - `Book Appointment`
    - `Contact`
  - **Top-Right Icons (White)**: Search, Account, Wishlist (`♥`), Shopping Bag.

- **Asymmetric Editorial Composition**:
  - **Left 30-40%**: Model framing in warm natural lighting.
  - **Right 60-70%**: Clean negative space.

- **Right Minimalist Text Block**:
  - **Category Label**: `ROYAL BRIDAL COUTURE &bull; SPRING / SUMMER '26` (`color: rgba(253, 251, 247, 0.85); letter-spacing: 0.35em; font-size: 0.7rem; font-weight: 600;`).
  - **Large Refined Title**: `Handcrafted Zardozi Blouses` in `var(--font-serif-thin)` (`color: #FFFFFF; font-size: clamp(3rem, 6.5vw, 6rem); font-weight: 300; line-height: 1.05;`).
  - **Minimalist CTA**: Thin outlined white/gold button or text link (`padding: 0.9rem 2.25rem; border: 1px solid rgba(253, 251, 247, 0.6); color: #FFFFFF; font-size: 0.72rem; letter-spacing: 0.25em; text-transform: uppercase;`).
  - **No filled buttons, no dark cards, no background boxes**.

---

## 2. File Updates

- Update `index.html` (Hero Section & Header).
- Update `css/components.css` (Transparent header modifier `.header-transparent`).
- Update `css/editorial.css` (Campaign hero `.hero-campaign`).

---

## 3. Verification Plan

- Run `verify_all_routes.py`.
- Verify full-screen transparent header, right-side minimal text, and responsive behavior.
