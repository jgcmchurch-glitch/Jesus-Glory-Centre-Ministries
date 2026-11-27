import { listOf } from './layout.js';
import { galleryGrid } from './components.js';

const nav = [
  ['overview', 'Overview', 'home'],
  ['hero', 'Hero images', 'image'],
  ['home', 'Homepage text', 'book'],
  ['ministries', 'Ministries', 'users'],
  ['services', 'Services', 'calendar'],
  ['events', 'Events', 'calendar2'],
  ['history', 'Church history', 'book'],
  ['gallery', 'Gallery', 'image'],
  ['leaders', 'Leadership', 'users'],
  ['beliefs', 'Values & beliefs', 'book'],
  ['enquiries', 'Enquiries', 'inbox'],
  ['settings', 'Site settings & security', 'settings'],
];

export async function adminPage(request, env) {
  const user = 'Administrator';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Administrator dashboard | Jesus Glory Center Ministries</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/admin.css">
</head>
<body>
<div class="admin-shell">
  <aside class="admin-side">
    <a class="brand" href="/" style="text-decoration:none">
      <svg class="brand-mark" width="34" height="34" viewBox="0 0 44 44" fill="none" aria-hidden="true"><circle cx="22" cy="22" r="20.5" stroke="#ddc08a" stroke-opacity=".4"/><path d="M22 8v28M14 16h16" stroke="#ddc08a" stroke-width="1.8"/><path d="M22 27c-4.5-2.2-6.6-5.4-6.6-9.3 4.1.2 6.6 2.3 6.6 6.2 0-3.9 2.5-6 6.6-6.2 0 3.9-2.1 7.1-6.6 9.3z" stroke="#ddc08a" stroke-width="1.3"/></svg>
      <span class="brand-text"><b style="color:var(--ivory)">Church admin</b><span style="color:rgba(247,243,234,.5)">Jesus Glory Center</span></span>
    </a>
    <nav class="admin-nav" id="adminNav" aria-label="Dashboard sections">
      ${nav
        .map(
          ([key, label, ic], i) => `<button type="button" data-view="${key}"${i === 0 ? ' aria-current="true"' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${glyph(ic)}</svg>${label}</button>`
        )
        .join('')}
    </nav>
    <div class="admin-side-foot">
      <a href="/" target="_blank" rel="noopener">View website ↗</a>
      <button type="button" class="admin-logout" id="logoutBtn">Sign out</button>
    </div>
  </aside>

  <main class="admin-main" id="adminMain">
    <div class="admin-head">
      <div>
        <h1 id="viewTitle">Overview</h1>
        <p id="viewSub">Manage every part of the website without touching code.</p>
      </div>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap">
        <a class="btn btn-outline btn-sm" href="/" target="_blank" rel="noopener">Open website</a>
        <button class="btn btn-primary btn-sm" type="button" id="refreshBtn">Refresh data</button>
      </div>
    </div>
    <div id="view"></div>
  </main>
</div>
<div id="toastRoot" aria-live="polite"></div>
<script type="module" src="/assets/admin.js"></script>
<script type="application/json" id="bootstrap">${JSON.stringify({ nav, user }).replace(/</g, '\\u003c')}</script>
</body>
</html>`;
}

function glyph(name) {
  return {
    home: '<path d="M4 10.5L12 4l8 6.5V20H4z"/><path d="M9.5 20v-5.5h5V20"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-5 4 4 3-3 4 4"/>',
    book: '<path d="M4 4.5h6a3 3 0 013 3V20a2.5 2.5 0 00-2.5-2.5H4z"/><path d="M20 4.5h-6a3 3 0 00-3 3V20a2.5 2.5 0 012.5-2.5H20z"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 5.4a3.2 3.2 0 010 5.4M17.5 14.8c1.9.6 3 2.3 3 4.7"/>',
    calendar: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar2: '<rect x="3.5" y="4.5" width="17" height="16" rx="2"/><path d="M3.5 9.5h17M8 3v3M16 3v3"/>',
    inbox: '<path d="M3.5 13.5L6 5h12l2.5 8.5v5h-17z"/><path d="M3.5 13.5H9l1 2h4l1-2h5.5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5l1.4 2.2 2.6-.5.5 2.6 2.2 1.4-1.3 2.3 1.3 2.3-2.2 1.4-.5 2.6-2.6-.5L12 20.5l-1.4-2.2-2.6.5-.5-2.6L5.3 14.8l1.3-2.3-1.3-2.3 2.2-1.4.5-2.6 2.6.5z"/>',
  }[name];
}
