import { services, projects, posters, businessContact } from './content.mjs';

const marks = {
  window: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-13 5 2-2m3 0 2 2"/>',
  spark: '<path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7L12 2Z"/><path d="M19 3v4m-2-2h4"/>',
  chat: '<path d="M20 10.7a7.6 7.6 0 0 1-8 7.2c-.9 0-1.7-.1-2.5-.4l-4 2 .9-3.7A6.8 6.8 0 0 1 4 10.7a7.6 7.6 0 0 1 8-7.2 7.6 7.6 0 0 1 8 7.2Z"/><path d="M8.5 11h7"/>',
  flow: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/>',
  target: '<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4"/><path d="m11 13 8-8m0-3v3h3"/>',
  link: '<path d="m10 14 4-4m-6 1-2 2a3.5 3.5 0 0 0 5 5l2-2m-2-8 2-2a3.5 3.5 0 0 1 5 5l-2 2"/>',
  route: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M6 8v6a4 4 0 0 0 4 4h6M8 6h8"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  arrow: '<path d="M5 12h13m-5-5 5 5-5 5"/>',
  diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4"/>',
};
const icon = (name, extra = '') => `<svg class="icon ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${marks[name]}</svg>`;
const orbIcon = (name, color = 'mint') => `<span class="round-icon ${color}">${icon(name)}</span>`;
const arrow = () => icon('diagonal');
const button = (label, href, variant = 'dark') => `<a class="button button--${variant}" href="${href}">${label}${arrow()}</a>`;
const link = (label, href) => `<a class="text-link" href="${href}">${label}${arrow()}</a>`;
const wordmark = () => `<a class="wordmark" href="/" aria-label="Solvotify home"><span class="wordmark-image"><img src="/assets/solvotify-logo-transparent.png" width="2172" height="724" alt=""></span></a>`;

export const escape = (value = '') => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function header(currentPath) {
  const isHome = currentPath === '/';
  const links = [
    ['Home', '/'],
    ['Services', '/services'],
    ['Work', '/work'],
    ['Posters', '/posters'],
    ['About', '/about'],
    ['Contact', '/contact'],
  ];
  const navLinks = links.map(([label, url]) => {
    const exact = currentPath === url;
    const inSection = url !== '/' && currentPath.startsWith(`${url}/`);
    const projectInquiry = url === '/contact' && (currentPath === '/inquiry' || currentPath.startsWith('/inquiry/'));
    const current = exact ? ' aria-current="page"' : inSection || projectInquiry ? ' aria-current="location"' : '';
    return `<a href="${url}"${current}>${label}</a>`;
  }).join('');
  return `<a class="skip-link" href="#main">Skip to content</a>
  <header class="header${isHome ? ' header--hero' : ''}">
    <div class="header-inner">
      ${wordmark()}
      ${isHome ? '' : `<nav class="desktop-nav" aria-label="Main navigation">${navLinks}</nav>`}
      ${isHome ? '' : button('Start a project', '/inquiry')}
      <details class="mobile-menu${isHome ? ' hero-menu' : ''}">
        <summary>Menu <span aria-hidden="true">+</span></summary>
        <nav aria-label="Main navigation">${navLinks}${isHome ? '' : button('Start a project', '/inquiry')}</nav>
      </details>
      ${isHome ? button("Let's Talk", '/contact') : ''}
    </div>
  </header>`;
}

function footer() {
  const groups = [
    ['Services', services.map(service => [service.name, `/services/${service.id}`])],
    ['Work', [['All work', '/work'], ...projects.map(project => [project.name, `/work/${project.id}`]), ['Campaign posters', '/posters']]],
    ['Company', [['About Solvotify', '/about'], ['Raza Muhammad', '/about#founder'], ['Contact', '/contact'], ['Start a project', '/inquiry']]],
    ['Privacy', [['Inquiry privacy', '/privacy']]],
  ];
  return `<footer class="footer">
    <div class="container">
      <div class="footer-top">
        ${wordmark()}
        ${button('Let’s talk', '/contact', 'mint')}
      </div>
      <div class="footer-links">${groups.map(([heading, items]) => `<div><h2>${heading}</h2>${items.map(([label, url]) => `<a href="${url}">${label}</a>`).join('')}</div>`).join('')}</div>
      <div class="footer-bottom">© ${new Date().getFullYear()} Solvotify</div>
    </div>
  </footer>`;
}

export function layout(title, main, { currentPath = '', description = 'Solvotify brings brand, websites, marketing and automation together for growing businesses.' } = {}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f6f8f5">
  <meta name="description" content="${escape(description)}">
  <title>${escape(title)}</title>
  <link rel="icon" type="image/png" href="/assets/solvotify-icon-transparent.png">
  <link rel="stylesheet" href="/styles.css?v=10">
  <script defer src="/site.js?v=2"></script>
</head>
<body>${header(currentPath)}<main id="main" tabindex="-1">${main}</main>${footer()}</body>
</html>`;
}

function storefront(type) {
  return `<div class="device device--${type}" aria-hidden="true">
    <div class="store-screen">
      <div class="store-bar"><strong><span>▲</span> AERIAL</strong><span>Equipment &nbsp;&nbsp; Field notes</span><span>Bag (0)</span></div>
      <div class="store-cover">
        <div class="store-copy"><span>THE EVERYDAY COLLECTION</span><strong>Carry what<br>matters.</strong><span class="store-action">Explore the collection ↗</span></div>
      </div>
      <div class="store-bottom"><strong>Made for the way you move.</strong><span>Packs &nbsp; / &nbsp; Accessories &nbsp; / &nbsp; Essentials</span></div>
    </div>
  </div>`;
}

const steps = [
  ['link', 'Intake', 'Capture the project brief', 'mint'],
  ['route', 'Routing', 'Assign by service interest', 'blue'],
  ['check', 'Human review', 'Confirm the next action', 'lilac'],
];

function workflow() {
  return `<div class="workflow" aria-hidden="true">
    <aside class="workflow-nav"><strong>relay<span>.</span></strong><span>Workspace</span><b>Lead intake</b><span>Activity</span><span>Settings</span></aside>
    <div class="workflow-body"><div class="workflow-breadcrumb">Workflows <span> / </span> Lead intake</div><div class="workflow-title"><strong>Lead intake</strong><span><i></i> Active</span></div>
    <div class="workflow-nodes">${steps.map(([symbol, label, detail, color]) => `<div class="workflow-node">${orbIcon(symbol, color)}<strong>${label}</strong><small>${detail}</small></div>`).join('')}</div>
    <div class="workflow-log"><strong>Recent activity</strong><span><i></i> Website inquiry received <small>Ready for review</small></span><span><i></i> Automation inquiry routed <small>Assigned</small></span></div></div>
  </div>`;
}

function phone() {
  return `<div class="device device--phone cta-phone" aria-hidden="true">
    <div class="phone-ui"><div class="phone-bar"><b>relay<span>.</span></b><span>●</span></div><div class="phone-intro"><small>WORKSPACE</small><strong>Good work<br>in motion.</strong></div>
    <div class="phone-list">${steps.map(([symbol, label, detail, color]) => `<div>${orbIcon(symbol, color)}<span><b>${label}</b><small>${detail}</small></span></div>`).join('')}</div></div>
  </div>`;
}

function documentArt(kind) {
  const details = {
    handoff: ['Project handoff', [['check', 'Owner assigned'], ['link', 'Files and access shared'], ['window', 'Next action documented']]],
    review: ['Review schedule', [['check', 'Scope agreed'], ['chat', 'Design review'], ['target', 'Ready for launch']]],
    responsive: ['Viewport checks', [['window', 'Wide screen'], ['window', 'Tablet'], ['check', 'Mobile and keyboard']]],
    brief: ['The project brief', [['spark', 'Creative direction'], ['window', 'Website goals'], ['flow', 'Workflow needs']]],
    decisions: ['Before production', [['target', 'Priorities'], ['check', 'Scope and approvals'], ['chat', 'Feedback owners']]],
    handover: ['Handover kit', [['link', 'Working files'], ['window', 'Editor access'], ['check', 'Update guide']]],
  };
  const [title, rows] = details[kind];
  return `<div class="document-stage stage--${kind}" aria-hidden="true"><span class="stage-orb"></span>
    <div class="document-card"><div class="document-head"><span></span><span></span><span></span></div><strong>${title}</strong>${rows.map(([symbol, label]) => `<div class="document-row">${icon(symbol)}${label}</div>`).join('')}</div>
  </div>`;
}

const guardrails = [
  ['handoff', 'Clear handoffs', 'Each handoff names the owner, the files they need and the next action.'],
  ['review', 'Defined review points', 'Agree when to review scope, design and launch readiness, and who makes each decision.'],
  ['responsive', 'Responsive testing', 'Check layouts, forms and navigation across screen sizes and with a keyboard.'],
];

const benefits = [
  ['brief', 'One brief across disciplines', ['Keep commercial goals and audience needs in view.', 'Give design, development and marketing the same priorities.']],
  ['decisions', 'Clear decisions before production', ['Agree what to build and who will approve it.', 'Resolve content and integration needs early.']],
  ['handover', 'A practical handover', ['Get working files, access and update instructions.', 'Know where to pick up when the site goes live.']],
];

function workArt(project) {
  if (project.art === 'aerial') return `<div class="work-art work-art--aerial" aria-hidden="true"><strong>▲ AERIAL</strong><span>Carry what matters.</span></div>`;
  if (project.art === 'fieldwork') return `<div class="work-art work-art--fieldwork" aria-hidden="true"><div class="field-sheet"><span>INDEPENDENT PLANT SHOP</span><strong>field<br>work.</strong><i></i><span>GOOD THINGS GROW HERE.</span></div></div>`;
  return `<div class="work-art work-art--relay" aria-hidden="true"><strong>relay<span>.</span></strong><div>${orbIcon('link')}<span></span>${orbIcon('route', 'blue')}<span></span>${orbIcon('check', 'lilac')}</div></div>`;
}

function workGrid(showDescriptions = false) {
  const heading = showDescriptions ? 'h2' : 'h3';
  return `<div class="work-grid">${projects.map(project => `<a class="work-card reveal" href="/work/${project.id}">
    ${workArt(project)}
    <div class="work-card-label"><div><${heading}>${project.name}</${heading}><p>${project.type}</p></div>${arrow()}</div>
    ${showDescriptions ? `<p class="work-summary">${project.description}</p>` : ''}
  </a>`).join('')}</div>`;
}

function posterTile(poster) {
  return `<article class="poster-tile reveal">
    <a class="poster-image" href="/posters/${poster.id}" aria-label="View ${poster.title} poster"><img src="/assets/posters/${poster.id}.jpg" width="540" height="675" loading="lazy" alt="${poster.alt}"></a>
    <div class="poster-caption"><div><h3><a href="/posters/${poster.id}">${poster.title}</a></h3><p>${poster.category}</p></div>
    <a class="download-icon" href="/assets/posters/${poster.id}.png" download aria-label="Download ${poster.title} PNG">${icon('download')}</a></div>
  </article>`;
}

function posterGrid(home = false) {
  return `<div class="poster-grid ${home ? 'poster-grid--staggered' : ''}">${posters.map(posterTile).join('')}
  ${home ? `<a href="/posters" class="poster-all reveal">${orbIcon('diagonal')}<span>View all posters</span></a>` : ''}</div>`;
}

function heroCursor(role) {
  return `<span class="hero-cursor"><span class="hero-cursor-tip"></span><span class="hero-cursor-name">${role}</span></span>`;
}

function hero() {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="container hero-shell">
      <h1 id="hero-title" class="hero-title">
        <span class="hero-line"><span class="hero-muted">Great</span> brands are</span>
        <span class="hero-line hero-line--portfolio">built with <span class="hero-muted">better</span><img class="hero-thumbnail" src="/assets/hero-chrome-ribbon.jpg" width="540" height="360" alt=""></span>
        <span class="hero-static-word">design.</span>
        <span class="hero-rotation" aria-hidden="true">
          <span class="hero-scene hero-scene--design">
            <span class="hero-word"><span class="hero-design-text">design.</span>
              <span class="hero-selection hero-selection--box hero-decoration"><i></i><i></i><i></i><i></i></span>
              <span class="hero-palette hero-tool hero-decoration"><i></i><i></i><i></i><i></i></span>
              ${heroCursor('Designer')}
            </span>
          </span>
          <span class="hero-scene hero-scene--development">
            <span class="hero-word"><span class="hero-selection hero-selection--text hero-decoration"></span>development.
              <span class="hero-toolbar hero-tool hero-decoration"><b>B</b><i>I</i><span>${icon('link')}</span></span>
              ${heroCursor('Developer')}
            </span>
          </span>
          <span class="hero-scene hero-scene--branding">
            <span class="hero-word">branding.
              <svg class="hero-ink hero-decoration" viewBox="0 0 500 42" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M7 27 C128 44 346 33 493 9 M46 36 C201 45 346 32 410 24"/></svg>
              ${heroCursor('Designer')}
            </span>
          </span>
          <span class="hero-scene hero-scene--strategy">
            <span class="hero-word"><span class="hero-editorial-mark hero-decoration"></span>strategy.
              <span class="hero-selection-pin hero-decoration"></span>
              ${heroCursor('Strategist')}
            </span>
          </span>
        </span>
      </h1>
      <div class="hero-end">
        <p class="hero-description">Digital experiences built to move businesses forward.</p>
        <nav class="hero-services" aria-label="Featured services">
          ${link('Design', '/services/creative-design')}
          ${link('Development', '/services/web-development')}
          ${link('Branding', '/services/creative-design')}
        </nav>
        <button class="hero-motion-toggle" type="button" hidden>Pause animation</button>
      </div>
    </div>
  </section>`;
}

export function home() {
  const tile = service => `<a class="service-tile reveal" href="/services/${service.id}">${orbIcon(service.icon, service.color)}<h3>${service.name}</h3>${arrow()}</a>`;
  return `${hero()}
  <section class="founder-feature" id="founder" aria-labelledby="founder-title">
    <div class="container">${founderProfile('light')}</div>
  </section>
  <section class="intro" data-scene="intro" aria-labelledby="intro-title">
    <div class="sphere intro-orb" aria-hidden="true"></div>
    <div class="container intro-inner">
      <p class="section-label reveal">What we do</p>
      <h2 id="intro-title"><span class="reveal">We bring brand, websites,</span> <span class="reveal">marketing and automation together</span> <span class="reveal">to solve the next problem in your business.</span></h2>
    </div>
  </section>
  <section class="section container services" id="services" aria-labelledby="services-title" data-scene="services">
    <div class="services-copy"><p class="section-label">Services</p><h2 id="services-title">What do you<br> need to build?</h2><p>Bring us a specific project or a problem you’re still working out.</p>${link('Explore services', '/services')}</div>
    <div class="service-columns">${services.map(tile).join('')}</div>
  </section>
  <section class="container" aria-labelledby="screen-title">
    <div class="feature-panel panel">
      <div class="panel-copy reveal"><p class="section-label">Web development</p><h2 id="screen-title">Built for every screen</h2><p>Give visitors a clear path through your site, from a quick phone search to a longer look on a laptop.</p>${button('Explore web development', '/services/web-development')}</div>
      <div class="feature-art" role="img" aria-label="Aerial storefront on desktop and phone">${storefront('desktop')}${storefront('phone')}</div>
    </div>
  </section>
  <section class="section container integrations" aria-labelledby="integrations-title">
    <h2 id="integrations-title" class="reveal">Connect the tools<br class="desktop-break"> you already use.</h2>
    <div class="integration-grid">
      ${[
        ['link', 'Website integrations', 'Connect your forms, storefront and analytics so they can share the information your team needs.', 'mint'],
        ['route', 'Lead routing', 'Get each inquiry to the right person with its source and context attached.', 'blue'],
        ['spark', 'AI workflows', 'Use AI to summarize and sort routine inputs, with a person handling the decisions.', 'lilac'],
      ].map(([symbol, title, copy, color], index) => `<article class="reveal" style="--delay:${index * 100}ms">${orbIcon(symbol, color)}<h3>${title}</h3><p>${copy}</p></article>`).join('')}
    </div>
  </section>
  <section class="container" aria-labelledby="automation-title">
    <div class="automation-panel panel" data-scene="automation">
      <div class="automation-copy reveal"><p class="section-label">AI & automation</p><h2 id="automation-title">Make repetitive work<br class="desktop-break"> easier to run</h2>${button('Explore automation', '/services/ai-automation', 'light')}</div>
      <ul class="automation-points reveal"><li>Capture a consistent brief</li><li>Route it to the right team</li><li>Keep people in control</li></ul>
      <figure class="workflow-stage" aria-label="Relay workflow with intake, routing and human review">${workflow()}</figure>
    </div>
  </section>
  <section class="section container safeguards" aria-labelledby="safeguards-title">
    <header class="section-intro"><p class="section-label">Delivery</p><h2 id="safeguards-title">How we run the work</h2></header>
    ${guardrails.map(([kind, title, description], index) => `<article class="safeguard ${index % 2 ? 'safeguard--reverse' : ''} reveal">${documentArt(kind)}<div><h3>${title}</h3><p>${description}</p></div></article>`).join('')}
  </section>
  <section class="section container work" id="work" aria-labelledby="work-title">
    <header class="section-intro centered"><h2 id="work-title">Selected work</h2><p>Three Solvotify concept studies across design, web and automation.</p></header>
    ${workGrid()}
  </section>
  <section class="container" aria-labelledby="build-title">
    <div class="project-panel panel" data-scene="project">
      <div class="panel-copy reveal"><h2 id="build-title">Build your next digital experience</h2>${button('Start a project', '/inquiry', 'light')}</div>
      <div class="project-art" role="img" aria-label="Relay mobile workflow concept"><span class="sphere project-orb project-orb--back"></span>${phone()}<span class="sphere project-orb project-orb--front"></span></div>
    </div>
  </section>
  <section class="section container benefits" aria-labelledby="benefits-title">
    <div class="benefits-heading"><h2 id="benefits-title">Why work with<br> Solvotify?</h2>${link('Meet our founder', '/about#founder')}</div>
    ${benefits.map(([kind, title, items], index) => `<article class="benefit benefit--${index + 1} reveal">${documentArt(kind)}<div class="benefit-text"><span class="benefit-number" aria-hidden="true">0${index + 1}</span><div><h3>${title}</h3><ul>${items.map(item => `<li>${item}</li>`).join('')}</ul></div></div></article>`).join('')}
  </section>
  <section class="container" aria-labelledby="advisory-title">
    <div class="advisory-panel panel">
      <ul class="advisory-stack reveal">${[
        ['spark', 'Brand & campaign planning', 'lilac'], ['window', 'Website scoping', 'mint'], ['flow', 'Automation discovery', 'blue'],
      ].map(([symbol, title, color]) => `<li>${orbIcon(symbol, color)}${title}</li>`).join('')}</ul>
      <div class="panel-copy reveal"><h2 id="advisory-title">Need a clearer starting point?</h2><p>Tell us what you’re trying to solve. We can help you work out the scope and decide where to start.</p>${button('Discuss your project', '/inquiry')}</div>
    </div>
  </section>
  <section class="section container posters" id="posters" aria-labelledby="posters-title">
    <header class="section-intro"><h2 id="posters-title">Campaign posters</h2></header>
    ${posterGrid(true)}
  </section>
  <section class="inquiry-band" aria-labelledby="inquiry-title">
    <div class="container reveal"><h2 id="inquiry-title">Tell us what you’re working on</h2><p>Share a short brief so we can reply with a useful next step.</p>${button('Send a project brief', '/inquiry')}</div>
  </section>`;
}

export function servicesIndex() {
  return `<section class="section container detail-page"><header class="section-intro"><h1>Services</h1><p>Explore the ways Solvotify can help with your next project.</p></header>
  <div class="service-directory">${services.map(service => `<a class="service-tile" href="/services/${service.id}">${orbIcon(service.icon, service.color)}<h2>${service.name}</h2><p>${service.description}</p>${arrow()}</a>`).join('')}</div></section>`;
}

export function servicePage(service) {
  return `<section class="section container detail-page"><div class="detail-heading">${link('All services', '/services')}${orbIcon(service.icon, service.color)}<h1>${service.name}</h1><p>${service.description}</p></div>
  <div class="detail-panel panel"><h2>How we can help</h2><ul class="detail-list">${service.points.map(point => `<li>${point}</li>`).join('')}</ul>${button('Discuss your project', `/inquiry?service=${service.id}`)}</div></section>`;
}

export function workIndex() {
  return `<section class="section container detail-page">
    <header class="section-intro"><h1>Selected work</h1><p>Explore how we approach storefront design, brand campaigns and workflow automation through three Solvotify concept studies.</p></header>
    ${workGrid(true)}
    <div class="directory-actions">${button('Start a project', '/inquiry')}${link('View campaign posters', '/posters')}</div>
  </section>`;
}

export function projectPage(project) {
  return `<section class="section container detail-page"><div class="detail-heading">${link('All work', '/work')}<p class="section-label">${project.type}</p><h1>${project.name}</h1><p>${project.description}</p></div>
  <div class="project-detail-art">${project.art === 'relay' ? workflow() : workArt(project)}</div>
  <div class="detail-panel panel"><h2>Design approach</h2><ul class="detail-list">${project.points.map(point => `<li>${point}</li>`).join('')}</ul>${button('Start a project', '/inquiry')}</div></section>`;
}

export function postersPage() {
  return `<section class="section container detail-page"><header class="section-intro"><h1>Campaign posters</h1><p>Open a poster to see the full-size artwork or download the original PNG.</p></header>${posterGrid()}</section>`;
}

export function posterPage(poster) {
  return `<section class="section container detail-page poster-detail"><div class="detail-heading">${link('All posters', '/posters')}<p class="section-label">${poster.category}</p><h1>${poster.title}</h1><a class="button button--dark" href="/assets/posters/${poster.id}.png" download>Download original PNG ${icon('download')}</a></div>
  <a class="full-poster" href="/assets/posters/${poster.id}.png" aria-label="Open full-resolution ${poster.title} PNG"><img src="/assets/posters/${poster.id}.png" width="1122" height="1402" alt="${poster.alt}"></a></section>`;
}

function founderProfile(variant = 'dark') {
  return `<div class="founder-profile panel">
    <figure class="founder-portrait"><img src="/assets/raza-muhammad-founder.jpg" width="1200" height="1600" alt="Raza Muhammad wearing a white shirt and a dark green Solvotify jacket"></figure>
    <div class="founder-message">
      <p class="section-label">A message from our CEO</p>
      <h2 id="founder-title">Raza Muhammad</h2>
      <p class="founder-role">Founder &amp; CEO, Solvotify</p>
      <blockquote class="founder-quote">
        <p>Good digital work should make your business easier to run.</p>
        <p>I start with one question. What would make the biggest difference to your business right now? It might be a website that makes your offer clear, a campaign that brings in the right people, or a workflow that gives your team a few hours back each week.</p>
        <p>Whatever we build together, I want you to understand how it works and feel confident taking it from there. Tell us where you’re stuck. We’ll work out where to start.</p>
      </blockquote>
      ${button('Let’s talk', '/contact', variant)}
    </div>
  </div>`;
}

export function aboutPage() {
  return `<section class="section container detail-page">
    <header class="detail-heading">
      <h1>About Solvotify</h1>
      <p>We help growing businesses explain what they do, reach the right people and spend less time on repetitive tasks. We bring websites, branding, social media, digital marketing and automation together around what your business needs next.</p>
      ${link('Meet our founder', '#founder')}
    </header>
    <article id="founder" aria-labelledby="founder-title">${founderProfile()}</article>
    <section class="about-approach" aria-labelledby="approach-title">
      <h2 id="approach-title">How we work</h2>
      <div class="approach-grid">
        <article><h3>Agree on the brief</h3><p>We set the goal, audience and scope together so everyone knows what the project needs to accomplish.</p></article>
        <article><h3>Review the work together</h3><p>We plan review points for decisions about content, design and launch readiness.</p></article>
        <article><h3>Make the handover practical</h3><p>We share the files, access and instructions your team needs to use and update what we build.</p></article>
      </div>
      <div class="directory-actions">${button('Explore services', '/services')}${link('Contact us', '/contact')}</div>
    </section>
  </section>`;
}

export function inquiryPage({ path = '/inquiry', values = {}, errors = {}, inquiryId = '', sent = false, contactEmail = businessContact.email } = {}) {
  if (sent) return `<section class="section container detail-page"><div class="detail-heading">${orbIcon('check')}<h1>Thanks for the brief.</h1><p>Your inquiry was received. We’ll use the email address you provided to reply.</p>${button('Back to Solvotify', '/')}</div></section>`;
  const contact = path === '/contact';
  const field = (id, label, control) => `<div class="form-field"><label for="${id}">${label}</label>${control}${errors[id] ? `<p id="error-${id}" class="field-error">${errors[id]}</p>` : ''}</div>`;
  const invalid = id => errors[id] ? ` aria-invalid="true" aria-describedby="error-${id}"` : '';
  return `<section class="section container detail-page inquiry-page">
    <div class="detail-heading">
      ${contact ? `<h1>Contact Solvotify</h1><p>Tell us about your project or contact us directly by email or phone.</p>
      <address class="contact-details" aria-label="Direct contact">
        <a href="mailto:${escape(contactEmail)}"><span>Email</span><strong>${escape(contactEmail)}</strong>${arrow()}</a>
        <a href="tel:${businessContact.phone}"><span>Phone</span><strong>${businessContact.phone}</strong>${arrow()}</a>
      </address>` : '<p class="section-label">Project inquiry</p><h1>Tell us what you’re working on</h1><p>Share what you’re trying to achieve and where you’d like help.</p>'}
    </div>
    <form action="${path}" method="post" class="inquiry-form panel"${contact ? ' aria-labelledby="contact-form-title"' : ''}>
      <input type="hidden" name="inquiry_id" value="${escape(inquiryId)}">
      ${contact ? '<h2 id="contact-form-title">Send a project brief</h2>' : ''}
      ${Object.keys(errors).length ? `<div class="form-error" role="alert" tabindex="-1">${errors.form || 'Check the highlighted fields and submit your brief again.'}</div>` : ''}
      ${field('name', 'Name', `<input id="name" name="name" required maxlength="120" autocomplete="name" value="${escape(values.name)}"${invalid('name')}>`)}
      ${field('email', 'Email address', `<input id="email" name="email" type="email" required maxlength="254" autocomplete="email" value="${escape(values.email)}"${invalid('email')}>`)}
      ${field('service', 'Service interest', `<select id="service" name="service" required${invalid('service')}><option value="">Select a service</option>${[...services, { id: 'unsure', name: 'I’m still deciding' }].map(item => `<option value="${item.id}"${values.service === item.id ? ' selected' : ''}>${item.name}</option>`).join('')}</select>`)}
      ${field('brief', 'Short project brief', `<textarea id="brief" name="brief" rows="6" maxlength="4000" required${invalid('brief')}>${escape(values.brief)}</textarea>`)}
      <p class="form-note">We use these details to review and reply to your inquiry. <a href="/privacy">Inquiry privacy</a></p>
      <button type="submit" class="button button--dark">Send project brief ${arrow()}</button>
    </form>
  </section>`;
}

export function privacyPage() {
  return `<section class="section container detail-page"><div class="detail-heading"><h1>Inquiry privacy</h1><p>The project inquiry form collects your name, email address, service interest and a short brief. A submission is stored with the date and time it was received so Solvotify can review it and reply.</p><p>You can use the inquiry form to ask about the details you submitted.</p>${button('Contact Solvotify', '/inquiry')}</div></section>`;
}
