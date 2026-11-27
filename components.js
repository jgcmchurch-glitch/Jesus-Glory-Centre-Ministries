import { esc, icon, listOf } from './layout.js';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export function parseDate(s) {
  if (!s) return null;
  const d = new Date(s.length <= 10 ? s + 'T00:00' : s);
  return isNaN(d) ? null : d;
}

export function fmtDate(s, opts = {}) {
  const d = parseDate(s);
  if (!d) return '';
  const day = d.getDate();
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();
  if (opts.short) return `${day} ${month.slice(0, 3)}`;
  if (opts.long) return `${DAYS[d.getDay()]}, ${day} ${month} ${year}`;
  return `${day} ${month} ${year}`;
}

export function fmtTime(s) {
  const d = parseDate(s);
  if (!d) return '';
  let h = d.getHours();
  const m = d.getMinutes();
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}${m ? ':' + String(m).padStart(2, '0') : ''} ${ap}`;
}

export function fmtRange(start, end) {
  if (!end) return fmtTime(start);
  return `${fmtTime(start)} – ${fmtTime(end)}`;
}

const arrow = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

export function ministryCards(ministries) {
  return `<div class="ministry-grid">${ministries
    .map(
      (m, i) => `<button class="ministry-card" data-ministry="${esc(m.slug)}" aria-haspopup="dialog">
      <img src="${esc(m.image)}" alt="" loading="lazy">
      <span class="mc-top"><span class="mc-badge">Ministry</span></span>
      <span class="mc-inner">
        <span class="mc-index">0${i + 1} / 04</span>
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.summary)}</p>
        <span class="mc-cta">Explore ministry ${arrow}</span>
      </span>
    </button>`
    )
    .join('')}</div>`;
}

function dayShort(day = '') {
  const d = day.toLowerCase();
  if (d.includes('wednesday') && d.includes('friday')) return 'Wed – Fri';
  if (d.includes('third saturday')) return '3rd Saturday';
  if (d.includes('last friday')) return 'Last Friday';
  if (d.includes('tuesday')) return 'Tuesday';
  if (d.includes('sunday')) return 'Sunday';
  return day.replace(/\[.*?\]/g, '').trim().split(/[,—]/)[0].slice(0, 18);
}

export function serviceCards(services) {
  return `<div class="service-grid">${services
    .map(
      (s) => `<button class="service-card" data-service="${esc(s.slug)}" aria-haspopup="dialog">
      <span class="sc-img"><img src="${esc(s.image)}" alt="" loading="lazy"><span class="sc-tag">${esc(dayShort(s.day))}</span></span>
      <span class="sc-body">
        <h3>${esc(s.name)}</h3>
        <span class="sc-meta">${esc(s.time && !s.time.startsWith('[') ? s.time : s.subtitle || 'Time confirmed by the church office')}</span>
        <p>${esc(s.summary)}</p>
        <span class="sc-foot"><span>${esc((s.venue || '').split(',')[0])}</span><span class="link-arrow">Details ${arrow}</span></span>
      </span>
    </button>`
    )
    .join('')}</div>`;
}

export function eventCard(e) {
  const d = parseDate(e.starts_at);
  return `<button class="event-card" data-event="${e.id}" aria-haspopup="dialog">
    <span class="ec-img"><img src="${esc(e.image)}" alt="" loading="lazy">
      <span class="ec-date"><b>${d ? d.getDate() : ''}</b><span>${d ? MONTHS[d.getMonth()].slice(0, 3) : ''}</span></span>
    </span>
    <span class="ec-body">
      <span class="ec-cat">${esc(e.category)}</span>
      <h3>${esc(e.title)}</h3>
      <p>${esc(e.description.length > 110 ? e.description.slice(0, 110) + '…' : e.description)}</p>
      <span class="ec-meta">
        <span>${esc(fmtDate(e.starts_at, { long: true }))} · ${esc(fmtRange(e.starts_at, e.ends_at))}</span>
        <span>${esc(e.venue)}</span>
      </span>
    </span>
  </button>`;
}

export function eventGrid(events) {
  return `<div class="event-grid">${events.map(eventCard).join('')}</div>`;
}

export function upcomingEvents(events, limit = 3) {
  const now = new Date();
  const upcoming = events.filter((e) => {
    const d = parseDate(e.starts_at);
    return d && d >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });
  if (!upcoming.length) {
    return `<div class="notice">No upcoming events have been published yet. Check back soon, or call the church office for this month's programme.</div>`;
  }
  return eventGrid(upcoming.slice(0, limit));
}

export function timeline(milestones, { media = true } = {}) {
  return `<div class="timeline">${milestones
    .map(
      (m) => `<div class="tl-item">
      <div class="tl-year">${esc(m.year)}</div>
      <div class="tl-body">
        <h3>${esc(m.title)}</h3>
        <p>${esc(m.description)}</p>
        <div class="tl-media">${m.image ? `<img src="${esc(m.image)}" alt="" loading="lazy">` : ''}</div>
      </div>
    </div>`
    )
    .join('')}</div>`;
}

export function galleryGrid(images) {
  if (!images.length) return `<div class="notice">No photographs have been added to the gallery yet.</div>`;
  return `<div class="gallery-grid" id="galleryGrid">${images
    .map(
      (g, i) => `<button class="gallery-btn" data-lightbox="${i}" aria-label="View photograph: ${esc(g.caption || 'Church photograph')}">
      <img src="${esc(g.image)}" alt="${esc(g.caption || '')}" loading="lazy"><span>${esc(g.caption || '')}</span>
    </button>`
    )
    .join('')}</div>`;
}

export function enquiryForm({ settings, compact = false, preset = '', heading = 'Send us a message', intro = 'Tell us how we can pray with you, or ask anything about the church. We reply during the week.' } = {}) {
  const opts = ['General enquiry', "Men's Ministry", "Women's Ministry", "Children's Ministry", "Youth Ministry", 'Prayer request', 'Planning a visit', 'Bible study'];
  return `<form class="enquiry-form" novalidate data-enquiry-form>
    <h3 style="color:var(--forest);margin-bottom:.4rem">${esc(heading)}</h3>
    <p class="small muted" style="margin-bottom:1.1rem">${esc(intro)}</p>
    <div class="form-grid">
      <div class="field">
        <label for="ef-name">Your name</label>
        <input id="ef-name" name="name" type="text" autocomplete="name" required maxlength="120">
        <span class="err" data-err="name"></span>
      </div>
      <div class="field">
        <label for="ef-email">Email address</label>
        <input id="ef-email" name="email" type="email" autocomplete="email" required maxlength="160">
        <span class="err" data-err="email"></span>
      </div>
      <div class="field">
        <label for="ef-phone">Phone (optional)</label>
        <input id="ef-phone" name="phone" type="tel" autocomplete="tel" maxlength="40">
      </div>
      <div class="field">
        <label for="ef-kind">What is this about?</label>
        <select id="ef-kind" name="kind">
          ${opts.map((o) => `<option${predMatch(o, preset) ? ' selected' : ''}>${esc(o)}</option>`).join('')}
        </select>
      </div>
      <div class="field full">
        <label for="ef-message">Message</label>
        <textarea id="ef-message" name="message" required maxlength="2000" placeholder="Write your message here…"></textarea>
        <span class="err" data-err="message"></span>
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:.8rem;align-items:center;margin-top:1rem">
      <button class="btn btn-primary" type="submit">Send message</button>
      <span class="form-note">Messages are received by the church office${settings?.email ? ' · ' + esc(settings.email) : ''}</span>
    </div>
    <div class="form-status" role="status" aria-live="polite" style="margin-top:.9rem"></div>
  </form>`;
}

function predMatch(option, preset) {
  return preset && option.toLowerCase().includes(preset.toLowerCase());
}

export function shareRow(title, urlPath) {
  const full = `https://jesusglorycenter.org${urlPath}`;
  return `<div class="share-row">
    <span>Share:</span>
    <a href="https://wa.me/?text=${encodeURIComponent(title + ' — ' + full)}" target="_blank" rel="noopener">${icon('share')} WhatsApp</a>
    <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(full)}" target="_blank" rel="noopener">${icon('facebook')} Facebook</a>
    <a href="mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(title + '\n' + full)}">${icon('mail')} Email</a>
    <button type="button" data-copy-link="${esc(full)}">${icon('share')} Copy link</button>
  </div>`;
}

export function calendarView(events) {
  return `<div class="calendar-shell" data-calendar>
    <div class="calendar-toolbar">
      <div class="view-toggle" role="group" aria-label="Calendar view">
        <button type="button" data-cal-view="calendar" aria-pressed="true">Calendar</button>
        <button type="button" data-cal-view="list" aria-pressed="false">List</button>
      </div>
      <div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap">
        <label class="small muted" for="eventSearch">Search events</label>
        <input id="eventSearch" type="search" placeholder="Try “prayer”, “youth”, “Sunday”" style="padding:.5rem .7rem;border:1px solid var(--line);background:var(--white);font:inherit;font-size:.9rem;min-width:220px">
      </div>
    </div>
    <div data-cal-panel>
      <div class="calendar">
        <div class="cal-head">
          <h3 data-cal-title>Month</h3>
          <div class="cal-controls">
            <button class="icon-btn" type="button" data-cal-prev aria-label="Previous month">${icon('left')}</button>
            <button class="icon-btn" type="button" data-cal-today aria-label="Jump to this month">${icon('calendar2')}</button>
            <button class="icon-btn" type="button" data-cal-next aria-label="Next month">${icon('right')}</button>
          </div>
        </div>
        <div class="cal-weekdays" aria-hidden="true"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
        <div class="cal-grid" data-cal-grid></div>
      </div>
    </div>
    <div class="list-view" data-list-view hidden></div>
    <div data-event-results></div>
  </div>`;
}

export function leaderCard(l) {
  return `<article class="leader-card">
    <img src="${esc(l.image)}" alt="Portrait of ${esc(l.name)}" loading="lazy">
    <div>
      <h3>${esc(l.name)}</h3>
      <p class="leader-role">${esc(l.title)}</p>
      <p>${esc(l.bio)}</p>
      <ul class="leader-resp">${listOf(l.responsibilities).map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    </div>
  </article>`;
}
