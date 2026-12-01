/* Markencheck: zwölf Fragen, Potenzial Score aus den Fragen 1 bis 6, kurzes Briefing aus allen Antworten.
   Die Auswertung läuft nur im Browser. Daten gehen nur mit Einwilligung an Form.taxi. */
(function () {
  'use strict';

  var ZIEL = 'https://form.taxi/s/46vfhlsv';

  /* t: Antwort, p: Punkte für den Score (nur Fragen mit score: true), b: Baustein fürs Briefing */
  var FRAGEN = [
    { id: 'alter', score: true, frage: 'Wie alt ist deine Website?', a: [
      { t: 'Unter einem Jahr', p: 0, b: 'Die Website ist unter einem Jahr alt' },
      { t: '1 bis 3 Jahre', p: 1, b: 'Die Website ist 1 bis 3 Jahre alt' },
      { t: '4 bis 6 Jahre', p: 2, b: 'Die Website ist 4 bis 6 Jahre alt' },
      { t: 'Älter als 6 Jahre', p: 3, b: 'Die Website ist älter als 6 Jahre' },
      { t: 'Ich habe keine Website', p: 3, b: 'Es gibt noch keine Website', ohneWebsite: true }
    ] },
    { id: 'ueberarbeitet', score: true, website: true, frage: 'Wann wurde sie zuletzt inhaltlich oder gestalterisch überarbeitet?', a: [
      { t: 'In den letzten 6 Monaten', p: 0, b: 'und wurde in den letzten 6 Monaten überarbeitet' },
      { t: 'Vor 1 bis 2 Jahren', p: 1, b: 'und wurde vor 1 bis 2 Jahren zuletzt überarbeitet' },
      { t: 'Vor mehr als 2 Jahren', p: 3, b: 'und wurde länger als 2 Jahre nicht überarbeitet' },
      { t: 'Weiß ich nicht mehr', p: 2, b: 'und die letzte Überarbeitung liegt eine Weile zurück' }
    ] },
    { id: 'smartphone', score: true, website: true, frage: 'Wie gut funktioniert deine Website auf dem Smartphone?', a: [
      { t: 'Sehr gut', p: 0, b: 'Auf dem Smartphone funktioniert sie sehr gut' },
      { t: 'Ganz okay', p: 1, b: 'Auf dem Smartphone funktioniert sie ganz okay' },
      { t: 'Eher holprig', p: 3, b: 'Auf dem Smartphone läuft sie eher holprig' },
      { t: 'Ich habe sie länger nicht geprüft', p: 2, b: 'Auf dem Smartphone wurde sie länger nicht geprüft' }
    ] },
    { id: 'logo', score: true, frage: 'Wie zufrieden bist du mit deinem Logo?', a: [
      { t: 'Es passt noch richtig gut', p: 0, b: 'Das Logo passt noch richtig gut' },
      { t: 'Es könnte einen kleinen Feinschliff vertragen', p: 1, b: 'Das Logo könnte einen kleinen Feinschliff vertragen' },
      { t: 'Es fühlt sich nicht mehr nach uns an', p: 3, b: 'Das Logo fühlt sich nicht mehr nach euch an' },
      { t: 'Wir haben noch kein festes Logo', p: 3, b: 'Es gibt noch kein festes Logo' }
    ] },
    { id: 'design', score: true, frage: 'Wie stimmig wirkt dein Corporate Design über Website, Social Media und andere Materialien hinweg?', a: [
      { t: 'Sehr einheitlich', p: 0, b: 'das Design wirkt sehr einheitlich' },
      { t: 'Meistens erkennbar, aber nicht immer konsequent', p: 1, b: 'das Design ist meistens erkennbar, aber nicht immer konsequent' },
      { t: 'Unterschiedlich je nach Medium', p: 2, b: 'das Design unterscheidet sich je nach Medium' },
      { t: 'Wir haben noch kein richtiges System', p: 3, b: 'ein richtiges Designsystem fehlt noch' }
    ] },
    { id: 'ziel', score: true, frage: 'Was soll sich durch eine Veränderung vor allem verbessern?', a: [
      { t: 'Moderner wirken', p: 2, b: 'Moderner wirken' },
      { t: 'Klarer zeigen, was wir anbieten', p: 2, b: 'Klarer zeigen, was ihr anbietet' },
      { t: 'Mehr auffallen', p: 2, b: 'Mehr auffallen' },
      { t: 'Besser passende Kundinnen und Kunden erreichen', p: 2, b: 'Besser passende Kundinnen und Kunden erreichen' },
      { t: 'Ich bin noch am Sortieren', p: 1, b: 'Ihr seid noch am Sortieren' }
    ] },
    { id: 'stand', frage: 'Wie viel steht für dich schon fest?', a: [
      { t: 'Ich habe konkrete Ideen und möchte sie umsetzen lassen', b: 'Ihr habt konkrete Ideen und möchtet sie umsetzen lassen' },
      { t: 'Ich weiß ungefähr, was ich möchte', b: 'Ihr wisst ungefähr, was ihr möchtet' },
      { t: 'Ich weiß nur, dass sich etwas ändern soll', b: 'Ihr wisst, dass sich etwas ändern soll' },
      { t: 'Ich möchte Vorschläge und eine klare Richtung', b: 'Ihr wünscht euch Vorschläge und eine klare Richtung' }
    ] },
    { id: 'zusammenarbeit', frage: 'Wie möchtest du am liebsten mit uns arbeiten?', a: [
      { t: 'Ich gebe die Richtung vor, ihr setzt um', b: 'ihr gebt die Richtung vor und wir setzen um' },
      { t: 'Wir entwickeln die Richtung gemeinsam', b: 'die Richtung möchtet ihr gemeinsam mit uns entwickeln' },
      { t: 'Ich gebe das Thema in eure Hände und möchte Vorschläge', b: 'ihr gebt das Thema gern in unsere Hände' },
      { t: 'Das kommt aufs Projekt an', b: 'die Arbeitsweise hängt vom Projekt ab' }
    ] },
    { id: 'social', frage: 'Wie aktiv seid ihr aktuell auf Social Media?', a: [
      { t: 'Wir posten regelmäßig', b: 'Ihr postet regelmäßig' },
      { t: 'Wir posten ab und zu', b: 'Ihr postet ab und zu' },
      { t: 'Wir haben Accounts, nutzen sie aber kaum', b: 'Ihr habt Accounts, nutzt sie aber kaum' },
      { t: 'Wir sind noch nicht aktiv', b: 'Ihr seid noch nicht aktiv' }
    ] },
    { id: 'socialRolle', frage: 'Welche Rolle soll Social Media künftig für euer Unternehmen spielen?', a: [
      { t: 'Wir möchten selbst aktiver werden', b: 'und möchtet selbst aktiver werden', social: true },
      { t: 'Wir können uns Social Media vorstellen, wissen aber noch nicht genau, wie', b: 'und könnt euch mehr vorstellen, wisst aber noch nicht genau, wie', social: true },
      { t: 'Wir möchten die Inhalte gern von jemand anderem planen und umsetzen lassen', b: 'und möchtet Planung und Umsetzung gern abgeben', social: true },
      { t: 'Social Media ist für uns gerade kein Thema', b: 'aber Social Media ist gerade kein Thema' }
    ] },
    { id: 'kamera', frage: 'Könntest du dir vorstellen, selbst vor der Kamera aufzutreten?', a: [
      { t: 'Ja, gerne', b: 'Sehr gern' },
      { t: 'Mit einem guten Briefing könnte ich mir das vorstellen', b: 'Mit einem guten Briefing denkbar' },
      { t: 'Vielleicht, aber ich müsste es erst ausprobieren', b: 'Vielleicht, erst einmal ausprobieren' },
      { t: 'Lieber nicht, ich möchte nicht selbst vor die Kamera', b: 'Lieber nicht selbst vor der Kamera' },
      { t: 'Eine andere Person aus unserem Team könnte vor die Kamera', b: 'Eine andere Person aus dem Team könnte vor die Kamera' }
    ] },
    { id: 'timing', frage: 'Wann soll es losgehen?', a: [
      { t: 'So bald wie möglich', b: 'So bald wie möglich' },
      { t: 'In den nächsten 1 bis 3 Monaten', b: 'In den nächsten 1 bis 3 Monaten' },
      { t: 'In 3 bis 6 Monaten', b: 'In 3 bis 6 Monaten' },
      { t: 'Ich sammle gerade erstmal Ideen', b: 'Ihr sammelt gerade erst Ideen' }
    ] }
  ];

  var STUFEN = [
    { bis: 24, titel: 'Gute Basis, kleine Stellschrauben', text: 'Euer Auftritt scheint grundsätzlich zu funktionieren. Ein gezielter Feinschliff könnte helfen, ihn an eure nächsten Ziele anzupassen.' },
    { bis: 49, titel: 'Hier steckt sichtbares Potenzial', text: 'Einzelne Teile wirken nicht mehr ganz aktuell oder einheitlich. Es könnte sich lohnen, Website und Gestaltung einmal zusammen anzuschauen.' },
    { bis: 74, titel: 'Zeit, den Auftritt neu zu sortieren', text: 'Eure Antworten zeigen mehrere Ansatzpunkte. Eine klarere Gestaltung und eine überarbeitete Website könnten eure Angebote besser auf den Punkt bringen.' },
    { bis: 100, titel: 'Da darf sich richtig etwas bewegen', text: 'Es gibt offenbar mehrere Dinge, die nicht mehr zu eurem Unternehmen passen. Ein gemeinsamer Neustart könnte Klarheit und einen roten Faden schaffen.' }
  ];

  /* Wie gut passen Wünsche und unsere Arbeitsweise zusammen? Drei Konstellationen. */
  var KONSTELLATIONEN = {
    guenstig: {
      titel: 'Die Sterne stehen günstig',
      text: 'Deine Vorstellungen passen gut zu unserer Arbeitsweise. Du bist offen dafür, gemeinsam nach einer passenden Lösung zu suchen, und wir können unsere Ideen und Erfahrung einbringen. Dabei entscheidest natürlich weiterhin du, was sich richtig anfühlt. Klingt nach einer Konstellation, in der wir viel zusammen bewegen können.',
      aufruf: 'Lass uns darüber sprechen, was aus deinen Ideen werden kann.'
    },
    reihe: {
      titel: 'Die Sterne stehen in einer Reihe',
      text: 'Du weißt schon ziemlich genau, was du brauchst. Wenn die gestalterische Grundlage zu deinem Projekt passt, können wir auch als Freelancerinnen mitarbeiten und ein konkretes Vorhaben gemeinsam umsetzen. Wir steigen gern in ein bestehendes Design ein, wenn es eine gute Basis bietet und die Aufgabe dazu passt.',
      aufruf: 'Erzähl uns, was du vorhast. Dann schauen wir gemeinsam, ob es passt.'
    },
    verstreut: {
      titel: 'Die Sterne sind noch verstreut',
      text: 'Bei deinen Antworten ist noch nicht ganz klar, was du dir von uns wünschst. Vielleicht möchtest du möglichst wenig verändern und suchst vor allem jemanden für die Umsetzung. Unser Schwerpunkt liegt aber darauf, mitzudenken, Ideen weiterzuentwickeln und passende Gestaltungslösungen zu finden. Wenn du offen bist, gemeinsam zu schauen, was dein Projekt wirklich braucht, können wir die Sterne vielleicht noch sortieren.',
      aufruf: 'Lass uns unverbindlich darüber sprechen.'
    }
  };

  /* Drei Fragen hinter der Einordnung:
     Raum: wie viel Platz gibt es für unsere Ideen und Einschätzung? (Fragen 7 und 8)
     Klarheit: wie klar ist das Projekt? (Fragen 6, 7 und 12)
     Basis: gibt es eine gestalterische Grundlage, in die wir einsteigen können? (Fragen 4 und 5) */
  function einordnen() {
    var raum = [0, 2, 2, 3][antworten.stand] + [0, 3, 3, 1][antworten.zusammenarbeit];
    var klar = [3, 2, 0, 1][antworten.stand] + [2, 2, 1, 0][antworten.timing] + (wahl('ziel').p === 1 ? 0 : 1);
    var basis = 6 - (wahl('logo').p + wahl('design').p);
    if (klar >= 4 && basis >= 3 && raum <= 3) return 'reihe';
    if (raum >= 3) return 'guenstig';
    return 'verstreut';
  }

  var $ = function (id) { return document.getElementById(id); };
  var start = $('mc-start');
  if (!start) return;
  var fragenBox = $('mc-fragen'), ergebnisBox = $('mc-ergebnis');
  var frageEl = $('mc-frage'), optionenEl = $('mc-optionen'), zaehlerEl = $('mc-zaehler'), balkenEl = $('mc-balken');
  var zurueckBtn = $('mc-zurueck');

  var antworten = {};   // id -> Index der Antwort
  var verlauf = [];     // besuchte Fragen, für Zurück
  var aktuell = 0;
  var kontakt = null;

  function ohneWebsite() { return antworten.alter !== undefined && FRAGEN[0].a[antworten.alter].ohneWebsite; }
  function sichtbar() { return FRAGEN.filter(function (f) { return !(f.website && ohneWebsite()); }); }
  function zeige(el) { [start, fragenBox, ergebnisBox].forEach(function (s) { s.hidden = s !== el; }); }
  function oben() { $('mcheck').scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  start.addEventListener('submit', function (e) {
    e.preventDefault();
    ['name', 'email', 'unternehmen'].forEach(function (n) { start.elements[n].value = start.elements[n].value.trim(); });
    start.classList.add('is-checked');
    if (!start.checkValidity()) {
      $('mc-fehler').textContent = 'Bitte gib deinen Namen und eine gültige E-Mail-Adresse an.';
      $('mc-fehler').hidden = false;
      start.querySelector(':invalid').focus();
      return;
    }
    $('mc-fehler').hidden = true;
    kontakt = {
      name: start.elements.name.value,
      unternehmen: start.elements.unternehmen.value,
      email: start.elements.email.value,
      einwilligung: start.elements.einwilligung.checked
    };
    antworten = {}; verlauf = []; aktuell = 0;
    zeige(fragenBox);
    frageZeigen();
    oben();
  });

  function frageZeigen() {
    var f = FRAGEN[aktuell];
    var liste = sichtbar();
    var nr = liste.indexOf(f) + 1;
    zaehlerEl.textContent = 'Frage ' + nr + ' von ' + liste.length;
    balkenEl.style.width = ((nr - 1) / liste.length * 100) + '%';
    frageEl.textContent = f.frage;
    optionenEl.innerHTML = '';
    f.a.forEach(function (a, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mcheck__option';
      b.textContent = a.t;
      b.setAttribute('aria-pressed', antworten[f.id] === i ? 'true' : 'false');
      b.addEventListener('click', function () { waehlen(i); });
      optionenEl.appendChild(b);
    });
    zurueckBtn.hidden = false;
    frageEl.focus({ preventScroll: true });
  }

  function waehlen(i) {
    var f = FRAGEN[aktuell];
    antworten[f.id] = i;
    optionenEl.querySelectorAll('.mcheck__option').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    var liste = sichtbar();
    var pos = liste.indexOf(f);
    setTimeout(function () {
      verlauf.push(aktuell);
      if (pos + 1 < liste.length) {
        aktuell = FRAGEN.indexOf(liste[pos + 1]);
        frageZeigen();
      } else {
        ergebnis();
      }
    }, 220);
  }

  zurueckBtn.addEventListener('click', function () {
    if (!verlauf.length) { zeige(start); return; }
    aktuell = verlauf.pop();
    frageZeigen();
  });

  function wahl(id) { return FRAGEN.filter(function (f) { return f.id === id; })[0].a[antworten[id]]; }

  function berechnen() {
    var punkte = 0, max = 0;
    FRAGEN.forEach(function (f) {
      if (!f.score) return;
      max += 3;
      // Ohne Website zählen die beiden Website Fragen als volles Potenzial
      punkte += (f.website && ohneWebsite()) ? 3 : f.a[antworten[f.id]].p;
    });
    return Math.round(punkte / max * 100);
  }

  function briefing() {
    var web = ohneWebsite() ? 9 : wahl('alter').p + wahl('ueberarbeitet').p + wahl('smartphone').p;
    var cd = wahl('logo').p + wahl('design').p;
    var fokus = [];
    if (web >= 4) fokus.push('Website');
    if (cd >= 3) fokus.push('Corporate Design');
    if (wahl('socialRolle').social) fokus.push('Social Media');
    var ausgangslage = ohneWebsite() ? wahl('alter').b : wahl('alter').b + ' ' + wahl('ueberarbeitet').b + '. ' + wahl('smartphone').b;
    return [
      ['Euer aktueller Fokus', fokus.length ? fokus.join(', ').replace(/, ([^,]*)$/, ' und $1') : 'Feinschliff am bestehenden Auftritt'],
      ['Was sich verändern soll', wahl('ziel').b],
      ['Eure Ausgangslage', ausgangslage],
      ['Logo und Design', wahl('logo').b + ', ' + wahl('design').b],
      ['Eure Arbeitsweise', wahl('stand').b + ', ' + wahl('zusammenarbeit').b],
      ['Social Media', wahl('social').b + ' ' + wahl('socialRolle').b],
      ['Vor der Kamera', wahl('kamera').b],
      ['Euer Timing', wahl('timing').b]
    ];
  }

  function ergebnis() {
    var score = berechnen();
    var stufe = STUFEN.filter(function (s) { return score <= s.bis; })[0];
    var zeilen = briefing();
    var art = einordnen();
    var k = KONSTELLATIONEN[art];
    $('mc-titel').textContent = k.titel;
    $('mc-text').textContent = k.text;
    $('mc-aufruf').textContent = k.aufruf;
    $('mc-score').textContent = score;
    $('mc-stufe').textContent = stufe.titel + '.';
    $('mc-stufentext').textContent = stufe.text;
    var dl = $('mc-briefing');
    dl.innerHTML = '';
    zeilen.forEach(function (z) {
      var d = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = z[0];
      var dd = document.createElement('dd'); dd.textContent = z[1];
      d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
    });
    var ol = $('mc-antworten');
    ol.innerHTML = '';
    var liste = sichtbar();
    liste.forEach(function (f) {
      var li = document.createElement('li');
      li.textContent = f.frage;
      var s = document.createElement('span'); s.textContent = f.a[antworten[f.id]].t;
      li.appendChild(s); ol.appendChild(li);
    });
    zeige(ergebnisBox);
    oben();
    sterne(art, function () { $('mc-titel').focus({ preventScroll: true }); });
    senden(score, stufe, zeilen, liste, k);
  }

  /* Sternensystem wie im Hero: Sonne in der Mitte, fünf Bahnen, sieben Planeten.
     Erst kreisen die Planeten, dann ziehen sie in die Konstellation, danach erscheint der Text. */
  var BAHNEN = [178, 246, 322, 402, 478];
  var PLANETEN = [ // Bahnradius, Größe, Startwinkel (wie im Hero)
    [178, 8, 35], [246, 13, 200], [246, 6, 20], [322, 7, 110], [322, 11, 290], [402, 17, 60], [478, 5, 240]
  ];
  var NS = 'http://www.w3.org/2000/svg';
  var laufend = null;

  function ziele(art) {
    var rad = Math.PI / 180;
    if (art === 'reihe') {
      // Alle auf ihrer eigenen Bahn, aber auf einer Linie durch die Sonne
      return PLANETEN.map(function (p, i) { var w = (i % 2 ? 160 : -20) * rad; return [500 + p[0] * Math.cos(w), 500 + p[0] * Math.sin(w)]; });
    }
    if (art === 'guenstig') {
      // Gleichmäßig verteilt, jede auf ihrer Bahn: ein ausgewogenes Sternbild
      var reihenfolge = [0, 3, 5, 1, 6, 4, 2];
      return PLANETEN.map(function (p, i) { var w = (-90 + reihenfolge[i] * 360 / 7) * rad; return [500 + p[0] * Math.cos(w), 500 + p[0] * Math.sin(w)]; });
    }
    // Verstreut: aus der Bahn geraten, ohne Ordnung
    return [[300, 180], [820, 300], [140, 640], [700, 780], [930, 560], [420, 930], [90, 330]];
  }

  function linie(art, pos) {
    if (art === 'verstreut') return '';
    var folge = art === 'reihe'
      ? pos.map(function (p, i) { return i; }).sort(function (a, b) { return pos[a][0] - pos[b][0]; })
      : pos.map(function (p, i) { return i; }).sort(function (a, b) { return Math.atan2(pos[a][1] - 500, pos[a][0] - 500) - Math.atan2(pos[b][1] - 500, pos[b][0] - 500); });
    var d = folge.map(function (i, n) { return (n ? 'L' : 'M') + pos[i][0].toFixed(1) + ' ' + pos[i][1].toFixed(1); }).join(' ');
    return art === 'guenstig' ? d + ' Z' : d;
  }

  function sterne(art, fertig) {
    var box = $('mc-sterne'), auswertung = $('mc-auswertung');
    var bahnenG = box.querySelector('.sterne__bahnen'), planetenG = box.querySelector('.sterne__planeten'), pfad = box.querySelector('.sterne__linie');
    if (laufend) cancelAnimationFrame(laufend);
    box.className = 'sterne sterne--' + art;
    auswertung.classList.remove('is-da');
    bahnenG.innerHTML = ''; planetenG.innerHTML = '';
    BAHNEN.forEach(function (r, i) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', 500); c.setAttribute('cy', 500); c.setAttribute('r', r);
      if (i === BAHNEN.length - 1) c.setAttribute('stroke-dasharray', '2 7');
      bahnenG.appendChild(c);
    });
    var punkte = PLANETEN.map(function (p) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', p[1]);
      planetenG.appendChild(c);
      return c;
    });
    var ziel = ziele(art);
    var d = linie(art, ziel);
    pfad.setAttribute('d', d);
    var laenge = d ? pfad.getTotalLength() : 0;
    pfad.style.strokeDasharray = laenge; pfad.style.strokeDashoffset = laenge;

    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var KREISEN = 1400, ZIEHEN = 1500, LINIE = 700;
    var t0 = performance.now();
    var startPos = null;
    function setze(c, x, y) { c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); }
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function schweben(t) { // leichte Bewegung, damit es lebendig bleibt
      return art === 'verstreut' ? function (i) { return [Math.sin(t / 900 + i * 1.7) * 14, Math.cos(t / 1100 + i * 2.3) * 14]; } : function () { return [0, 0]; };
    }
    function ende() {
      pfad.style.transition = ruhig ? 'none' : 'stroke-dashoffset ' + LINIE + 'ms ease';
      pfad.style.strokeDashoffset = 0;
      setTimeout(function () { auswertung.classList.add('is-da'); fertig(); }, ruhig ? 0 : (d ? LINIE : 200));
    }
    if (ruhig) { punkte.forEach(function (c, i) { setze(c, ziel[i][0], ziel[i][1]); }); ende(); return; }

    var gestartet = false;
    function bild(jetzt) {
      var t = jetzt - t0;
      if (t < KREISEN) {
        // Kreisen, das schneller wird: die Antworten werden sortiert
        var dreh = Math.pow(t / KREISEN, 2) * 260;
        punkte.forEach(function (c, i) {
          var p = PLANETEN[i], w = (p[2] + dreh * (i % 2 ? -1 : 1) * (1 + i * 0.08)) * Math.PI / 180;
          setze(c, 500 + p[0] * Math.cos(w), 500 + p[0] * Math.sin(w));
        });
      } else if (t < KREISEN + ZIEHEN) {
        if (!startPos) startPos = punkte.map(function (c) { return [+c.getAttribute('cx'), +c.getAttribute('cy')]; });
        var e = ease((t - KREISEN) / ZIEHEN), s = schweben(t);
        punkte.forEach(function (c, i) {
          var o = s(i);
          setze(c, startPos[i][0] + (ziel[i][0] + o[0] * e - startPos[i][0]) * e, startPos[i][1] + (ziel[i][1] + o[1] * e - startPos[i][1]) * e);
        });
      } else {
        if (!gestartet) { gestartet = true; ende(); }
        if (art !== 'verstreut') { punkte.forEach(function (c, i) { setze(c, ziel[i][0], ziel[i][1]); }); laufend = null; return; }
        var s2 = schweben(t);
        punkte.forEach(function (c, i) { var o = s2(i); setze(c, ziel[i][0] + o[0], ziel[i][1] + o[1]); });
      }
      laufend = requestAnimationFrame(bild);
    }
    laufend = requestAnimationFrame(bild);
  }

  function senden(score, stufe, zeilen, liste, k) {
    var status = $('mc-sendestatus');
    status.textContent = '';
    if (!kontakt || !kontakt.einwilligung) return;
    var fd = new FormData();
    fd.append('_subject', 'Markencheck: ' + kontakt.name + ' (' + k.titel + ', ' + score + ' von 100)');
    fd.append('_lang', 'de');
    fd.append('name', kontakt.name);
    fd.append('email', kontakt.email);
    fd.append('unternehmen', kontakt.unternehmen);
    fd.append('einwilligung', 'Ja, Kontakt per E-Mail zum Ergebnis gewünscht');
    fd.append('nachricht',
      'Konstellation: ' + k.titel + '\n' +
      'Markenauftritt Potenzial: ' + score + ' von 100 (' + stufe.titel + ')\n\n' +
      zeilen.map(function (z) { return z[0] + ': ' + z[1]; }).join('\n') + '\n\nAntworten:\n' +
      liste.map(function (f, i) { return (i + 1) + '. ' + f.frage + '\n   ' + f.a[antworten[f.id]].t; }).join('\n'));
    status.textContent = 'Dein Ergebnis wird an uns gesendet …';
    fetch(ZIEL, { method: 'POST', body: fd, headers: { Accept: 'application/json' }, credentials: 'omit' })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.success !== true) throw new Error(); }); })
      .then(function () { status.textContent = 'Danke! Dein Ergebnis ist bei uns angekommen, wir melden uns bei dir.'; })
      .catch(function () { status.textContent = 'Dein Ergebnis konnte leider nicht gesendet werden. Buch dir gern direkt ein Gespräch oder schreib uns an hallo@laraundjohanna.de.'; });
  }

  $('mc-neu').addEventListener('click', function () {
    if (laufend) { cancelAnimationFrame(laufend); laufend = null; }
    antworten = {}; verlauf = []; aktuell = 0;
    zeige(start);
    oben();
  });
})();
