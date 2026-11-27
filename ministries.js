import { esc, icon } from './layout.js';
import { enquiryForm } from './components.js';
import { listOf } from './layout.js';

const detailBlock = (label, value) =>
  value
    ? `<div><h4>${esc(label)}</h4><p style="font-size:.96rem;color:var(--muted);margin:0">${esc(value)}</p></div>`
    : '';

const listBlock = (label, value) => {
  const lines = listOf(value);
  if (!lines.length) return '';
  return `<div><h4>${esc(label)}</h4><ul class="modal-list">${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>`;
};

export function ministriesPage(data) {
  const { settings, ministries, gallery } = data;

  return `
<section class="page-hero">
  <img class="ph-bg" src="/img/youth.jpg" alt="">
  <div class="wrap">
    <div class="breadcrumb"><a href="/">Home</a> / Ministries</div>
    <h1>Find your place in the family</h1>
    <p>Four ministries, one church. Each one is led by people who will help you settle in, grow in the Word and serve with your gifts.</p>
  </div>
</section>

<section class="section-tight">
  <div class="wrap">
    <div class="section-head" style="margin-bottom:1.4rem">
      <div>
        <p class="eyebrow">The four departments</p>
        <h2>Start with a ministry</h2>
      </div>
      <p class="lede">Choose a ministry to read its vision, programmes, leadership, meeting times and gallery — and to send an interest form directly to the ministry leader.</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.6rem">
      ${ministries
        .map(
          (m) => `<a href="#${esc(m.slug)}" class="btn btn-outline" style="justify-content:space-between">${esc(m.name)} <span aria-hidden="true">↓</span></a>`
        )
        .join('')}
    </div>
  </div>
</section>

${ministries
  .map(
    (m, i) => `
<section class="section${i % 2 === 1 ? ' ' : ''}" id="${esc(m.slug)}" style="background:${i % 2 === 1 ? 'var(--ivory-2)' : 'transparent'}">
  <div class="wrap">
    <article class="about-intro" style="grid-template-columns:${i % 2 === 1 ? '0.95fr 1.05fr' : '1.05fr 0.95fr'};align-items:stretch">
      <div style="order:${i % 2 === 1 ? 2 : 1};position:relative">
        <img src="${esc(m.image)}" alt="${esc(m.name)} gathering" style="width:100%;height:100%;min-height:380px;object-fit:cover" loading="lazy">
        <span class="chip" style="position:absolute;top:.8rem;left:.8rem;background:var(--white)">Ministry 0${i + 1}</span>
      </div>
      <div style="order:${i % 2 === 1 ? 1 : 2};padding:clamp(0rem,1vw,.4rem)">
        <p class="eyebrow">${esc(m.tagline)}</p>
        <h2>${esc(m.name)}</h2>
        <p class="lede" style="margin-top:.9rem">${esc(m.intro || m.summary)}</p>
        <div class="stat-row" style="grid-template-columns:1fr 1fr;border-top:1px solid var(--line)">
          <div><b style="font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:var(--brass);font-family:var(--sans)">Meets</b><span style="font-size:.95rem;color:var(--ink);display:block;margin-top:.2rem">${esc(listOf(m.schedule)[0] || 'Schedule in the dashboard')}</span></div>
          <div><b style="font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:var(--brass);font-family:var(--sans)">Led by</b><span style="font-size:.95rem;color:var(--ink);display:block;margin-top:.2rem">${esc((listOf(m.leaders)[0] || 'Leadership in the dashboard').replace(' — ', ': '))}</span></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.5rem">
          <button class="btn btn-primary" data-ministry="${esc(m.slug)}">Open the ministry page</button>
          <button class="btn btn-outline" data-join="${esc(m.slug)}">Join ${esc(m.name.split(' ')[0])}</button>
        </div>
      </div>
    </article>

    <div class="acc-expandable" style="margin-top:2.4rem">
      <div class="accordion">
        <div class="acc-item">
          <button class="acc-btn" aria-expanded="false" data-acc>
            <span class="acc-num">Vision</span><h3>Vision &amp; objectives</h3>
            <span class="acc-icon">${icon('plus')}</span>
          </button>
          <div class="acc-panel" hidden>
            <p>${esc(m.vision)}</p>
            ${listBlock('Objectives', m.objectives)}
          </div>
        </div>
        <div class="acc-item">
          <button class="acc-btn" aria-expanded="false" data-acc>
            <span class="acc-num">Life</span><h3>Activities &amp; programmes</h3>
            <span class="acc-icon">${icon('plus')}</span>
          </button>
          <div class="acc-panel" hidden>
            ${listBlock('What we do', m.activities)}
            ${listBlock('Meeting schedule', m.schedule)}
          </div>
        </div>
        <div class="acc-item">
          <button class="acc-btn" aria-expanded="false" data-acc>
            <span class="acc-num">Team</span><h3>Leadership &amp; contact</h3>
            <span class="acc-icon">${icon('plus')}</span>
          </button>
          <div class="acc-panel" hidden>
            ${listBlock('Leadership', m.leaders)}
            <p style="margin-top:.6rem">${esc(m.contact)}</p>
          </div>
        </div>
      </div>

      <div style="margin-top:1.6rem">
        <div class="section-head" style="margin-bottom:.8rem">
          <div><p class="eyebrow">Gallery</p><h3 style="font-size:1.25rem">${esc(m.name)} in pictures</h3></div>
        </div>
        <div class="gallery-grid">
          ${gallery
            .slice(0, 8)
            .map(
              (g, gi) => `<button class="gallery-btn" data-lightbox-all="${gi}" aria-label="View ${esc(g.caption || 'photograph')}">
              <img src="${esc(g.image)}" alt="${esc(g.caption || '')}" loading="lazy"><span>${esc(g.caption || '')}</span>
            </button>`
            )
            .join('')}
        </div>
      </div>

      <div style="margin-top:1.4rem">
        <details style="border:1px solid var(--line);background:var(--white);padding:1rem">
          <summary style="cursor:pointer;font-weight:500;color:var(--forest)">Send an interest form to the ${esc(m.name)} leader</summary>
          <div style="margin-top:1rem">
            ${enquiryForm({ settings, preset: m.name, heading: 'I am interested in the ' + m.name, intro: 'Tell the ministry leader a little about yourself. They will follow up with the next meeting details.' })}
          </div>
        </details>
      </div>
    </div>
  </div>
</section>`
  )
  .join('')}

<section class="visit-band">
  <div class="wrap">
    <div>
      <p class="eyebrow">Not sure where to start?</p>
      <h2>Let us help you find your place</h2>
      <p>Send us a message and we will introduce you to the right ministry leader at Thogoto.</p>
      <div style="display:flex;gap:.7rem;flex-wrap:wrap;margin-top:1.6rem">
        <a class="btn btn-brass" href="/#visit">Plan your visit</a>
        <a class="btn btn-ghost" href="/services">See what's on</a>
      </div>
    </div>
    <div class="contact-panel" style="background:var(--ivory);color:var(--ink);border:0">
      ${enquiryForm({ settings, heading: 'Tell us about you', intro: 'We will point you to the ministry that fits best.' })}
    </div>
  </div>
</section>
`;
}
