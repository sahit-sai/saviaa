# Design Specification: All Sections Mobile Horizontal Scroll Slider

**Date:** 2026-08-04  
**Goal:** Enable native touch horizontal swipe sliders (`scroll-snap-type: x mandatory`) on mobile viewports (`@media (max-width: 768px)`) for ALL multi-card grid sections:
- **Featured Designer Blouses**
- **SAVIAA Designer Collections**
- **Shop By Category Tiles**
- **Why SAVIAA Brand Pillars**
- **Customer Love Testimonial Cards**
- **Atelier Fitting Suite Cards**

---

## 1. CSS & Layout Behavior

On mobile screens `<= 768px`:
- All `.grid-4`, `.grid-3`, and `.atelier-grid` containers convert to horizontal touch swipe tracks.
- `scroll-snap-type: x mandatory` ensures cards snap cleanly into focus.
- Child cards take up `82vw` width with `1.25rem` gap, giving a peek preview of the next section item.
- Subtle gold scrollbar indicator (`scrollbar-color: var(--accent-gold) transparent`).

---

## 2. File Updates

- Update `css/main.css` and `css/components.css` under `@media (max-width: 768px)`.

---

## 3. Verification Plan

- Run `verify_all_routes.py`.
