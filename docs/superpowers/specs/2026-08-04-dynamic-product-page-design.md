# Design Specification: Dynamic Product Page Engine

**Date:** 2026-08-04  
**Goal:** Build a fully dynamic product detail page (`product.html` + `js/product-detail.js`) that renders every product from `data/products.json` based on the URL query parameter `?id=<product_id>`.

---

## 1. Dynamic Features & UI Layout

- **URL Parameter Engine**: Parses `?id=<product_id>` from `window.location.search`.
- **Product Data Rendering**:
  - Page `<title>`: `<Product Name> | SAVIAA Boutique`.
  - Category breadcrumb & tag (`Bridal Blouses`, `Party Wear`, `Designer Blouses`, etc.).
  - Main Product Title `<h1>` and Formatted Price.
  - Interactive Size Selector Pills (`S`, `M`, `L`, `XL`, `Bespoke`).
  - Interactive Gallery: Main image display + thumbnail row (clicking thumbnails switches main photo).
  - Craftsmanship Details Table (Fabric, Embroidery, Color, Padding, Margin).
  - Primary Action Button: `"Add to Atelier Bag"` (adds selected product + size to cart drawer).
  - Secondary Action Button: `"Customize Measurements →"` (links to `customizer.html?id=<product_id>`).
  - Wishlist Heart Toggle Button.
  - Related Products Grid (renders 3 recommended blouses at the bottom of the page).

---

## 2. File Updates

- Create `js/product-detail.js`.
- Update `product.html`.

---

## 3. Verification Plan

- Run `verify_all_routes.py`.
- Test product detail loading for all 8 products in `data/products.json`.
