# Design Specification: SAVIAA Cinematic Luxury Hero Redesign

**Date:** 2026-08-04  
**Goal:** Redesign the Hero section into a high-fashion, editorial split layout balancing visual storytelling, craft metrics, and immediate shopping CTAs.

---

## 1. Hero Layout Structure & Components

- **Layout Architecture**: 2-Column Asymmetric Editorial Split Layout (Left: Brand Narrative & CTAs, Right: Portrait Photography & Floating Craft Badges).
- **Left Narrative Column**:
  - **Issue Counter & Atelier Tag**: `01 / IX` &bull; `NEW DELHI & MUMBAI ATELIERS`.
  - **Signature Thin Serif Title**: Staggered typography:
    ```html
    <h1 class="hero-title">
      Handcrafted <em>Zardozi</em> Blouses &amp; Bridal Couture
    </h1>
    ```
  - **Supporting Editorial Copy**: Highlighting pure raw silk, custom Made-to-Measure stitching, and handloom heritage.
  - **Dual Action CTAs**: `"Explore Collection"` & `"Customize Your Blouse"`.
  - **Craft Metric Trust Pills**:
    - `100% Pure Mulberry Silk`
    - `8-Stage Bespoke Fit`
    - `Global Anti-Tarnish Delivery`

- **Right Photography Column**:
  - **Framed High-Fashion Editorial Image**: `assets/saviaa_hero_editorial.png` with gold hairline frame.
  - **Floating Badge**: `"Spring / Summer '26 Trousseau Vault"`.
  - **Craft Detail Micro Card**: `"Hand-bullion Zardosi Embroidery & Cutwork"`.

---

## 2. Responsive Adaptations

- On mobile (`<= 768px`):
  - Stacking vertical layout: Narrative content on top, high-definition portrait below.
  - Full-width CTAs with generous touch spacing (`min-height: 48px`).

---

## 3. File Updates

- Update `index.html` (Hero section).
- Update `css/editorial.css`.

---

## 4. Verification Plan

- Run `verify_all_routes.py`.
- Verify responsive layout across desktop and mobile.
