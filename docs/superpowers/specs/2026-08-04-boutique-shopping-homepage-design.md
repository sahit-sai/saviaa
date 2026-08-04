# Design Specification: SAVIAA Luxury Boutique Shopping Homepage

**Date:** 2026-08-04  
**Goal:** Redesign `index.html` into a luxury boutique shopping experience balancing immediate commerce with high-fashion editorial storytelling.

---

## 1. Homepage Section Hierarchy (10 Sections)

1. **Cinematic Hero**: Full-width fashion photography, "Shop Collection" & "Customize Your Blouse" CTAs.
2. **Featured Bestselling Blouses**: 8 bestselling products grid with instant Add-to-Cart, Wishlist toggle, size pills (S, M, L, XL, Bespoke), and price.
3. **Customize Your Blouse**: Made-to-Measure interactive feature showcase (Necklines, Sleeves, Fabrics, Embroidery).
4. **Designer Collection Cards**: Bridal Collection, Festive Edit, Office Collection, Everyday Elegance.
5. **Shop By Category Tiles**: 9 category tiles (Bridal, Party Wear, Silk, Cotton, Office, Sleeveless, Elbow Sleeve, Designer, Ready-to-Wear).
6. **Why SAVIAA**: 5 brand pillars (Made to Measure, Premium Fabrics, Expert Tailoring, Handcrafted Finish, Fast Delivery).
7. **Visit Our Boutique**: Interior gallery, New Delhi & Mumbai addresses, opening hours, "Get Directions" map link.
8. **Book An Appointment**: In-store fitting & virtual consultation booking form.
9. **Customer Love & Instagram Gallery**: Testimonials, customer photos, 5-star ratings, Instagram grid.
10. **Luxury Footer**: Full navigation links, WhatsApp concierge, Instagram, and newsletter signup.

---

## 2. Technical & Data Updates

- Expand `data/products.json` to include 8 featured bestselling blouses with sizes, prices, and fabric tags.
- Update `js/app.js` to render the 8 bestselling products with size pills, quick add to cart, wishlist toggle, and quick view.
- Update `css/components.css` with category tile styles, size pill selectors, and boutique gallery grids.

---

## 3. Verification Plan

- Run `verify_all_routes.py` to confirm zero broken links or missing files.
- Test cart drawer integration, wishlist toggling, quick add to bag, and appointment booking submission on `index.html`.
