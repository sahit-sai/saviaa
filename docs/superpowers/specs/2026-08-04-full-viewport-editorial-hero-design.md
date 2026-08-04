# Design Specification: Full-Viewport Immersive Editorial Hero (Option A)

**Date:** 2026-08-04  
**Goal:** Transform the Hero Section on `index.html` into a full 100vh viewport immersive editorial experience with dark luxury vignette overlay, gold hairline accents, centered Italian thin serif headline, dual glassmorphic CTAs, and animated scroll discovery indicators.

---

## 1. Hero Layout & Visual System

- **Viewport Height**: `min-height: 100vh` (Full viewport landing experience).
- **Background Layer**:
  - `assets/saviaa_hero_editorial.png` with background cover position.
  - Multi-stop luxury vignette gradient overlay:
    ```css
    background: linear-gradient(
      180deg, 
      rgba(28, 27, 26, 0.72) 0%, 
      rgba(28, 27, 26, 0.48) 40%, 
      rgba(28, 27, 26, 0.88) 100%
    );
    ```
  - Gold hairline accent box around the interior viewport (`inset: 2rem`, `border: 1px solid rgba(197, 160, 89, 0.35)`).

- **Centered Editorial Typography**:
  - **Issue Badge**: `ISSUE 01 / IX • NEW DELHI & MUMBAI ATELIERS`.
  - **Main Headline (`h1.hero-title-fullscreen`)**:
    - Font: `var(--font-serif-thin)` (`Italiana`, `300` weight).
    - Text: `Handcrafted <em>Zardozi</em> Blouses &amp; Bridal Couture`.
    - Color: `#FDFBF7` (Ivory).
  - **Subtitle**: Subdued sand text (`#E8DFD1`) highlighting custom tailoring and pure Mulberry silk.

- **Dual Glassmorphic Action Buttons**:
  - Primary CTA: `"Shop Collection →"` (Gold button with luxury hover transform).
  - Secondary CTA: `"Customize Your Blouse"` (Glassmorphic blur backdrop `rgba(253, 251, 247, 0.12)` with `1px solid rgba(197, 160, 89, 0.5)` border and white text).

- **Bottom Scroll Indicator & Craft Badges**:
  - Animated `SCROLL TO EXPLORE ↓` indicator.
  - Craft trust pills (`100% Pure Mulberry Silk`, `8-Stage Made-to-Measure Fit`, `Worldwide Express Delivery`).

---

## 2. Responsive Adaptations

- On mobile (`<= 768px`):
  - Gold hairline frame scales to `inset: 1rem`.
  - Headline font size clamps smoothly (`clamp(2.5rem, 8vw, 5rem)`).
  - Buttons stack vertically (`100%` width).

---

## 3. File Updates

- Update `css/editorial.css`.
- Update `index.html` (Section 1).

---

## 4. Verification Plan

- Run `verify_all_routes.py`.
- Verify full-screen rendering and responsive behavior.
