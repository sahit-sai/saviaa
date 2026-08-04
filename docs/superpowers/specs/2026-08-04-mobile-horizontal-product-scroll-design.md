# Design Specification: Mobile Horizontal Product Scroll

**Date:** 2026-08-04  
**Goal:** Enable a smooth, native touch horizontal scroll slider (`scroll-snap-type: x mandatory`) for the **Featured Designer Blouses** and product grid sections on mobile viewports (`@media (max-width: 768px)`).

---

## 1. CSS & Layout Behavior

On screens `<= 768px`:
- `#featured-products-grid` & `#shop-products-grid` transition from multi-row vertical stacking to a touch-friendly horizontal swipe track.
- `scroll-snap-type: x mandatory` ensures product cards snap neatly into focus.
- Each card takes up `80vw` to `85vw` width, leaving a peek preview of the next card to encourage swipe discovery.
- Smooth touch scrolling (`-webkit-overflow-scrolling: touch`).
- Hide ugly default scrollbars while keeping smooth touch panning.

---

## 2. File Updates

- Update `css/components.css` with mobile horizontal scroll rules for product grids under `@media (max-width: 768px)`.

---

## 3. Verification Plan

- Run `verify_all_routes.py`.
- Verify card rendering and touch snap properties on mobile viewport.
