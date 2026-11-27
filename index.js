import { db, getPublicData, getSettings, isAuthed, readCookie } from './db.js';
import { layout, esc } from './render/layout.js';
import { homePage } from './render/home.js';
import { aboutPage } from './render/about.js';
import { ministriesPage } from './render/ministries.js';
import { servicesPage } from './render/services.js';
import { adminPage } from './render/admin.js';
import { handleAdminApi } from './admin-api.js';
import { handleMedia } from './media.js';

const pages = [
  { path: '/', active: 'home', title: 'Jesus Glory Center Ministries | A church family at Thogoto', description: 'Jesus Glory Center Ministries is a Christ-centred church family at Thogoto Vocational Training Center. Sunday worship, midweek Word Fest, prayer nights and ministry for every generation.', render: homePage },
  { path: '/about', active: 'about', title: 'About Us | Jesus Glory Center Ministries', description: 'Meet Jesus Glory Center Ministries — our story, vision, mission, values, beliefs and the leadership of Bishop Geoffrey Gachie and Rev. Pst. Dr. Lizzie Gachie at Thogoto.', render: aboutPage },
  { path: '/ministries', active: 'ministries', title: 'Ministries | Jesus Glory Center Ministries', description: "Explore the Men's, Women's, Children's and Youth Ministries of Jesus Glory Center Ministries — vision, programmes, leaders, meeting times and how to join.", render: ministriesPage },
  { path: '/services', active: 'services', title: 'Services & Events | Jesus Glory Center Ministries', description: 'Sunday service, midweek Word Fest, Men’s Breakfast, When Women Pray, Bible Study and Keshon Overnight Prayer — schedules, calendar and upcoming events at Thogoto.', render: servicesPage },
];

function html(body, status = 200, extra = {}) {
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', ...extra },
  });
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (err) {
      return new Response(
        `<!doctype html><meta charset="utf-8"><title>Server error</title><pre style="font:13px/1.5 monospace;padding:1.5rem;white-space:pre-wrap">${String(err && err.stack || err).replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c])}</pre>`,
        { status: 500, headers: { 'content-type': 'text/html; charset=utf-8' } }
      );
    }
  },
};

async function handle(request, env) {
  {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path.startsWith('/media/')) return handleMedia(request, env, path);

    if (path.startsWith('/api/')) {
      try {
        return await handleApi(request, env, path);
      } catch (err) {
        return new Response(JSON.stringify({ ok: false, error: String(err && err.message || err) }), {
          status: 500,
          headers: { 'content-type': 'application/json' },
        });
      }
    }

    if (path === '/admin') {
      if (!(await isAuthed(request, env))) {
        return html(adminLoginHtml(), 200);
      }
      return html(await adminPage(request, env));
    }

    if (path === '/sitemap.xml') {
      const base = url.origin;
      const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemap.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${base}${p.path}</loc><priority>${p.path === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>`;
      return new Response(body, { headers: { 'content-type': 'application/xml' } });
    }

    if (path === '/robots.txt') {
      return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${url.origin}/sitemap.xml\n`, {
        headers: { 'content-type': 'text/plain' },
      });
    }

    const page = pages.find((p) => p.path === path);
    if (page) {
      const data = await getPublicData(env);
      const jsonLd = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Church',
        name: data.settings.church_name,
        description: page.description,
        address: data.settings.location,
        telephone: data.settings.phone,
        email: data.settings.email,
        url: url.origin,
      });
      return html(
        layout({
          title: page.title,
          description: page.description,
          body: page.render(data),
          settings: data.settings,
          active: page.active,
          jsonLd,
          data,
        })
      );
    }

    return env.ASSETS.fetch(request);
  }
}

async function handleApi(request, env, path) {
  if (path === '/api/enquiries' && request.method === 'POST') {
    const form = await request.json().catch(() => null);
    if (!form) return json({ ok: false, error: 'Invalid request.' }, 400);
    const name = String(form.name || '').trim();
    const email = String(form.email || '').trim();
    const message = String(form.message || '').trim();
    if (name.length < 2) return json({ ok: false, field: 'name', error: 'Please enter your name.' }, 400);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return json({ ok: false, field: 'email', error: 'Please enter a valid email address.' }, 400);
    if (message.length < 5) return json({ ok: false, field: 'message', error: 'Please write a short message.' }, 400);
    if (String(form.website || '').trim()) return json({ ok: true });
    const d = await db(env);
    await d
      .prepare('INSERT INTO enquiries (name,email,phone,kind,ministry,message) VALUES (?,?,?,?,?,?)')
      .bind(name, email, String(form.phone || '').slice(0, 40), String(form.kind || 'General enquiry'), String(form.kind || ''), message.slice(0, 2000))
      .run();
    return json({ ok: true, message: 'Thank you — your message has reached the church office. We will be in touch soon.' });
  }

  if (path === '/api/heroes') {
    const data = await getPublicData(env);
    return json(data.heroes, 200, { 'cache-control': 'no-store' });
  }

  if (path === '/api/events') {
    const data = await getPublicData(env);
    return json(data.events, 200, { 'cache-control': 'no-store' });
  }

  return handleAdminApi(request, env, path);
}

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...extra },
  });
}

function adminLoginHtml() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Administrator sign in | Jesus Glory Center Ministries</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/assets/site.css">
</head><body>
<main class="login-wrap">
  <div class="login-card">
    <a class="brand" href="/" style="margin-bottom:1.2rem">
      <svg class="brand-mark" width="38" height="38" viewBox="0 0 44 44" fill="none" aria-hidden="true"><circle cx="22" cy="22" r="20.5" stroke="#17332b" stroke-opacity=".25"/><path d="M22 8v28M14 16h16" stroke="#17332b" stroke-width="1.8"/><path d="M22 27c-4.5-2.2-6.6-5.4-6.6-9.3 4.1.2 6.6 2.3 6.6 6.2 0-3.9 2.5-6 6.6-6.2 0 3.9-2.1 7.1-6.6 9.3z" stroke="#17332b" stroke-width="1.3"/></svg>
      <span class="brand-text"><b>Jesus Glory Center</b><span>Administrator</span></span>
    </a>
    <h1>Sign in</h1>
    <p>Manage the website content, events and enquiries.</p>
    <form id="loginForm" novalidate>
      <div class="field" style="margin-bottom:.8rem">
        <label for="adminPassword">Administrator password</label>
        <input id="adminPassword" name="password" type="password" autocomplete="current-password" required>
        <span class="err" id="loginErr"></span>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%">Sign in</button>
    </form>
    <div id="setupBox" class="hidden" style="margin-top:1.4rem;border-top:1px solid var(--line);padding-top:1.2rem">
      <p class="small" style="color:var(--clay)"><b>First-time setup.</b> No administrator password exists yet. Create one below — it is stored as a salted hash, never in plain text.</p>
      <form id="setupForm" novalidate>
        <div class="field" style="margin-bottom:.6rem">
          <label for="newPassword">Choose a password (at least 10 characters)</label>
          <input id="newPassword" name="password" type="password" autocomplete="new-password" minlength="10" required>
        </div>
        <div class="field" style="margin-bottom:.8rem">
          <label for="newPassword2">Confirm password</label>
          <input id="newPassword2" name="confirm" type="password" autocomplete="new-password" minlength="10" required>
          <span class="err" id="setupErr"></span>
        </div>
        <button class="btn btn-primary" type="submit" style="width:100%">Create administrator password</button>
      </form>
    </div>
    <p class="small muted" style="margin-top:1.2rem"><a href="/">← Back to the website</a></p>
  </div>
</main>
<script type="module">
const $ = (s) => document.querySelector(s);
const loginForm = $('#loginForm'), setupBox = $('#setupBox');
async function status() {
  const r = await fetch('/api/admin/status'); const j = await r.json();
  if (!j.exists) { setupBox.classList.remove('hidden'); loginForm.classList.add('hidden'); }
}
status();
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const password = $('#adminPassword').value;
  const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password }) });
  const j = await r.json();
  if (j.ok) location.reload(); else { $('#loginErr').textContent = j.error || 'Sign in failed.'; }
});
$('#setupForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const p = $('#newPassword').value, c = $('#newPassword2').value;
  if (p !== c) { $('#setupErr').textContent = 'The two passwords do not match.'; return; }
  const r = await fetch('/api/admin/setup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: p }) });
  const j = await r.json();
  if (j.ok) location.reload(); else { $('#setupErr').textContent = j.error || 'Could not create the password.'; }
});
</script>
</body></html>`;
}
