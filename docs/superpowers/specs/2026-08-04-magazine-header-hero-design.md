# Design Specification: Minimalist Magazine Header Hero Layout (Style 3)

**Date:** 2026-08-04  
**Goal:** Implement a bright, high-contrast Minimalist Magazine Header hero section featuring a top editorial title banner, dual CTAs, and a 3-column vertical portrait card showcase for Bridal, Made-to-Measure, and Festive collections.

---

## 1. Hero Layout Structure & Components

- **Background**: Warm Ivory (`#FDFBF7`) with clean whitespace and gold hairline accents.
- **Top Editorial Header Bar**:
  - `ISSUE 01 / IX • NEW DELHI & MUMBAI ATELIERS • MADE-TO-MEASURE`.

- **Main Banner Title & Subtitle**:
  - `SAVIAA &mdash; COUTURE &amp; DESIGNER BLOUSES`.
  - Subtitle: *"The intersection of traditional Indian Zardozi craftsmanship and contemporary luxury silhouette tailoring."*
  - Dual CTAs: `"Shop Collection →"` (Gold button) & `"Customize Your Blouse"` (Secondary outline button).

- **3 Vertical Portrait Cards Showcase Grid**:
  - **Card 1**: `Royal Bridal Couture` (`assets/saviaa_bridal_trousseau.png`) with badge `Bridal Vault`.
  - **Card 2**: `Made-to-Measure Studio` (`assets/saviaa_blouse_collection.png`) with badge `Bespoke Studio`.
  - **Card 3**: `Festive Silk Edit` (`assets/saviaa_hero_editorial.png`) with badge `Festive Pret`.
  - Hover effect: Card floats upward (`translateY(-8px)`) with gold hairline border illumination.

---

## 2. Responsive Adaptations

- On mobile (`<= 768px`):
  - The 3 portrait cards convert into a horizontal touch swipe slider (`scroll-snap-type: x mandatory`).
  - Buttons stack vertically (`100%` width).

---

## 3. File Updates

- Update `css/editorial.css`.
- Update `index.html` (Section 1).

---

## 4. Verification Plan

- Run `verify_all_routes.py`.
- Verify desktop 3-card layout and mobile swipe slider behavior.
