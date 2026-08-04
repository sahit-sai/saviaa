# Design Spec: SAVIAA Boutique Typography & Layout Rebuild

**Date:** 2026-08-04  
**Status:** Proposed / Under Review  

---

## 1. Executive Summary

Rebuild the typography hierarchy and aesthetic structure of **SAVIAA Boutique** to achieve an ultra-luxurious, magazine-quality fashion brand presence. Upgrade font families, letter-spacing tokens, responsive font scaling, and section layouts across all 9 pages of the web application.

---

## 2. Proposed Typography Approaches & Trade-Offs

### Approach A: High-Fashion Luxury Editorial (RECOMMENDED)
- **Display Serif Headlines:** `Italiana` + `Playfair Display` (Google Fonts)
  - *Character:* Slim, high-contrast, Vogue-like proportions, elegant thin serifs.
- **Body & Subtitles:** `Montserrat` (Google Fonts)
  - *Character:* Clean, geometric, neutral, high letter-spacing (`letter-spacing: 0.18em`).
- **Trade-off:** Delivers maximum high-fashion editorial feel; requires clean, generous whitespace around all text blocks.

### Approach B: Regal Royal Heritage
- **Display Serif Headlines:** `Cinzel` + `Cormorant Garamond`
  - *Character:* Classical Roman & Royal Indian boutique aesthetic.
- **Body & Subtitles:** `Plus Jakarta Sans`
  - *Character:* Modern, ultra-legible, soft curves.
- **Trade-off:** More traditional royal feel, slightly less modern Vogue/Jacquemus minimalism.

### Approach C: Contemporary Minimalist
- **Display Serif Headlines:** `Bodoni Moda`
  - *Character:* High-contrast Italian fashion typography.
- **Body & Subtitles:** `Outfit`
  - *Character:* Contemporary Scandinavian/tech minimalism.

---

## 3. Detailed Component & Token Changes

1. **Design Tokens (`css/main.css`)**:
   - Primary Serif: `'Italiana', 'Playfair Display', serif`
   - Secondary Sans: `'Montserrat', sans-serif`
   - Header letter spacing: `0.08em` - `0.22em`
   - Subheading font size: `0.75rem` with `tracking: 0.3em`

2. **Typography Hierarchy**:
   - `h1`: `clamp(3rem, 7vw, 6rem)` (weight: 300, line-height: 1.05)
   - `h2`: `clamp(2.25rem, 5vw, 4rem)` (weight: 400, line-height: 1.15)
   - `h3`: `clamp(1.5rem, 3vw, 2.5rem)` (weight: 400)
   - `.subheading`: `0.7rem`, uppercase, `letter-spacing: 0.3em`, gold accent (`#C5A059`)

3. **Page Impact**:
   - Re-evaluate and re-style all 9 HTML pages (`index.html`, `shop.html`, `custom.html`, `bridal.html`, `about.html`, `contact.html`, `product.html`, `cart.html`, `wishlist.html`) to ensure uniform typography application.

---

## 4. Verification Plan

- Run CSS parsing check.
- Execute `python3 verify_all_routes.py` to confirm all 9 HTML pages render cleanly.
- Verify typography hierarchy and font loading via network inspect.
