import { esc } from './layout.js';
import { timeline, galleryGrid, leaderCard } from './components.js';

export function aboutPage(data) {
  const { settings, milestones, leaders, beliefs, values, gallery } = data;

  return `
<section class="page-hero">
  <img class="ph-bg" src="/img/hero-sanctuary.jpg" alt="">
  <div class="wrap">
    <div class="breadcrumb"><a href="/">Home</a> / About us</div>
    <h1>A family at Thogoto, following Jesus together</h1>
    <p>${esc(settings.intro)}</p>
  </div>
</section>

<section class="section">
  <div class="wrap about-intro">
    <div>
      <p class="eyebrow">Who we are</p>
      <h2>Rooted in worship. Growing in the Word.</h2>
    </div>
    <div>
      <p class="lede">Jesus Glory Center Ministries gathers at Thogoto Vocational Training Center as one church family across four generations. We are ordinary people — students, tradespeople, parents, grandparents — learning to follow Jesus with our whole lives.</p>
      <p class="lede" style="margin-top:1rem">Our life together is simple: we worship, we study the Scriptures, we pray, and we care for one another and our neighbours. Everything you see on this site is part of that shared life.</p>
      <div class="stat-row">
        <div><b>4</b><span>Ministries for every season of life</span></div>
        <div><b>6</b><span>Regular services &amp; prayer gatherings</span></div>
        <div><b>1</b><span>Family, gathered at Thogoto</span></div>
      </div>
    </div>
  </div>
</section>

<section class="section forest-panel" id="history">
  <div class="wrap">
    <div class="timeline-head">
      <div>
        <p class="eyebrow">Our history</p>
        <h2 style="color:var(--ivory)">How God has led us</h2>
      </div>
      <div>
        <p class="lede">${esc(settings.history_intro)}</p>
        <p class="placeholder-note">${esc(settings.history_note)}</p>
      </div>
    </div>
    ${timeline(milestones)}
  </div>
</section>

<section class="section" id="vision">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Direction</p><h2>Vision &amp; mission</h2></div>
      <p class="lede">Two statements that keep us steady: where we are going, and how we intend to get there.</p>
    </div>
    <div class="vision-grid">
      <div class="vision-block">
        <p class="eyebrow">Our vision</p>
        <h3>Where we are going</h3>
        <p>${esc(settings.vision)}</p>
      </div>
      <div class="vision-block">
        <p class="eyebrow">Our mission</p>
        <h3>How we get there</h3>
        <p>${esc(settings.mission)}</p>
      </div>
    </div>
  </div>
</section>

<section class="section forest-panel" id="values" style="background:var(--forest)">
  <div class="wrap">
    <div class="section-head" style="margin-bottom:1.4rem">
      <div><p class="eyebrow">Core values</p><h2 style="color:var(--ivory)">What we hold on to</h2></div>
      <p class="lede">Five commitments that shape how we worship, decide and serve.</p>
    </div>
    <div class="values-grid">
      ${values
        .map(
          (v, i) => `<div class="value-item"><span class="small" style="color:var(--brass-soft)">0${i + 1}</span><b>${esc(v.title)}</b><p>${esc(v.body)}</p></div>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="section" id="beliefs">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Our beliefs</p><h2>What we believe</h2></div>
      <p class="lede">These statements are editable by the church office so they always reflect the church's own wording.</p>
    </div>
    <div class="beliefs-list">
      ${beliefs
        .map(
          (b) => `<div class="belief-row"><h3>${esc(b.title)}</h3><p>${esc(b.body)}</p></div>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="section" style="background:var(--ivory-2)" id="leadership">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Leadership</p><h2>Who shepherds this church</h2></div>
      <p class="lede">Our leadership team carries the preaching, pastoral care and oversight of the ministries. Biographies below are placeholders until confirmed details are supplied.</p>
    </div>
    <div class="leader-grid">
      ${leaders.map(leaderCard).join('')}
    </div>
  </div>
</section>

<section class="section" id="gallery">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Gallery</p><h2>Moments from our journey</h2></div>
      <p class="lede">Worship, conferences, community activities and church life. Click any photograph to view it larger.</p>
    </div>
    ${galleryGrid(gallery)}
  </div>
</section>

<section class="visit-band">
  <div class="wrap">
    <div>
      <p class="eyebrow">Next step</p>
      <h2>Come and worship with us</h2>
      <p>${esc(settings.cta_body)}</p>
      <div style="display:flex;gap:.7rem;flex-wrap:wrap;margin-top:1.6rem">
        <a class="btn btn-brass" href="/#visit">Plan your visit</a>
        <a class="btn btn-ghost" href="/services">See services &amp; events</a>
      </div>
    </div>
    <div>
      <div class="visit-details">
        <div class="visit-detail"><span>${esc(settings.location)}</span></div>
        <div class="visit-detail"><span>${esc(settings.phone)} · ${esc(settings.email)}</span></div>
      </div>
    </div>
  </div>
</section>
`;
}
