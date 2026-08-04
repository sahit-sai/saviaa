# Design Specification: High-Fashion Double-Spread Editorial Hero

**Date:** 2026-08-04  
**Goal:** Implement a high-fashion 50/50 double-spread editorial hero layout inspired by Vogue India and luxury couture ateliers (Sabyasachi, Anita Dongre, Jacquemus).

---

## 1. Hero Layout & Structure

- **Viewport & Background**: `min-height: 88vh` on warm ivory canvas (`#FDFBF7`).
- **Left 50% Editorial Column**:
  - **Issue Badge**: `ISSUE 01 / IX • NEW DELHI & MUMBAI ATELIERS`.
  - **Staggered Thin Serif Title**:
    ```html
    <h1 class="hero-split-title">
      Handcrafted <em>Zardozi</em> Blouses &amp; Bridal Couture
    </h1>
    ```
  - **Supporting Editorial Manifesto**: Highlighting Mulberry raw silk, custom Made-to-Measure stitching, and handloom Zardozi heritage.
  - **Dual CTAs**:
    - Primary: `"Shop Collection →"` (Rich Gold `#C5A059` Button).
    - Secondary: `"Customize Your Blouse"` (Deep Charcoal `#1C1B1A` Button).
  - **3-Pill Trust Bar**:
    - `✓ Made to Measure Precision Fit`
    - `✓ 100% Pure Mulberry Silk`
    - `✓ Worldwide Anti-Tarnish Delivery`

- **Right 50% High-Fashion Photography Column**:
  - Full-height portrait photo container (`aspect-ratio: 4/5` or `min-height: 100%`).
  - Image: `assets/saviaa_hero_editorial.png` with subtle zoom on hover.
  - Floating glassmorphic tag: `"Spring / Summer '26 Trousseau Vault"`.

---

## 2. Responsive Adaptations

- On mobile (`<= 768px`):
  - Stacks vertically: Left editorial column on top, full portrait photo below.
  - Full-width touch buttons.

---

## 3. File Updates

- Update `css/editorial.css`.
- Update `index.html` (Section 1).

---

## 4. Verification Plan

- Run `verify_all_routes.py`.
- Verify desktop 50/50 split and mobile vertical stack rendering.
