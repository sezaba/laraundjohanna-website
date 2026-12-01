/* Portfolio controls. Native links and scrolling remain usable without JavaScript. */
(function () {
  'use strict';
  var site=document.getElementById('site'), mode=document.getElementById('mode-btn');
  function syncMode(){var night=site.classList.contains('theme-nacht');mode.setAttribute('aria-pressed',String(night));mode.querySelector('.mode__label').textContent=night?'Tag':'Nacht';document.querySelector('meta[name="theme-color"]').content=night?'#25252D':'#FFFFFF';}
  syncMode();
  mode.addEventListener('click',function(){var night=!site.classList.contains('theme-nacht');site.classList.toggle('theme-nacht',night);site.classList.toggle('theme-tag',!night);document.body.classList.toggle('is-nacht',night);site.style.setProperty('--coin-rot',night?'180deg':'0deg');try{localStorage.setItem('lj-modus',night?'nacht':'tag');}catch(e){}syncMode();});
  var menu=document.getElementById('menu-btn'),nav=document.getElementById('hauptnav');
  function closeMenu(){menu.setAttribute('aria-expanded','false');nav.classList.remove('is-open');}
  menu.addEventListener('click',function(){var open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);});
  nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',closeMenu);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});
  var year=document.getElementById('jahr');if(year)year.textContent=new Date().getFullYear();
  document.querySelectorAll('[data-gallery]').forEach(function(g){
    var strip=g.querySelector('.pf-strip'),controls=g.querySelector('.pf-controls'),prev=g.querySelector('[data-direction="prev"]'),next=g.querySelector('[data-direction="next"]'),status=g.querySelector('.pf-position');
    controls.hidden=false;
    function step(){return strip.children[0].getBoundingClientRect().width+parseFloat(getComputedStyle(strip).gap);}
    function atStart(){return strip.scrollLeft<3;}
    function atEnd(){return strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-3;}
    // Karussell: Zähler zeigt das erste sichtbare Bild; Pfeile sind nie gesperrt
    function update(){var start=Math.min(strip.children.length,Math.round(strip.scrollLeft/step())+1);status.textContent=start+' / '+strip.children.length;var lauf=strip.scrollWidth>strip.clientWidth+3;prev.disabled=!lauf;next.disabled=!lauf;}
    // Am Ende geht es wieder zum Anfang, am Anfang zum Ende
    function move(direction){var behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';if(direction>0&&atEnd()){strip.scrollTo({left:0,behavior:behavior});return;}if(direction<0&&atStart()){strip.scrollTo({left:strip.scrollWidth,behavior:behavior});return;}strip.scrollBy({left:direction*step(),behavior:behavior});}
    prev.addEventListener('click',function(){move(-1);});next.addEventListener('click',function(){move(1);});strip.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(strip);update();
  });
  var dialog=document.getElementById('pf-viewer'),image=document.getElementById('pf-full-image'),caption=document.getElementById('pf-caption'),alt=document.getElementById('pf-alt'),active=[],index=0,opener;
  function show(){var link=active[index],img=link.querySelector('img');image.src=link.href;image.alt=img.alt;alt.textContent=img.alt;caption.textContent=link.dataset.caption+' · '+(index+1)+' / '+active.length;}
  function advance(dir){index=(index+dir+active.length)%active.length;show();}
  document.querySelectorAll('[data-image]').forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();opener=a;active=Array.from(document.querySelectorAll('[data-image]')).filter(function(b){return b.dataset.group===a.dataset.group;});index=active.indexOf(a);show();dialog.showModal();document.body.classList.add('pf-modal-open');dialog.querySelector('[data-viewer-close]').focus();});});
  dialog.querySelector('[data-viewer-close]').addEventListener('click',function(){dialog.close();});dialog.querySelector('[data-viewer-prev]').addEventListener('click',function(){advance(-1);});dialog.querySelector('[data-viewer-next]').addEventListener('click',function(){advance(1);});
  dialog.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();advance(-1);}if(e.key==='ArrowRight'){e.preventDefault();advance(1);}});
  dialog.addEventListener('close',function(){document.body.classList.remove('pf-modal-open');image.removeAttribute('src');if(opener)opener.focus({preventScroll:true});});
})();
