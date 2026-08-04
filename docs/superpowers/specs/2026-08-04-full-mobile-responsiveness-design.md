# Design Specification: SAVIAA Full Mobile & Tablet Responsiveness

**Date:** 2026-08-04  
**Goal:** Enhance and optimize all CSS stylesheets, layout grids, mobile navigation drawers, touch targets, and typography clamps across 4 device breakpoints:
- **Large Desktop:** > 1200px
- **Desktop / Laptop:** 992px - 1199px
- **Tablet Portrait:** 768px - 991px
- **Mobile Devices:** 320px - 767px

---

## 1. Breakpoint Breakdown & CSS Rules

### Desktop (1200px +)
- Multi-column grids (`grid-4`, `grid-3`, `grid-2`) render with full gap sizes (`var(--space-md)`).

### Tablet (768px - 991px)
- `grid-4` transitions to 2 columns (`repeat(2, 1fr)`).
- `grid-3` transitions to 2 columns (`repeat(2, 1fr)`).
- Header navigation items shrink spacing and maintain readability.
- Drawers take up `80vw`.

### Mobile (320px - 767px)
- Mobile hamburger menu toggle (`#mobile-nav-toggle`) displays automatically.
- Navigation menu converts to full-width slide-down drawer with large tap targets.
- All multi-column grids (`grid-4`, `grid-3`, `grid-2`, `.magazine-spread`, `.lookbook-grid`) collapse into single-column vertical cards.
- Hero typography clamps scale down safely: `h1` at `2.25rem`, `h2` at `1.85rem`.
- Buttons and touch targets scale to minimum `44px` height for seamless mobile touch UX.
- Slide-out drawers (`cart-drawer`, `wishlist-drawer`) take up `100%` viewport width.
- Customizer 3-step timeline indicators adapt to compact horizontal pills or numbered dots.

---

## 2. File Updates

1. `css/main.css`: Comprehensive responsive grid classes, container widths, and clamp font sizes.
2. `css/components.css`: Responsive mobile nav drawer, drawer width adaptors, card tap targets, size pill wraps.
3. `css/editorial.css` & `css/editorial-house.css`: Responsive magazine spreads, timeline item collapses, lookbook grids.

---

## 3. Verification Plan

- Run `verify_all_routes.py` to confirm zero CSS syntax or route errors.
- Test responsive viewports at 1440px, 1024px, 768px, and 375px.
