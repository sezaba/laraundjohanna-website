import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = p => readFileSync(root + p, 'utf8');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const projects = JSON.parse(read('content/portfolio.json'));
let home = read('index.html');
// The home page remains the source for the shared brand, header and footer.
let shell = home.slice(0, home.indexOf('<main id="inhalt"'));
shell = shell.replace(/<title>.*?<\/title>/, '<title>Portfolio · Lara &amp; Johanna</title>')
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Ausgewählte Arbeiten von Lara &amp; Johanna: Branding, Packaging, App-Design, Kampagnen, 3D-Charaktere und KI-Bildwelten.">')
  .replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="Portfolio · Lara &amp; Johanna">')
  .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Eine Auswahl unserer Arbeiten: Marken, Apps und Bildwelten.">')
  .replace(/<meta property="og:url"[^>]*>/, '<meta property="og:url" content="https://laraundjohanna.de/portfolio">')
  .replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="https://laraundjohanna.de/portfolio">')
  .replace('</head>', '<link rel="stylesheet" href="css/portfolio.css?v=20261130-1">\n</head>')
  .replace(/href="#(galerie|angebote|ueber-uns|kontakt|fragen)"/g, 'href="/#$1"')
  .replace('href="#top" aria-label="Lara', 'href="/" aria-label="Lara')
  .replace('href="/#galerie">Galerie</a>', 'href="/portfolio" aria-current="page">Portfolio</a>')
  .replace('<div class="site theme-tag"', '<div class="site theme-tag portfolio-page"');
// No intro loader on a page people receive as a direct portfolio link.
shell = shell.replace(/<script>\s*\/\* Ladeanimation[\s\S]*?<\/script>/, '')
  .replace(/<!-- Ladeanimation[\s\S]*?<header class="topbar"/, '<header class="topbar"');
const chevron = dir => `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="${dir === 'prev' ? 'm14 6-6 6 6 6' : 'm10 6 6 6-6 6'}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
let imageCount = 0;
function gallery(group, project, n) {
  const id = `${project.id}-bilder-${n}`;
  const images = group.images.map((img, i) => {
    const full = img.variants.at(-1).src;
    return `<li><a class="pf-image" href="${full}" data-image data-group="${id}" data-caption="${esc(project.name + (group.name ? ' · '+group.name : ''))}" aria-label="Bild vergrößern: ${esc(img.alt)}"><img src="${img.variants[0].src}" srcset="${img.variants.map(v=>v.src+' '+v.width+'w').join(', ')}" sizes="(max-width: 640px) 85vw, (max-width: 1000px) 46vw, 410px" width="${img.width}" height="${img.height}" alt="${esc(img.alt)}" loading="${imageCount++ === 0 ? 'eager' : 'lazy'}" decoding="async"></a></li>`;
  }).join('\n');
  return `<div class="pf-gallery" data-gallery><div class="pf-gallery__head">${group.name ? `<h3>${esc(group.name)}</h3>` : '<span></span>'}<div class="pf-controls" hidden><span class="pf-position" aria-live="polite" aria-atomic="true"></span><button type="button" class="pf-arrow" data-direction="prev" aria-label="Vorherige Bilder: ${esc(project.name+' '+group.name)}" aria-controls="${id}">${chevron('prev')}</button><button type="button" class="pf-arrow" data-direction="next" aria-label="Weitere Bilder: ${esc(project.name+' '+group.name)}" aria-controls="${id}">${chevron('next')}</button></div></div><ul class="pf-strip ${['ki-bildwelten','sezaba'].includes(project.id)?'pf-strip--landscape':''} ${group.name==='App-Vorschaubilder'?'pf-strip--screens':''}" id="${id}" aria-label="${esc(project.name+' '+(group.name || 'Projektbilder'))}">${images}</ul></div>`;
}
const intro = `<main id="inhalt" tabindex="-1"><div class="wrap"><section class="pf-intro" aria-labelledby="portfolio-title"><div><h1 id="portfolio-title">Unsere Arbeit.</h1><p>Marken, Apps und Bildwelten. Eine Auswahl unserer Projekte.</p></div><nav class="pf-index" aria-label="Projekte">${projects.map(p=>`<a href="#${p.id}">${esc(p.name)}</a>`).join('')}</nav></section>`;
const sections = projects.map(p=>`<section class="pf-project" id="${p.id}" aria-labelledby="${p.id}-title"><div class="pf-project__head"><div><h2 id="${p.id}-title">${esc(p.name)}</h2><p class="pf-services">${esc(p.services)}</p></div><p class="pf-description">${esc(p.description)}</p></div>${p.groups.map((g,i)=>gallery(g,p,i)).join('\n')}</section>`).join('\n');
const end = `<section class="pf-contact" aria-labelledby="pf-contact-title"><div><h2 id="pf-contact-title">Euer Projekt als Nächstes?</h2><p>Erzählt uns, was ihr vorhabt.</p></div><a class="btn btn--pink" data-booking href="https://cal.com/laraundjohanna/erstgespraech" target="_blank" rel="noopener noreferrer">Erstgespräch buchen</a></section></div></main>`;
let footer = home.match(/<footer[\s\S]*?<\/footer>/)[0]
  .replace(/href="#(galerie|angebote|ueber-uns|kontakt|fragen)"/g,'href="/#$1"')
;
const modal = `<dialog class="pf-viewer" id="pf-viewer" aria-label="Projektbild vergrößert"><div class="pf-viewer__bar"><p id="pf-caption" aria-live="polite"></p><button class="pf-close" type="button" data-viewer-close>Schließen <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8"/></svg></button></div><div class="pf-viewer__body"><button class="pf-arrow" type="button" data-viewer-prev aria-label="Vorheriges Bild">${chevron('prev')}</button><figure><img id="pf-full-image" alt=""><figcaption id="pf-alt"></figcaption></figure><button class="pf-arrow" type="button" data-viewer-next aria-label="Nächstes Bild">${chevron('next')}</button></div></dialog>`;
writeFileSync(root+'portfolio.html', shell+intro+sections+end+footer+modal+'\n</div><script src="js/portfolio.js?v=20261130-1" defer></script><script src="js/booking.js" defer></script></body></html>\n');
// Keep the homepage gallery preview and add a direct route to the complete selection.
if (!home.includes('class="gal-portfolio"')) {
  home = home.replace(/(<section class="galerie"[\s\S]*?)(<\/div><\/section>)/, '$1<div class="gal-portfolio" style="margin-top:32px"><a class="btn btn--outline" href="/portfolio">Mehr anzeigen</a></div>\n$2');
}
if (!home.includes('<li><a href="/portfolio">Portfolio</a></li>')) home = home.replace('<li><a href="#galerie">Galerie</a></li>', '<li><a href="#galerie">Galerie</a></li><li><a href="/portfolio">Portfolio</a></li>');
writeFileSync(root+'index.html', home);
let sitemap = read('sitemap.xml');
if (!sitemap.includes('/portfolio</loc>')) sitemap = sitemap.replace('</urlset>', '  <url><loc>https://laraundjohanna.de/portfolio</loc></url>\n</urlset>');
writeFileSync(root+'sitemap.xml',sitemap);
console.log(`Portfolio generated: ${projects.length} projects, ${imageCount} images.`);
