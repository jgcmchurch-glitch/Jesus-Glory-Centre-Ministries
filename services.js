import { esc, icon } from './layout.js';
import {
  serviceCards,
  eventCard,
  calendarView,
  enquiryForm,
  fmtDate,
  fmtRange,
  parseDate,
} from './components.js';

export function servicesPage(data) {
  const { settings, services, events, gallery } = data;
  const now = new Date();
  const upcoming = events.filter((e) => {
    const d = parseDate(e.starts_at);
    return d && d >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });

  const lookups = services.map((s) => ({
    slug: s.slug,
    name: s.name,
    description: s.description,
    day: s.day,
    time: s.time,
    venue: s.venue,
    image: s.image,
    notes: s.notes,
    dates: upcoming.filter((e) => e.title === s.name).slice(0, 4).map((e) => ({ id: e.id, starts_at: e.starts_at, ends_at: e.ends_at })),
  }));

  const eventLookup = events.map((e) => ({
    id: e.id,
    title: e.title,
    starts_at: e.starts_at,
    ends_at: e.ends_at,
    description: e.description,
    venue: e.venue,
    category: e.category,
    image: e.image,
  }));

  return `
<section class="page-hero">
  <img class="ph-bg" src="/img/bible.jpg" alt="">
  <div class="wrap">
    <div class="breadcrumb"><a href="/">Home</a> / Services &amp; events</div>
    <h1>Gather with us through the week</h1>
    <p>Worship on Sunday, Word Fest midweek, prayer through the night and a table for breakfast. Find the gathering that fits your week.</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Weekly rhythm</p><h2>Services &amp; prayer meetings</h2></div>
      <p class="lede">Open any gathering for its full details, upcoming dates, a calendar file and a share link.</p>
    </div>
    ${serviceCards(services)}
    <p class="small muted" style="margin-top:1.2rem">Times shown in brackets are placeholders awaiting confirmation from the church office. Administrators can update every schedule in the dashboard.</p>
  </div>
</section>

<section class="section-tight" style="background:var(--ivory-2)">
  <div class="wrap">
    <div class="section-head" style="margin-bottom:1.2rem">
      <div><p class="eyebrow">In detail</p><h2>Every service explained</h2></div>
    </div>
    <div class="accordion" id="serviceAccordion">
      ${services
        .map(
          (s, i) => `<div class="acc-item">
        <button class="acc-btn" aria-expanded="${i === 0}" data-acc>
          <span class="acc-num">0${i + 1}</span><h3>${esc(s.name)} — <span class="muted" style="font-family:var(--sans);font-size:.9rem;font-weight:400">${esc(s.subtitle)}</span></h3>
          <span class="acc-icon">${icon('plus')}</span>
        </button>
        <div class="acc-panel"${i === 0 ? '' : ' hidden'}>
          <div class="modal-cols">
            <div>
              <p>${esc(s.description)}</p>
              <h4>Schedule</h4>
              <ul class="modal-list">
                <li>${esc(s.day)}</li>
                <li>${esc(s.time)}</li>
                <li>${esc(s.venue)}</li>
              </ul>
              <h4>Good to know</h4>
              <p>${esc(s.notes)}</p>
            </div>
            <div>
              <img src="${esc(s.image)}" alt="" style="width:100%;aspect-ratio:16/10;object-fit:cover" loading="lazy">
              <h4>Upcoming dates</h4>
              ${
                lookups.find((l) => l.slug === s.slug)?.dates.length
                  ? `<ul class="modal-list">${lookups
                      .find((l) => l.slug === s.slug)
                      .dates.map((d) => `<li>${esc(fmtDate(d.starts_at, { long: true }))} · ${esc(fmtRange(d.starts_at, d.ends_at))}</li>`)
                      .join('')}</ul>`
                  : `<p class="small muted">No dates published for this gathering yet.</p>`
              }
              <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">
                <button class="btn btn-outline btn-sm" data-service="${esc(s.slug)}">Full details</button>
                <a class="btn btn-sm btn-primary" href="/#visit">Plan your visit</a>
              </div>
            </div>
          </div>
        </div>
      </div>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="section" id="calendar">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Calendar</p><h2>What's coming up</h2></div>
      <p class="lede">Switch between the month grid and a list. Search for a gathering, or open an event to add it to your calendar and share it.</p>
    </div>
    ${calendarView(events)}
    <div id="calendarEventsPayload" hidden>${JSON.stringify(eventLookup).replace(/</g, '\\u003c')}</div>
  </div>
</section>

<section class="section-tight" style="background:var(--ivory-2)">
  <div class="wrap">
    <div class="section-head" style="margin-bottom:1.2rem">
      <div><p class="eyebrow">Featured</p><h2>Special gatherings</h2></div>
      <a class="link-arrow" href="#calendar">Back to the calendar <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    ${
      upcoming.length
        ? `<div class="event-grid">${upcoming
            .filter((e) => !['Sunday Service', 'Midweek Service — Word Fest', 'Bible Study'].includes(e.title))
            .slice(0, 3)
            .map(eventCard)
            .join('')}</div>`
        : `<div class="notice">No special events published yet.</div>`
    }
  </div>
</section>

<section class="section">
  <div class="wrap about-intro" style="align-items:start">
    <div>
      <p class="eyebrow">Announcements</p>
      <h2>Notices from the church office</h2>
      <p class="lede" style="margin-top:.9rem">Placeholder announcements — the church office can replace these from the dashboard when real notices are ready.</p>
      <div style="display:grid;gap:.7rem;margin-top:1.4rem">
        <div style="border-left:2px solid var(--brass);background:var(--white);padding:.9rem 1rem">
          <b style="color:var(--forest)">Baptism Sunday</b>
          <p class="small muted" style="margin:.25rem 0 0">Candidates for baptism should speak with the church office. Date to be confirmed.</p>
        </div>
        <div style="border-left:2px solid var(--brass);background:var(--white);padding:.9rem 1rem">
          <b style="color:var(--forest)">Ministry leaders' meeting</b>
          <p class="small muted" style="margin:.25rem 0 0">All ministry leaders meet after the Sunday service. Agenda from the Bishop's office.</p>
        </div>
        <div style="border-left:2px solid var(--brass);background:var(--white);padding:.9rem 1rem">
          <b style="color:var(--forest)">Keshon overnight prayer</b>
          <p class="small muted" style="margin:.25rem 0 0">Every last Friday of the month. Bring a shawl and a heart to pray.</p>
        </div>
      </div>
    </div>
    <div class="contact-panel">
      ${enquiryForm({ settings, preset: 'General enquiry', heading: 'Ask about a service or event', intro: 'Questions about times, transport or what to expect? Send a note and the office will reply.' })}
    </div>
  </div>
</section>
`;
}
