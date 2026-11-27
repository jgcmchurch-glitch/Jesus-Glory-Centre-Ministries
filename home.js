import { esc, icon } from './layout.js';
import {
  ministryCards,
  serviceCards,
  upcomingEvents,
  timeline,
  enquiryForm,
  fmtDate,
  parseDate,
} from './components.js';

function hero(heroes) {
  const slides = heroes
    .map(
      (h, i) => `<div class="hero-slide${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${heroes.length}" data-slide="${i}" style="background-image:url('${esc(h.image)}')"${i === 0 ? '' : ' aria-hidden="true"'}></div>`
    )
    .join('');
  const first = heroes[0] || {};
  return `<section class="hero" id="hero" data-hero aria-label="Welcome">
    <div class="hero-slides">${slides}</div>
    <div class="hero-inner">
      <div class="wrap">
        <div data-hero-copy>
          <h1 data-hero-heading>${esc(first.heading || 'Welcome to Jesus Glory Center Ministries')}</h1>
          <p class="tagline" data-hero-desc>${esc(first.description || '')}</p>
          <div class="hero-actions">
            <a class="btn btn-brass" data-hero-primary href="${esc(first.primary_href || '/#visit')}">${esc(first.primary_label || 'Plan Your Visit')}</a>
            <a class="btn btn-ghost" data-hero-secondary href="${esc(first.secondary_href || '/ministries')}">${esc(first.secondary_label || 'Explore Our Ministries')}</a>
          </div>
        </div>
        <div class="hero-foot">
          <span class="hero-note">Thogoto Vocational Training Center</span>
          <div style="display:flex;gap:1rem;align-items:center">
            <div class="hero-dots" role="tablist" aria-label="Choose hero image">
              ${heroes.map((h, i) => `<button type="button" role="tab" data-hero-dot="${i}" aria-current="${i === 0}" aria-label="Slide ${i + 1}: ${esc(h.heading)}"></button>`).join('')}
            </div>
            <div class="hero-nav">
              <button type="button" data-hero-prev aria-label="Previous slide">${icon('left')}</button>
              <button type="button" data-hero-next aria-label="Next slide">${icon('right')}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <script type="application/json" id="heroData">${JSON.stringify(heroes).replace(/</g, '\\u003c')}</script>
  </section>`;
}

function serviceStrip(services) {
  const pick = services.slice(0, 4);
  return `<section class="service-strip" aria-label="Weekly gathering times">
    <div class="wrap"><div class="strip-row">
      ${pick
        .map(
          (s) => `<div class="strip-item"><span>${esc(s.day)}</span><b>${esc(s.name)}</b></div>`
        )
        .join('')}
    </div></div>
  </section>`;
}

export function homePage(data) {
  const { settings, heroes, milestones, ministries, services, events, leaders } = data;
  const nextEvent = events.find((e) => {
    const d = parseDate(e.starts_at);
    return d && d >= new Date(new Date().toDateString());
  });

  return `
${hero(heroes)}
${serviceStrip(services)}

<section class="section" id="welcome">
  <div class="wrap welcome-grid">
    <div class="welcome-copy">
      <p class="eyebrow">Welcome home</p>
      <h2>${esc(settings.welcome_heading)}</h2>
      <p class="quote">${esc(settings.welcome_quote)}</p>
      <p class="lede">${esc(settings.welcome_body)}</p>
      <p class="signature" style="margin-top:1.2rem"><b>${esc(settings.welcome_signature)}</b><br>Leadership, Jesus Glory Center Ministries</p>
      <div style="display:flex;gap:.7rem;flex-wrap:wrap;margin-top:1.6rem">
        <a class="btn btn-primary" href="/about">Read our story</a>
        <a class="btn btn-outline" href="/ministries">Find your place</a>
      </div>
    </div>
    <div class="welcome-media">
      <figure>
        <img src="/img/welcome-fellowship.jpg" alt="Church family gathered in fellowship" loading="lazy">
        <figcaption><b>${esc(settings.church_name)}</b>Gathering at Thogoto Vocational Training Center${nextEvent ? ' · Next: ' + esc(nextEvent.title) + ', ' + esc(fmtDate(nextEvent.starts_at, { short: true })) : ''}</figcaption>
      </figure>
    </div>
  </div>
</section>

<section class="section forest-panel" id="history">
  <div class="wrap">
    <div class="timeline-head">
      <div>
        <p class="eyebrow">Our journey</p>
        <h2 style="color:var(--ivory);max-width:22ch">A church story still being written</h2>
      </div>
      <div>
        <p class="lede">${esc(settings.history_intro)}</p>
        <p class="placeholder-note">${esc(settings.history_note)}</p>
      </div>
    </div>
    ${timeline(milestones, { media: true })}
    <div style="margin-top:2.6rem"><a class="btn btn-brass" href="/about#history">Read the full history</a></div>
  </div>
</section>

<section class="section" id="ministries">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Our ministries</p>
        <h2>Four families, one church</h2>
        <p class="lede">Every season of life has a place to grow here. Open a ministry to meet its leaders, see its programmes and find out how to join.</p>
      </div>
      <a class="link-arrow" href="/ministries">All ministry pages <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    ${ministryCards(ministries)}
  </div>
</section>

<section class="section-tight" style="background:var(--ivory-2)" id="services">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Services &amp; activities</p>
        <h2>Where to find us during the week</h2>
      </div>
      <a class="link-arrow" href="/services">All services &amp; the calendar <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    ${serviceCards(services.slice(0, 6))}
  </div>
</section>

<section class="section" id="events">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Upcoming</p>
        <h2>What's happening next</h2>
        <p class="lede">Services, prayer nights, breakfasts and youth gatherings. Times marked as placeholders will be confirmed by the church office.</p>
      </div>
      <a class="link-arrow" href="/services#calendar">Open the calendar <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    ${upcomingEvents(events, 3)}
  </div>
</section>

<section class="section" style="background:var(--ivory-2)" id="visit">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Plan your visit</p>
        <h2>Come and see</h2>
        <p class="lede">Tell us you're coming and someone from the church will look out for you. No pressure, no expectations — just a warm welcome.</p>
      </div>
    </div>
    <div class="about-intro" style="align-items:start">
      <div class="contact-panel">
        ${enquiryForm({ settings, preset: 'Planning a visit', heading: 'Let us know you are visiting', intro: 'Share your name and the service you plan to attend, and we will meet you at the door.' })}
      </div>
      <div>
        <div class="visit-details" style="color:var(--ink)">
          <div class="visit-detail"><span style="color:var(--brass)">${icon('pin')}</span><div><b>Where</b><span>${esc(settings.location)}</span></div></div>
          <div class="visit-detail"><span style="color:var(--brass)">${icon('clock')}</span><div><b>Sunday</b><span>Worship service · time confirmed by the church office</span></div></div>
          <div class="visit-detail"><span style="color:var(--brass)">${icon('calendar')}</span><div><b>Midweek</b><span>Word Fest, Wednesday to Friday</span></div></div>
          <div class="visit-detail"><span style="color:var(--brass)">${icon('phone')}</span><div><b>Speak to us</b><span>${esc(settings.phone)} · ${esc(settings.email)}</span></div></div>
        </div>
        <div style="margin-top:1.6rem;border:1px solid var(--line);background:var(--white);padding:1.1rem">
          <b style="font-family:var(--display);font-size:1.05rem;color:var(--forest)">What to expect</b>
          <ul class="modal-list" style="margin-top:.6rem">
            <li>Warm, unhurried worship and a clear message from the Bible.</li>
            <li>Children have their own Sunday school during the service.</li>
            <li>Come as you are — dress comfortably.</li>
            <li>Stay for tea and meet the leadership team afterwards.</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="visit-band" id="cta">
  <div class="wrap">
    <div>
      <p class="eyebrow">You are welcome</p>
      <h2>${esc(settings.cta_heading)}</h2>
      <p style="margin-top:1rem">${esc(settings.cta_body)}</p>
      <div style="display:flex;gap:.7rem;flex-wrap:wrap;margin-top:1.8rem">
        <a class="btn btn-brass" href="/#visit">Plan your visit</a>
        <a class="btn btn-ghost" href="/ministries">Join a ministry</a>
      </div>
    </div>
    <div>
      <div class="visit-details">
        <div class="visit-detail"><span>${icon('pin')}</span><div><b>Location</b><span>${esc(settings.location)}</span></div></div>
        <div class="visit-detail"><span>${icon('mail')}</span><div><b>Email</b><span><a href="mailto:${esc(settings.email)}" style="color:inherit">${esc(settings.email)}</a></span></div></div>
        <div class="visit-detail"><span>${icon('phone')}</span><div><b>Phone</b><span><a href="tel:${esc(settings.phone.replace(/\s/g, ''))}" style="color:inherit">${esc(settings.phone)}</a></span></div></div>
      </div>
    </div>
  </div>
</section>

<section class="section-tight">
  <div class="wrap">
    <div class="section-head" style="margin-bottom:1.2rem">
      <div><p class="eyebrow">Leadership</p><h2 style="font-size:clamp(1.7rem,3vw,2.3rem)">Shepherding this family</h2></div>
      <a class="link-arrow" href="/about#leadership">Meet the leadership <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem">
      ${leaders
        .map(
          (l) => `<article style="display:flex;gap:1rem;align-items:center;background:var(--white);border:1px solid var(--line);padding:1rem">
        <img src="${esc(l.image)}" alt="${esc(l.name)}" style="width:84px;height:96px;object-fit:cover;flex:none">
        <div><b style="font-family:var(--display);font-size:1.06rem;color:var(--forest);display:block">${esc(l.name)}</b>
        <span class="small muted">${esc(l.title)}</span></div>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>
`;
}
