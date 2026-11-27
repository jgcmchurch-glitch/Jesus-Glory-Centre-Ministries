

const fmt = (d) => d.toISOString().slice(0, 10) + 'T' + d.toTimeString().slice(0, 5);

function nthWeekday(year, month, weekday, n) {
  const d = new Date(Date.UTC(year, month, 1));
  let count = 0;
  while (d.getUTCMonth() === month) {
    if (d.getUTCDay() === weekday) {
      count++;
      if (count === n) return d;
    }
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return null;
}

function lastWeekday(year, month, weekday) {
  const d = new Date(Date.UTC(year, month + 1, 0));
  while (d.getUTCDay() !== weekday) d.setUTCDate(d.getUTCDate() - 1);
  return d;
}

const at = (d, h, m = 0) => {
  const x = new Date(d);
  x.setUTCHours(h, m, 0, 0);
  return x;
};

function buildEvents(now) {
  const events = [];
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const sixWeeks = 63 * 864e5;
  const today = start.getTime();

  // Sundays
  for (let t = today; t < today + sixWeeks; t += 864e5) {
    const d = new Date(t);
    if (d.getUTCDay() === 0) {
      events.push({
        title: 'Sunday Service',
        starts_at: fmt(at(d, 6, 30)),
        ends_at: fmt(at(d, 9, 0)),
        venue: 'Thogoto Vocational Training Center',
        category: 'Sunday Service',
        image: '/img/hero-worship.jpg',
        description: 'Our weekly gathering for worship, the Word and communion of the saints. Times are placeholder values — confirm with the church office.',
      });
    }
  }
  // Word Fest Wed–Fri
  for (let t = today; t < today + sixWeeks; t += 864e5) {
    const d = new Date(t);
    const day = d.getUTCDay();
    if (day >= 3 && day <= 5) {
      events.push({
        title: 'Midweek Service — Word Fest',
        starts_at: fmt(at(d, 15, 0)),
        ends_at: fmt(at(d, 17, 0)),
        venue: 'Thogoto Vocational Training Center',
        category: 'Word Fest',
        image: '/img/bible.jpg',
        description: 'Word Fest: an evening of teaching, prayer and discussion. Placeholder time — update in the admin dashboard.',
      });
    }
  }
  // Third Saturday events and last Friday
  for (let m = 0; m < 3; m++) {
    const y = start.getUTCFullYear();
    const mo = start.getUTCMonth() + m;
    const thirdSat = nthWeekday(y, mo, 6, 3);
    const lastFri = lastWeekday(y, mo, 5);
    if (thirdSat && thirdSat.getTime() >= today) {
      events.push({
        title: "Men's Breakfast",
        starts_at: fmt(at(thirdSat, 7, 0)),
        ends_at: fmt(at(thirdSat, 9, 0)),
        venue: 'Thogoto Vocational Training Center',
        category: "Men's Ministry",
        image: '/img/breakfast.jpg',
        description: 'Men gather over breakfast for encouragement, honest conversation and prayer.',
      });
      events.push({
        title: 'When Women Pray',
        starts_at: fmt(at(thirdSat, 9, 30)),
        ends_at: fmt(at(thirdSat, 12, 0)),
        venue: 'Thogoto Vocational Training Center',
        category: "Women's Ministry",
        image: '/img/women.jpg',
        description: 'A morning of intercession, testimony and fellowship for the women of the church.',
      });
    }
    if (lastFri && lastFri.getTime() >= today) {
      events.push({
        title: 'Keshon Overnight Prayer',
        starts_at: fmt(at(lastFri, 21, 0)),
        ends_at: fmt(at(new Date(lastFri.getTime() + 864e5), 4, 0)),
        venue: 'Thogoto Vocational Training Center',
        category: 'Prayer',
        image: '/img/prayer-night.jpg',
        description: 'Our monthly overnight prayer watch, held every last Friday. Come expectant.',
      });
    }
  }
  // Bible study
  for (let t = today; t < today + sixWeeks; t += 864e5) {
    const d = new Date(t);
    if (d.getUTCDay() === 2) {
      events.push({
        title: 'Bible Study',
        starts_at: fmt(at(d, 14, 0)),
        ends_at: fmt(at(d, 15, 30)),
        venue: 'Thogoto Vocational Training Center',
        category: 'Bible Study',
        image: '/img/gallery-study.jpg',
        description: 'A guided study through the Scriptures. Schedule is editable in the dashboard.',
      });
    }
  }

  const soon = new Date(today + 10 * 864e5);
  const thirdNext = nthWeekday(soon.getUTCFullYear(), soon.getUTCMonth(), 6, 3);
  events.push({
    title: 'Youth Worship Night',
    starts_at: fmt(at(thirdNext, 13, 0)),
    ends_at: fmt(at(thirdNext, 16, 0)),
    venue: 'Thogoto Vocational Training Center',
    category: 'Youth Ministry',
    image: '/img/youth.jpg',
    description: 'An afternoon of worship, testimonies and fellowship led by the youth ministry. Placeholder event — edit or remove it from the dashboard.',
  });
  return events.sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

const settings = {
  church_name: 'Jesus Glory Center Ministries',
  short_name: 'Jesus Glory Center',
  tagline: 'Growing Together in Faith, Purpose and the Knowledge of God.',
  location: 'Thogoto Vocational Training Center, Thogoto, Kiambu County, Kenya',
  phone: '+254 700 000 000',
  email: 'hello@jesusglorycenter.org',
  facebook: 'https://facebook.com',
  instagram: 'https://instagram.com',
  youtube: 'https://youtube.com',
  welcome_heading: 'A church family where faith grows roots and people find purpose.',
  welcome_body:
    'Jesus Glory Center Ministries is a Christ-centred family gathering at Thogoto Vocational Training Center. We worship together, study the Word together, and walk with one another through every season of life. Whether you are exploring faith for the first time or have followed Jesus for decades, there is a place for you here.',
  welcome_quote: '“Come as you are. Leave knowing you are loved, equipped and sent.”',
  welcome_signature: 'Bishop Geoffrey Gachie & Rev. Pst. Dr. Lizzie Gachie',
  history_intro:
    'Our story is still being written. These are the seasons of prayer, obedience and growth that have shaped Jesus Glory Center Ministries.',
  history_note:
    'Placeholder history — replace each season below with the confirmed story and photographs of the ministry from the admin dashboard.',
  intro:
    'Jesus Glory Center Ministries is a worshipping community based at Thogoto Vocational Training Center. We gather week after week around the Word, prayer and a shared life, and we are led by Bishop Geoffrey Gachie and Rev. Pst. Dr. Lizzie Gachie.',
  vision:
    'To be a Christ-centred family where every person encounters the glory of God, grows in the knowledge of His Word, and is sent to serve their generation.',
  mission:
    'We gather to worship, we teach to grow, and we go to serve. We are committed to raising disciples through sound teaching, fervent prayer, compassionate care and practical ministry to our community at Thogoto.',
  cta_heading: 'There is a seat for you this Sunday',
  cta_body:
    'Join us at Thogoto Vocational Training Center. Come early for prayer, stay for fellowship, and let us walk with you.',
  service_blurb: 'Sunday worship, midweek Word Fest, prayer nights and ministry gatherings at Thogoto.',
};

const heroes = [
  { image: '/img/hero-worship.jpg', alt: 'A congregation worshipping with hands lifted', heading: 'Welcome to Jesus Glory Center Ministries', description: 'Growing Together in Faith, Purpose and the Knowledge of God.', primary_label: 'Plan Your Visit', primary_href: '/#visit', secondary_label: 'Explore Our Ministries', secondary_href: '/#ministries', sort: 1 },
  { image: '/img/hero-praise.jpg', alt: 'A worship leader singing during a church gathering', heading: 'Come and see what God is doing at Thogoto', description: 'A family of believers gathered around worship, the Word and prayer.', primary_label: 'Our Services', primary_href: '/services', secondary_label: 'Read Our Story', secondary_href: '/about', sort: 2 },
  { image: '/img/hero-sanctuary.jpg', alt: 'The quiet interior of a church sanctuary', heading: 'A place to belong, grow and serve', description: 'Men, women, children and youth — every generation has a place here.', primary_label: 'Plan Your Visit', primary_href: '/#visit', secondary_label: 'Explore Our Ministries', secondary_href: '/#ministries', sort: 3 },
];

const milestones = [
  { year: 'Season one', title: 'The founding of the ministry', description: '[Placeholder] Describe how Jesus Glory Center Ministries began — the burden, the people and the place where the first gathering was held.', image: '/img/history-prayer.jpg', sort: 1 },
  { year: 'Season two', title: 'Vision and mission clarified', description: '[Placeholder] Record the season when the church vision and mission were set down, and what shaped them.', image: '/img/history-study.jpg', sort: 2 },
  { year: 'Season three', title: 'Growth of the congregation', description: '[Placeholder] Add the story of how the congregation grew, and the people who carried the work.', image: '/img/welcome-fellowship.jpg', sort: 3 },
  { year: 'Season four', title: 'New ministries founded', description: '[Placeholder] Describe the formation of the men\'s, women\'s, children\'s and youth ministries.', image: '/img/history-journey.jpg', sort: 4 },
  { year: 'Today', title: 'A growing church at Thogoto', description: '[Placeholder] Add what God is doing today, and the next chapter you are praying into.', image: '/img/history-church.jpg', sort: 5 },
];

const ministries = [
  {
    slug: 'mens-ministry', name: "Men's Ministry", tagline: 'Strength for the journey, brothers for the road.',
    image: '/img/men.jpg',
    summary: 'Men gathering to grow in the Word, take responsibility for their homes and build real friendships.',
    intro: 'The Men\'s Ministry of Jesus Glory Center Ministries is a brotherhood of men who are learning to follow Christ at home, at work and in the community. We meet around the Word and a shared meal.',
    vision: 'To see every man at Thogoto grounded in Christ, faithful in his family and useful in the church.',
    objectives: 'Grow men in personal devotion and biblical literacy\nBuild accountability and honest friendship\nStrengthen marriages and fatherhood\nServe the church and the community practically',
    activities: "Men's Breakfast — every third Saturday\nPrayer and fellowship evenings\nPractical service projects\nMentoring of younger men",
    leaders: 'Ministry leader — [Add name and role]\nAssistant leader — [Add name and role]',
    schedule: "Men's Breakfast — third Saturday, 7:00 AM – 9:00 AM\nFellowship evening — [Add day and time]",
    contact: 'Speak to the men\'s ministry leader after Sunday service or use the Join form on this page.',
  },
  {
    slug: 'womens-ministry', name: "Women's Ministry", tagline: 'Women of prayer, women of grace.',
    image: '/img/women.jpg',
    summary: 'A sisterhood of women praying together, mentoring one another and serving with warmth.',
    intro: 'The Women\'s Ministry gathers the women of Jesus Glory Center Ministries for prayer, mentorship and fellowship. Our anchor gathering, When Women Pray, is a monthly morning of intercession.',
    vision: 'To raise women of faith who pray, nurture and lead in their homes, the church and the community.',
    objectives: 'Develop a consistent life of prayer\nMentor younger women in faith and family life\nCare for widows, single mothers and women in need\nServe the church with our gifts and resources',
    activities: 'When Women Pray — every third Saturday\nMentorship pairs and small groups\nHome visits and compassionate care\nAnnual women\'s gathering [Add date]',
    leaders: 'Ministry leader — [Add name and role]\nAssistant leader — [Add name and role]',
    schedule: 'When Women Pray — third Saturday\nMentorship circles — [Add day and time]',
    contact: 'Share a prayer request or join the ministry using the form on this page.',
  },
  {
    slug: 'childrens-ministry', name: "Children's Ministry", tagline: 'Little hearts, deep roots.',
    image: '/img/children.jpg',
    summary: 'Safe, joyful Sunday school where children learn the Bible and discover that they belong.',
    intro: 'Our Children\'s Ministry serves families at Thogoto with Sunday school, Bible teaching and activities designed for each age group. Children are not the church of tomorrow only — they are part of the church today.',
    vision: 'To see every child know that God loves them and to grow up as a disciple of Jesus.',
    objectives: 'Teach the Bible at an age-appropriate level\nCreate a safe, welcoming and fun environment\nPartner with parents in discipling children\nInvolve children in worship and service',
    activities: 'Sunday school during the Sunday service\nChildren\'s Bible teaching and memory verses\nHoliday activities and children\'s events\nFamily fellowship [Add date]',
    leaders: 'Ministry leader — [Add name and role]\nSunday school teachers — [Add names]',
    schedule: 'Sunday school — Sunday during the main service\n[Add midweek children\'s programme]',
    contact: 'Parents: speak with the children\'s ministry leader after service, or send us a message.',
  },
  {
    slug: 'youth-ministry', name: 'Youth Ministry', tagline: 'Young people, real faith, real community.',
    image: '/img/youth.jpg',
    summary: 'Youth fellowship, Bible study, mentorship and conferences for young people at Thogoto.',
    intro: 'The Youth Ministry is home for young people at Jesus Glory Center Ministries — a place to ask honest questions, grow in faith and belong to a community that takes both the Bible and young lives seriously.',
    vision: 'To raise young disciples who love God, love people and lead with integrity in their generation.',
    objectives: 'Teach the Word with clarity and relevance\nBuild a community of accountability and friendship\nDevelop gifts in leadership, worship and service\nMentor youth into education, work and calling',
    activities: 'Youth fellowship — [Add day and time]\nBible study and prayer meetings\nYouth conferences and worship nights\nMentorship and life skills sessions',
    leaders: 'Youth leader — [Add name and role]\nAssistant leader — [Add name and role]',
    schedule: 'Youth fellowship — [Add day and time]\nBible study — [Add day and time]',
    contact: 'Come to a youth meeting or use the form on this page to join the ministry.',
  },
];

const services = [
  {
    slug: 'sunday-service', name: 'Sunday Service', subtitle: 'Weekly worship and the Word',
    image: '/img/hero-worship.jpg',
    summary: 'Our main weekly gathering for worship, teaching and fellowship.',
    description: 'Sunday is where the whole church family gathers. We worship together, sit under the Word, pray for one another and share the life of the church. Children have their own Sunday school, and visitors are welcomed personally after the service.',
    day: 'Sunday', time: '[Placeholder time — confirm Sunday start time]',
    venue: 'Thogoto Vocational Training Center, Thogoto',
    notes: 'Arrive early for prayer before the service. Children\'s church runs during the main gathering.',
    sort: 1,
  },
  {
    slug: 'midweek-services', name: 'Midweek Services', subtitle: 'Word Fest — Wednesday to Friday',
    image: '/img/bible.jpg',
    summary: 'Word Fest runs for three nights, Wednesday to Friday, around teaching and prayer.',
    description: 'Word Fest is our midweek run of services from Wednesday to Friday. Each evening is built around the Word — teaching, reflection and prayer — with space for questions and discussion.',
    day: 'Wednesday to Friday', time: '[Placeholder time — confirm Word Fest start time]',
    venue: 'Thogoto Vocational Training Center, Thogoto',
    notes: 'Come with your Bible and a notebook. All are welcome — bring a friend.',
    sort: 2,
  },
  {
    slug: 'mens-breakfast', name: "Men's Breakfast", subtitle: 'Every third Saturday',
    image: '/img/breakfast.jpg',
    summary: 'Breakfast, honesty and the Word — men gathering every third Saturday morning.',
    description: 'The Men\'s Breakfast is the monthly gathering of the Men\'s Ministry. We eat together, hear a short word of encouragement, and make room for honest conversation and prayer.',
    day: 'Every third Saturday', time: '7:00 AM – 9:00 AM',
    venue: 'Thogoto Vocational Training Center, Thogoto',
    notes: 'Bring a friend or a son. Contribution towards breakfast is optional.',
    sort: 3,
  },
  {
    slug: 'when-women-pray', name: 'When Women Pray', subtitle: 'Every third Saturday',
    image: '/img/women.jpg',
    summary: 'A monthly morning of intercession and fellowship for the women of the church.',
    description: 'When Women Pray brings the women of Jesus Glory Center Ministries together to pray — for the church, for families, for the community and for one another. Expect testimonies, worship and encouragement.',
    day: 'Every third Saturday', time: '[Placeholder time — confirm start time]',
    venue: 'Thogoto Vocational Training Center, Thogoto',
    notes: 'Open to all women. Bring a prayer partner or a friend.',
    sort: 4,
  },
  {
    slug: 'bible-study', name: 'Bible Study', subtitle: 'Grow in the Word',
    image: '/img/gallery-study.jpg',
    summary: 'A guided study through the Scriptures, at a schedule you can confirm in the dashboard.',
    description: 'Bible Study is where we slow down and study a book or theme together. The schedule below is editable by the church office so the current study and timing always stay accurate.',
    day: 'Tuesday [editable placeholder]', time: '[Placeholder time — confirm study time]',
    venue: 'Thogoto Vocational Training Center, Thogoto',
    notes: 'Current study and schedule are announced at the Sunday service and in the event calendar.',
    sort: 5,
  },
  {
    slug: 'keshon-overnight-prayer', name: 'Keshon Overnight Prayer', subtitle: 'Every last Friday',
    image: '/img/prayer-night.jpg',
    summary: 'Our monthly overnight prayer watch, held every last Friday of the month.',
    description: 'Keshon is the church\'s monthly overnight prayer. We keep watch through the night in worship, intercession and waiting on God — for the church, the nation and the next generation.',
    day: 'Every last Friday', time: '[Placeholder time — confirm overnight start time]',
    venue: 'Thogoto Vocational Training Center, Thogoto',
    notes: 'Come with a blanket or shawl and a heart to pray. Refreshments will be served.',
    sort: 6,
  },
];

const leaders = [
  {
    name: 'Bishop Geoffrey Gachie', title: 'Bishop',
    image: '/img/bishop.jpg',
    bio: '[Placeholder biography — add Bishop Geoffrey Gachie\'s confirmed story, calling and years of ministry here, from the admin dashboard.]',
    responsibilities: 'Lead pastor and overseer of Jesus Glory Center Ministries\nPreaching and pastoral care\nOversight of the Men\'s Ministry and church leadership',
    sort: 1,
  },
  {
    name: 'Rev. Pst. Dr. Lizzie Gachie', title: 'Reverend Pastor',
    image: '/img/rev-lizzie.jpg',
    bio: '[Placeholder biography — add Rev. Pst. Dr. Lizzie Gachie\'s confirmed story, calling and years of ministry here, from the admin dashboard.]',
    responsibilities: 'Shepherding and teaching alongside the Bishop\nOversight of the Women\'s Ministry\nPrayer ministry and family care',
    sort: 2,
  },
];

const beliefs = [
  { title: 'The Scriptures', body: 'We believe the Bible is the inspired Word of God, our authority for faith and conduct. [Editable statement — confirm the church\'s wording.]', sort: 1 },
  { title: 'God', body: 'We believe in one God, eternally existing as Father, Son and Holy Spirit. [Editable statement.]', sort: 2 },
  { title: 'Jesus Christ', body: 'We believe in the Lord Jesus Christ — fully God and fully human — who died for our sins, rose again and is coming back. [Editable statement.]', sort: 3 },
  { title: 'Salvation', body: 'We believe salvation is by grace through faith in Jesus Christ, and that all who believe are born again by the Holy Spirit. [Editable statement.]', sort: 4 },
  { title: 'The Holy Spirit', body: 'We believe the Holy Spirit indwells, empowers and gifts believers for holy living and service. [Editable statement.]', sort: 5 },
  { title: 'The Church', body: 'We believe the church is the body of Christ, called to worship, disciple and serve. [Editable statement.]', sort: 6 },
];

const valuesList = [
  { title: 'Worship', body: 'We gather to honour God with our lives and our voices, and we make worship the first priority of the church.', sort: 1 },
  { title: 'The Word', body: 'We teach the Scriptures plainly and apply them honestly, because a rooted church is a growing church.', sort: 2 },
  { title: 'Prayer', body: 'We do not attempt anything without asking God first. Prayer is the engine of this ministry.', sort: 3 },
  { title: 'Family', body: 'We care for one another across generations — men, women, children and youth — as a true family.', sort: 4 },
  { title: 'Service', body: 'We serve Thogoto and beyond with our hands, our resources and our presence.', sort: 5 },
];

const gallery = [
  { image: '/img/gallery-worship.jpg', caption: '[Placeholder] Worship at a Sunday service — replace with a church photograph', category: 'Worship' },
  { image: '/img/gallery-children.jpg', caption: '[Placeholder] Children\'s ministry gathering', category: 'Children' },
  { image: '/img/gallery-conversation.jpg', caption: '[Placeholder] Fellowship after service', category: 'Fellowship' },
  { image: '/img/gallery-outreach.jpg', caption: '[Placeholder] Community outreach', category: 'Outreach' },
  { image: '/img/gallery-leaders.jpg', caption: '[Placeholder] Leaders and volunteers', category: 'Church life' },
  { image: '/img/gallery-praise.jpg', caption: '[Placeholder] Praise and worship', category: 'Worship' },
  { image: '/img/history-prayer.jpg', caption: '[Placeholder] Prayer gathering', category: 'Prayer' },
  { image: '/img/gallery-conversation.jpg', caption: '[Placeholder] A conversation after the service', category: 'Fellowship' },
];

export function buildSeed(now = new Date()) {
  const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
  const events = buildEvents(now);
  const parts = [];

  parts.push(
    ...Object.entries(settings).map(
      ([k, v]) => `INSERT OR IGNORE INTO settings (key,value) VALUES (${q(k)},${q(v)});`
    )
  );
  for (const h of heroes) {
    parts.push(
      `INSERT OR IGNORE INTO heroes (image,alt,heading,description,primary_label,primary_href,secondary_label,secondary_href,sort) VALUES (${q(h.image)},${q(h.alt)},${q(h.heading)},${q(h.description)},${q(h.primary_label)},${q(h.primary_href)},${q(h.secondary_label)},${q(h.secondary_href)},${h.sort});`
    );
  }
  for (const m of milestones) {
    parts.push(
      `INSERT OR IGNORE INTO milestones (year,title,description,image,sort) VALUES (${q(m.year)},${q(m.title)},${q(m.description)},${q(m.image)},${m.sort});`
    );
  }
  for (const [i, m] of ministries.entries()) {
    parts.push(`INSERT OR IGNORE INTO ministries (slug,name,tagline,image,summary,intro,vision,objectives,activities,leaders,schedule,contact,sort) VALUES (${[
      q(m.slug), q(m.name), q(m.tagline), q(m.image), q(m.summary), q(m.intro), q(m.vision), q(m.objectives), q(m.activities), q(m.leaders), q(m.schedule), q(m.contact), i + 1,
    ].join(',')});`);
  }
  for (const s of services) {
    parts.push(`INSERT OR IGNORE INTO services (slug,name,subtitle,image,summary,description,day,time,venue,notes,sort) VALUES (${[
      q(s.slug), q(s.name), q(s.subtitle), q(s.image), q(s.summary), q(s.description), q(s.day), q(s.time), q(s.venue), q(s.notes), s.sort,
    ].join(',')});`);
  }
  for (const e of events) {
    parts.push(
      `INSERT OR IGNORE INTO events (title,starts_at,ends_at,image,description,venue,category,published) VALUES (${q(e.title)},${q(e.starts_at)},${q(e.ends_at)},${q(e.image)},${q(e.description)},${q(e.venue)},${q(e.category)},1);`
    );
  }
  for (const l of leaders) {
    parts.push(
      `INSERT OR IGNORE INTO leaders (name,title,image,bio,responsibilities,sort) VALUES (${q(l.name)},${q(l.title)},${q(l.image)},${q(l.bio)},${q(l.responsibilities)},${l.sort});`
    );
  }
  for (const b of beliefs) {
    parts.push(`INSERT OR IGNORE INTO beliefs (title,body,sort) VALUES (${q(b.title)},${q(b.body)},${b.sort});`);
  }
  for (const v of valuesList) {
    parts.push(`INSERT OR IGNORE INTO values_list (title,body,sort) VALUES (${q(v.title)},${q(v.body)},${v.sort});`);
  }
  for (const g of gallery) {
    parts.push(`INSERT OR IGNORE INTO gallery (image,caption,category) VALUES (${q(g.image)},${q(g.caption)},${q(g.category)});`);
  }
  parts.push(`INSERT OR IGNORE INTO settings (key,value) VALUES ('seeded', datetime('now'));`);
  return parts;
}
