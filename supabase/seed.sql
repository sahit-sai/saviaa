-- ============================================================================
-- SAVIAA Couture E-Commerce & Tailoring Platform — Initial Seed Data
-- ============================================================================

-- Collections
INSERT INTO collections (slug, name, description, image_url, featured)
VALUES 
('bridal-trousseau', 'Varnam Bridal Trousseau', 'Traditional Kanchipuram silk lehengas featuring intricate gold zardosi and temple border maggam work.', 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80', true),
('designer-blouses', 'Signature Designer Blouses', 'Hand-embroidered zardosi, deep U-neck, and sweetheart neckline saree blouses crafted to perfection.', 'https://images.unsplash.com/photo-1583391733975-d2279261a877?auto=format&fit=crop&w=800&q=80', true),
('in-full-bloom', 'In Full Bloom Festive Pret', 'Lightweight organza silk saree ensembles designed for modern festive celebrations.', 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80', true),
('festive-silk', 'Festive Silk Collection', 'Pure Kanchipuram woven silk sarees with royal gold tissue borders.', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80', false)
ON CONFLICT (slug) DO NOTHING;

-- Products
INSERT INTO products (slug, name, category, type, price, description, fabric, embroidery, color, tag, images, in_stock)
VALUES 
(
  'in-full-bloom',
  'In Full Bloom Organza Ensemble',
  'Festive Pret',
  'Saree & Blouse',
  28500.00,
  'Organza silk saree set with pure gold zardosi border and custom-fitted unstitched blouse piece.',
  'Pure Organza Silk',
  'Gold Zardosi & Threadwork',
  'Blush Pink & Gold',
  'Custom-Available',
  ARRAY['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80'],
  true
),
(
  'varnam-silk-lehenga',
  'Varnam Kanchipuram Silk Bridal Lehenga',
  'Bridal Trousseau',
  'Lehenga',
  45000.00,
  'Kanchipuram bridal silk lehenga featuring authentic maggam hand-embroidery and zari border.',
  'Kanchipuram Raw Silk',
  'Maggam & Dabka Work',
  'Crimson Red & Antique Gold',
  'Ready-to-Wear',
  ARRAY['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'],
  true
),
(
  'a-reverie-blouse',
  'A Reverie Zardosi Saree Blouse',
  'Designer Blouse',
  'Custom Blouse',
  18900.00,
  'Deep U-neck raw silk saree blouse embellished with hand-crafted gold zardosi sleeve borders.',
  'Raw Silk',
  'Hand Zardosi Embroidery',
  'Emerald Green',
  'Custom-Available',
  ARRAY['https://images.unsplash.com/photo-1583391733975-d2279261a877?auto=format&fit=crop&w=800&q=80'],
  true
),
(
  'temple-border-saree',
  'Temple Border Kanchipuram Saree',
  'Festive Silk',
  'Saree',
  32000.00,
  'Hand-loomed pure Kanchipuram silk saree with traditional temple korvai borders and rich pallu.',
  'Pure Mulberry Silk',
  'Korvai Woven Zari',
  'Royal Blue & Gold',
  'Ready-to-Wear',
  ARRAY['https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80'],
  true
)
ON CONFLICT (slug) DO NOTHING;
