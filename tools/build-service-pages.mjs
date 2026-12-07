import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text);
const context = { window: {} };
vm.runInNewContext(read('js/data.js'), context);
const { offers, tabs } = context.window.LJ_DATA;
const serviceOffers = offers.filter(o => !o.groupedUnder);
const serviceTabs = tabs.filter(t => !offers.some(o => o.key === t.key && o.groupedUnder)).map(t => {
  const offer = offers.find(o => o.key === t.key);
  const children = offers.filter(o => o.groupedUnder === t.key);
  return { ...t, name: offer?.navigationName || t.name, qa: [...t.qa, ...children.flatMap(o => tabs.find(tab => tab.key === o.key).qa)] };
});
const servicePages = JSON.parse(read('content/service-pages.json'));
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const arrow = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h11M10 4l5 5-5 5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
const plus = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 3v16M3 11h16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"></path></svg>';
const questions = tab => tab.qa.map(q => `<details><summary>${escape(q.q)}${plus}</summary><p>${escape(q.a)}</p></details>`).join('\n');
const footerLinks = serviceOffers.map(o => `<li><a href="/${o.key}">${escape(o.navigationName || o.name)}</a></li>`).join('');

function bookingLinks(html, source) {
  const url = new URL('https://cal.com/laraundjohanna/erstgespraech');
  url.searchParams.set('utm_source', 'laraundjohanna.de');
  url.searchParams.set('utm_medium', 'website');
  url.searchParams.set('utm_campaign', 'erstgespraech');
  url.searchParams.set('utm_content', source);
  return html.replace(/href="https:\/\/cal\.com\/laraundjohanna\/erstgespraech(?:\?[^"]*)?"/g, `href="${escape(url.href)}"`);
}

let home = read('index.html').replace(/js\/data\.js(?:\?[^"]*)?"/g, 'js/data.js?v=20261207-kampagnen-gruppe"')
  .replace(/js\/main\.js(?:\?[^"\s]*)?"/g, 'js/main.js?v=20261207-kampagnen-gruppe"')
  .replace(/css\/service\.css\?[^"\s]+/, 'css/service.css?v=20261207-kampagnen-gruppe');
const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://laraundjohanna.de/#studio',
  name: 'laraundjohanna',
  url: 'https://laraundjohanna.de/',
  description: 'Kreativstudio aus Hamburg für Branding, Websites, Kampagnen, Social Media, App-Design und KI-Schulungen.',
  email: 'hallo@laraundjohanna.de',
  sameAs: ['https://www.instagram.com/laraundjohanna/', 'https://www.linkedin.com/company/lara-johanna-gbr/']
};
home = home.replace(/<script type="application\/ld\+json" id="studio-data">[\s\S]*?<\/script>\n?/, '');
home = home.replace('</head>', `<script type="application/ld+json" id="studio-data">${JSON.stringify(organization).replaceAll('<', '\\u003c')}</script>\n</head>`);
const cards = serviceOffers.filter(o => o.key !== 'beratung-und-einstieg').map(o => {
  const linkLabel = servicePages[o.key]?.linkLabel || 'Pakete ansehen';
  const ariaLabel = servicePages[o.key]?.linkLabel || `Pakete ansehen: ${o.name}`;
  return `<article class="kachel" data-offer="${o.key}"><h3 class="kachel__name">${escape(o.navigationName || o.name)}</h3><p class="kachel__short">${escape(o.navigationShort || o.short)}</p><a class="kachel__more" href="/${o.key}" aria-label="${escape(ariaLabel)}">${escape(linkLabel)}${arrow}</a></article>`;
}).join('\n');
const cardBlock = `<!-- offers:start -->\n${cards}\n<!-- offers:end -->`;
if (home.includes('<!-- offers:start -->')) home = home.replace(/<!-- offers:start -->[\s\S]*?<!-- offers:end -->/, cardBlock);
else home = home.replace('<!-- Die Angebots-Kacheln werden aus js/data.js erzeugt -->', cardBlock);
home = home.replace(/<button class="kachel__more" type="button" id="gespraech-more">([\s\S]*?)<\/button>/, '<a class="kachel__more" id="gespraech-more" href="/beratung-und-einstieg">$1</a>');
home = home.replace(/<ul id="footer-leistungen">[\s\S]*?<\/ul>/, `<ul id="footer-leistungen">${footerLinks}</ul>`);
const panels = serviceTabs.map(t => `<div class="qa-panel" id="qa-${t.key}" role="tabpanel" aria-label="${escape(t.name)}">${questions(t)}</div>`).join('\n');
const faqBlock = `<!-- faq:start -->\n${panels}\n<!-- faq:end -->`;
if (home.includes('<!-- faq:start -->')) home = home.replace(/<!-- faq:start -->[\s\S]*?<!-- faq:end -->/, faqBlock);
else home = home.replace('<div class="qa" role="tabpanel" id="qa" aria-live="polite"></div>', `<div class="qa" id="qa">${faqBlock}</div>`);
home = home.replace(/<!-- Paket-Popup -->[\s\S]*?<\/dialog>\s*/, '');
if (!home.includes('css/service.css')) home = home.replace('</head>', '<link rel="stylesheet" href="css/service.css?v=20261118-leistungsseiten">\n</head>');
home = bookingLinks(home, 'startseite');
write('index.html', home);

function packageCard(o, p) {
  let html = `<article class="pk${p.price ? '' : ' pk--thema'}${p.empfehlung ? ' pk--empfohlen' : ''}${!p.price && p.text ? ' pk--text' : ''}">`;
  if (p.empfehlung) html += `<span class="pk__band">${escape(p.empfehlung)}</span>`;
  html += `<h3 class="pk__name">${escape(p.name)}</h3>`;
  if (p.sub) html += `<p class="pk__sub">${escape(p.sub)}</p>`;
  if (p.price) html += `<div class="pk__preis">${escape(p.price)}<small>${escape(p.small)}</small></div>`;
  if (p.text) html += `<p class="pk__text">${escape(p.text)}</p>`;
  if (p.items) html += `<ul>${p.items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`;
  if (p.price && p.hinweis) html += `<p class="pk__hinweis">${escape(p.hinweis)}</p>`;
  if (p.price) {
    const topic = p.anfrage || `${o.name}: ${p.name} (${p.price.replace('*', '')})`;
    const attributes = p.buchung ? `href="${escape(p.buchung)}" data-booking target="_blank" rel="noopener noreferrer" aria-haspopup="dialog"` : `href="#kontakt" data-kontakt="${escape(topic)}"`;
    html += `<a class="btn btn--pink btn--klein" ${attributes}>${escape(p.button || 'Paket anfragen')}</a>`;
  }
  return html + '</article>';
}

const contact = home.match(/<section class="kontakt"[\s\S]*?<\/section>/)[0];
function combinedMain(o, content) {
  const sections = content.sections.map(part => {
    const offer = offers.find(item => item.key === part.key);
    const page = servicePages[part.key];
    const tab = tabs.find(item => item.key === part.key);
    const one = offer.packages.length === 1;
    const gridClass = `pop__grid${offer.packages.every(p => !p.price) ? ' pop__grid--themen' : ''}${one ? ' pop__grid--einzeln' : ''}`;
    return `<section class="service service--part" id="${escape(part.id)}" aria-labelledby="${escape(part.id)}-title"><div class="wrap">
<header class="service__head"><h2 class="h2" id="${escape(part.id)}-title">${escape(part.heading)}</h2><p class="pop__intro">${escape(part.intro)}</p></header>
<div class="${gridClass}">${offer.packages.map(p => packageCard(offer, p)).join('\n')}${one ? `<p class="pop__seite">${escape(offer.note)}</p>` : ''}</div>
<div class="pop__foot">${one ? '' : `<p class="pop__note">${escape(offer.note)}</p>`}<span class="pop__foot-r"><a class="pop__qa" href="#fragen-${escape(part.id)}">${tab.qa.length} Fragen &amp; Antworten →</a>${offer.cta ? `<a class="btn btn--pink" href="#kontakt" data-kontakt="${escape(offer.name + ': ' + offer.cta.replace(/ anfragen$/, ''))}">${escape(offer.cta)}</a>` : ''}</span></div>
</div></section>
<section class="service-details" aria-labelledby="ablauf-${escape(part.id)}"><div class="wrap"><h2 class="h2" id="ablauf-${escape(part.id)}">${escape(page.sectionHeading)}</h2>
<div class="service-details__steps">${page.steps.map(step => `<div class="service-details__step"><h3>${escape(step.heading)}</h3><p>${escape(step.text)}</p></div>`).join('\n')}</div>
</div></section>`;
  }).join('\n');
  const faqGroups = content.sections.map(part => `<div class="service-faq-group" id="fragen-${escape(part.id)}"><h3>${escape(part.faqHeading)}</h3><div class="qa">${questions(tabs.find(tab => tab.key === part.key))}</div></div>`).join('\n');
  return `<main id="inhalt" tabindex="-1"><section class="service service--combined"><div class="wrap">
<a class="service__back" href="/#angebote">← Zurück</a><header class="service__head"><h1>${escape(content.heading)}</h1><p class="lead">${escape(o.navigationShort)}</p><p class="pop__intro">${escape(content.intro)}</p>
<nav class="service-details__links" aria-label="Leistungen auf dieser Seite">${content.sections.map(part => `<a href="#${escape(part.id)}">${escape(part.heading)}</a>`).join('\n')}</nav></header></div></section>
${sections}
<section class="fragen" id="fragen"><div class="wrap"><div class="fragen__head"><h2 class="h2">Fragen &amp; Antworten</h2></div>${faqGroups}
<nav class="service-details__links" aria-label="Passend dazu">${content.related.map(link => `<a href="${escape(link.href)}">${escape(link.label)}</a>`).join('\n')}</nav></div></section>
${contact}</main>`;
}
for (const o of serviceOffers) {
  const tab = tabs.find(t => t.key === o.key);
  const content = servicePages[o.key];
  const examples = content?.examples ? `<section class="service-details" aria-labelledby="service-examples-title"><div class="wrap">
<h2 class="h2" id="service-examples-title">${escape(content.examples.heading)}</h2>
<div class="service-details__steps"><p class="lead">${escape(content.examples.intro)}</p>
${content.examples.items.map(item => `<div class="service-details__step"><h3>${escape(item.heading)}</h3><p>${escape(item.text)}</p></div>`).join('\n')}</div>
</div></section>` : '';
  const title = content?.title || `${o.name} · laraundjohanna`;
  const description = content?.description || o.short;
  const intro = content?.intro || o.intro;
  const details = content ? `<section class="service-details" aria-labelledby="service-details-title"><div class="wrap">
<h2 class="h2" id="service-details-title">${escape(content.sectionHeading)}</h2>
<div class="service-details__steps">${content.steps.map(step => `<div class="service-details__step"><h3>${escape(step.heading)}</h3><p>${escape(step.text)}</p></div>`).join('\n')}</div>
<nav class="service-details__links" aria-label="Passend dazu">${content.related.map(link => `<a href="${escape(link.href)}">${escape(link.label)}</a>`).join('\n')}</nav>
</div></section>` : '';
  const label = o.eyebrow || 'Pakete & Festpreise';
  const one = o.packages.length === 1;
  const faqLink = `${tab.qa.length} Fragen & Antworten zu ${o.name} →`;
  const gridClass = `pop__grid${o.packages.every(p => !p.price) ? ' pop__grid--themen' : ''}${one ? ' pop__grid--einzeln' : ''}`;
  let main = `<main id="inhalt" tabindex="-1">
<section class="service"><div class="wrap">
<a class="service__back" href="/#angebote">← Zurück</a>
<header class="service__head"><h1>${escape(content?.heading || o.name)}</h1><p class="lead">${escape(o.short)}</p>${intro ? `<p class="pop__intro">${escape(intro)}</p>` : ''}</header>
<h2 class="service__label">${escape(label)}</h2>
<div class="${gridClass}">${o.packages.map(p => packageCard(o, p)).join('\n')}${one ? `<p class="pop__seite">${escape(o.note)}</p>` : ''}</div>
<div class="pop__foot">${one ? '' : `<p class="pop__note">${escape(o.note)}</p>`}<span class="pop__foot-r"><a class="pop__qa" href="#fragen">${escape(faqLink)}</a>${o.cta ? `<a class="btn btn--pink" href="#kontakt" data-kontakt="${escape(o.name + ': ' + o.cta.replace(/ anfragen$/, ''))}">${escape(o.cta)}</a>` : ''}</span></div>
</div></section>
${details ? details + '\n' : ''}${examples ? examples + '\n' : ''}<section class="fragen" id="fragen"><div class="wrap"><div class="fragen__head"><h2 class="h2">Fragen &amp; Antworten</h2></div><div class="qa">${questions(tab)}</div></div></section>
${contact}
</main>`;
  if (content?.sections) main = combinedMain(o, content);
  let page = home.replace(/<main id="inhalt"[\s\S]*?<\/main>/, main);
  page = page.replace('<body>', `<body data-service="${o.key}">`);
  page = page.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`);
  page = page.replace(/(<meta name="description" content=")[^"]*(">)/, `$1${escape(description)}$2`);
  page = page.replace(/(<meta property="og:title" content=")[^"]*(">)/, `$1${escape(title)}$2`);
  page = page.replace(/(<meta property="og:description" content=")[^"]*(">)/, `$1${escape(description)}$2`);
  page = page.replace(/(<meta property="og:url" content=")[^"]*(">)/, `$1https://laraundjohanna.de/${o.key}$2`);
  page = page.replace(/(<link rel="canonical" href=")[^"]*(">)/, `$1https://laraundjohanna.de/${o.key}$2`);
  page = page.replace(/href="#(galerie|angebote|ueber-uns)"/g, 'href="/#$1"');
  page = page.replace(/(<a class="wordmark" href=")#top/, '$1/');
  page = page.replace(/<!-- Galerie-Lightbox -->[\s\S]*?<\/dialog>\s*/, '');
  if (content) page = page.replace(/css\/service\.css\?[^"\s]+/, 'css/service.css?v=20261207-kampagnen-gruppe');
  page = page.replace(/(<input type="hidden" name="anfrageseite" value=")[^"]*(">)/, `$1/${o.key}$2`);
  page = bookingLinks(page, o.key);
  write(`${o.key}.html`, page);
}
for (const o of offers.filter(item => item.groupedUnder)) rmSync(resolve(root, `${o.key}.html`), { force: true });
const urls = ['', 'impressum', 'datenschutz', ...serviceOffers.map(o => o.key)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(path => `  <url><loc>https://laraundjohanna.de/${path}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Generated ${serviceOffers.length} service pages, ${tabs.reduce((n,t) => n + t.qa.length, 0)} FAQ, homepage links and sitemap.`);
