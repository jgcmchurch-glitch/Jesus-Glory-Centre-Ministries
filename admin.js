const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const e = (s = '') => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const state = { settings: {}, heroes: [], milestones: [], ministries: [], services: [], events: [], leaders: [], beliefs: [], values: [], gallery: [], enquiries: [] };

async function api(path, opts = {}) {
  const r = await fetch(path, { headers: { 'content-type': 'application/json', ...(opts.headers || {}) }, ...opts });
  if (r.status === 401) { location.href = '/admin'; throw new Error('Not authorised'); }
  const text = await r.text();
  let j;
  try { j = JSON.parse(text); } catch { j = { ok: false, error: 'Unexpected response from the server.' }; }
  return j;
}

function toast(msg, tone = 'ok') {
  const host = $('#toastRoot');
  host.innerHTML = `<div class="toast" style="${tone === 'error' ? 'background:#a4502f;color:#fff' : ''}">${e(msg)}</div>`;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (host.innerHTML = ''), 3400);
}

async function load() {
  const [settings, ...tables] = await Promise.all([
    api('/api/admin/settings'),
    ...['heroes', 'milestones', 'ministries', 'services', 'events', 'leaders', 'beliefs', 'values', 'gallery', 'enquiries'].map((t) =>
      api('/api/admin/' + t)
    ),
  ]);
  state.settings = settings.settings || {};
  const keys = ['heroes', 'milestones', 'ministries', 'services', 'events', 'leaders', 'beliefs', 'values', 'gallery', 'enquiries'];
  tables.forEach((res, i) => (state[keys[i]] = res.items || []));
}

/* ---------------- views ---------------- */

const views = {};

views.overview = () => {
  const upcoming = state.events.filter((x) => new Date(x.starts_at) >= new Date()).length;
  const newEnq = state.enquiries.filter((x) => x.status === 'New').length;
  return `
  <div class="dash-cards">
    <div class="dash-card"><b>${state.ministries.length}</b><span>Ministries published</span></div>
    <div class="dash-card"><b>${upcoming}</b><span>Upcoming events</span></div>
    <div class="dash-card"><b>${state.gallery.length}</b><span>Gallery photographs</span></div>
    <div class="dash-card"><b>${newEnq}</b><span>New enquiries</span></div>
  </div>
  <div class="admin-grid2">
    <div class="panel">
      <h2>What you can manage here</h2>
      <ul class="check-list">
        <li>Hero images, headings and both hero buttons</li>
        <li>Homepage welcome text, quote and signature</li>
        <li>Ministries: descriptions, leaders, schedules, activities</li>
        <li>Services: days, times, venues and notes</li>
        <li>Events: publish, unpublish, reschedule or delete</li>
        <li>History milestones and gallery photographs</li>
        <li>Vision, mission, values, beliefs and leadership profiles</li>
        <li>Visitor enquiries and ministry interest submissions</li>
      </ul>
    </div>
    <div class="panel">
      <h2>Recent enquiries</h2>
      ${
        state.enquiries.length
          ? state.enquiries
              .slice(0, 4)
              .map(
                (q) => `<div class="admin-row" style="margin-bottom:.5rem">
          <div class="grow"><b>${e(q.name)} · <span class="chip ${q.status === 'New' ? 'draft' : 'live'}">${e(q.status)}</span></b>
          <small>${e(q.kind)} · ${new Date(q.created_at + 'Z').toLocaleDateString()}</small></div></div>`
              )
              .join('')
          : '<p class="muted small">No enquiries yet. Messages sent through the website forms appear here.</p>'
      }
      ${state.enquiries.length ? `<button class="btn btn-outline btn-sm" style="margin-top:.8rem" data-goto="enquiries">Open all enquiries</button>` : ''}
    </div>
  </div>
  <div class="panel">
    <h2>Quick actions</h2>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap">
      <button class="btn btn-primary btn-sm" data-goto="hero">Change hero images</button>
      <button class="btn btn-outline btn-sm" data-goto="events">Create an event</button>
      <button class="btn btn-outline btn-sm" data-goto="gallery">Upload photographs</button>
      <button class="btn btn-outline btn-sm" data-goto="home">Edit homepage text</button>
      <button class="btn btn-outline btn-sm" data-goto="services">Update service times</button>
    </div>
  </div>`;
};

/* ---------- generic editor helpers ---------- */

function uploadField(name, value, label = 'Image') {
  return `<div class="field full">
    <label>${e(label)}</label>
    <label class="uploader">
      <input type="file" accept="image/*" data-upload="${name}">
      <b>Choose an image to upload</b>
      <span>JPG, PNG, WEBP or GIF · up to 2.5 MB</span>
    </label>
    <input type="text" name="${name}" value="${e(value)}" placeholder="/img/… or upload above" style="margin-top:.5rem">
    <div class="upload-preview" data-preview="${name}">${value ? `<figure><img src="${e(value)}" alt=""><button type="button" data-clear="${name}" aria-label="Remove image">×</button></figure>` : ''}</div>
  </div>`;
}

function textField(name, label, value, { full = false, type = 'text', hint = '', rows } = {}) {
  const cls = full ? 'field full' : 'field';
  if (rows) {
    return `<div class="${cls}"><label>${e(label)}</label><textarea name="${name}" rows="${rows}">${e(value)}</textarea>${hint ? `<span class="small muted">${e(hint)}</span>` : ''}</div>`;
  }
  return `<div class="${cls}"><label>${e(label)}</label><input name="${name}" type="${type}" value="${e(value)}">${hint ? `<span class="small muted">${e(hint)}</span>` : ''}</div>`;
}

function bindUploads(root, onDone) {
  $$('input[data-upload]', root).forEach((input) => {
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      const name = input.dataset.upload;
      const fd = new FormData();
      fd.append('file', file);
      const up = $('.uploader', input.closest('.field'));
      const label = $('b', up);
      const old = label.textContent;
      label.textContent = 'Uploading…';
      const r = await fetch('/media/' + crypto.randomUUID(), { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({ ok: false, error: 'Upload failed.' }));
      label.textContent = old;
      if (!j.ok) { toast(j.error || 'Upload failed.', 'error'); return; }
      const target = $(`input[name="${name}"]`, root);
      if (target) target.value = j.url;
      $(`[data-preview="${name}"]`, root).innerHTML = `<figure><img src="${j.url}" alt=""><button type="button" data-clear="${name}" aria-label="Remove image">×</button></figure>`;
      toast('Image uploaded.');
      onDone && onDone(j.url);
    });
  });
  $$('[data-clear]', root).forEach((b) =>
    b.addEventListener('click', () => {
      const name = b.dataset.clear;
      $(`input[name="${name}"]`, root).value = '';
      $(`[data-preview="${name}"]`, root).innerHTML = '';
    })
  );
}

function formValues(root) {
  const out = {};
  $$('input, textarea, select', root).forEach((el) => {
    if (!el.name || el.type === 'file') return;
    if (el.type === 'checkbox') out[el.name] = el.checked;
    else out[el.name] = el.value;
  });
  return out;
}

/* ---------- heroes ---------- */

views.hero = () => `
  <div class="panel">
    <h2>Hero slideshow</h2>
    <p class="small muted">Each slide has its own image, heading, description and two buttons. The first slide loads first; the rest rotate automatically. Use the arrows to reorder.</p>
    <div class="hero-preview" style="margin-top:1rem">
      ${state.heroes
        .map(
          (h, i) => `<div class="hero-mini">
        <img src="${e(h.image)}" alt="">
        <div class="hm-body"><b>${e(h.heading || 'Untitled slide')}</b>
        <div class="row-actions">
          <button class="btn btn-outline btn-sm" data-hero-edit="${h.id}">Edit</button>
          <button class="btn btn-outline btn-sm" data-hero-move="${h.id}|up" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button class="btn btn-outline btn-sm" data-hero-move="${h.id}|down" ${i === state.heroes.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="btn btn-outline btn-sm" data-hero-del="${h.id}">Delete</button>
        </div></div>
      </div>`
        )
        .join('')}
    </div>
    <div style="margin-top:1rem"><button class="btn btn-primary" data-hero-new>Add a hero slide</button></div>
    <div id="heroEditor"></div>
  </div>`;

function heroEditor(h = {}) {
  return `<form class="editor" data-hero-form data-id="${h.id || ''}">
    <div class="editor-head"><b>${h.id ? 'Edit hero slide' : 'New hero slide'}</b>
      <button type="button" class="btn btn-outline btn-sm" data-hero-cancel>Close</button></div>
    ${uploadField('image', h.image || '', 'Background image')}
    <div class="field-row">
      ${textField('heading', 'Heading', h.heading || 'Welcome to Jesus Glory Center Ministries', { full: true })}
      ${textField('description', 'Supporting text', h.description || '', { full: true, rows: 2 })}
      ${textField('alt', 'Image description (for accessibility)', h.alt || '', { full: true })}
      ${textField('primary_label', 'First button label', h.primary_label || 'Plan Your Visit')}
      ${textField('primary_href', 'First button link', h.primary_href || '/#visit')}
      ${textField('secondary_label', 'Second button label', h.secondary_label || 'Explore Our Ministries')}
      ${textField('secondary_href', 'Second button link', h.secondary_href || '/ministries')}
    </div>
    <div style="display:flex;gap:.5rem;margin-top:1rem">
      <button class="btn btn-primary btn-sm" type="submit">Save slide</button>
    </div>
  </form>`;
}

/* ---------- homepage text ---------- */

views.home = () => {
  const s = state.settings;
  return `<div class="panel">
    <h2>Homepage content</h2>
    <form data-settings-form>
      <h3>Welcome section</h3>
      <div class="field-row">
        ${textField('welcome_heading', 'Welcome heading', s.welcome_heading, { full: true })}
        ${textField('welcome_body', 'Welcome message', s.welcome_body, { full: true, rows: 6 })}
        ${textField('welcome_quote', 'Pull quote', s.welcome_quote, { full: true })}
        ${textField('welcome_signature', 'Signed by', s.welcome_signature, { full: true })}
      </div>
      <h3>Church history intro</h3>
      <div class="field-row">
        ${textField('history_intro', 'History introduction', s.history_intro, { full: true, rows: 3 })}
        ${textField('history_note', 'Placeholder notice', s.history_note, { full: true, rows: 2 })}
      </div>
      <h3>Call to action</h3>
      <div class="field-row">
        ${textField('cta_heading', 'Call-to-action heading', s.cta_heading, { full: true })}
        ${textField('cta_body', 'Call-to-action text', s.cta_body, { full: true, rows: 3 })}
      </div>
      <h3>About page statements</h3>
      <div class="field-row">
        ${textField('intro', 'Church introduction', s.intro, { full: true, rows: 4 })}
        ${textField('vision', 'Vision', s.vision, { full: true, rows: 3 })}
        ${textField('mission', 'Mission', s.mission, { full: true, rows: 4 })}
        ${textField('tagline', 'Tagline (footer & meta)', s.tagline, { full: true })}
      </div>
      <button class="btn btn-primary" type="submit" style="margin-top:1.2rem">Save homepage content</button>
    </form>
  </div>`;
};

/* ---------- generic table editors ---------- */

const tableConfig = {
  ministries: {
    title: 'Ministry management',
    intro: 'Edit each ministry page: introduction, vision, objectives, activities, leaders, meeting schedule and contact.',
    label: (m) => m.name,
    sub: (m) => m.tagline,
    img: (m) => m.image,
    fields: [
      ['slug', 'Slug (used in the link — keep it unique)'],
      ['name', 'Ministry name'],
      ['tagline', 'Tagline'],
      ['summary', 'Short summary (used on cards)'],
      ['intro', 'Introduction', 5],
      ['vision', 'Vision', 3],
      ['objectives', 'Objectives (one per line)', 5],
      ['activities', 'Activities & programmes (one per line)', 5],
      ['leaders', 'Ministry leadership (one per line)', 4],
      ['schedule', 'Meeting schedule (one per line)', 4],
      ['contact', 'Contact or join instructions', 3],
      ['image', 'Image'],
    ],
  },
  services: {
    title: 'Services management',
    intro: 'Add, edit or delete services and change their days, times and venues. New service times appear immediately on the website.',
    label: (s) => s.name,
    sub: (s) => `${s.day} · ${s.time}`,
    img: (s) => s.image,
    fields: [
      ['slug', 'Slug'],
      ['name', 'Service name'],
      ['subtitle', 'Subtitle'],
      ['summary', 'Short summary'],
      ['description', 'Description', 5],
      ['day', 'Day or pattern'],
      ['time', 'Time'],
      ['venue', 'Venue'],
      ['notes', 'Good to know', 3],
      ['image', 'Image'],
    ],
  },
  milestones: {
    title: 'Church history',
    intro: 'Add milestones and photographs. Order is chronological — use the arrows to arrange them.',
    label: (m) => `${m.year} — ${m.title}`,
    sub: (m) => m.description.slice(0, 90),
    img: (m) => m.image,
    fields: [
      ['year', 'Year or season label'],
      ['title', 'Milestone title'],
      ['description', 'Description', 5],
      ['image', 'Photograph'],
    ],
  },
  events: {
    title: 'Events management',
    intro: 'Create events, set dates and venues, and publish or unpublish them. Published events appear on the calendar and homepage.',
    label: (x) => x.title,
    sub: (x) => `${new Date(x.starts_at).toLocaleString()} · ${x.venue}`,
    img: (x) => x.image,
    fields: [
      ['title', 'Event title'],
      ['starts_at', 'Starts at', 0, 'datetime-local'],
      ['ends_at', 'Ends at', 0, 'datetime-local'],
      ['venue', 'Venue'],
      ['category', 'Category'],
      ['description', 'Description', 5],
      ['image', 'Featured image'],
      ['published', 'Published', 0, 'checkbox'],
    ],
  },
  gallery: {
    title: 'Gallery management',
    intro: 'Upload multiple photographs, caption them and organise them by category or ministry.',
    label: (g) => g.caption || 'Untitled photograph',
    sub: (g) => g.category,
    img: (g) => g.image,
    fields: [
      ['image', 'Photograph'],
      ['caption', 'Caption'],
      ['category', 'Category (e.g. Worship, Youth)'],
    ],
    multi: true,
  },
  leaders: {
    title: 'Leadership',
    intro: 'Leadership profiles shown on the About page.',
    label: (l) => l.name,
    sub: (l) => l.title,
    img: (l) => l.image,
    fields: [
      ['name', 'Full name'],
      ['title', 'Title'],
      ['bio', 'Biography', 6],
      ['responsibilities', 'Responsibilities (one per line)', 4],
      ['image', 'Portrait photograph'],
    ],
  },
  beliefs: {
    title: 'Beliefs',
    intro: 'The statements shown under “What we believe” on the About page.',
    label: (b) => b.title,
    sub: (b) => b.body,
    fields: [
      ['title', 'Heading'],
      ['body', 'Statement', 4],
    ],
  },
  values: {
    title: 'Core values',
    intro: 'Five commitments shown on the About page.',
    label: (v) => v.title,
    sub: (v) => v.body,
    fields: [
      ['title', 'Value'],
      ['body', 'Description', 3],
    ],
  },
};

function tableEditor(key, item = {}) {
  const cfg = tableConfig[key];
  const fields = cfg.fields
    .map(([name, label, rows, type]) => {
      if (name === 'image') return uploadField('image', item.image || '', label);
      if (type === 'checkbox')
        return `<div class="field"><label class="toggle"><input type="checkbox" name="${name}" ${item[name] ? 'checked' : ''}> ${e(label)}</label></div>`;
      if (type === 'datetime-local') {
        const raw = item[name] ? String(item[name]).slice(0, 16) : '';
        return textField(name, label, raw, { type: 'datetime-local' });
      }
      return textField(name, label, item[name] || '', { rows: rows || undefined, full: !rows });
    })
    .join('');
  return `<form class="editor" data-table-form data-table="${key}" data-id="${item.id || ''}">
    <div class="editor-head"><b>${item.id ? 'Edit' : 'New'} ${e(cfg.title.split(' ')[0].toLowerCase())}</b>
      <button type="button" class="btn btn-outline btn-sm" data-editor-cancel>Close</button></div>
    <div class="field-row">${fields}</div>
    <div style="display:flex;gap:.5rem;margin-top:1rem">
      <button class="btn btn-primary btn-sm" type="submit">Save</button>
    </div>
  </form>`;
}

function tableView(key) {
  const cfg = tableConfig[key];
  const items = state[key];
  return `<div class="panel">
    <h2>${e(cfg.title)}</h2>
    <p class="small muted">${e(cfg.intro)}</p>
    <div style="display:flex;gap:.5rem;margin:.9rem 0">
      <button class="btn btn-primary btn-sm" data-table-new="${key}">Add ${key === 'gallery' ? 'photographs' : 'new'}</button>
      ${cfg.multi ? `<label class="btn btn-outline btn-sm" style="cursor:pointer">Bulk upload<input type="file" accept="image/*" multiple style="display:none" data-bulk="${key}"></label>` : ''}
    </div>
    <div class="admin-list">
      ${items
        .map(
          (it) => `<div class="admin-row">
        ${cfg.img ? `<img src="${e(cfg.img(it) || '')}" alt="">` : ''}
        <div class="grow">
          <b>${e(cfg.label(it))}</b>
          <small>${e((cfg.sub(it) || '').toString().slice(0, 120))}</small>
          ${key === 'events' ? `<span class="chip ${it.published ? 'live' : 'draft'}">${it.published ? 'Published' : 'Draft'}</span>` : ''}
        </div>
        <div class="row-actions">
          ${['milestones', 'gallery'].includes(key) ? '' : ''}
          <button class="btn btn-outline btn-sm" data-table-edit="${key}|${it.id}">Edit</button>
          ${['events', 'gallery', 'heroes'].includes(key) && key === 'events' ? `<button class="btn btn-outline btn-sm" data-toggle-publish="${it.id}">${it.published ? 'Unpublish' : 'Publish'}</button>` : ''}
          ${['milestones', 'gallery', 'values', 'beliefs', 'leaders', 'heroes'].includes(key) ? `<button class="btn btn-outline btn-sm" data-move="${key}|${it.id}|up">↑</button><button class="btn btn-outline btn-sm" data-move="${key}|${it.id}|down">↓</button>` : ''}
          <button class="btn btn-outline btn-sm" data-table-del="${key}|${it.id}">Delete</button>
        </div>
      </div>`
        )
        .join('') || '<p class="muted small">Nothing here yet. Use the button above to add the first entry.</p>'}
    </div>
    <div id="tableEditorHost"></div>
  </div>`;
}

views.ministries = () => tableView('ministries');
views.services = () => tableView('services');
views.events = () => tableView('events');
views.gallery = () => tableView('gallery');
views.leaders = () => tableView('leaders');
views.beliefs = () =>
  tableView('beliefs') + tableView('values');
views.history = () => tableView('milestones');

/* ---------- enquiries ---------- */

views.enquiries = () => `
  <div class="panel">
    <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center">
      <div><h2 style="margin:0">Visitor enquiries</h2><p class="small muted" style="margin:.2rem 0 0">Messages from the contact, visit and ministry interest forms.</p></div>
      <button class="btn btn-outline btn-sm" data-clear-enquiries>Clear all</button>
    </div>
    <div class="admin-list" style="margin-top:1rem">
      ${state.enquiries
        .map(
          (q) => `<article class="enquiry-card" data-enquiry="${q.id}">
        <header><h3>${e(q.name)}</h3><span class="meta">${e(q.kind)} · ${new Date(q.created_at + 'Z').toLocaleString()}</span></header>
        <div class="meta">${e(q.email)}${q.phone ? ' · ' + e(q.phone) : ''}</div>
        <p>${e(q.message)}</p>
        <div class="actions">
          <span class="chip ${q.status === 'New' ? 'draft' : 'live'}">${e(q.status)}</span>
          <a class="btn btn-outline btn-sm" href="mailto:${e(q.email)}?subject=${encodeURIComponent('Re: your message to Jesus Glory Center Ministries')}">Reply by email</a>
          <button class="btn btn-outline btn-sm" data-enq-status="${q.id}|${q.status === 'New' ? 'Handled' : 'New'}">Mark ${q.status === 'New' ? 'handled' : 'new'}</button>
          <button class="btn btn-outline btn-sm" data-enq-del="${q.id}">Delete</button>
        </div>
      </article>`
        )
        .join('') || '<p class="muted small">No enquiries yet.</p>'}
    </div>
  </div>`;

/* ---------- settings ---------- */

views.settings = () => {
  const s = state.settings;
  return `<div class="panel">
    <h2>Church &amp; contact details</h2>
    <form data-settings-form>
      <div class="field-row">
        ${textField('church_name', 'Church name', s.church_name)}
        ${textField('short_name', 'Short name', s.short_name)}
        ${textField('location', 'Location', s.location, { full: true })}
        ${textField('phone', 'Phone', s.phone)}
        ${textField('email', 'Email', s.email, { type: 'email' })}
        ${textField('facebook', 'Facebook URL', s.facebook)}
        ${textField('instagram', 'Instagram URL', s.instagram)}
        ${textField('youtube', 'YouTube URL', s.youtube)}
        ${textField('service_blurb', 'Footer service summary', s.service_blurb, { full: true, rows: 2 })}
      </div>
      <button class="btn btn-primary" type="submit" style="margin-top:1rem">Save details</button>
    </form>
  </div>
  <div class="panel">
    <h2>Change administrator password</h2>
    <p class="small muted">Passwords are stored as a salted PBKDF2 hash. Changing the password signs out every other session.</p>
    <form data-password-form style="margin-top:.8rem">
      <div class="field-row">
        ${textField('current', 'Current password', '', { type: 'password' })}
        ${textField('next', 'New password (10+ characters)', '', { type: 'password' })}
      </div>
      <button class="btn btn-primary btn-sm" type="submit" style="margin-top:.8rem">Update password</button>
    </form>
  </div>
  <div class="panel danger-zone">
    <h3 style="font-family:var(--sans);letter-spacing:.12em;font-size:.8rem">Sign out</h3>
    <p class="small muted">End this administrator session. You will need the password to sign in again.</p>
    <button class="btn btn-outline btn-sm" data-logout>Sign out now</button>
  </div>`;
};

/* ---------------- router ---------------- */

let current = 'overview';

function titleFor(key) {
  return {
    overview: ['Overview', 'Manage every part of the website without touching code.'],
    hero: ['Hero images', 'Upload hero photographs and edit the headings and buttons.'],
    home: ['Homepage text', 'Welcome message, history introduction and calls to action.'],
    ministries: ['Ministries', 'Descriptions, leaders, schedules and activities for all four ministries.'],
    services: ['Services', 'Schedules, descriptions and venues for every gathering.'],
    events: ['Events', 'Create, reschedule, publish or delete events.'],
    history: ['Church history', 'Add milestones, photographs and descriptions.'],
    gallery: ['Gallery', 'Upload and caption photographs for the church gallery.'],
    leaders: ['Leadership', 'Portraits, biographies and responsibilities.'],
    beliefs: ['Values & beliefs', 'Core values and statement of beliefs.'],
    enquiries: ['Enquiries', 'Visitor messages and ministry interest submissions.'],
    settings: ['Site settings', 'Contact details and administrator security.'],
  }[key];
}

async function render(key) {
  current = key;
  $$('#adminNav button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.view === key)));
  const [t, sub] = titleFor(key);
  $('#viewTitle').textContent = t;
  $('#viewSub').textContent = sub;
  $('#view').innerHTML = views[key]();
  const host = $('#view');
  bindUploads(host);
  history.replaceState(null, '', '#' + key);
}

/* ---------------- events ---------------- */

document.addEventListener('click', async (ev) => {
  const t = ev.target.closest('button, a');
  if (!t) return;

  if (t.id === 'logoutBtn' || t.hasAttribute('data-logout')) {
    await api('/api/admin/logout', { method: 'POST' });
    location.href = '/admin';
    return;
  }
  if (t.id === 'refreshBtn') {
    await load();
    await render(current);
    toast('Data refreshed.');
    return;
  }
  if (t.dataset.goto) { await render(t.dataset.goto); return; }

  // hero
  if (t.hasAttribute('data-hero-new')) {
    $('#heroEditor').innerHTML = heroEditor({});
    bindUploads($('#heroEditor'));
    return;
  }
  if (t.dataset.heroEdit) {
    const h = state.heroes.find((x) => x.id == t.dataset.heroEdit);
    $('#heroEditor').innerHTML = heroEditor(h);
    bindUploads($('#heroEditor'));
    $('#heroEditor').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (t.hasAttribute('data-hero-cancel')) { $('#heroEditor').innerHTML = ''; return; }
  if (t.dataset.heroDel) {
    if (!confirm('Delete this hero slide? This cannot be undone.')) return;
    const j = await api('/api/admin/heroes/' + t.dataset.heroDel, { method: 'DELETE' });
    await load(); await render('hero'); toast(j.message || 'Deleted.');
    return;
  }
  if (t.dataset.heroMove) {
    const [id, dir] = t.dataset.heroMove.split('|');
    const ids = state.heroes.map((h) => h.id);
    const i = ids.indexOf(Number(id));
    const swap = dir === 'up' ? i - 1 : i + 1;
    if (swap < 0 || swap >= ids.length) return;
    [ids[i], ids[swap]] = [ids[swap], ids[i]];
    await api('/api/admin/reorder', { method: 'POST', body: JSON.stringify({ table: 'heroes', order: ids }) });
    await load(); await render('hero');
    return;
  }

  // table
  if (t.dataset.tableNew) {
    const key = t.dataset.tableNew;
    $('#tableEditorHost').innerHTML = tableEditor(key, key === 'events' ? { published: true, starts_at: '' } : {});
    bindUploads($('#tableEditorHost'));
    $('#tableEditorHost').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (t.dataset.tableEdit) {
    const [key, id] = t.dataset.tableEdit.split('|');
    const item = state[key].find((x) => x.id == id);
    $('#tableEditorHost').innerHTML = tableEditor(key, item);
    bindUploads($('#tableEditorHost'));
    $('#tableEditorHost').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (t.hasAttribute('data-editor-cancel')) { $('#tableEditorHost').innerHTML = ''; return; }
  if (t.dataset.tableDel) {
    const [key, id] = t.dataset.tableDel.split('|');
    if (!confirm('Delete this item? This cannot be undone.')) return;
    const j = await api(`/api/admin/${key}/${id}`, { method: 'DELETE' });
    await load(); await render(current); toast(j.message || 'Deleted.');
    return;
  }
  if (t.dataset.togglePublish) {
    const item = state.events.find((x) => x.id == t.dataset.togglePublish);
    const j = await api('/api/admin/events/' + item.id, { method: 'PUT', body: JSON.stringify({ published: !item.published }) });
    await load(); await render('events'); toast(j.message || 'Updated.');
    return;
  }
  if (t.dataset.move) {
    const [key, id, dir] = t.dataset.move.split('|');
    const ids = state[key].map((x) => x.id);
    const i = ids.indexOf(Number(id));
    const j = dir === 'up' ? i - 1 : i + 1;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await api('/api/admin/reorder', { method: 'POST', body: JSON.stringify({ table: key, order: ids }) });
    await load(); await render(current);
    return;
  }

  // enquiries
  if (t.dataset.enqStatus) {
    const [id, status] = t.dataset.enqStatus.split('|');
    await api('/api/admin/enquiries/' + id, { method: 'PUT', body: JSON.stringify({ status }) });
    await load(); await render('enquiries'); toast('Enquiry updated.');
    return;
  }
  if (t.dataset.enqDel) {
    if (!confirm('Delete this enquiry?')) return;
    await api('/api/admin/enquiries/' + t.dataset.enqDel, { method: 'DELETE' });
    await load(); await render('enquiries'); toast('Enquiry deleted.');
    return;
  }
  if (t.hasAttribute('data-clear-enquiries')) {
    if (!confirm('Delete every enquiry? This cannot be undone.')) return;
    await api('/api/admin/enquiries', { method: 'DELETE' });
    await load(); await render('enquiries'); toast('All enquiries cleared.');
  }
});

document.addEventListener('submit', async (ev) => {
  const form = ev.target;

  if (form.matches('[data-hero-form]')) {
    ev.preventDefault();
    const id = form.dataset.id;
    const body = formValues(form);
    const j = id
      ? await api('/api/admin/heroes/' + id, { method: 'PUT', body: JSON.stringify(body) })
      : await api('/api/admin/heroes', { method: 'POST', body: JSON.stringify(body) });
    if (!j.ok) return toast(j.error || 'Could not save.', 'error');
    await load(); await render('hero'); toast(j.message || 'Slide saved.');
    return;
  }

  if (form.matches('[data-table-form]')) {
    ev.preventDefault();
    const key = form.dataset.table;
    const id = form.dataset.id;
    const body = formValues(form);
    if (key === 'events') {
      if (!body.starts_at) return toast('Please set the event start date and time.', 'error');
      body.published = !!body.published;
    }
    const j = id
      ? await api(`/api/admin/${key}/${id}`, { method: 'PUT', body: JSON.stringify(body) })
      : await api(`/api/admin/${key}`, { method: 'POST', body: JSON.stringify(body) });
    if (!j.ok) return toast(j.error || 'Could not save.', 'error');
    await load(); await render(current); toast(j.message || 'Saved.');
    return;
  }

  if (form.matches('[data-settings-form]')) {
    ev.preventDefault();
    const j = await api('/api/admin/settings', { method: 'POST', body: JSON.stringify(formValues(form)) });
    if (!j.ok) return toast(j.error || 'Could not save.', 'error');
    await load(); toast(j.message || 'Saved.');
    return;
  }

  if (form.matches('[data-password-form]')) {
    ev.preventDefault();
    const { current: cur, next } = formValues(form);
    const j = await api('/api/admin/change-password', { method: 'POST', body: JSON.stringify({ current: cur, next }) });
    if (!j.ok) return toast(j.error || 'Could not update the password.', 'error');
    form.reset(); toast('Password updated. Other sessions were signed out.');
  }
});

document.addEventListener('change', async (ev) => {
  const input = ev.target.closest('input[data-bulk]');
  if (!input) return;
  const files = [...input.files];
  if (!files.length) return;
  let ok = 0;
  for (const file of files) {
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch('/media/' + crypto.randomUUID(), { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({ ok: false }));
    if (j.ok) {
      await api('/api/admin/gallery', { method: 'POST', body: JSON.stringify({ image: j.url, caption: file.name.replace(/\.[a-z0-9]+$/i, ''), category: 'Church life' }) });
      ok++;
    }
  }
  input.value = '';
  await load(); await render('gallery');
  toast(`${ok} photograph${ok === 1 ? '' : 's'} uploaded. Add captions and categories as needed.`);
});

$('#adminNav').addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-view]');
  if (b) render(b.dataset.view);
});

(async () => {
  await load();
  const hash = location.hash.replace('#', '');
  await render(views[hash] ? hash : 'overview');
})().catch((err) => {
  $('#view').innerHTML = `<div class="panel"><h2>Could not load the dashboard</h2><p class="small muted">${e(err.message)}</p><button class="btn btn-primary btn-sm" onclick="location.reload()">Try again</button></div>`;
});
