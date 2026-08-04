# Design Specification: Thin Luxury Brand Logo Styling

**Date:** 2026-08-04  
**Goal:** Apply the signature luxury thin serif font (`Italiana`, `font-weight: 300`, `letter-spacing: 0.25em`) to `.brand-logo` across all headers and footers for an elegant high-fashion brand emblem.

---

## 1. Logo Styling Updates

- **Font Family**: `var(--font-serif-thin)` (`Italiana`, serif).
- **Font Weight**: `300` (Thin / Light).
- **Font Size**: `2.1rem` with `0.25em` letter-spacing.
- **Subtext (`span`)**: `BOUTIQUE` in `font-weight: 400`, `letter-spacing: 0.55em`, `color: var(--accent-gold)`.

---

## 2. File Updates

- Update `css/components.css`.

---

## 3. Verification Plan

- Run `verify_all_routes.py`.
