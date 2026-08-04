# Design Specification: SAVIAA Digital Fashion House Redesign

**Architectural Role:** Pentagram / Basic/Dept / Instrument Luxury Fashion Lead  
**Client:** SAVIAA Boutique (Luxury Indian Women's Fashion House)  
**Date:** 2026-08-04  

---

## 1. Vision & Creative Direction

Reimagine **SAVIAA Boutique** not as an online store, but as a digital fashion house. The user journey prioritizes **Brand Discovery → Craftsmanship Story → Editorial Lookbooks → Bespoke Experience → Shopping**.

Every screen feels like a physical magazine page from a high-end publication (Vogue, Harper's Bazaar, Architectural Digest), with generous negative space, extreme minimalism, editorial typography (`Italiana` + `Montserrat`), and seamless micro-interactions.

---

## 2. Information Architecture & Navigation Structure

```
SAVIAA DIGITAL FASHION HOUSE
├── 01. LANDING / HERO (index.html)
│   ├── Cinematic Full-Viewport Cover
│   ├── Editorial Issue Teaser
│   └── Direct Entrance to The House & Collections
│
├── 02. THE HOUSE OF SAVIAA (house.html)
│   ├── Philosophy & Founder Vision
│   ├── Indian Heritage & Zardozi Craftsmanship
│   └── The Master Artisans
│
├── 03. EDITORIAL COLLECTIONS (collections.html)
│   ├── 01. Everyday Edit
│   ├── 02. Office & Modern Pret
│   ├── 03. Festive Silk & Chanderi
│   ├── 04. Royal Bridal Couture
│   ├── 05. Designer Blouses
│   └── 06. Limited Edition Archives
│
├── 04. THE BESPOKE JOURNEY (bespoke.html)
│   ├── Interactive 8-Stage Storyline
│   └── Customized Measurement Upload
│
├── 05. EDITORIAL LOOKBOOK (lookbook.html)
│   └── Magazine-style spreads & campaign photography
│
├── 06. THE JOURNAL (journal.html)
│   ├── Style Guides & Saree Draping Education
│   ├── Fabric Stories (Kanchipuram, Raw Silk, Velvet)
│   └── Behind-the-Scenes Atelier Notes
│
├── 07. ATELIER & INTERIORS (atelier.html)
│   ├── New Delhi Flagship Showcase
│   ├── Mumbai Art District Flagship
│   └── Handloom Karkhana Workshops
│
├── 08. CLIENT STORIES (stories.html)
│   └── Editorial Case Studies of SAVIAA Brides
│
├── 09. BESPOKE APPOINTMENTS (appointments.html)
│   ├── In-Store Fitting Suite Booking
│   └── Global Virtual Stylist Consultation
│
└── 10. ATELIER SHOP & CUSTOMIZER (shop.html & customizer.html)
    ├── Minimalist Shopping Experience
    └── Live 3-Step Bespoke Configurator
```

---

## 3. Design System & Visual Language

- **Colors:** Warm Ivory (`#FDFBF7`), Natural Linen (`#E8DFD1`), Soft Cream (`#F5F0E6`), Deep Charcoal (`#1C1B1A`), Royal Gold (`#C5A059`), Deep Wine (`#4A1521`).
- **Typography:**
  - Header Serif: `Italiana` / `Playfair Display`
  - Body Sans: `Montserrat` with letter spacing `0.15em` - `0.3em`
  - Page Numbering / Editorial Indexes: Roman numerals (`01`, `02`, `03`) in muted gold
- **Interactions:** Smooth page reveals, quiet hover scaling, floating minimal navigation bar, side-drawer shopping bag.

---

## 4. Verification & Quality Gates

- Validate all 10 new HTML pages exist and link seamlessly.
- Verify zero console errors, broken images, or script misalignments.
- Run `verify_all_routes.py` to ensure route integrity.
