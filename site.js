/* Jesus Glory Center Ministries — site interactions */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- mobile nav ---------- */
const burger = $('#burger');
const mobileNav = $('#mobileNav');
if (burger && mobileNav) {
  const close = () => { mobileNav.hidden = true; burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', mobileNav).forEach((a) => a.addEventListener('click', close));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') close(); });
  window.addEventListener('resize', () => { if (innerWidth > 860) close(); });
}

/* ---------- hero slideshow ---------- */
const hero = $('[data-hero]');
if (hero) {
  let slides = $$('.hero-slide', hero);
  const dots = $$('[data-hero-dot]', hero);
  const copy = {
    heading: $('[data-hero-heading]', hero),
    desc: $('[data-hero-desc]', hero),
    primary: $('[data-hero-primary]', hero),
    secondary: $('[data-hero-secondary]', hero),
  };
  let data = [];
  try { data = JSON.parse($('#heroData').textContent); } catch { data = []; }
  let i = 0, timer = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const go = (n) => {
    if (!slides.length) return;
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      s.setAttribute('aria-hidden', String(k !== i));
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    const h = data[i];
    if (h) {
      if (copy.heading) copy.heading.textContent = h.heading;
      if (copy.desc) copy.desc.textContent = h.description;
      if (copy.primary) { copy.primary.textContent = h.primary_label; copy.primary.href = h.primary_href; }
      if (copy.secondary) { copy.secondary.textContent = h.secondary_label; copy.secondary.href = h.secondary_href; }
    }
  };
  const start = () => { if (!reduce) { stop(); timer = setInterval(() => go(i + 1), 7000); } };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };

  dots.forEach((d, k) => d.addEventListener('click', () => { go(k); start(); }));
  $('[data-hero-prev]', hero)?.addEventListener('click', () => { go(i - 1); start(); });
  $('[data-hero-next]', hero)?.addEventListener('click', () => { go(i + 1); start(); });
  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', start);
  hero.addEventListener('focusin', stop);
  hero.addEventListener('focusout', start);
  start();
}

/* ---------- modal plumbing ---------- */
const modalRoot = $('#modalRoot');
const lightboxRoot = $('#lightboxRoot');
let lastFocus = null;

function openModal(html, label = 'Dialog') {
  lastFocus = document.activeElement;
  modalRoot.innerHTML = `<div class="modal-backdrop" data-backdrop><div class="modal" role="dialog" aria-modal="true" aria-label="${label}">
    <button class="modal-close" type="button" data-modal-close aria-label="Close dialog">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>${html}</div></div>`;
  document.body.style.overflow = 'hidden';
  const close = () => closeModal();
  $('[data-backdrop]').addEventListener('click', (ev) => { if (ev.target.hasAttribute('data-backdrop')) close(); });
  $('[data-modal-close]').addEventListener('click', close);
  const trap = (ev) => {
    if (ev.key === 'Escape') { close(); return; }
    if (ev.key !== 'Tab') return;
    const f = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', $('.modal'));
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', trap);
  modalRoot._trap = trap;
  setTimeout(() => ($('.modal-close') || $('.modal')).focus(), 20);
  return $('.modal');
}

function closeModal() {
  modalRoot.innerHTML = '';
  document.body.style.overflow = '';
  if (modalRoot._trap) document.removeEventListener('keydown', modalRoot._trap);
  if (lastFocus) lastFocus.focus();
}

/* ---------- lightbox ---------- */
let lbItems = [], lbIndex = 0;
function openLightbox(items, index = 0) {
  lbItems = items; lbIndex = index;
  paintLightbox();
  document.body.style.overflow = 'hidden';
}
function paintLightbox() {
  const item = lbItems[lbIndex] || {};
  lightboxRoot.innerHTML = `<div class="lightbox" role="dialog" aria-modal="true" aria-label="Photograph viewer">
    <span class="lb-count">${lbIndex + 1} / ${lbItems.length}</span>
    <button class="lb-nav lb-close" type="button" data-lb-close aria-label="Close viewer">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    ${lbItems.length > 1 ? `<button class="lb-nav lb-prev" type="button" data-lb-prev aria-label="Previous photograph">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M15 6l-6 6 6 6"/></svg></button>` : ''}
    <figure style="margin:0;display:grid;place-items:center">
      <img src="${item.image || ''}" alt="${(item.caption || '').replace(/"/g, '&quot;')}">
      ${item.caption ? `<figcaption class="lb-caption">${item.caption}</figcaption>` : ''}
    </figure>
    ${lbItems.length > 1 ? `<button class="lb-nav lb-next" type="button" data-lb-next aria-label="Next photograph">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 6l6 6-6 6"/></svg></button>` : ''}
  </div>`;
  $('[data-lb-close]').onclick = closeLightbox;
  $('[data-lb-prev]')?.addEventListener('click', () => { lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length; paintLightbox(); });
  $('[data-lb-next]')?.addEventListener('click', () => { lbIndex = (lbIndex + 1) % lbItems.length; paintLightbox(); });
  $('.lightbox').addEventListener('click', (ev) => { if (ev.target.classList.contains('lightbox')) closeLightbox(); });
}
function closeLightbox() { lightboxRoot.innerHTML = ''; document.body.style.overflow = ''; }
document.addEventListener('keydown', (ev) => {
  if (!lightboxRoot.innerHTML) return;
  if (ev.key === 'Escape') closeLightbox();
  if (ev.key === 'ArrowRight') { lbIndex = (lbIndex + 1) % lbItems.length; paintLightbox(); }
  if (ev.key === 'ArrowLeft') { lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length; paintLightbox(); }
});

/* ---------- data payloads ---------- */
let siteData = { ministries: [], services: [], events: [] };
try {
  siteData = JSON.parse($('#siteData')?.textContent || '{"ministries":[],"services":[],"events":[]}');
} catch {}

const galleryItems = () => {
  const payload = $('#galleryData');
  try { return JSON.parse(payload?.textContent || '[]'); } catch { return []; }
};

/* ---------- date helpers ---------- */
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const parse = (s) => (s ? new Date(s.length <= 10 ? s + 'T00:00' : s) : null);
const fmtLong = (s) => { const d = parse(s); return d ? `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : ''; };
const fmtTime = (s) => { const d = parse(s); if (!d) return ''; let h = d.getHours(); const m = d.getMinutes(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}${m ? ':' + String(m).padStart(2, '0') : ''} ${ap}`; };
const fmtRange = (a, b) => (b ? `${fmtTime(a)} – ${fmtTime(b)}` : fmtTime(a));
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function icsFor(ev) {
  const dt = (s) => { const d = parse(s); const p = (n) => String(n).padStart(2, '0'); return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}00Z`; };
  const start = dt(ev.starts_at);
  const end = dt(ev.ends_at || new Date(parse(ev.starts_at).getTime() + 3600e3));
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jesus Glory Center Ministries//EN','BEGIN:VEVENT',`UID:${ev.id}@jesusglorycenter.org`,`DTSTAMP:${dt(new Date().toISOString())}`,`DTSTART:${start}`,`DTEND:${end}`,`SUMMARY:${ev.title.replace(/,/g, '\\,')}`,`LOCATION:${(ev.venue || '').replace(/,/g, '\\,')}`,`DESCRIPTION:${(ev.description || '').replace(/\n/g, '\\n').replace(/,/g, '\\,')}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
}

function downloadIcs(ev) {
  const blob = new Blob([icsFor(ev)], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = ev.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Calendar file downloaded — open it to add the event.');
}

function googleCal(ev) {
  const dt = (s) => { const d = parse(s); const p = (n) => String(n).padStart(2, '0'); return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}00Z`; };
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates: `${dt(ev.starts_at)}/${dt(ev.ends_at || new Date(parse(ev.starts_at).getTime() + 3600e3))}`,
    details: ev.description || '',
    location: ev.venue || '',
  });
  window.open('https://calendar.google.com/calendar/render?' + params, '_blank', 'noopener');
}

function toast(msg) {
  const host = $('#toastRoot');
  host.innerHTML = `<div class="toast">${esc(msg)}</div>`;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (host.innerHTML = ''), 3600);
}

/* ---------- ministry modal ---------- */
function ministryModal(slug) {
  const m = siteData.ministries.find((x) => x.slug === slug);
  if (!m) return;
  const items = galleryItems();
  const gal = items.slice(0, 6);
  const lines = (s) => String(s || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const html = `
    <div class="modal-hero">
      <img src="${esc(m.image)}" alt="">
      <div class="modal-hero-overlay">
        <p class="eyebrow">Ministry</p>
        <h2>${esc(m.name)}</h2>
      </div>
    </div>
    <div class="modal-body">
      <p class="lede" style="margin-bottom:1.2rem">${esc(m.intro || m.summary)}</p>
      <div class="modal-cols">
        <div>
          <h4>Vision</h4>
          <p class="small" style="color:var(--muted)">${esc(m.vision)}</p>
          <h4>Objectives</h4>
          <ul class="modal-list">${lines(m.objectives).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
          <h4>Activities &amp; programmes</h4>
          <ul class="modal-list">${lines(m.activities).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
        </div>
        <div>
          <h4>Leadership</h4>
          <ul class="modal-list">${lines(m.leaders).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
          <h4>Meeting schedule</h4>
          <ul class="modal-list">${lines(m.schedule).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
          <h4>Upcoming in this ministry</h4>
          ${
            siteData.events.filter((x) => x.category && x.category.includes(m.name.split(' ')[0])).length
              ? `<ul class="modal-list">${siteData.events
                  .filter((x) => x.category && x.category.includes(m.name.split(' ')[0]))
                  .slice(0, 3)
                  .map((x) => `<li>${esc(x.title)} · ${esc(fmtLong(x.starts_at))}</li>`)
                  .join('')}</ul>`
              : '<p class="small muted">No ministry-specific events are scheduled right now — see the church calendar.</p>'
          }
        </div>
      </div>
      <h4>Photo gallery</h4>
      <div class="modal-gallery">${gal
        .map((g, gi) => `<button class="gallery-btn" data-gallery-open="${gi}" style="border:0;padding:0;cursor:zoom-in"><img src="${esc(g.image)}" alt="${esc(g.caption || '')}"></button>`)
        .join('')}</div>
      <div class="modal-actions">
        <a class="btn btn-primary" href="#${esc(m.slug)}">Open the full ministry page</a>
        <a class="btn btn-outline" href="#${esc(m.slug)}" data-join-from-modal>Join this ministry</a>
      </div>
    </div>`;
  openModal(html, m.name + ' ministry');
  $$('[data-gallery-open]').forEach((b) =>
    b.addEventListener('click', () => openLightbox(gal, Number(b.dataset.galleryOpen)))
  );
  $('[data-join-from-modal]').addEventListener('click', (ev) => {
    ev.preventDefault();
    closeModal();
    const target = document.getElementById(m.slug);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        const det = $('details', target);
        if (det) { det.open = true; det.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      }, 420);
    } else {
      location.href = '/ministries#' + m.slug;
    }
  });
}

/* ---------- service modal ---------- */
const factIcon = {
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3"/></svg>',
};

function serviceModal(slug) {
  const s = siteData.services.find((x) => x.slug === slug);
  if (!s) return;
  const dates = siteData.events.filter((x) => x.title === s.name).slice(0, 4);
  const next = dates[0];
  const items = galleryItems().slice(0, 3);
  const html = `
    <div class="modal-hero">
      <img src="${esc(s.image)}" alt="">
      <div class="modal-hero-overlay">
        <p class="eyebrow">${esc(s.subtitle || 'Service')}</p>
        <h2>${esc(s.name)}</h2>
      </div>
    </div>
    <div class="modal-body">
      <div class="modal-cols">
        <div>
          <p>${esc(s.description || s.summary)}</p>
          <div class="fact-list" style="margin-top:1rem">
            <div class="fact">${factIcon.calendar}<span><b>${esc(s.day)}</b></span></div>
            <div class="fact">${factIcon.clock}<span>${esc(s.time)}</span></div>
            <div class="fact">${factIcon.pin}<span>${esc(s.venue)}</span></div>
          </div>
          <h4>Good to know</h4>
          <p class="small" style="color:var(--muted)">${esc(s.notes)}</p>
        </div>
        <div>
          <h4 style="margin-top:0">Upcoming dates</h4>
          ${
            dates.length
              ? `<ul class="modal-list">${dates
                  .map((d) => `<li>${esc(fmtLong(d.starts_at))} · ${esc(fmtRange(d.starts_at, d.ends_at))}</li>`)
                  .join('')}</ul>`
              : '<p class="small muted">No dates are published for this gathering yet.</p>'
          }
          <h4>Photographs</h4>
          <div class="modal-gallery" style="grid-template-columns:repeat(3,1fr)">${items
            .map((g, gi) => `<button class="gallery-btn" data-gallery-open="${gi}" style="border:0;padding:0;cursor:zoom-in"><img src="${esc(g.image)}" alt=""></button>`)
            .join('')}</div>
        </div>
      </div>
      <div class="modal-actions">
        ${next ? `<button class="btn btn-primary" type="button" data-add-cal="${next.id}">Add next date to calendar</button>` : ''}
        <a class="btn btn-outline" href="/#visit">Plan your visit</a>
        <a class="btn btn-outline" href="/services#calendar">See the calendar</a>
      </div>
    </div>`;
  openModal(html, s.name);
  $$('[data-gallery-open]').forEach((b) => b.addEventListener('click', () => openLightbox(items, Number(b.dataset.galleryOpen))));
  $('[data-add-cal]')?.addEventListener('click', () => downloadIcs(next));
}

/* ---------- event modal ---------- */
function eventModal(id, { lightboxOnly = false } = {}) {
  const ev = siteData.events.find((x) => String(x.id) === String(id));
  if (!ev) return;
  const url = `/services#event-${ev.id}`;
  const html = `
    <div class="modal-hero">
      <img src="${esc(ev.image)}" alt="">
      <div class="modal-hero-overlay">
        <p class="eyebrow">${esc(ev.category)}</p>
        <h2>${esc(ev.title)}</h2>
      </div>
    </div>
    <div class="modal-body">
      <div class="fact-list" style="margin-bottom:1.2rem">
        <div class="fact">${factIcon.calendar}<span><b>${esc(fmtLong(ev.starts_at))}</b></span></div>
        <div class="fact">${factIcon.clock}<span>${esc(fmtRange(ev.starts_at, ev.ends_at))}</span></div>
        <div class="fact">${factIcon.pin}<span>${esc(ev.venue)}</span></div>
      </div>
      <p>${esc(ev.description)}</p>
      <div class="modal-actions">
        <button class="btn btn-primary" type="button" data-add-cal="${ev.id}">Add to calendar</button>
        <button class="btn btn-outline" type="button" data-google-cal="${ev.id}">Google Calendar</button>
        <a class="btn btn-outline" href="/#visit">Plan your visit</a>
      </div>
      <div style="margin-top:1.2rem">
        <div class="share-row">
          <span>Share this event:</span>
          <a href="https://wa.me/?text=${encodeURIComponent(ev.title + ' — ' + fmtLong(ev.starts_at) + ' at ' + ev.venue)}" target="_blank" rel="noopener">WhatsApp</a>
          <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://jesusglorycenter.org' + url)}" target="_blank" rel="noopener">Facebook</a>
          <a href="mailto:?subject=${encodeURIComponent(ev.title)}&body=${encodeURIComponent(ev.title + '\n' + fmtLong(ev.starts_at) + '\n' + ev.venue)}">Email</a>
          <button type="button" data-copy="${encodeURIComponent('https://jesusglorycenter.org' + url)}">Copy link</button>
        </div>
      </div>
    </div>`;
  openModal(html, ev.title);
  $('[data-add-cal]').addEventListener('click', () => downloadIcs(ev));
  $('[data-google-cal]').addEventListener('click', () => googleCal(ev));
  $('[data-copy]').addEventListener('click', async (e2) => {
    try { await navigator.clipboard.writeText(decodeURIComponent(e2.currentTarget.dataset.copy)); toast('Event link copied.'); }
    catch { toast('Copy the address from your browser bar to share this event.'); }
  });
  history.replaceState(null, '', url);
}

/* ---------- delegated clicks ---------- */
document.addEventListener('click', (ev) => {
  const m = ev.target.closest('[data-ministry]');
  if (m) { ministryModal(m.dataset.ministry); return; }
  const s = ev.target.closest('[data-service]');
  if (s) { serviceModal(s.dataset.service); return; }
  const evc = ev.target.closest('[data-event]');
  if (evc) { eventModal(evc.dataset.event); return; }
  const j = ev.target.closest('[data-join]');
  if (j) {
    ev.preventDefault();
    const target = document.getElementById(j.dataset.join);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        const det = $('details', target);
        if (det) { det.open = true; det.scrollIntoView({ behavior: 'smooth', block: 'center' }); det.querySelector('input,select,textarea')?.focus(); }
      }, 420);
    }
    return;
  }
  const lb = ev.target.closest('[data-lightbox]');
  if (lb) { openLightbox(galleryItems(), Number(lb.dataset.lightbox)); return; }
  const lba = ev.target.closest('[data-lightbox-all]');
  if (lba) { openLightbox(galleryItems(), Number(lba.dataset.lightboxAll)); return; }
  const cp = ev.target.closest('[data-copy-link]');
  if (cp) {
    navigator.clipboard?.writeText(cp.dataset.copyLink).then(() => toast('Link copied.')).catch(() => toast('Could not copy — select the address bar instead.'));
    return;
  }
  const acc = ev.target.closest('[data-acc]');
  if (acc) {
    const open = acc.getAttribute('aria-expanded') === 'true';
    acc.setAttribute('aria-expanded', String(!open));
    const panel = acc.nextElementSibling;
    if (panel) panel.hidden = open;
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target.matches('.ministry-card, .service-card, .event-card')) {
    ev.target.click();
  }
});

/* ---------- calendar ---------- */
const calShell = $('[data-calendar]');
if (calShell) {
  let payload = [];
  try { payload = JSON.parse($('#calendarEventsPayload')?.textContent || '[]'); } catch {}
  let events = payload.map((x) => ({ ...x, _d: parse(x.starts_at) })).filter((x) => x._d);
  const grid = $('[data-cal-grid]', calShell);
  const titleEl = $('[data-cal-title]', calShell);
  const listView = $('[data-list-view]', calShell);
  const calPanel = $('[data-cal-panel]', calShell);
  const searchInput = $('#eventSearch');
  const now = new Date();
  let view = new Date(now.getFullYear(), now.getMonth(), 1);
  let mode = 'calendar';

  const matches = (ev, q) => {
    if (!q) return true;
    const hay = [ev.title, ev.description, ev.category, ev.venue].join(' ').toLowerCase();
    return hay.includes(q.toLowerCase());
  };

  function renderCalendar() {
    const q = searchInput.value.trim();
    const y = view.getFullYear(), mo = view.getMonth();
    titleEl.textContent = `${MONTHS[mo]} ${y}`;
    const first = new Date(y, mo, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(y, mo + 1, 0).getDate();
    const prevDays = new Date(y, mo, 0).getDate();
    let cells = [];
    for (let i = startDay - 1; i >= 0; i--) cells.push({ day: prevDays - i, out: true });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, out: false });
    while (cells.length % 7 !== 0) cells.push({ day: cells.length - startDay - daysInMonth + 1, out: true });

    grid.innerHTML = cells
      .map((c) => {
        const date = new Date(y, mo, c.day);
        if (c.out) date.setMonth(c.out ? (c.day > 15 ? mo - 1 : mo + 1) : mo);
        const dayEvents = c.out ? [] : events.filter((ev) => matches(ev, q) && ev._d.getFullYear() === y && ev._d.getMonth() === mo && ev._d.getDate() === c.day);
        const isToday = !c.out && y === now.getFullYear() && mo === now.getMonth() && c.day === now.getDate();
        return `<div class="cal-cell${c.out ? ' is-out' : ''}${isToday ? ' is-today' : ''}">
          <span class="cal-day">${c.day}</span>
          ${dayEvents.slice(0, 3).map((ev2) => `<button class="cal-event" data-event="${ev2.id}" title="${esc(ev2.title)} · ${esc(fmtTime(ev2.starts_at))}">${esc(ev2.title)}</button>`).join('')}
          ${dayEvents.length > 3 ? `<span class="cal-more">+${dayEvents.length - 3} more</span>` : ''}
        </div>`;
      })
      .join('');
  }

  function renderList() {
    const q = searchInput.value.trim();
    const filtered = events.filter((ev) => matches(ev, q) && ev._d >= new Date(now.getFullYear(), now.getMonth(), now.getDate()) - 864e5).sort((a, b) => a._d - b._d).slice(0, 40);
    listView.innerHTML = filtered.length
      ? filtered
          .map(
            (ev) => `<button class="list-event" data-event="${ev.id}">
        <span class="list-date"><b>${ev._d.getDate()}</b><span>${MONTHS[ev._d.getMonth()].slice(0, 3)}</span></span>
        <span class="list-info"><b>${esc(ev.title)}</b><span>${esc(DAYS[ev._d.getDay()])} · ${esc(fmtRange(ev.starts_at, ev.ends_at))} · ${esc(ev.venue)}</span></span>
        <span class="link-arrow">Details</span>
      </button>`
          )
          .join('')
      : `<div class="notice">No events match that search. Try another word, or clear the search box.</div>`;
  }

  function renderMode() {
    calPanel.hidden = mode !== 'calendar';
    listView.hidden = mode !== 'list';
    if (mode === 'calendar') renderCalendar(); else renderList();
  }

  $('[data-cal-prev]').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCalendar(); });
  $('[data-cal-next]').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCalendar(); });
  $('[data-cal-today]').addEventListener('click', () => { view = new Date(now.getFullYear(), now.getMonth(), 1); renderCalendar(); });
  $$('[data-cal-view]').forEach((b) =>
    b.addEventListener('click', () => {
      mode = b.dataset.calView;
      $$('[data-cal-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderMode();
    })
  );
  let debounce;
  searchInput?.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(renderMode, 140);
  });
  renderMode();

  if (location.hash.startsWith('#event-')) {
    const id = location.hash.replace('#event-', '');
    setTimeout(() => eventModal(id), 250);
  }
}

/* ---------- enquiry forms ---------- */
$$('[data-enquiry-form]').forEach((form) => {
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const status = $('.form-status', form);
    const data = Object.fromEntries(new FormData(form));
    const errs = {};
    if (!data.name || data.name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(data.email || '')) errs.email = 'Please enter a valid email address.';
    if (!data.message || data.message.trim().length < 5) errs.message = 'Please write a short message.';
    $$('.err', form).forEach((s) => (s.textContent = ''));
    $$('[aria-invalid]', form).forEach((i) => i.removeAttribute('aria-invalid'));
    if (Object.keys(errs).length) {
      Object.entries(errs).forEach(([k, v]) => {
        const span = $(`[data-err="${k}"]`, form);
        if (span) span.textContent = v;
        const input = $(`[name="${k}"]`, form);
        if (input) { input.setAttribute('aria-invalid', 'true'); if (!status.textContent) input.focus(); }
      });
      status.innerHTML = '<div class="form-success" style="background:rgba(164,80,47,.1);border-color:var(--clay);color:#7a3a22">Please check the highlighted fields.</div>';
      return;
    }
    const btn = $('button[type="submit"]', form);
    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = 'Sending…';
    status.innerHTML = '';
    try {
      const r = await fetch('/api/enquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json();
      if (j.ok) {
        form.reset();
        status.innerHTML = `<div class="form-success">${esc(j.message || 'Thank you — your message has been received.')}</div>`;
        toast('Message sent to the church office.');
      } else {
        status.innerHTML = `<div class="form-success" style="background:rgba(164,80,47,.1);border-color:var(--clay);color:#7a3a22">${esc(j.error || 'Sorry, that did not send. Please try again.')}</div>`;
      }
    } catch {
      status.innerHTML = '<div class="form-success" style="background:rgba(164,80,47,.1);border-color:var(--clay);color:#7a3a22">The message could not be sent. Please check your connection and try again.</div>';
    }
    btn.disabled = false;
    btn.textContent = label;
  });
});

/* ---------- smooth anchor offset ---------- */
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (ev) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.getElementById(id.slice(1));
    if (!target) return;
    ev.preventDefault();
    const y = target.getBoundingClientRect().top + scrollY - 84;
    scrollTo({ top: y, behavior: 'smooth' });
    history.replaceState(null, '', id);
  });
});
