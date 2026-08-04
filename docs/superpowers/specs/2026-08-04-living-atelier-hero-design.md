# Design Specification: The Living Atelier Interactive Hero

**Date:** 2026-08-04  
**Goal:** Create an award-winning, highly creative, multi-layered interactive hero section ("The Living Atelier Spread") combining asymmetric layered photography, live fabric swatch triggers, staggered luxury serif typography, and instant shopping CTAs.

---

## 1. Hero Layout & Component Architecture

- **Background & Canvas**:
  - Warm Ivory (`#FDFBF7`) canvas with a subtle floating gold grid hairline watermark.
  - Floating issue emblem: `ATELIER N° 01 &bull; NEW DELHI &amp; MUMBAI &bull; EST. 2026`.

- **Asymmetric Overlapping Gallery Stack (Right Column)**:
  - **Primary Model Frame**: `assets/saviaa_hero_editorial.png` with thin gold frame (`border: 1px solid var(--accent-gold)`).
  - **Overlapping Craft Card (Top Right)**: `assets/saviaa_artisan_craft.png` with floating glassmorphic badge `"Hand-Stitched Zardozi Embroidery"`.
  - **Overlapping Swatch Card (Bottom Left)**: `assets/saviaa_fabric_textures.png` with floating badge `"100% Pure Mulberry Silk"`.

- **Left Editorial & Interactive Column**:
  - **Staggered Serif Headline**:
    ```html
    <h1 class="hero-creative-title">
      <span class="hero-word-saviaa">SAVIAA</span>
      <span class="hero-word-sub">The House of Handcrafted <em>Zardozi</em> Blouses</span>
    </h1>
    ```
  - **Supporting Editorial Copy**: Highlighting made-to-measure tailoring and royal bridal trousseaus.
  - **Dual CTAs**: `"Explore Bestsellers →"` (Gold Button) & `"Start Customizing"` (Outlined Button).
  - **Interactive Fabric Swatch Bar**:
    - Live swatch pills (Mulberry Silk, Micro Velvet, Chanderi Tissue) that update the hero preview cards dynamically on click.

---

## 2. Responsive Adaptation

- On mobile (`<= 768px`):
  - Stacked vertical layout: Title banner & interactive fabric pills on top, layered photo stack below.

---

## 3. File Updates

- Update `css/editorial.css`.
- Update `index.html` (Section 1).
- Update `js/app.js` (Hero fabric swatch switcher).

---

## 4. Verification Plan

- Run `verify_all_routes.py`.
- Verify interactive swatch switching and layout integrity.
