# Design Specification: Mobile Layout Alignment & Padding Fixes

**Date:** 2026-08-04  
**Goal:** Perfect mobile alignment, typography margins, section header balance, edge-to-edge scroll padding, and button alignment across all viewports (`@media (max-width: 768px)`).

---

## 1. Key Mobile Alignment Corrections

### A. Section Header & Flex-Between Alignment
- On mobile (`<= 768px`), `flex-between` inside section headers (e.g., Title + "View All" link) will maintain a clean vertical flex stack (`flex-direction: column; align-items: flex-start; gap: 0.75rem;`).
- Section subheadings (`.subheading`) and titles (`h2`) will have consistent left margin alignment with body copy.

### B. Horizontal Scroll Slider Edge-to-Edge Bleed
- Mobile horizontal scroll tracks (`.grid-4`, `.grid-3`, `.atelier-grid`) will use container bleed padding:
  ```css
  margin-left: calc(-50vw + 50%);
  margin-right: calc(-50vw + 50%);
  padding-left: 5vw;
  padding-right: 5vw;
  ```
- This allows cards to scroll edge-to-edge seamlessly across the mobile screen while starting aligned with the 5% container margin.

### C. Hero Content & Button Stacks
- `.hero-content`: Balanced padding, centered text alignment, full-width mobile button stack (`width: 100%`) with consistent vertical gap.

### D. Product Cards & Form Controls
- Product cards: Full vertical content alignment, size pills wrapping without overflow, balanced price and `Add To Bag` button alignment.
- Form inputs, selects, and textareas: 100% width, consistent padding (`0.85rem 1rem`), and no horizontal overflow.

---

## 2. File Updates

- Update `css/main.css`, `css/components.css`, and `css/editorial.css`.

---

## 3. Verification Plan

- Run `verify_all_routes.py`.
- Verify page alignment across mobile viewports (375px - 430px).
