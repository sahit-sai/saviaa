// Builds dist/: one real HTML file per page, each with its own title, description,
// canonical, Open Graph and schema.org data, plus sitemap.xml and robots.txt.
// Run: node scripts/build.mjs   (Vercel runs this automatically, see vercel.json)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'dist');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
let src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const D = cfg.domain.replace(/\/$/, '');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// ---- read catalogue straight from index.html so there is one source of truth
const grab = name => {
  const m = src.match(new RegExp(`const ${name} = ([\\[{][\\s\\S]*?[\\]}]);\\n`));
  if (!m) throw new Error(`Could not find const ${name} in index.html`);
  return vm.runInNewContext('(' + m[1] + ')');
};
const CATS = grab('CATS');
const P = grab('P');
const IMG = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

// ---- business details
const digits = String(cfg.whatsapp || cfg.phone || '').replace(/\D/g, '').slice(-10);
const missing = [];
const fill = (val, label) => { if (!val) missing.push(label); return val || `[${label}]`; };
const ig = String(cfg.instagram || '').replace(/^@/, '');
const tokens = {
  street: esc(fill(cfg.street, 'street')),
  hours: esc(fill(cfg.hours, 'hours')),
  phoneDisplay: digits ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : fill('', 'whatsapp'),
  instagramHandle: ig ? '@' + esc(ig) : fill('', 'instagram'),
  instagramUrl: ig ? `https://instagram.com/${encodeURIComponent(ig)}` : '/#top',
  whatsappUrl: digits ? `https://wa.me/91${digits}` : '/#top'
};
src = src.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in tokens ? tokens[k] : m));
const pub = { domain: D, whatsapp: digits, instagram: ig };
src = src.replace(/\/\*SITE\*\/[\s\S]*?\/\*\/SITE\*\//, JSON.stringify(pub));

// ---- schema.org
const address = {
  '@type': 'PostalAddress',
  ...(cfg.street && { streetAddress: cfg.street }),
  addressLocality: `${cfg.locality}, ${cfg.city}`,
  addressRegion: cfg.region,
  ...(cfg.postalCode && { postalCode: cfg.postalCode }),
  addressCountry: 'IN'
};
const business = {
  '@context': 'https://schema.org',
  '@type': 'ClothingStore',
  '@id': D + '/#business',
  name: cfg.name,
  alternateName: cfg.alternateNames,
  description: 'Custom blouse stitching atelier and designer blouse boutique in Pendurthi, Visakhapatnam.',
  url: D + '/',
  image: IMG('1610030469983-98e550d6193c'),
  address,
  areaServed: ['Visakhapatnam', 'Pendurthi', 'Gajuwaka', 'Madhurawada', 'Andhra Pradesh', 'India'],
  priceRange: cfg.priceRange,
  ...(digits && { telephone: '+91' + digits }),
  ...(cfg.openingHours?.length && cfg.hours && { openingHours: cfg.openingHours }),
  ...(cfg.lat && cfg.lng && { geo: { '@type': 'GeoCoordinates', latitude: cfg.lat, longitude: cfg.lng } }),
  ...(cfg.googleMapsUrl && { hasMap: cfg.googleMapsUrl }),
  sameAs: [ig && `https://instagram.com/${ig}`, cfg.googleMapsUrl].filter(Boolean),
  makesOffer: [
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Custom blouse stitching' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Bridal blouse stitching' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Blouse measurement and fitting appointment' } }
  ]
};
const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.name, alternateName: cfg.alternateNames, url: D + '/' };
const crumbs = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: D + url }))
});
const ld = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

// ---- pages
const loc = 'Pendurthi, Visakhapatnam';
const pages = [
  { url: '/', title: 'Saviaa · Custom Blouse Stitching & Designer Blouses in Vizag',
    desc: `Saviaa is a custom blouse stitching atelier in ${loc} (Vizag). Bridal, festive and party saree blouses cut to your measurements, with delivery across India.`,
    image: IMG('1610030469983-98e550d6193c'), schema: [business, website], priority: '1.0' },
  { url: '/shop', title: 'Shop Designer Blouses · Custom Stitched in Vizag · Saviaa',
    desc: `Designer and custom-stitched saree blouses from Saviaa, ${loc}. Bridal, festive, party and everyday styles cut to your measurements.`,
    image: IMG(P[0].imgs[0]), schema: [crumbs([['Home', '/'], ['Shop', '/shop']])], priority: '0.9' },
  ...Object.entries(CATS).map(([k, v]) => ({
    url: `/shop/${k}`, title: `${v} Blouses · Custom Stitched in Vizag · Saviaa`,
    desc: `${v} blouses stitched to your measurements at Saviaa, ${loc}. Choose neck, sleeve and back, with delivery across India.`,
    image: IMG((P.find(p => p.cat === k) || P[0]).imgs[0]),
    schema: [crumbs([['Home', '/'], ['Shop', '/shop'], [v, `/shop/${k}`]])], priority: '0.8'
  })),
  ...P.map(p => ({
    url: `/product/${p.id}`, title: `${p.name} · Saviaa, Vizag`,
    desc: `${p.desc} Stitched to your measurements in ${loc}.`.slice(0, 300),
    image: IMG(p.imgs[0]), type: 'product', priority: '0.7',
    schema: [
      { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc,
        image: p.imgs.map(i => IMG(i)), sku: p.id, category: `${CATS[p.cat]} blouses`,
        brand: { '@type': 'Brand', name: cfg.name },
        offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, availability: 'https://schema.org/InStock',
          url: `${D}/product/${p.id}`, seller: { '@id': D + '/#business' } } },
      crumbs([['Home', '/'], [CATS[p.cat], `/shop/${p.cat}`], [p.name, `/product/${p.id}`]])
    ]
  })),
  { url: '/book', title: 'Book a Blouse Fitting in Pendurthi, Vizag · Saviaa',
    desc: `Book a free blouse measurement and fitting at the Saviaa atelier in ${loc}, or a WhatsApp video consultation from home.`,
    image: IMG('1641699862936-be9f49b1c38d'), schema: [business, crumbs([['Home', '/'], ['Book a fitting', '/book']])], priority: '0.9' }
];

function render(pg) {
  const canon = D + (pg.url === '/' ? '/' : pg.url);
  const head = [
    `<meta property="og:site_name" content="${esc(cfg.name)}">`,
    `<meta property="og:type" content="${pg.type === 'product' ? 'product' : 'website'}">`,
    `<meta property="og:title" content="${esc(pg.title)}">`,
    `<meta property="og:description" content="${esc(pg.desc)}">`,
    `<meta property="og:url" content="${canon}">`,
    `<meta property="og:image" content="${esc(pg.image)}">`,
    `<meta property="og:locale" content="en_IN">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...pg.schema.map(ld)
  ].join('\n');
  let html = src
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(pg.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(pg.desc)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canon}">`)
    .replace('<!--HEAD-->', head);
  if (pg.url !== '/') html = html.replace('<main id="top" data-view="home">', '<main id="top" data-view="home" hidden>');
  return html;
}

fs.rmSync(out, { recursive: true, force: true });
for (const pg of pages) {
  const file = path.join(out, pg.url === '/' ? 'index.html' : pg.url.slice(1) + '/index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, render(pg));
}
// app shell for pages that must not be indexed (checkout, orders, CRM)
fs.writeFileSync(path.join(out, 'app.html'),
  render({ url: '/', title: 'Saviaa', desc: '', image: '', schema: [] })
    .replace('<meta name="robots" content="index,follow">', '<meta name="robots" content="noindex,nofollow">'));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map(pg => `  <url><loc>${D}${pg.url === '/' ? '/' : pg.url}</loc><lastmod>${today}</lastmod><priority>${pg.priority}</priority></url>`).join('\n') +
  `\n</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /saviaa\nDisallow: /admin\nDisallow: /crm\nDisallow: /checkout\nDisallow: /order/\n\nSitemap: ${D}/sitemap.xml\n`);

console.log(`Built ${pages.length} pages + sitemap.xml into dist/`);
if (missing.length) console.warn(`⚠  Fill these in site.config.json before going live: ${[...new Set(missing)].join(', ')}`);
