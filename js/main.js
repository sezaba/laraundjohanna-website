/* Lara & Johanna: Interaktion: Tag/Nacht, Menü, Galerie, Leistungsseiten, FAQ-Tabs */
(function () {
  'use strict';

  var D = window.LJ_DATA;
  var serviceOffers = D.offers.filter(function (o) { return !o.groupedUnder; });
  var serviceTabs = D.tabs.filter(function (t) {
    return !D.offers.some(function (o) { return o.key === t.key && o.groupedUnder; });
  });
  var site = document.getElementById('site');
  var body = document.body;
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- Tag / Nacht ---------- */
  var modeBtn = $('mode-btn');
  function setNight(night, save) {
    site.classList.toggle('theme-nacht', night);
    site.classList.toggle('theme-tag', !night);
    body.classList.toggle('is-nacht', night);
    modeBtn.setAttribute('aria-pressed', night ? 'true' : 'false');
    modeBtn.querySelector('.mode__label').textContent = night ? 'Tag' : 'Nacht';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', night ? '#25252D' : '#FFFFFF');
  }
  setNight(site.classList.contains('theme-nacht'), false);
  // Der neue Modus breitet sich als Kreis von der angetippten Sonne (oder dem Button) aus.
  // Browser ohne View Transitions bekommen einen sanften Farbübergang.
  var WECHSEL_MS = 1000;
  var switchTimer = null;
  var wechselUrsprung = null;
  function mitteVon(elm) {
    var r = elm.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  // Münzwurf: der Drehwinkel wächst bei jedem Wechsel um 540° (1,5 Umdrehungen).
  // So zeigt die Münze unterwegs Sonne, Mond, Sonne, Mond und landet auf der richtigen Seite.
  var muenzWinkel = site.classList.contains('theme-nacht') ? 180 : 0;
  var setNightOhneMuenze = setNight;
  setNight = function (night, save) {
    setNightOhneMuenze(night, save);
    if (save) {
      // mindestens anderthalb Umdrehungen weiter, Endstellung immer passend zum Modus:
      // Tag = Vielfaches von 360°, Nacht = 180° darüber
      var ziel = muenzWinkel + 540;
      var zeigtMond = Math.round(ziel / 180) % 2 === 1;
      if (zeigtMond !== night) ziel += 180;
      muenzWinkel = ziel;
      site.style.setProperty('--coin-rot', muenzWinkel + 'deg');
      muenzSeitenVerfolgen();
      // Modus merken, damit Unterseiten, 404 und Ladeanimation ihn beim nächsten Aufruf übernehmen
      try { localStorage.setItem('lj-modus', night ? 'nacht' : 'tag'); } catch (e) {}
    }
  };
  /* Sichtbare Münzseite per Skript statt nur über backface-visibility:
     Manche Handy-Browser zeichnen während der Drehung (besonders im Kreis-Wechsel) beide Seiten.
     Darum wird bei jeder Drehung Bild für Bild aus dem aktuellen Winkel bestimmt, welche Seite vorne ist,
     und die andere ausgeblendet. */
  function muenzPaare() {
    var paare = [];
    Array.prototype.forEach.call(document.querySelectorAll('.coin__in'), function (dreh) {
      if (dreh.closest('.loader__coin, .nf__num')) return;
      var vorne = dreh.querySelector('.coin__face--sonne'), hinten = dreh.querySelector('.coin__face--mond');
      if (vorne && hinten) paare.push([dreh, vorne, hinten]);
    });
    var held = document.querySelector('#sonne > .keep-tr');
    if (held && held.children.length >= 2) paare.push([held, held.children[0], held.children[1]]);
    return paare;
  }
  function muenzSeitenSetzen(paare) {
    paare.forEach(function (p) {
      var t = getComputedStyle(p[0]).transform;
      // rotateY(w) ergibt matrix3d(cos w, ...): der erste Wert sagt, ob die Vorderseite zu uns zeigt
      // Ausgeblendete Münzen (display:none) haben keinen Winkel: dann zählt der Zielwinkel
      var cos = !p[0].getClientRects().length ? Math.cos(muenzWinkel * Math.PI / 180)
        : t && t !== 'none' ? parseFloat(t.slice(t.indexOf('(') + 1)) : 1;
      var vorneSichtbar = cos >= 0;
      p[1].style.visibility = vorneSichtbar ? '' : 'hidden';
      p[2].style.visibility = vorneSichtbar ? 'hidden' : '';
    });
  }
  var muenzBisZeit = 0, muenzLaeuft = false;
  function muenzSeitenVerfolgen() {
    muenzBisZeit = performance.now() + 2000;
    if (muenzLaeuft) return;
    muenzLaeuft = true;
    var paare = muenzPaare();
    (function schritt() {
      muenzSeitenSetzen(paare);
      if (performance.now() < muenzBisZeit) requestAnimationFrame(schritt);
      else muenzLaeuft = false;
    })();
  }
  muenzSeitenSetzen(muenzPaare());
  window.addEventListener('resize', function () { if (!muenzLaeuft) muenzSeitenSetzen(muenzPaare()); });

  // Klicks zählen sofort; nur ein View-Transition-Snapshot darf gleichzeitig aktiv sein.
  var zielNacht = site.classList.contains('theme-nacht');
  var aktiverWechsel = null;
  var letzterUrsprung = null;
  function zeigeZielModus() {
    if (aktiverWechsel || zielNacht === site.classList.contains('theme-nacht')) return;
    var night = zielNacht;
    var o = letzterUrsprung || mitteVon(modeBtn);
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var html = document.documentElement;
    if (document.startViewTransition && !ruhig) {
      clearTimeout(switchTimer);
      site.classList.remove('is-switching');
      html.classList.add('vt-wechsel');
      var vt = document.startViewTransition(function () { setNight(night, true); });
      aktiverWechsel = vt;
      var kreis = null;
      vt.ready.then(function () {
        // Ein neuer Klick kann diesen Snapshot bereits übersprungen haben.
        if (zielNacht !== night) return;
        var r = Math.hypot(Math.max(o.x, window.innerWidth - o.x), Math.max(o.y, window.innerHeight - o.y));
        kreis = html.animate(
          { clipPath: ['circle(0px at ' + o.x + 'px ' + o.y + 'px)', 'circle(' + r + 'px at ' + o.x + 'px ' + o.y + 'px)'] },
          { duration: WECHSEL_MS, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
      var aufraeumen = function () {
        if (kreis) kreis.cancel();
        aktiverWechsel = null;
        html.classList.remove('vt-wechsel');
        zeigeZielModus();
      };
      vt.finished.then(aufraeumen, aufraeumen);
      return;
    }
    site.classList.add('is-switching');
    clearTimeout(switchTimer);
    switchTimer = setTimeout(function () { site.classList.remove('is-switching'); }, 900);
    setNight(night, true);
  }
  function wechsleModus(ursprung) {
    zielNacht = !zielNacht;
    letzterUrsprung = ursprung;
    if (aktiverWechsel) aktiverWechsel.skipTransition();
    else zeigeZielModus();
  }
  modeBtn.addEventListener('click', function () {
    var o = wechselUrsprung;
    wechselUrsprung = null;
    wechsleModus(o);
  });
  function wechselVon(elm) {
    wechselUrsprung = mitteVon(elm);
    modeBtn.click();
  }

  // Jede Sonne/jeder Mond (Logo oben, Erstgespräch, Kontakt, Fußzeile) wechselt Tag und Nacht.
  // Abfangen in der Capture-Phase, damit der Klick nicht zusätzlich den Link oder die Kachel auslöst.
  document.addEventListener('click', function (e) {
    var coin = e.target.closest && e.target.closest('.coin');
    if (!coin || coin.classList.contains('loader__coin')) return;
    e.preventDefault();
    e.stopPropagation();
    wechselVon(coin);
  }, true);

  // Sonne im Hero antippen = Tag/Nacht wechseln (wie der Button in der Navigation)
  var sonne = $('sonne');
  if (sonne) {
    sonne.addEventListener('click', function () { wechselVon(sonne); });
    sonne.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wechselVon(sonne); }
    });
  }

  /* ---------- Mobiles Menü ---------- */
  var menuBtn = $('menu-btn');
  var nav = $('hauptnav');
  function syncScrollLock() {
    body.classList.toggle('no-scroll', !!document.querySelector('dialog[open]') || nav.classList.contains('is-open'));
  }
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.querySelector('.menu-btn__label').textContent = open ? 'Schließen' : 'Menü';
    syncScrollLock();
    body.classList.toggle('menu-open', open);
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 900 && nav.classList.contains('is-open')) setMenu(false); });

  var closeGallery = function () {};
  var lb = $('lightbox');
  if ($('gal')) {
  /* ---------- Galerie: mobil aufklappen + Lightbox ---------- */
  var gal = $('gal');
  // Bei jedem Laden neu gemischt (Fisher-Yates), damit die Galerie jedes Mal anders aussieht
  (function () {
    // Angepinnte Kacheln (.tile--pin) stehen immer vorne in ihrer Reihenfolge, nur der Rest wird gemischt
    var t = Array.prototype.slice.call(gal.querySelectorAll('.tile:not(.tile--pin)'));
    for (var i = t.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = t[i]; t[i] = t[j]; t[j] = x;
    }
    Array.prototype.forEach.call(gal.querySelectorAll('.tile--pin'), function (tile) { gal.appendChild(tile); });
    t.forEach(function (tile) { gal.appendChild(tile); });
  })();
  /* Desktop: Bilder im Originalformat in Reihen gleicher Höhe, die die Breite genau füllen.
     Die Bilder werden so auf die Reihen verteilt, dass alle Reihen ähnlich hoch sind (lineare Aufteilung),
     dadurch gibt es keine halbleere letzte Reihe und kein Bild wird beschnitten. */
  var galMobilRaster = window.matchMedia('(max-width: 900px)');
  var galBreiteZuletzt = 0;
  function galFormat(tile) {
    var m = tile.querySelector('img, video');
    var w = parseFloat(m && m.getAttribute('width')) || (m && (m.naturalWidth || m.videoWidth)) || 4;
    var h = parseFloat(m && m.getAttribute('height')) || (m && (m.naturalHeight || m.videoHeight)) || 5;
    return w / h;
  }
  function galRaster(erzwingen) {
    var alle = gal.querySelectorAll('.tile');
    if (galMobilRaster.matches) {
      galBreiteZuletzt = 0;
      gal.classList.remove('gal--raster');
      gal.style.height = '';
      Array.prototype.forEach.call(alle, function (t) { t.style.width = ''; t.style.height = ''; t.style.left = ''; t.style.top = ''; });
      return;
    }
    var W = gal.clientWidth;
    if (!W || (!erzwingen && W === galBreiteZuletzt)) return;
    galBreiteZuletzt = W;
    var tiles = Array.prototype.slice.call(gal.querySelectorAll('.tile:not(.is-klon)'));
    if (!tiles.length) return;
    var luecke = parseFloat(getComputedStyle(gal).columnGap) || 24;
    var zielH = W > 1000 ? 300 : 250;
    // Die erste angepinnte Kachel ist das Feature: sie steht links und ist so hoch wie zwei Reihen
    var feature = tiles[0].classList.contains('tile--pin') && tiles.length > 3 ? tiles[0] : null;
    var rest = feature ? tiles.slice(1) : tiles;
    var r = rest.map(galFormat);
    var n = rest.length, pre = [0], i, s, x;
    for (i = 0; i < n; i++) pre.push(pre[i] + r[i]);
    function reihenHoehe(breite, von, bis) { return (breite - luecke * (bis - von - 1)) / (pre[bis] - pre[von]); }
    // Reihen so aufteilen, dass jede Reihe möglichst nah an der Zielhöhe liegt.
    // Neben dem Feature sind die ersten beiden Reihen schmaler.
    function aufteilen(fBreite) {
      function breite(reihe) { return feature && reihe < 2 ? W - fBreite - luecke : W; }
      var kosten = [[0]], wahl = [[0]];
      for (i = 1; i <= n; i++) { kosten[0].push(Infinity); wahl[0].push(0); }
      var beste = null;
      for (s = 1; s <= n; s++) {
        kosten.push([]); wahl.push([]);
        for (i = 0; i <= n; i++) {
          kosten[s].push(Infinity); wahl[s].push(0);
          for (var a2 = s - 1; a2 < i; a2++) {
            if (kosten[s - 1][a2] === Infinity) continue;
            var h = reihenHoehe(breite(s - 1), a2, i), d = (h - zielH) / zielH;
            var c = kosten[s - 1][a2] + d * d * (i - a2);
            if (c < kosten[s][i]) { kosten[s][i] = c; wahl[s][i] = a2; }
          }
        }
        if ((!feature || s >= 2) && kosten[s][n] < Infinity && (!beste || kosten[s][n] < beste.k)) beste = { k: kosten[s][n], s: s };
      }
      var reihen = [], ende = n;
      for (s = beste.s; s > 0; s--) { var anf = wahl[s][ende]; reihen.unshift({ von: anf, bis: ende }); ende = anf; }
      reihen.forEach(function (re, idx) { re.breite = breite(idx); re.h = reihenHoehe(re.breite, re.von, re.bis); });
      return reihen;
    }
    var fBreite = 0, fHoehe = 0, reihen;
    if (feature) {
      var fr = galFormat(feature);
      fBreite = fr * (zielH * 2 + luecke);
      // Breite des Features und Höhe der beiden Reihen daneben hängen voneinander ab: ein paar Runden angleichen
      for (var runde = 0; runde < 8; runde++) {
        reihen = aufteilen(fBreite);
        fHoehe = reihen[0].h + reihen[1].h + luecke;
        fBreite = fr * fHoehe;
      }
      reihen = aufteilen(fBreite);
      fHoehe = reihen[0].h + reihen[1].h + luecke;
    } else {
      reihen = aufteilen(0);
    }
    gal.classList.add('gal--raster');
    function setze(t, l, o, w, h) {
      t.style.left = l + 'px'; t.style.top = o + 'px';
      t.style.width = Math.max(0, w) + 'px'; t.style.height = h + 'px';
      // Passende Bildgröße laden: breite Querformate brauchen mehr Pixel als die alte feste Kachel
      var bild = t.querySelector('img');
      if (bild) bild.sizes = Math.ceil(w) + 'px';
    }
    if (feature) setze(feature, 0, 0, W - reihen[0].breite - luecke, fHoehe);
    var oben = 0;
    reihen.forEach(function (re, idx) {
      var links = W - re.breite, h = Math.round(re.h * 100) / 100;
      for (x = re.von; x < re.bis; x++) {
        // letzte Kachel einer Reihe schließt genau am rechten Rand ab
        var w = x === re.bis - 1 ? W - links : r[x] * re.h;
        setze(rest[x], links, oben, w, h);
        links += w + luecke;
      }
      oben += h + luecke;
    });
    gal.style.height = Math.max(oben - luecke, fHoehe) + 'px';
  }
  galRaster(true);
  if ('ResizeObserver' in window) new ResizeObserver(function () { galRaster(false); }).observe(gal);
  else window.addEventListener('resize', function () { galRaster(false); });
  if (galMobilRaster.addEventListener) galMobilRaster.addEventListener('change', function () { galRaster(true); });
  // Mobil: Endlos-Karussell. Vor und hinter die echten Bilder kommt je eine Kopie aller Bilder.
  // Landet man nach dem Wischen in einer Kopie, springt das Karussell unsichtbar zum passenden echten Bild.
  var galTiles = Array.prototype.slice.call(gal.querySelectorAll('.tile'));
  var galN = galTiles.length;
  var galKarussell = window.matchMedia('(max-width: 900px)');
  var galKlone = [];
  function galSlides() { return gal.querySelectorAll('.tile'); }
  function galSchritt() {
    var s = galSlides();
    return s.length > 1 ? s[1].offsetLeft - s[0].offsetLeft : gal.clientWidth;
  }
  function galIndex() { return Math.round(gal.scrollLeft / (galSchritt() || 1)); }
  function galSpringe(i) { gal.scrollTo({ left: i * galSchritt(), behavior: 'instant' }); }
  function galKlon(tile) {
    var k = tile.cloneNode(true);
    k.classList.add('is-klon');
    k.setAttribute('aria-hidden', 'true');
    k.removeAttribute('tabindex');
    k.removeAttribute('role');
    k.removeAttribute('aria-label');
    Array.prototype.forEach.call(k.querySelectorAll('a'), function (a) { a.tabIndex = -1; });
    var img = k.querySelector('img');
    if (img) img.loading = 'lazy';
    galKlone.push(k);
    return k;
  }
  function galEndlosAn() {
    if (galKlone.length || galN < 2) return;
    var vorne = document.createDocumentFragment();
    galTiles.forEach(function (t) { vorne.appendChild(galKlon(t)); });
    gal.insertBefore(vorne, gal.firstChild);
    galTiles.forEach(function (t) { gal.appendChild(galKlon(t)); });
    galSpringe(galN);
  }
  function galEndlosAus() {
    galKlone.forEach(function (k) { k.remove(); });
    galKlone = [];
    gal.scrollLeft = 0;
  }
  function galZurechtruecken() {
    if (!galKlone.length) return;
    var i = galIndex();
    if (i < galN) galSpringe(i + galN);
    else if (i >= 2 * galN) galSpringe(i - galN);
  }
  function galModusKarussell() { if (galKarussell.matches) galEndlosAn(); else galEndlosAus(); }
  galModusKarussell();
  if (galKarussell.addEventListener) galKarussell.addEventListener('change', galModusKarussell);
  window.addEventListener('resize', function () { if (galKlone.length) galSpringe(galIndex()); });

  // Ende des Wischens erkennen: scrollend, wo vorhanden, sonst kurze Pause im Scrollen
  var galRuhe = null;
  if ('onscrollend' in window) gal.addEventListener('scrollend', galZurechtruecken);
  else gal.addEventListener('scroll', function () { clearTimeout(galRuhe); galRuhe = setTimeout(galZurechtruecken, 140); }, { passive: true });

  // Kleine Pfeile neben dem Bild blättern ein Bild weiter, ohne Anfang und Ende
  $('gal-zurueck').addEventListener('click', function () { gal.scrollBy({ left: -galSchritt(), behavior: 'smooth' }); });
  $('gal-weiter').addEventListener('click', function () { gal.scrollBy({ left: galSchritt(), behavior: 'smooth' }); });

  var lbImg = $('lightbox-img');
  var lbCap = $('lightbox-cap');
  var lbVid = $('lightbox-video');
  var lbDetails = $('lightbox-details');
  var lbVidBox = $('lightbox-videobox');
  var lbTon = $('lightbox-ton');
  function lbTonSetzen(an) {
    lbVid.muted = !an;
    lbTon.setAttribute('aria-pressed', an ? 'true' : 'false');
    lbTon.classList.toggle('is-an', an);
    lbTon.querySelector('span').textContent = an ? 'Ton aus' : 'Ton an';
  }
  lbTon.addEventListener('click', function () { lbTonSetzen(lbVid.muted); });
  // Video in der Detailansicht beim Schließen anhalten und entladen (auch bei Esc)
  lb.addEventListener('close', function () {
    if (!lbVidBox.hidden) { lbVid.pause(); lbVid.removeAttribute('src'); lbVid.load(); lbTonSetzen(false); }
  });
  var lastFocus = null;
  // Auf dem Handy ist die Galerie nur ein Karussell zum Wischen, ohne Detailansicht
  var galMobil = window.matchMedia('(max-width: 900px)');
  function galModus() {
    Array.prototype.forEach.call(gal.querySelectorAll('.tile:not(.tile--case)'), function (tile) {
      var img = tile.querySelector('img');
      var vid = tile.querySelector('video');
      if (galMobil.matches) {
        tile.removeAttribute('tabindex');
        tile.removeAttribute('role');
        tile.removeAttribute('aria-label');
      } else {
        tile.setAttribute('tabindex', '0');
        tile.setAttribute('role', 'button');
        tile.setAttribute('aria-label', vid ? 'Video öffnen: ' + vid.getAttribute('aria-label') : 'Bild vergrößern: ' + img.alt);
      }
    });
  }
  galModus();
  if (galMobil.addEventListener) galMobil.addEventListener('change', galModus);
  Array.prototype.forEach.call(gal.querySelectorAll('.tile:not(.tile--case)'), function (tile) {
    var img = tile.querySelector('img');
    var vid = tile.querySelector('video');
    function open() {
      if (galMobil.matches) return;
      lastFocus = tile;
      if (vid) {
        lbImg.hidden = true;
        lbVidBox.hidden = false;
        lbVid.poster = vid.getAttribute('poster') || '';
        lbVid.src = vid.getAttribute('data-full-src') || vid.currentSrc || vid.src;
        lbVid.setAttribute('aria-label', vid.getAttribute('aria-label') || '');
        // Startet stumm, der Button daneben schaltet den Ton an
        lbTonSetzen(false);
        var los = lbVid.play();
        if (los && los.catch) los.catch(function () {});
      } else {
        lbVidBox.hidden = true;
        lbImg.hidden = false;
        lbImg.src = img.getAttribute('data-full-src') || img.currentSrc || img.src;
        lbImg.alt = img.alt;
      }
      lbCap.textContent = tile.querySelector('figcaption').textContent;
      // Optional unter dem Titel: was wir gemacht haben (data-details am Bild oder Video)
      var details = (vid || img).getAttribute('data-details');
      lbDetails.textContent = details || '';
      lbDetails.hidden = !details;
      lbCap.hidden = !!details; // mit Leistungszeile ohne Überschrift
      lb.classList.add('is-open');
      lb.showModal();
      syncScrollLock();
      lb.querySelector('[data-close]').focus({ preventScroll: true });
    }
    tile.addEventListener('click', open);
    tile.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  function closeLightbox() {
    if (!lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open');
    lb.close();
    syncScrollLock();
    if (lastFocus) lastFocus.focus();
  }
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('[data-close]')) closeLightbox(); });

  closeGallery = closeLightbox;

  var galRuhig = window.matchMedia('(prefers-reduced-motion: reduce)');
  function galVideoStart(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if ('IntersectionObserver' in window) {
    var galVideoBlick = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !galRuhig.matches) galVideoStart(v);
        else if (!e.isIntersecting) { v.pause(); if (!v.muted) { v.muted = true; v.closest('.tile').classList.remove('is-ton'); } }
      });
    }, { threshold: 0.35 });
    var galVideosBeobachten = function () {
      Array.prototype.forEach.call(gal.querySelectorAll('.tile--video video'), function (v) {
        if (v.dataset.beobachtet) return;
        v.dataset.beobachtet = '1';
        v.muted = true;
        galVideoBlick.observe(v);
      });
    };
    galVideosBeobachten();
    if (galKarussell.addEventListener) galKarussell.addEventListener('change', galVideosBeobachten);
  }
  gal.addEventListener('click', function (e) {
    if (!galMobil.matches) return;
    var tile = e.target.closest('.tile--video');
    if (!tile) return;
    var v = tile.querySelector('video');
    if (v.muted) { v.muted = false; v.currentTime = 0; tile.classList.add('is-ton'); galVideoStart(v); }
    else { v.muted = true; tile.classList.remove('is-ton'); }
  });

  /* Desktop: nur ein festes Raster ist sichtbar (CSS). Alle paar Sekunden dreht sich ein Feld um
     wie eine Karte und zeigt danach ein gerade unsichtbares Bild. Dafür tauschen ein sichtbares und ein verstecktes Feld ihren Inhalt,
     so bleiben alle Bilder im Dokument (fürs Karussell auf dem Handy und die Detailansicht). */
  var WECHSEL_ALLE_MS = 3800;
  var DREH_MS = 380; // je Hälfte der Drehung
  var galZuletzt = null;
  var galUeber = false;
  var galImBild = true;
  var galBeschaeftigt = false;
  var ATTRIBUTE = ['src', 'srcset', 'sizes', 'width', 'height', 'alt', 'data-full-src'];
  gal.addEventListener('mouseenter', function () { galUeber = true; });
  gal.addEventListener('mouseleave', function () { galUeber = false; });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { galImBild = e[0].isIntersecting; }).observe(gal);
  }
  function galSichtbar(tile) { return tile.offsetParent !== null; }
  function galTausche(a, b) {
    var ia = a.querySelector('img'), ib = b.querySelector('img');
    ATTRIBUTE.forEach(function (n) {
      var va = ia.getAttribute(n), vb = ib.getAttribute(n);
      if (vb == null) ia.removeAttribute(n); else ia.setAttribute(n, vb);
      if (va == null) ib.removeAttribute(n); else ib.setAttribute(n, va);
    });
    var ca = a.querySelector('figcaption span'), cb = b.querySelector('figcaption span');
    var t = ca.textContent; ca.textContent = cb.textContent; cb.textContent = t;
    if (a.hasAttribute('aria-label')) a.setAttribute('aria-label', 'Bild vergrößern: ' + ia.alt);
    if (b.hasAttribute('aria-label')) b.setAttribute('aria-label', 'Bild vergrößern: ' + ib.alt);
  }
  // Neues Bild vorab laden, damit die Kachel nach der halben Drehung nicht leer ist (spätestens nach 3 s weiter)
  function galVorladen(img, fertig) {
    var v = new Image(), los = false;
    function weiter() { if (!los) { los = true; fertig(); } }
    v.onload = v.onerror = weiter;
    if (img.getAttribute('sizes')) v.sizes = img.getAttribute('sizes');
    if (img.getAttribute('srcset')) v.srcset = img.getAttribute('srcset');
    v.src = img.getAttribute('src');
    if (v.complete) weiter();
    setTimeout(weiter, 3000);
  }
  function galWechsel() {
    if (galBeschaeftigt || galUeber || !galImBild || document.hidden || galMobil.matches || lb.classList.contains('is-open')) return;
    var alle = Array.prototype.slice.call(gal.querySelectorAll('.tile:not(.is-klon):not(.tile--video):not(.tile--case)'));
    var sichtbar = alle.filter(function (t) { return galSichtbar(t) && t !== galZuletzt && t !== document.activeElement; });
    var versteckt = alle.filter(function (t) { return !galSichtbar(t); });
    if (!sichtbar.length || !versteckt.length) return;
    var feld = sichtbar[Math.floor(Math.random() * sichtbar.length)];
    var neu = versteckt[Math.floor(Math.random() * versteckt.length)];
    galBeschaeftigt = true;
    galZuletzt = feld;
    galVorladen(neu.querySelector('img'), function () {
      if (!feld.animate) { galTausche(feld, neu); galBeschaeftigt = false; return; }
      // Erste Hälfte: Kachel klappt weg, bis sie hochkant steht. Dann Motiv tauschen,
      // zweite Hälfte: von der anderen Seite zurück in die Fläche.
      var weg = feld.animate(
        [{ transform: 'perspective(1100px) rotateY(0deg)' }, { transform: 'perspective(1100px) rotateY(90deg)' }],
        { duration: DREH_MS, easing: 'cubic-bezier(.55,0,.85,.35)', fill: 'forwards' }
      );
      weg.onfinish = function () {
        feld.querySelector('img').loading = 'eager';
        galTausche(feld, neu);
        var zurueck = feld.animate(
          [{ transform: 'perspective(1100px) rotateY(-90deg)' }, { transform: 'perspective(1100px) rotateY(0deg)' }],
          { duration: DREH_MS, easing: 'cubic-bezier(.15,.65,.45,1)' }
        );
        weg.cancel();
        zurueck.onfinish = zurueck.oncancel = function () { galBeschaeftigt = false; };
      };
    });
  }
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(galWechsel, WECHSEL_ALLE_MS);
  }

  /* ---------- Zurück-Taste/Wischgeste schließt Popups ---------- */
  var histOffen = false, histIgnorieren = false;
  function histOpen() {
    if (histOffen) history.replaceState({ lj: 1 }, '');
    else { history.pushState({ lj: 1 }, ''); histOffen = true; }
  }
  function histClose() {
    if (!histOffen) return;
    histOffen = false;
    histIgnorieren = true;
    history.back();
  }
  window.addEventListener('popstate', function () {
    if (histIgnorieren) { histIgnorieren = false; return; }
    if (!histOffen) return;
    histOffen = false;
    closeKontakt(true);
  });

  /* ---------- Fragen & Antworten ---------- */
  var tabsEl = $('tabs');
  if (tabsEl) {
  var qaEl = $('qa');
  var tabBtns = serviceTabs.map(function (t, i) {
    var offer = serviceOffers.find(function (o) { return o.key === t.key; });
    var b = el('button', 'btn btn--klein tab', offer && offer.navigationName || t.name);
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.id = 'tab-' + t.key;
    b.setAttribute('aria-controls', 'qa-' + t.key);
    b.addEventListener('click', function () {
      selectTab(i);
      // Mobil: nach dem Antippen eines Themas direkt zu den passenden Fragen scrollen
      if (window.matchMedia('(max-width: 900px)').matches) {
        var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var ziel = qaEl.getBoundingClientRect().top + window.pageYOffset - 16;
        window.scrollTo({ top: ziel, behavior: ruhig ? 'auto' : 'smooth' });
      }
    });
    tabsEl.appendChild(b);
    return b;
  });
  function selectTab(i) {
    tabBtns.forEach(function (b, j) {
      b.setAttribute('aria-selected', i === j ? 'true' : 'false');
      b.tabIndex = i === j ? 0 : -1;
    });
    serviceTabs.forEach(function (t, j) {
      var panel = $('qa-' + t.key);
      panel.hidden = i !== j;
    });
  }
  tabsEl.addEventListener('keydown', function (e) {
    var cur = tabBtns.indexOf(document.activeElement);
    if (cur < 0) return;
    var next = e.key === 'ArrowRight' ? cur + 1 : e.key === 'ArrowLeft' ? cur - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabBtns.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    next = (next + tabBtns.length) % tabBtns.length;
    selectTab(next);
    tabBtns[next].focus();
  });
  selectTab(0);
  }

  /* ---------- Kontakt-Popup mit Formular ---------- */
  var kpop = $('kpop');
  var kbox = kpop.querySelector('.pop__box');
  var kform = $('kform');
  var kSelect = $('kform-anliegen');
  var kFehler = $('kform-fehler');
  var kDanke = $('kform-danke');
  var kOpener = null;
  var kSending = false;
  var STANDARD = ['Allgemeine Anfrage'].concat(serviceOffers.map(function (o) { return o.navigationName || o.name; }), ['Individuelles Angebot', 'Etwas anderes']);
  function fillSelect(extra) {
    kSelect.innerHTML = '';
    var list = extra && STANDARD.indexOf(extra) < 0 ? [extra].concat(STANDARD) : STANDARD;
    list.forEach(function (v) { var op = el('option', null, v); op.value = v; kSelect.appendChild(op); });
    kSelect.value = extra || STANDARD[0];
  }
  function openKontakt(anliegen, opener) {
    kOpener = opener || null;
    if (!kDanke.hidden) kform.reset();
    kform.hidden = false;
    kDanke.hidden = true;
    kform.classList.remove('is-checked');
    kFehler.hidden = true;
    if (!kSending) fillSelect(anliegen);
    kpop.showModal();
    histOpen();
    syncScrollLock();
    kbox.scrollTop = 0;
    var first = kform.querySelector('input[name=name]');
    if (!kSending && window.matchMedia('(pointer: fine)').matches) first.focus({ preventScroll: true }); else kbox.focus({ preventScroll: true });
  }
  function closeKontakt(vonVerlauf) {
    if (!kpop.open) return;
    kpop.close();
    if (!vonVerlauf) histClose();
    syncScrollLock();
    if (kOpener && document.contains(kOpener)) kOpener.focus({ preventScroll: true });
  }
  kpop.addEventListener('click', function (e) { if (e.target === kpop || e.target.closest('[data-close]')) closeKontakt(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-kontakt]');
    if (!a) return;
    e.preventDefault();
    if (nav.classList.contains('is-open')) setMenu(false);
    openKontakt(a.getAttribute('data-kontakt'), a);
  });

  var kFields = $('kform-felder');
  var kStatus = $('kform-sendestatus');
  var kSubmit = kform.querySelector('[type=submit]');
  var kSubmitLabel = kSubmit.innerHTML;
  kform.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (kSending) return;
    ['name', 'email', 'nachricht'].forEach(function (name) {
      var input = kform.elements.namedItem(name);
      input.value = input.value.trim();
    });
    kform.classList.add('is-checked');
    if (!kform.checkValidity()) {
      kFehler.textContent = 'Bitte füllt alle Pflichtfelder aus und gebt eine gültige E-Mail-Adresse an.';
      kFehler.hidden = false;
      var bad = kform.querySelector('input:invalid, textarea:invalid, select:invalid');
      if (bad) bad.focus();
      return;
    }
    kFehler.hidden = true;
    kStatus.textContent = 'Eure Nachricht wird gesendet …';
    var payload = new FormData(kform);
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 25000);
    kSending = true;
    kFields.disabled = true;
    kSubmit.disabled = true;
    kSubmit.textContent = 'Wird gesendet …';
    kform.setAttribute('aria-busy', 'true');
    try {
      var response = await fetch(kform.action, {
        method: 'POST',
        body: payload,
        headers: { Accept: 'application/json' },
        signal: controller.signal,
        credentials: 'omit'
      });
      var result = await response.json();
      if (!response.ok || result.success !== true) throw new Error('not-confirmed');
      kform.hidden = true;
      kDanke.hidden = false;
      if (kpop.open) $('kform-erfolg-titel').focus();
    } catch (error) {
      kFehler.textContent = 'Wir konnten keine Sendebestätigung empfangen. Eure Eingaben bleiben erhalten. Bitte wartet kurz, bevor ihr es erneut versucht, oder schreibt direkt an hallo@laraundjohanna.de.';
      kFehler.hidden = false;
      if (kpop.open) kFehler.focus();
    } finally {
      clearTimeout(timer);
      kSending = false;
      kFields.disabled = false;
      kSubmit.disabled = false;
      kSubmit.innerHTML = kSubmitLabel;
      kform.removeAttribute('aria-busy');
      kStatus.textContent = '';
    }
  });

  /* Native modale Dialoge halten den Fokus im obersten Fenster. */
  [[kpop, closeKontakt], [lb, closeGallery]].forEach(function (entry) {
    if (!entry[0]) return;
    entry[0].addEventListener('cancel', function (e) { e.preventDefault(); entry[1](); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]') && nav.classList.contains('is-open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  var jahr = $('jahr');
  if (jahr) jahr.textContent = new Date().getFullYear();
})();
