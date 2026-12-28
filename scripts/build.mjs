// Builds dist/ for Vercel. For every public page it writes a real HTML file that
// already contains the page's content (so Google and AI crawlers that don't run
// JavaScript can read it), plus its own title, description, canonical, Open Graph
// and schema.org data. Also writes sitemap.xml, robots.txt, llms.txt and logo.svg.
// Run locally: npm install && npm run build
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { JSDOM, VirtualConsole } from 'jsdom';
import { mergeCatalogue } from '../lib/catalogue.js';
import { closeDb, query, T } from '../lib/db.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
let src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const D = cfg.domain.replace(/\/$/, '');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const IMG = (id, w = 1200) => id.startsWith('/photos/') ? `${D}${id}-900.jpg` : id[0] === '/' ? `${D}${id}.jpg` : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

// ---------- business details -> page placeholders + window SITE
const digits = String(cfg.whatsapp || cfg.phone || '').replace(/\D/g, '').slice(-10);
const phoneDisplay = digits ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : '';
const callDigits = String(cfg.phone || cfg.whatsapp || '').replace(/\D/g, '').slice(-10);
const callDisplay = callDigits ? `+91 ${callDigits.slice(0, 5)} ${callDigits.slice(5)}` : '';
const ig = String(cfg.instagram || '').replace(/^@/, '').trim();
const missing = [];
const need = (v, label) => { if (!v) missing.push(label); return v || `[${label}]`; };
const tokens = {
  street: esc(need(cfg.street, 'street')), hours: esc(need(cfg.hours, 'hours')),
  phoneDisplay: phoneDisplay || need('', 'whatsapp'), instagramHandle: ig ? '@' + esc(ig) : need('', 'instagram'),
  postalCode: esc(cfg.postalCode), googleMapsUrl: esc(cfg.googleMapsUrl || '/book'), callTel: callDigits ? '+91' + callDigits : '', callDisplay,
  youtubeUrl: cfg.youtube || '', instagramUrl: ig ? `https://www.instagram.com/${encodeURIComponent(ig)}/` : '/#top',
  whatsappUrl: digits ? `https://wa.me/91${digits}` : '/#top',
  communityUrl: esc(need(cfg.whatsappCommunity, 'whatsappCommunity')), channelUrl: esc(need(cfg.whatsappChannel, 'whatsappChannel'))
};
if (!cfg.stitchingDays) missing.push('stitchingDays');
src = src.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in tokens ? tokens[k] : m));
const pub = { domain: D, whatsapp: digits, instagram: ig, street: cfg.street, hours: cfg.hours, phoneDisplay, callTel: tokens.callTel, callDisplay, postalCode: cfg.postalCode, googleMapsUrl: tokens.googleMapsUrl, stitchingDays: cfg.stitchingDays };
src = src.replace(/\/\*SITE\*\/[\s\S]*?\/\*\/SITE\*\//, JSON.stringify(pub));
const schedule = fs.readFileSync(path.join(root, 'lib/schedule.js'), 'utf8').replace(/^export /gm, '');
src = src.replace('/*SCHEDULE*//*/SCHEDULE*/', () => schedule);
if (!src.includes('function fittingDays')) throw new Error('Fitting times were not added to the page');

// ---------- products: the list in index.html, plus what was changed in the admin panel.
// If the database can't be read the build stops, and the current site stays live as it is.
const builtAt = Date.now();
const listed = src.match(/^const P = (\[[\s\S]*?^\]);/m);
let catalogue = vm.runInNewContext(listed[1]);
if (process.env.DATABASE_URL || process.env.POSTGRES_URL) {
  catalogue = mergeCatalogue(catalogue, await query(`select id, data, hidden from ${T.products} order by created_at desc`));
  await closeDb();
  if (!catalogue.length) throw new Error('Every product is hidden, so the shop would be empty');
  src = src.replace(listed[0], () => `const P = ${JSON.stringify(catalogue).replace(/</g, '\\u003c')};`);
}
const isAi = p => p.ai ?? !!p.design, shownId = new Set(catalogue.map(p => p.id));
// Homepage: the four new pieces follow the catalogue, and links to hidden products go to the shop.
const front = [...catalogue.filter(p => /^p\d{6}$/.test(p.id)), ...['p4', 'p1', 'p12', 'p9'].map(id => catalogue.find(p => p.id === id)).filter(Boolean), ...catalogue];
const pieces = [...new Set(front)].slice(0, 4);
const photo = id => id.startsWith('/photos/') ? `${id}-900.jpg` : id[0] === '/' ? `${id}-900.webp` : IMG(id, 600);
src = src.replace(/(<div class="grid4">)[\s\S]*?(\n  <\/div>\n<\/section>)/, (m, a, b) => a + pieces.map(p => `
    <a href="/product/${p.id}"><div class="ph"><img loading="lazy" decoding="async" src="${esc(photo(p.imgs[0]))}" alt="${esc(p.name)}"></div><div class="t"><span>${esc(p.name)}</span><span data-price="${p.id}"></span></div></a>`).join('') + b)
  .replace('Our own designs. These images were made with AI.', () => pieces.every(isAi) ? 'Our own designs. These images were made with AI.' : pieces.some(isAi) ? 'Our own designs. Some of these images were made with AI.' : 'Our own designs.')
  .replace(/href="\/product\/(p\d+)"/g, (m, id) => (shownId.has(id) ? m : 'href="/shop"'));

// ---------- admin code is kept out of every customer page. It is built into its own
// file (dist/_saviah/index.html) that middleware.js serves only after login.
const adminSrc = src;
src = src.replace(/\/\*ADMIN\*\/[\s\S]*?\/\*\/ADMIN\*\//g, '');
if (/viewAdmin|Atelier Operations CRM|api\/admin/.test(src)) throw new Error('Admin code leaked into the customer build');

// ---------- run the site in jsdom to render each page exactly as the browser does
const quiet = new VirtualConsole();
const errors = [];
quiet.on('jsdomError', e => errors.push(e.message));
function renderIn(url) {
  const dom = new JSDOM(src, {
    url: D + url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: quiet,
    beforeParse(w) {
      w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {};
      w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.open = () => null;
    }
  });
  const d = dom.window.document;
  const res = { page: d.getElementById('page')?.innerHTML || '', view: d.body.dataset.view, win: dom.window };
  return res;
}
const base = renderIn('/');
const { PAGES, FAQ, faqsFor, MEASURE_STEPS, AREAS, priceSpan } = base.win.__SEO;
const P = base.win.eval('P'), CATS = base.win.eval('CATS'), DELIVERY = base.win.eval('DELIVERY');

// ---------- schema.org
const all = priceSpan();
const address = {
  '@type': 'PostalAddress', ...(cfg.street && { streetAddress: cfg.street }),
  addressLocality: cfg.locality, addressRegion: cfg.region,
  ...(cfg.postalCode && { postalCode: cfg.postalCode }), addressCountry: 'IN'
};
const BIZ = D + '/#business';
const business = {
  '@context': 'https://schema.org', '@type': ['ClothingStore', 'LocalBusiness'], '@id': BIZ,
  name: cfg.name, alternateName: cfg.alternateNames, description: cfg.description,
  url: D + '/', logo: D + '/logo.svg', image: IMG('1610030469983-98e550d6193c'),
  address, priceRange: cfg.priceRange, currenciesAccepted: 'INR', paymentAccepted: 'UPI',
  areaServed: [{ '@type': 'City', name: 'Visakhapatnam' }, ...AREAS.map(a => ({ '@type': 'Place', name: `${a}, Visakhapatnam` })), { '@type': 'Country', name: 'India' }],
  knowsAbout: ['Blouse stitching', 'Saree blouse design', 'Bridal blouses', 'Zari work', 'Maggam work', 'Aari work', 'Computer embroidery', 'Lehenga stitching', 'Half saree stitching', 'Saree fall and pico', 'Kuchu', 'Alterations', 'Custom tailoring', 'Blouse measurements'],
  ...(callDigits && { telephone: '+91' + callDigits }),
  ...(digits && { contactPoint: { '@type': 'ContactPoint', telephone: '+91' + digits, contactType: 'customer service', availableLanguage: ['English', 'Telugu', 'Hindi'] } }),
  ...(cfg.hours && cfg.openingHours?.length && { openingHours: cfg.openingHours }),
  ...(cfg.lat && cfg.lng && { geo: { '@type': 'GeoCoordinates', latitude: cfg.lat, longitude: cfg.lng } }),
  ...(cfg.googleMapsUrl && { hasMap: cfg.googleMapsUrl }),
  sameAs: [ig && `https://www.instagram.com/${ig}/`, cfg.linkedin, cfg.youtube, cfg.whatsappChannel, cfg.googleMapsUrl].filter(Boolean),
  hasOfferCatalog: {
    '@type': 'OfferCatalog', name: 'Saviaa blouses',
    itemListElement: Object.entries(CATS).map(([k, v]) => ({ '@type': 'OfferCatalog', name: `${v} blouses`, url: `${D}/shop/${k}` }))
  }
};
const website = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': D + '/#website', name: cfg.name, alternateName: cfg.alternateNames, url: D + '/', publisher: { '@id': BIZ }, inLanguage: 'en-IN' };
const crumbs = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: D + url })) });
const faqLd = list => ({ '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: list.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: strip(f.a) } })) });
const service = (name, url, desc, cat) => {
  const s = priceSpan(cat);
  return { '@context': 'https://schema.org', '@type': 'Service', name, serviceType: name, description: desc, url: D + url,
    provider: { '@id': BIZ }, areaServed: url.includes('online') ? { '@type': 'Country', name: 'India' } : { '@type': 'City', name: 'Visakhapatnam' },
    ...(s && { offers: { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: s[0], highPrice: s[1] } }) };
};
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

// ---------- page list
const loc = 'Pendurthi, Visakhapatnam';
const pages = [
  { url: '/', title: 'Custom Blouse Stitching in Pendurthi, Vizag · Saviaa',
    desc: `Saviaa is a custom blouse stitching atelier in ${loc} (Vizag). Bridal, festive and party saree blouses cut to your measurements, with delivery across India.`,
    image: IMG('1610030469983-98e550d6193c'), schema: [business, website], pri: '1.0' },
  { url: '/shop', title: 'Shop Designer Blouses · Custom Stitched in Vizag · Saviaa',
    desc: `Designer and custom-stitched saree blouses from Saviaa, ${loc}. Bridal, festive, party and everyday styles cut to your measurements.`,
    image: IMG(P[0].imgs[0]), pri: '0.9',
    schema: [crumbs([['Home', '/'], ['Shop', '/shop']]), { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: P.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${D}/product/${p.id}`, name: p.name })) }] },
  ...Object.entries(CATS).map(([k, v]) => ({
    url: `/shop/${k}`, title: `${v} Blouses · Custom Stitched in Vizag · Saviaa`,
    desc: `${v} blouses stitched to your measurements at Saviaa, ${loc}. Choose neck, sleeve and back, with delivery across India.`,
    image: IMG((P.find(p => p.cat === k) || P[0]).imgs[0]), pri: '0.8',
    schema: [crumbs([['Home', '/'], ['Shop', '/shop'], [`${v} blouses`, `/shop/${k}`]]),
      { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: P.filter(p => p.cat === k).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${D}/product/${p.id}`, name: p.name })) }]
  })),
  ...P.map(p => ({
    url: `/product/${p.id}`, title: `${p.name} · Saviaa, Vizag`, type: 'product', pri: '0.7',
    desc: `${p.desc} Stitched to your measurements in ${loc}.`.slice(0, 300), image: IMG(p.imgs[0]),
    schema: [
      { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc, image: p.imgs.map(i => IMG(i)),
        sku: p.id, category: `${CATS[p.cat]} blouses`, brand: { '@type': 'Brand', name: cfg.name },
        additionalProperty: [['Neckline', p.neck], ['Back', p.back], ['Sleeve', p.sleeve]].filter(([, v]) => v).map(([name, value]) => ({ '@type': 'PropertyValue', name, value })),
        offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, availability: 'https://schema.org/MadeToOrder', itemCondition: 'https://schema.org/NewCondition',
          url: `${D}/product/${p.id}`, seller: { '@id': BIZ },
          shippingDetails: { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: DELIVERY.india[2], currency: 'INR' },
            shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' } } } },
      crumbs([['Home', '/'], [`${CATS[p.cat]} blouses`, `/shop/${p.cat}`], [p.name, `/product/${p.id}`]])
    ]
  })),
  { url: '/book', title: 'Book a Blouse Fitting in Pendurthi, Vizag · Saviaa',
    desc: `Book a free blouse measurement and fitting at the Saviaa atelier in ${loc}, or a WhatsApp video consultation from home.`,
    image: IMG('1641699862936-be9f49b1c38d'), pri: '0.9', schema: [business, crumbs([['Home', '/'], ['Book a fitting', '/book']])] },
  ...Object.entries(PAGES).map(([slug, c]) => {
    const url = '/' + slug, desc = c.desc(), faqs = c.faq ? faqsFor(c.faq) : [];
    const schema = [crumbs([['Home', '/'], [c.crumb, url]])];
    if (faqs.length) schema.push(faqLd(faqs));
    if (c.service) schema.push(service(c.service, url, desc, c.faq === 'bridal' ? 'bridal' : undefined));
    if (c.biz) schema.push(business);
    if (c.howto) schema.push({ '@context': 'https://schema.org', '@type': 'HowTo', name: c.h1, description: desc,
      tool: [{ '@type': 'HowToTool', name: 'Soft measuring tape' }],
      step: MEASURE_STEPS.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t })) });
    if (c.about) schema.push({ '@context': 'https://schema.org', '@type': 'AboutPage', url: D + url, name: c.title, about: { '@id': BIZ } }, business);
    return { url, title: c.title, desc, image: IMG('1610030469983-98e550d6193c'), schema, pri: ['blouse-stitching-vizag', 'ladies-tailor-pendurthi'].includes(slug) ? '0.9' : '0.8', type: 'article' };
  })
];

// ---------- write pages
// Inner pages: park the homepage markup in a <template> so crawlers don't index a hidden
// copy of the homepage on every URL. The app restores it on load, so the site works the same.
const shell = src.replace(/<main id="top" data-view="home">([\s\S]*?)<\/main>/,
  (m, inner) => `<template id="homeTpl">${inner}</template>\n<main id="top" data-view="home" hidden></main>`);
if (!shell.includes('id="homeTpl"')) throw new Error('Could not move home section into a template');
function head(pg) {
  const canon = D + pg.url;
  return src.match(/<title>/) && [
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
}
function build(pg, html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(pg.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(pg.desc)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${D + pg.url}">`)
    .replace('<!--HEAD-->', head(pg));
}
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'images'), path.join(out, 'images'), { recursive: true });
const seen = new Set();
for (const pg of pages) {
  let html;
  if (pg.url === '/') html = build(pg, src);
  else {
    const r = renderIn(pg.url);
    if (!r.page || r.view === 'home') throw new Error(`Page ${pg.url} did not render`);
    html = build(pg, shell)
      .replace('<main id="page" data-view="page" hidden></main>', `<main id="page" data-view="page">${r.page}</main>`)
      .replace('<body>', `<body data-view="${esc(r.view)}">`);
  }
  for (const t of ['title', 'desc']) { if (seen.has(pg[t])) console.warn(`Duplicate ${t}: ${pg[t]}`); seen.add(pg[t]); }
  if (pg.title.length > 65) console.warn(`Long title (${pg.title.length}): ${pg.title}`);
  const file = path.join(out, pg.url === '/' ? 'index.html' : pg.url.slice(1) + '/index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
fs.writeFileSync(path.join(out, 'app.html'),
  shell.replace('<meta name="robots" content="index,follow">', '<meta name="robots" content="noindex,nofollow">').replace('<!--HEAD-->', ''));

// ---------- admin bundle (served by middleware.js at /saviah after login)
fs.mkdirSync(path.join(out, '_saviah'), { recursive: true });
fs.writeFileSync(path.join(out, '_saviah', 'index.html'), adminSrc
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Atelier Operations CRM · Saviaa</title>')
  .replace('<meta name="robots" content="index,follow">', '<meta name="robots" content="noindex,nofollow">')
  .replace(/<link rel="canonical"[^>]*>\n?/, '').replace('/*BUILT*/0/*/BUILT*/', builtAt).replace('<!--HEAD-->', '<link rel="manifest" href="/alerts.webmanifest">'));
fs.cpSync(path.join(root, 'static'), out, { recursive: true });

// ---------- logo
const logo = src.match(/<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="136 82 646 111"[\s\S]*?<\/svg>/);
if (logo) fs.writeFileSync(path.join(out, 'logo.svg'), logo[0].replace('<svg ', '<svg fill="#7A1F3D" '));

// ---------- sitemap + robots (AI search crawlers explicitly welcome)
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
  pages.map(pg => `  <url><loc>${D}${pg.url}</loc><lastmod>${cfg.contentUpdated}</lastmod><priority>${pg.pri}</priority><image:image><image:loc>${esc(pg.image)}</image:loc></image:image></url>`).join('\n') + `\n</urlset>\n`);
// The admin path is deliberately not listed here: robots.txt is public and would advertise it.
const disallow = ['/api/', '/checkout', '/order/', '/app.html'].map(p => `Disallow: ${p}`).join('\n');
const bots = ['*', 'Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended'];
fs.writeFileSync(path.join(out, 'robots.txt'), bots.map(b => `User-agent: ${b}\nAllow: /\n${disallow}`).join('\n\n') + `\n\nSitemap: ${D}/sitemap.xml\n`);

// ---------- llms.txt: a plain-language summary for AI assistants
const llms = `# ${cfg.name}

> ${cfg.description} ${cfg.name} stitches saree blouses to each customer’s measurements and delivers across India.

## Key facts
- Business: custom blouse stitching atelier and designer blouse boutique
- Location: ${[cfg.street, cfg.locality, cfg.city, cfg.region, cfg.postalCode, 'India'].filter(Boolean).join(', ')}
- Also known as: ${cfg.alternateNames.join(', ')}
- Website: ${D}
${callDisplay ? `- Phone: ${callDisplay}\n` : ''}${phoneDisplay ? `- WhatsApp: ${phoneDisplay}\n` : ''}${cfg.hours ? `- Hours: ${cfg.hours} (fittings by appointment)\n` : '- Fittings by appointment\n'}${ig ? `- Instagram: https://www.instagram.com/${ig}/\n` : ''}${cfg.linkedin ? `- LinkedIn: ${cfg.linkedin}\n` : ''}${cfg.youtube ? `- YouTube: ${cfg.youtube}\n` : ''}${cfg.whatsappChannel ? `- WhatsApp channel: ${cfg.whatsappChannel}\n` : ''}${cfg.whatsappCommunity ? `- WhatsApp community: ${cfg.whatsappCommunity}\n` : ''}${cfg.googleMapsUrl ? `- Google Maps: ${cfg.googleMapsUrl}\n` : ''}- Price: blouses from ₹${all[0].toLocaleString('en-IN')} to ₹${all[1].toLocaleString('en-IN')}, stitching included
- Collections: ${Object.values(CATS).join(', ')}
- Services: custom blouse stitching, bridal blouse stitching with zari work, maggam work, aari work, computer embroidery, lehenga and half saree stitching, children’s frocks and birthday outfits, saree fall, pico and kuchu, alterations, urgent orders, online blouse stitching, free consultations, trial fittings, WhatsApp video consultations
- Delivery: free pickup in Pendurthi; Visakhapatnam ₹${DELIVERY.vizag[2]} (${DELIVERY.vizag[1]}); all India ₹${DELIVERY.india[2]} (${DELIVERY.india[1]})
- Payment: UPI (Google Pay, PhonePe, Paytm)
- Nearby areas, all within about 5 km of the shop: ${AREAS.join(', ')}

## Pages
${pages.filter(p => p.type !== 'product').map(p => `- [${p.title.split(' · ')[0]}](${D}${p.url}): ${p.desc}`).join('\n')}

## Products
${P.map(p => `- [${p.name}](${D}/product/${p.id}): ${CATS[p.cat]}, ₹${p.price.toLocaleString('en-IN')}. ${p.desc}`).join('\n')}

## Frequently asked questions
${FAQ.map(f => `### ${f.q}\n${strip(f.a())}`).join('\n\n')}
`;
fs.writeFileSync(path.join(out, 'llms.txt'), llms);

console.log(`Built ${pages.length} pages, sitemap.xml, robots.txt, llms.txt and logo.svg into dist/`);
if (errors.length) console.warn('Script errors while rendering:\n  ' + [...new Set(errors)].join('\n  '));
if (missing.length) console.warn(`⚠  Fill these in site.config.json before going live: ${[...new Set(missing)].join(', ')}`);
