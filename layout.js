export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const nl2br = (s = '') => esc(s).replace(/\n/g, '<br>');
export const listOf = (s = '') => String(s).split('\n').map((l) => l.trim()).filter(Boolean);

const ICONS = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3.6 6.4l8.4 6 8.4-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2A17 17 0 014.5 5.7 2 2 0 016.5 3.5z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 5.4a3.2 3.2 0 010 5.4M17.5 14.8c1.9.6 3 2.3 3 4.7"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 5.5l10 6.5-10 6.5z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.5l5 5L19 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="M8.3 10.8l7.4-4M8.3 13.2l7.4 4"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.5-3h-3V8.7c0-.9.3-1.5 1.6-1.5H17V4.6c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.2H8.5v3H11V21z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r="0.9" fill="currentColor" stroke="none"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 8.4a3 3 0 00-2.1-2.1C17.2 5.8 12 5.8 12 5.8s-5.2 0-6.9.5A3 3 0 003 8.4 31 31 0 002.6 12 31 31 0 003 15.6a3 3 0 002.1 2.1c1.7.5 6.9.5 6.9.5s5.2 0 6.9-.5a3 3 0 002.1-2.1A31 31 0 0021.4 12 31 31 0 0021 8.4zM10.4 14.9V9.1L15 12z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 10.5L12 4l8 6.5V20H4z"/><path d="M9.5 20v-5.5h5V20"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 4.5h6a3 3 0 013 3V20a2.5 2.5 0 00-2.5-2.5H4z"/><path d="M20 4.5h-6a3 3 0 00-3 3V20a2.5 2.5 0 012.5-2.5H20z"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-5 4 4 3-3 4 4"/></svg>',
  inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3.5 13.5L6 5h12l2.5 8.5v5h-17z"/><path d="M3.5 13.5H9l1 2h4l1-2h5.5"/></svg>',
  calendar2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="16" rx="2"/><path d="M3.5 9.5h17M8 3v3M16 3v3M8 13h3M13 13h3M8 17h3"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3.5l1.4 2.2 2.6-.5.5 2.6 2.2 1.4-1.3 2.3 1.3 2.3-2.2 1.4-.5 2.6-2.6-.5L12 20.5l-1.4-2.2-2.6.5-.5-2.6L5.3 14.8l1.3-2.3-1.3-2.3 2.2-1.4.5-2.6 2.6.5z"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 5H6v14h8M17 8l4 4-4 4M11 12h10"/></svg>',
};

export const icon = (name, cls = '') => (ICONS[name] ? ICONS[name].replace('<svg ', `<svg class="${cls}" `) : '');

export function logo(size = 40, tone = 'var(--forest)') {
  return `<svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 44 44" fill="none" aria-hidden="true">
    <circle cx="22" cy="22" r="20.5" stroke="${tone}" stroke-opacity=".25"/>
    <path d="M22 8v28M14 16h16" stroke="${tone}" stroke-width="1.8"/>
    <path d="M22 27c-4.5-2.2-6.6-5.4-6.6-9.3 4.1.2 6.6 2.3 6.6 6.2 0-3.9 2.5-6 6.6-6.2 0 3.9-2.1 7.1-6.6 9.3z" stroke="${tone}" stroke-width="1.3"/>
  </svg>`;
}

export function header(settings, active = '') {
  const nav = [
    ['/', 'Home', 'home'],
    ['/about', 'About Us', 'about'],
    ['/ministries', 'Ministries', 'ministries'],
    ['/services', 'Services & Events', 'services'],
  ];
  const links = nav
    .map(([href, label, key]) => `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('');
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="/" aria-label="${esc(settings.church_name)} home">
        ${logo(40)}
        <span class="brand-text"><b>Jesus Glory Center</b><span>Ministries</span></span>
      </a>
      <nav class="nav" aria-label="Main navigation">${links}</nav>
      <div class="nav-cta"><a class="btn btn-primary btn-sm" href="/#visit">Plan your visit</a></div>
      <button class="burger" id="burger" aria-expanded="false" aria-controls="mobileNav" aria-label="Open menu"><span></span><span></span><span></span></button>
    </div>
  </header>
  <nav class="mobile-nav" id="mobileNav" hidden aria-label="Mobile navigation">
    ${links}
    <a href="/#visit" class="btn btn-primary">Plan your visit</a>
  </nav>`;
}

export function footer(settings) {
  const year = new Date().getFullYear();
  return `<footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="/">${logo(42, 'var(--brass-soft)')}<span class="brand-text"><b>Jesus Glory Center</b><span>Ministries</span></span></a>
          <p>${esc(settings.tagline || '')}</p>
          <div class="socials">
            <a href="${esc(settings.facebook || '#')}" aria-label="Facebook" rel="noopener" target="_blank">${icon('facebook')}</a>
            <a href="${esc(settings.instagram || '#')}" aria-label="Instagram" rel="noopener" target="_blank">${icon('instagram')}</a>
            <a href="${esc(settings.youtube || '#')}" aria-label="YouTube" rel="noopener" target="_blank">${icon('youtube')}</a>
            <a href="mailto:${esc(settings.email || '')}" aria-label="Email the church">${icon('mail')}</a>
          </div>
        </div>
        <div>
          <h4>Explore</h4>
          <ul class="footer-links">
            <li><a href="/">Home</a></li>
            <li><a href="/about">About us</a></li>
            <li><a href="/ministries">Ministries</a></li>
            <li><a href="/services">Services &amp; events</a></li>
            <li><a href="/services#calendar">Calendar</a></li>
          </ul>
        </div>
        <div>
          <h4>Gather with us</h4>
          <ul class="footer-links">
            <li>Sunday service</li>
            <li>Word Fest · Wed–Fri</li>
            <li>Men's Breakfast · 3rd Sat</li>
            <li>When Women Pray · 3rd Sat</li>
            <li>Keshon Prayer · last Fri</li>
          </ul>
        </div>
        <div>
          <h4>Find us</h4>
          <ul class="footer-contact">
            <li>${icon('pin')} ${esc(settings.location || '')}</li>
            <li><a href="tel:${esc((settings.phone || '').replace(/\s/g, ''))}">${esc(settings.phone || '')}</a></li>
            <li><a href="mailto:${esc(settings.email || '')}">${esc(settings.email || '')}</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${year} ${esc(settings.church_name || 'Jesus Glory Center Ministries')}. All rights reserved.</span>
        <span>Thogoto Vocational Training Center · <a href="/admin">Administrator</a></span>
      </div>
    </div>
  </footer>`;
}

export function layout({ title, description, body, settings, active = '', jsonLd = '', data = null }) {
  const payload = data
    ? `<script type="application/json" id="siteData">${JSON.stringify({
        ministries: data.ministries,
        services: data.services,
        events: data.events,
      }).replace(/</g, '\\u003c')}</script>
    <script type="application/json" id="galleryData">${JSON.stringify(data.gallery).replace(/</g, '\\u003c')}</script>`
    : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#17332b">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="/img/hero-worship.jpg">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/assets/site.css">
${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
</head>
<body>
${header(settings, active)}
<main id="main">
${body}
</main>
${footer(settings)}
${payload}
<div id="modalRoot"></div>
<div id="lightboxRoot"></div>
<div id="toastRoot" aria-live="polite"></div>
<script src="/assets/site.js" type="module"></script>
</body>
</html>`;
}
