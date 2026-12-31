/**
 * SEO generator for Jay Bhairav Bhajipav & Chinese Corner
 * ----------------------------------------------------------------------
 * Run:   node scripts/generate-seo.mjs
 * Auto:  runs before every `npm run build` (see "prebuild" in package.json)
 *
 * It reads src/data/business.js + src/data/menuData.js and (re)writes:
 *   - index.html            (<head> SEO block + <noscript> crawlable snapshot)
 *   - public/sitemap.xml
 *   - public/robots.txt
 *   - public/site.webmanifest
 *   - public/.htaccess      (Apache / Hostinger / cPanel: https + www redirect, cache, gzip)
 *   - public/_headers       (Netlify / Cloudflare Pages: cache + security headers)
 *
 * So when a price or timing changes, edit menuData.js / business.js, rebuild, done.
 *
 * >>> THE ONLY THING YOU MUST CHANGE: SITE_URL below (your real domain). <<<
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUSINESS, MAP_EMBED } from '../src/data/business.js';
import { MENU } from '../src/data/menuData.js';

// ======================= EDIT THIS SECTION =============================
// 1) Your live website address. Use https, and decide www or non-www ONCE.
//    Example: 'https://www.jaybhairav.in'   or   'https://jaybhairav.in'
//    On Vercel you can instead set SITE_URL in Project Settings > Environment Variables.
//    Until a custom domain exists, Vercel's own production address is used automatically.
const AUTO_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '';
const SITE_URL = (process.env.SITE_URL || AUTO_URL || 'https://www.YOURDOMAIN.com').replace(/\/+$/, '');

// 2) Links to your real profiles (Google Business Profile, Instagram, Facebook,
//    Zomato, Justdial...). Leave [] if you have none yet. Add them as you create them.
const SAME_AS = [
  // 'https://maps.app.goo.gl/XXXXXXXX',
  // 'https://www.instagram.com/yourpage',
  // 'https://www.facebook.com/yourpage',
];

// 3) Shop coordinates. Read automatically from MAP_EMBED in src/data/business.js
//    (the "q=23.08,72.54" part). Set manually only if that is missing.
const geoMatch = String(MAP_EMBED).match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
const GEO = geoMatch ? { lat: Number(geoMatch[1]), lng: Number(geoMatch[2]) } : null;
// =======================================================================

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => path.join(ROOT, ...p);
const TODAY = new Date().toISOString().slice(0, 10);

const NAME = BUSINESS.name;
const TITLE = `${NAME} | Pav Bhaji, Dosa – Chandlodiya`;
const H1 = "Ahmedabad's Favorite Pav Bhaji, Crispy Dosas & Sizzling Chinese.";
const DESC =
  'Live Pav Bhaji with Amul butter, Jain & Swaminarayan options, Dosa, Indo-Chinese & Pizza in Chandlodiya, Ahmedabad. Open 4:30–11:30 PM. Catering available.';
const SHORT_DESC =
  'Live Pav Bhaji, South Indian Dosa, Indo-Chinese, Sandwiches, Pulav and Pizza in Gayatri Nagar, Chandlodiya, Ahmedabad. Pure vegetarian, Jain and Swaminarayan options, Amul butter. Catering for weddings, parties and corporate events.';

const URL_HOME = `${SITE_URL}/`;
const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const LOGO = `${SITE_URL}/icon-512.png`;
const HOST = new URL(SITE_URL).host;

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonLd = (o) => JSON.stringify(o, null, 2).replace(/</g, '\\u003c');

// ---- menu grouping (same sections as the on-page Price List) ----------
const SECTIONS = [
  { title: 'Bhajipav', gu: 'ભાજીપાંઉ', prefix: 'bp-' },
  { title: 'Pulav', gu: 'પુલાવ', prefix: 'pu-' },
  { title: 'Add-ons', gu: 'એડ-ઓન', prefix: 'ad-' },
  { title: 'Dosa', gu: 'ઢોસા', prefix: 'do-' },
  { title: 'Uttapam', gu: 'ઉત્તપમ', prefix: 'ut-' },
  { title: 'Indo-Chinese & Rice', gu: 'ચાઈનીઝ', prefix: 'ch-' },
  { title: 'Sandwiches', gu: 'સેન્ડવીચ', prefix: 'sn-' },
  { title: 'Pizza', gu: 'પિઝા', prefix: 'pz-' },
].map((s) => ({ ...s, items: MENU.filter((i) => i.id.startsWith(s.prefix)) }));

const allPrices = MENU.flatMap((i) => i.variants.map((v) => v.price));
const mainPrices = MENU.filter((i) => !i.id.startsWith('ad-')).flatMap((i) => i.variants.map((v) => v.price));
const PRICE_RANGE = `₹${Math.min(...mainPrices)}–₹${Math.max(...allPrices)}`;

// ---- JSON-LD -----------------------------------------------------------
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const hh = (t) => `${String(t.h).padStart(2, '0')}:${String(t.m).padStart(2, '0')}`;

// street line + PIN are derived from BUSINESS.address so they always match the website
const POSTAL = (BUSINESS.address.match(/(\d{6})\s*$/) || [, '382481'])[1];
const STREET = BUSINESS.address
  .replace(/,?\s*Chandlodiya,?\s*Ahmedabad,?\s*Gujarat\s*\d{6}\s*$/i, '')
  .replace(/,\s*&,/g, ' &')
  .trim();
const MAP_LINK = GEO
  ? `https://www.google.com/maps/search/?api=1&query=${GEO.lat},${GEO.lng}`
  : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(BUSINESS.address);

const restaurant = {
  '@type': ['Restaurant', 'FastFoodRestaurant'],
  '@id': `${URL_HOME}#restaurant`,
  name: NAME,
  alternateName: [BUSINESS.gu, 'Jay Bhairav Pav Bhaji', 'Jay Bhairav Chinese Corner', 'Jay Bhairav Bhajipav Chandlodiya'],
  url: URL_HOME,
  image: [OG_IMAGE, LOGO],
  logo: LOGO,
  description: SHORT_DESC,
  telephone: BUSINESS.phoneTel.replace('tel:', ''),
  priceRange: PRICE_RANGE,
  currenciesAccepted: 'INR',
  address: {
    '@type': 'PostalAddress',
    streetAddress: STREET,
    addressLocality: 'Chandlodiya, Ahmedabad',
    addressRegion: 'Gujarat',
    postalCode: POSTAL,
    addressCountry: 'IN',
  },
  ...(GEO ? { geo: { '@type': 'GeoCoordinates', latitude: GEO.lat, longitude: GEO.lng } } : {}),
  hasMap: MAP_LINK,
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: days,
      opens: hh(BUSINESS.hours.open),
      closes: hh(BUSINESS.hours.close),
    },
  ],
  servesCuisine: ['Indian', 'Gujarati', 'Pav Bhaji', 'South Indian', 'Indo-Chinese', 'Street Food', 'Pizza', 'Sandwiches'],
  areaServed: ['Chandlodiya', 'Gayatri Nagar', 'Gota', 'Chandkheda', 'Ahmedabad'].map((n) => ({ '@type': 'Place', name: n })),
  knowsAbout: ['Pav Bhaji', 'Jain Pav Bhaji', 'Swaminarayan Pav Bhaji', 'Dosa', 'Indo-Chinese food', 'Wedding catering'],
  menu: `${URL_HOME}#pricelist`,
  acceptsReservations: false,
  potentialAction: {
    '@type': 'OrderAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `https://wa.me/${BUSINESS.whatsappNumber}`,
      actionPlatform: [
        'http://schema.org/DesktopWebPlatform',
        'http://schema.org/MobileWebPlatform',
        'http://schema.org/IOSPlatform',
        'http://schema.org/AndroidPlatform',
      ],
    },
    deliveryMethod: 'http://purl.org/goodrelations/v1#DeliveryModePickUp',
  },
  hasMenu: {
    '@type': 'Menu',
    '@id': `${URL_HOME}#menu`,
    name: `${NAME} Menu`,
    url: `${URL_HOME}#pricelist`,
    inLanguage: 'en-IN',
    hasMenuSection: SECTIONS.map((s) => ({
      '@type': 'MenuSection',
      name: s.title,
      hasMenuItem: s.items.map((i) => ({
        '@type': 'MenuItem',
        name: i.en,
        alternateName: i.gu,
        description: i.desc,
        suitableForDiet: 'https://schema.org/VegetarianDiet',
        ...(i.onRequest
          ? {}
          : {
              offers: i.variants.map((v) => ({
                '@type': 'Offer',
                ...(v.label !== 'Regular' ? { name: v.label } : {}),
                price: String(v.price),
                priceCurrency: 'INR',
              })),
            }),
      })),
    })),
  },
  ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
};

const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${URL_HOME}#website`,
      url: URL_HOME,
      name: NAME,
      inLanguage: 'en-IN',
      publisher: { '@id': `${URL_HOME}#restaurant` },
    },
    restaurant,
  ],
};

// ---- <head> block ------------------------------------------------------
const headBlock = `<!--SEO:HEAD:START (generated by scripts/generate-seo.mjs, do not edit by hand)-->
    <title>${esc(TITLE)}</title>
    <meta name="description" content="${esc(DESC)}" />
    <link rel="canonical" href="${URL_HOME}" />
    <link rel="alternate" hreflang="en-IN" href="${URL_HOME}" />
    <link rel="alternate" hreflang="x-default" href="${URL_HOME}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta name="author" content="${esc(NAME)}" />
    <meta name="application-name" content="${esc(BUSINESS.shortName)}" />
    <meta name="apple-mobile-web-app-title" content="${esc(BUSINESS.shortName)}" />
    <meta name="format-detection" content="telephone=yes" />
    <meta name="geo.region" content="IN-GJ" />
    <meta name="geo.placename" content="Chandlodiya, Ahmedabad" />${
      GEO ? `\n    <meta name="geo.position" content="${GEO.lat};${GEO.lng}" />\n    <meta name="ICBM" content="${GEO.lat}, ${GEO.lng}" />` : ''
    }

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(NAME)}" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:title" content="${esc(TITLE)}" />
    <meta property="og:description" content="${esc(DESC)}" />
    <meta property="og:url" content="${URL_HOME}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:secure_url" content="${OG_IMAGE}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(NAME)}, live pav bhaji and Chinese corner in Chandlodiya, Ahmedabad" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(TITLE)}" />
    <meta name="twitter:description" content="${esc(DESC)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />
    <meta name="twitter:image:alt" content="${esc(NAME)}, Chandlodiya, Ahmedabad" />

    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />

    <script type="application/ld+json">
${jsonLd(graph)}
    </script>
    <!--SEO:HEAD:END-->`;

// ---- <noscript> crawlable snapshot -------------------------------------
const priceLine = (i) =>
  i.onRequest
    ? 'price on request'
    : i.variants.map((v) => (v.label === 'Regular' ? `₹${v.price}` : `${v.label} ₹${v.price}`)).join(' / ');

const snapshot = `<!--SEO:BODY:START (generated by scripts/generate-seo.mjs, do not edit by hand)-->
    <noscript>
      <header>
        <p>${esc(NAME)} · ${esc(BUSINESS.gu)}</p>
        <h1>${esc(H1)}</h1>
        <p>${esc(SHORT_DESC)}</p>
        <p>
          Call <a href="${BUSINESS.phoneTel}">${esc(BUSINESS.phoneDisplay)}</a> ·
          <a href="https://wa.me/${BUSINESS.whatsappNumber}">Order on WhatsApp</a> ·
          Open ${esc(BUSINESS.hours.label.replace('Every day, ', 'every day '))}
        </p>
      </header>
      <main>
        <section>
          <h2>Our Specialities | અમારી વાનગીઓ</h2>
          <ul>
            <li>Live Bhajipav (પાંઉ ભાજી) with Amul butter or oil, including Jain and Swaminarayan Bhajipav</li>
            <li>Pulav, Cheese Pulav, Special Bhairav Pulav</li>
            <li>South Indian: Masala Dosa, Paper Dosa, Mysore Dosa, Rava Dosa, Uttapam</li>
            <li>Indo-Chinese (ચાઈનીઝ): Manchurian, Hakka Noodles, Fried Rice, Chinese Bhel, Paneer Chilli</li>
            <li>Sandwiches, Grilled Sandwiches and Pizza</li>
            <li>Catering for weddings, family functions, parties and corporate events (શુભ પ્રસંગે ઓર્ડર લેવામાં આવશે)</li>
          </ul>
        </section>
        <section>
          <h2>Menu and Price List (₹)</h2>
${SECTIONS.map(
  (s) => `          <h3>${esc(s.title)} | ${esc(s.gu)}</h3>
          <ul>
${s.items.map((i) => `            <li>${esc(i.en)} (${esc(i.gu)}) – ${esc(priceLine(i))}</li>`).join('\n')}
          </ul>`
).join('\n')}
        </section>
        <section>
          <h2>Catering and Bulk Orders in Ahmedabad</h2>
          <p>We accept all catering, wedding, party and corporate orders. Enquire on <a href="https://wa.me/${BUSINESS.whatsappNumber}">WhatsApp</a> or call <a href="${BUSINESS.phoneTel}">${esc(BUSINESS.phoneDisplay)}</a>.</p>
        </section>
        <section>
          <h2>Location and Timings</h2>
          <address>${esc(NAME)}, ${esc(BUSINESS.address)}</address>
          <p>${esc(BUSINESS.hours.label)}. Phone: <a href="${BUSINESS.phoneTel}">${esc(BUSINESS.phoneDisplay)}</a>.</p>
          <p><a href="${esc(GEO ? `https://www.google.com/maps/dir/?api=1&destination=${GEO.lat},${GEO.lng}` : MAP_LINK)}">Get directions</a></p>
        </section>
      </main>
      <footer><p>© ${new Date().getFullYear()} ${esc(NAME)}. Proprietor: ${esc(BUSINESS.proprietor)}.</p></footer>
    </noscript>
    <!--SEO:BODY:END-->`;

// ---- write index.html --------------------------------------------------
const indexPath = P('index.html');
let html = fs.readFileSync(indexPath, 'utf8');
const swap = (src, tag, block) => {
  const re = new RegExp(`<!--SEO:${tag}:START[\\s\\S]*?<!--SEO:${tag}:END-->`);
  if (!re.test(src)) throw new Error(`Marker SEO:${tag} not found in index.html. Use the index.html provided with this script.`);
  return src.replace(re, () => block);
};
html = swap(html, 'HEAD', headBlock);
html = swap(html, 'BODY', snapshot);
fs.writeFileSync(indexPath, html);

// ---- public/ files -----------------------------------------------------
fs.mkdirSync(P('public'), { recursive: true });
const w = (f, c) => fs.writeFileSync(P('public', f), c);

w(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${URL_HOME}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${OG_IMAGE}</image:loc>
      <image:title>${esc(NAME)}</image:title>
      <image:caption>Pav bhaji, dosa and Chinese in Chandlodiya, Ahmedabad</image:caption>
    </image:image>
  </url>
</urlset>
`
);

w(
  'robots.txt',
  `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`
);

w(
  'site.webmanifest',
  JSON.stringify(
    {
      name: NAME,
      short_name: BUSINESS.shortName,
      description: DESC,
      lang: 'en-IN',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      background_color: '#FFFDF7',
      theme_color: '#B91C1C',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2
  ) + '\n'
);

const wantWww = HOST.startsWith('www.');
const bare = HOST.replace(/^www\./, '');
const hostRe = HOST.replace(/\./g, '\\.');
const otherRe = (wantWww ? bare : 'www.' + bare).replace(/\./g, '\\.');
w(
  '.htaccess',
  `# Generated by scripts/generate-seo.mjs  (Apache / Hostinger / cPanel / GoDaddy)
# Canonical host: ${HOST}  (https only)

<IfModule mod_rewrite.c>
  RewriteEngine On

  # 1) always https (works behind Cloudflare / proxies too)
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !https
  RewriteRule ^ https://${HOST}%{REQUEST_URI} [L,R=301]

  # 2) one canonical host (${wantWww ? 'non-www -> www' : 'www -> non-www'})
  RewriteCond %{HTTP_HOST} ^${otherRe}$ [NC]
  RewriteRule ^ https://${HOST}%{REQUEST_URI} [L,R=301]
</IfModule>

# gzip
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript application/json application/ld+json image/svg+xml application/xml text/xml application/manifest+json
</IfModule>

# browser caching
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType text/javascript "access plus 1 year"
  ExpiresByType image/png "access plus 1 month"
  ExpiresByType image/jpeg "access plus 1 month"
  ExpiresByType image/x-icon "access plus 1 month"
  ExpiresByType image/svg+xml "access plus 1 month"
  ExpiresByType application/manifest+json "access plus 1 week"
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
</IfModule>

AddType application/manifest+json .webmanifest
ErrorDocument 404 /index.html
`
);

w(
  '_headers',
  `# Generated by scripts/generate-seo.mjs  (Netlify / Cloudflare Pages)
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/*.png
  Cache-Control: public, max-age=2592000
/*.jpg
  Cache-Control: public, max-age=2592000
/index.html
  Cache-Control: public, max-age=0, must-revalidate
/sitemap.xml
  Cache-Control: public, max-age=3600
`
);

// ---- report ------------------------------------------------------------
const warn = [];
// Safety net: never publish a LIVE production build that still points to the placeholder domain.
if (SITE_URL.includes('YOURDOMAIN') && (process.env.VERCEL_ENV === 'production' || process.env.SEO_STRICT === '1')) {
  throw new Error('SITE_URL is still the placeholder (www.YOURDOMAIN.com). Set your real domain in scripts/generate-seo.mjs or in the SITE_URL environment variable, then build again.');
}
if (SITE_URL.includes('YOURDOMAIN')) warn.push('SITE_URL is still the placeholder. Set your real domain at the top of scripts/generate-seo.mjs');
if (DESC.length > 160) warn.push(`Description is ${DESC.length} chars (Google shows ~155-160)`);
console.log(`SEO files generated for ${SITE_URL}`);
console.log(`  title: ${TITLE.length} chars | description: ${DESC.length} chars | menu items: ${MENU.length} | priceRange: ${PRICE_RANGE}`);
warn.forEach((m) => console.log('  WARNING: ' + m));
