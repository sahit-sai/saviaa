# Design Specification: Full-Bleed Luxury Banner Hero (Option 1)

**Date:** 2026-08-04  
**Goal:** Implement Option 1 — a bright, high-impact full-bleed luxury hero banner spanning 100% width with high-resolution lifestyle photography (`assets/saviaa_hero_editorial.png`), large elegant serif headline, dual gold & dark CTAs, and a 3-feature trust bar.

---

## 1. Hero Layout & Component Architecture

- **Background & Canvas**:
  - Full-width background image: `assets/saviaa_hero_editorial.png`.
  - Soft warm ivory vignette gradient overlay:
    ```css
    background: linear-gradient(
      180deg, 
      rgba(253, 251, 247, 0.82) 0%, 
      rgba(253, 251, 247, 0.42) 50%, 
      rgba(253, 251, 247, 0.95) 100%
    );
    ```

- **Centered Content**:
  - **Atelier Badge**: `HANDCRAFTED IN NEW DELHI & MUMBAI • MADE-TO-MEASURE`.
  - **Headline**:
    `SAVIAA BOUTIQUE`  
    *High Fashion Designer Blouses &amp; Royal Bridal Couture*
  - **Subtitle**: *"Hand-stitched Zardozi embroidery, pure Mulberry raw silks, and precision bespoke tailoring."*
  - **Dual CTAs**:
    - `"Shop Collection →"` (Gold `#C5A059` button)
    - `"Customize Your Blouse"` (Deep Charcoal `#1C1B1A` button)

- **Bottom 3-Feature Trust Bar**:
  - `✓ Made to Measure Precision Fit`
  - `✓ 100% Pure Mulberry Silk & Velvet`
  - `✓ Worldwide Express Delivery`

---

## 2. Responsive Adaptations

- On mobile (`<= 768px`):
  - Padding adjusts smoothly (`padding: 6rem 0 3.5rem`).
  - Buttons stack vertically (`100%` width).

---

## 3. File Updates

- Update `css/editorial.css`.
- Update `index.html` (Section 1).

---

## 4. Verification Plan

- Run `verify_all_routes.py`.
- Verify desktop and mobile rendering.
