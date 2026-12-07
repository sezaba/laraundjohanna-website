/* Schnelltest: zwölf Fragen, daraus eine von zehn Personas. Das Ergebnis erscheint auf der Sternbild Scheibe.
   Die Auswertung läuft nur im Browser. Nur wenn die Person ihr Ergebnis beim Erstgespräch mitschickt,
   geht es als Notiz an die Terminbuchung (Cal.com). */
(function () {
  'use strict';

  /* Die zehn Typen, in der Reihenfolge der Scheibe (Bild 01 bis 10) */
  var TYPEN = [
    { key: 'V', name: 'Der Vorsichtige', text: 'Du gehst Veränderungen lieber Schritt für Schritt an. Vertrautes gibt dir Sicherheit, und du möchtest verstehen, was sich ändert, bevor du dich darauf einlässt. Entscheidungen denkst du gern in Ruhe durch. Dabei ist dir eine fundierte Meinung wichtig, auch wenn sie deine bisherigen Vorstellungen kritisch hinterfragt. Ein persönlicher Austausch gibt dir mehr Sicherheit als schnelle Entscheidungen.' },
    { key: 'E', name: 'Der Entdecker', text: 'Du spürst, dass sich etwas verändern muss, aber die Richtung ist noch unklar. Du bist neugierig auf neue Möglichkeiten. Einen festen Plan hast du noch nicht und möchtest erst einmal herausfinden, welche Wege offenstehen. Du bist bereit, verschiedene Richtungen kennenzulernen. Nach und nach zeichnet sich ab, was dich anspricht.' },
    { key: 'W', name: 'Die Weggefährten', text: 'Du möchtest mitreden und Entwicklungen aktiv begleiten. Austausch ist dir wichtig, und du bringst eigene Erfahrungen gern ein. Du hast schon Ideen oder erste Schritte gemacht und möchtest darauf aufbauen. Entscheidungen triffst du gern im Dialog. Eine Zusammenarbeit auf Augenhöhe ist dir wichtig.' },
    { key: 'A', name: 'Der Auftraggeber', text: 'Du weißt, was du brauchst und welches Ziel du erreichen möchtest. Nach einer gemeinsamen Abstimmung gibst du die Umsetzung gern in erfahrene Hände. Klare Absprachen geben dir Sicherheit und lassen dich den Kopf für andere Dinge freihalten. Es ist erleichternd für dich, wenn jemand ein Vorhaben übernimmt.' },
    { key: 'R', name: 'Der Regisseur', text: 'Du hast eine klare Vorstellung davon, wie dein Projekt aussehen soll. Du gibst die Richtung vor und möchtest, dass deine Ideen umgesetzt werden. Entscheidungen triffst du gern selbst und hast den Ablauf gern im Blick. Regelmäßige Absprachen kommen dir entgegen, und du möchtest dein Projekt Schritt für Schritt entstehen sehen.' },
    { key: 'F', name: 'Die Fantasievolle', text: 'Du hast oft mehrere Ideen gleichzeitig im Kopf, und sie führen nicht immer in dieselbe Richtung. Neue Impulse begeistern dich schnell und können deine Pläne wieder verändern. Auch die Meinung anderer beschäftigt dich, besonders wenn du selbst noch unsicher bist. Dadurch fällt es dir manchmal schwer, dich festzulegen. Es kann passieren, dass viele Möglichkeiten offenbleiben und erst einmal nichts davon Form annimmt.' },
    { key: 'Z', name: 'Der Verzettelte', text: 'Du setzt viele Dinge um, aber ein übergreifendes Konzept fehlt. Einzelne Maßnahmen entstehen nebeneinander, ohne dass alles auf ein gemeinsames Ziel einzahlt. So ist nach außen nicht immer klar, wofür du stehst und was du anbietest. Dabei weißt du oft, was du machen möchtest, kannst es aber nicht immer in eine klare Form bringen. Dein Auftritt wirkt dadurch möglicherweise unübersichtlich, obwohl hinter deinen Vorhaben mehr steckt.' },
    { key: 'B', name: 'Das Bewährte', text: 'Du hast schon ein Angebot und einen Auftritt aufgebaut, die für dich funktionieren. Du kennst deine Abläufe und weißt, was sich bewährt hat. Gleichzeitig wächst der Wunsch, dein Angebot zu erweitern, mehr Menschen zu erreichen oder neue Impulse einzubringen. Du blickst auf das, was da ist, und entdeckst darin Möglichkeiten für mehr. Veränderung bedeutet für dich vor allem Weiterentwicklung.' },
    { key: 'M', name: 'Der Baumeister', text: 'Du hast bisher vieles selbst gemacht und dir dein Unternehmen eigenständig aufgebaut. Mit der Zeit brauchen verschiedene Bereiche mehr Aufmerksamkeit. Du merkst, dass du nicht mehr alles allein stemmen kannst oder möchtest. Manche Aufgaben möchtest du abgeben, während du andere selbst weiterführst. Gerade sortierst du neu, wo deine Zeit und Energie gebraucht werden.' },
    { key: 'L', name: 'Der Auftritt', text: 'Du hast ein klares Bild davon, wofür du oder dein Unternehmen stehen. Jetzt möchtest du sichtbarer werden und mehr Menschen erreichen. Du bist bereit, auch selbst stärker in Erscheinung zu treten. Vor der Kamera möchtest du dich so zeigen, wie du bist, statt eine Rolle zu spielen. Deine Persönlichkeit gehört für dich zu dem, was dein Unternehmen ausmacht.' }
  ];

  /* t: Antwort, p: Punkte für die Typen (Schlüssel siehe oben). Der Typ ergibt sich aus allen Antworten zusammen. */
  var FRAGEN = [
    { kurz: 'Marketingauftritt', frage: 'Wie fühlt sich dein aktueller Marketingauftritt an?', a: [
      { t: 'Er funktioniert, und ich möchte ihn weiterentwickeln', p: { B: 2 } },
      { t: 'Ich merke, dass sich etwas ändern muss, kenne die Richtung aber noch nicht', p: { E: 2 } },
      { t: 'Es gibt viele einzelne Maßnahmen, aber keinen klaren roten Faden', p: { Z: 2 } },
      { t: 'Mein Angebot ist klar, ich möchte damit sichtbarer werden', p: { L: 2 } }
    ] },
    { kurz: 'Ziel', frage: 'Wie klar ist dein Ziel für ein neues Projekt?', a: [
      { t: 'Ich weiß ziemlich genau, was am Ende entstehen soll', p: { R: 2, A: 1 } },
      { t: 'Ich weiß, dass sich etwas verändern muss, möchte aber erst Möglichkeiten erkunden', p: { E: 2, V: 1 } },
      { t: 'Ich habe viele Ideen und kann mich schwer festlegen', p: { F: 2 } },
      { t: 'Ich weiß, was ich meine, kann es aber nicht leicht in Worte fassen', p: { Z: 2 } }
    ] },
    { kurz: 'Bestehendes Design', frage: 'Wie stehst du zu deinem bestehenden Design oder Corporate Design?', a: [
      { t: 'Ich hänge daran und möchte Veränderungen erst einmal in Ruhe verstehen', p: { V: 2, B: 1 } },
      { t: 'Ich bin offen für neue Richtungen', p: { E: 1, W: 1, F: 1 } },
      { t: 'Ich bin zufrieden damit und möchte es gezielt ergänzen', p: { B: 2 } },
      { t: 'Ich habe klare Vorstellungen, was angepasst werden soll', p: { R: 2 } }
    ] },
    { kurz: 'Neue Ideen', frage: 'Was passiert meistens, wenn du neue Ideen entwickelst?', a: [
      { t: 'Ich verfolge eine klare Idee und bleibe gern bei meiner Richtung', p: { R: 2 } },
      { t: 'Mir kommen viele Ideen, die sich manchmal gegenseitig überholen', p: { F: 2 } },
      { t: 'Ich sammle erst einmal Möglichkeiten, bevor ich mich entscheide', p: { E: 1, V: 1 } },
      { t: 'Ich setze Verschiedenes um, ohne immer ein gemeinsames Konzept zu haben', p: { Z: 2, M: 1 } }
    ] },
    { kurz: 'Rolle im Projekt', frage: 'Welche Rolle möchtest du im Projekt übernehmen?', a: [
      { t: 'Ich möchte bei den einzelnen Schritten mitreden und mitgestalten', p: { W: 3 } },
      { t: 'Ich möchte die Richtung vorgeben und die Umsetzung beauftragen', p: { R: 2 } },
      { t: 'Ich möchte nach der Abstimmung möglichst viel abgeben', p: { A: 2, M: 1 } },
      { t: 'Ich möchte erst einmal verstehen, welche Möglichkeiten es gibt', p: { E: 1, V: 1 } }
    ] },
    { kurz: 'Projektverlauf', frage: 'Wie möchtest du über den Projektverlauf informiert werden?', a: [
      { t: 'Ich möchte bei wichtigen Schritten regelmäßig auf dem Laufenden bleiben', p: { R: 1, V: 1 } },
      { t: 'Ich möchte die Entwicklung eng begleiten und zwischendurch mitentscheiden', p: { W: 3 } },
      { t: 'Mir reichen Absprachen zu den wichtigsten Meilensteinen', p: { A: 1, M: 1 } },
      { t: 'Ich möchte nach der Abstimmung am liebsten das fertige Ergebnis sehen', p: { A: 2 } }
    ] },
    { kurz: 'Bei Veränderungen hilft', frage: 'Was hilft dir, dich auf Veränderungen einzulassen?', a: [
      { t: 'Eine ruhige Erklärung und Zeit, darüber nachzudenken', p: { V: 2 } },
      { t: 'Eine fundierte Einschätzung und konstruktive Kritik', p: { V: 1, W: 1 } },
      { t: 'Verschiedene Möglichkeiten, die ich erst einmal kennenlernen kann', p: { E: 2, F: 1 } },
      { t: 'Ein klarer Plan, an dem ich mich orientieren kann', p: { A: 1, M: 1 } }
    ] },
    { kurz: 'Angebot erklären', frage: 'Wie leicht kannst du erklären, was dein Unternehmen anbietet?', a: [
      { t: 'Das kann ich gut auf den Punkt bringen', p: { B: 1, L: 1 } },
      { t: 'Ich weiß, was ich meine, finde aber nicht immer die passenden Worte', p: { Z: 2 } },
      { t: 'Je nachdem, woran ich gerade arbeite, klingt mein Angebot anders', p: { F: 2, Z: 1 } },
      { t: 'Mein Angebot ist klar, ich möchte mehr Menschen damit erreichen', p: { L: 2, B: 1 } }
    ] },
    { kurz: 'Größte Herausforderung', frage: 'Wo liegt gerade die größte Herausforderung?', a: [
      { t: 'Ich habe vieles selbst aufgebaut und kann nicht mehr alles allein machen', p: { M: 3 } },
      { t: 'Ich brauche Unterstützung bei einer klar umrissenen Aufgabe', p: { A: 2, R: 1 } },
      { t: 'Ich möchte meine bestehenden Angebote oder Kanäle erweitern', p: { B: 2 } },
      { t: 'Ich weiß noch nicht genau, wo ich anfangen soll', p: { E: 1, F: 1, Z: 1 } }
    ] },
    { kurz: 'Website', frage: 'Wann wurde deine Website zuletzt aktualisiert?', a: [
      { t: 'In den letzten zwölf Monaten', p: { B: 1 } },
      { t: 'Vor ein bis drei Jahren', p: {} },
      { t: 'Vor mehr als drei Jahren', p: { M: 1 } },
      { t: 'Ich weiß es nicht genau oder habe noch keine Website', p: { E: 1 } }
    ] },
    { kurz: 'Social Media', frage: 'Wie aktiv bist du aktuell auf Social Media?', a: [
      { t: 'Ich poste regelmäßig und möchte meinen Auftritt weiterentwickeln', p: { L: 1, B: 1 } },
      { t: 'Ich poste unregelmäßig und mir fehlt ein klarer Plan', p: { Z: 1, M: 1 } },
      { t: 'Ich bin dort kaum aktiv, könnte mir Unterstützung aber vorstellen', p: { M: 1, A: 1 } },
      { t: 'Social Media spielt für mein Unternehmen derzeit keine große Rolle', p: { V: 1 } }
    ] },
    { kurz: 'Vor der Kamera', frage: 'Wie möchtest du in deinen Inhalten sichtbar sein?', a: [
      { t: 'Ich trete gern selbst vor die Kamera', p: { L: 3 } },
      { t: 'Mit einem guten Briefing kann ich mir das vorstellen', p: { L: 1, W: 1 } },
      { t: 'Lieber soll jemand anderes vor der Kamera stehen', p: { A: 1 } },
      { t: 'Ich möchte selbst nicht vor die Kamera treten', p: { V: 1 } }
    ] }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var start = $('mc-start');
  if (!start) return;
  var fragenBox = $('mc-fragen'), ergebnisBox = $('mc-ergebnis');
  var frageEl = $('mc-frage'), optionenEl = $('mc-optionen'), zaehlerEl = $('mc-zaehler'), balkenEl = $('mc-balken');
  var zurueckBtn = $('mc-zurueck');

  var antworten = [];   // Index der Antwort je Frage
  var aktuell = 0;
  var ergebnisTyp = 0;

  // Weg 2: aus der Terminbuchung hierher gekommen (?buchung=1). Danach geht es zurück zur Buchung.
  var ausBuchung = new URLSearchParams(location.search).get('buchung') === '1';
  if (ausBuchung) {
    $('mc-buchungshinweis').hidden = false;
    $('mc-mitschicken').firstChild.textContent = 'Zurück zur Buchung, Ergebnis mitschicken';
  }

  // Das Persona Karussell oben gehört nur zum Einstieg
  function zeige(el) { [start, fragenBox, ergebnisBox].forEach(function (s) { s.hidden = s !== el; }); document.getElementById('mc-teaser').hidden = el !== start; }
  function oben() { $('mcheck').scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  $('mc-los').addEventListener('click', function () {
    antworten = []; aktuell = 0;
    zeige(fragenBox);
    frageZeigen();
    oben();
  });

  function frageZeigen() {
    var f = FRAGEN[aktuell];
    zaehlerEl.textContent = 'Frage ' + (aktuell + 1) + ' von ' + FRAGEN.length;
    balkenEl.style.width = (aktuell / FRAGEN.length * 100) + '%';
    frageEl.textContent = f.frage;
    optionenEl.innerHTML = '';
    f.a.forEach(function (a, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mcheck__option';
      b.textContent = a.t;
      b.setAttribute('aria-pressed', antworten[aktuell] === i ? 'true' : 'false');
      b.addEventListener('click', function () { waehlen(i); });
      optionenEl.appendChild(b);
    });
    frageEl.focus({ preventScroll: true });
  }

  // Übersprungene Fragen stehen als -1 in den Antworten und zählen nicht mit
  var UEBERSPRUNGEN = -1;
  function antwortText(n) { return antworten[n] === UEBERSPRUNGEN ? 'übersprungen' : FRAGEN[n].a[antworten[n]].t; }
  function anzahlUebersprungen() { return antworten.filter(function (a) { return a === UEBERSPRUNGEN; }).length; }

  $('mc-ueberspringen').addEventListener('click', function () { waehlen(UEBERSPRUNGEN); });

  function waehlen(i) {
    antworten[aktuell] = i;
    optionenEl.querySelectorAll('.mcheck__option').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    setTimeout(function () {
      if (aktuell + 1 < FRAGEN.length) { aktuell++; frageZeigen(); } else { ergebnis(); }
    }, 220);
  }

  zurueckBtn.addEventListener('click', function () {
    if (aktuell === 0) { zeige(start); return; }
    aktuell--;
    frageZeigen();
  });

  /* Punkte zusammenzählen. Bei Gleichstand gewinnt der Typ, der in den Fragen 1, 2 und 5 mehr Punkte hat
     (dort zeigt sich die Arbeitsweise am deutlichsten), danach die Reihenfolge der Scheibe. */
  function typBestimmen() {
    var summe = {}, kern = {};
    TYPEN.forEach(function (t) { summe[t.key] = 0; kern[t.key] = 0; });
    FRAGEN.forEach(function (f, n) {
      if (antworten[n] === UEBERSPRUNGEN) return;
      var p = f.a[antworten[n]].p;
      Object.keys(p).forEach(function (k) { summe[k] += p[k]; if (n === 0 || n === 1 || n === 4) kern[k] += p[k]; });
    });
    var best = 0;
    if (TYPEN.every(function (t) { return summe[t.key] === 0; })) return Math.floor(Math.random() * TYPEN.length);
    TYPEN.forEach(function (t, i) {
      var b = TYPEN[best];
      if (summe[t.key] > summe[b.key] || (summe[t.key] === summe[b.key] && kern[t.key] > kern[b.key])) best = i;
    });
    return best;
  }

  function ergebnis() {
    var typ = typBestimmen();
    ergebnisTyp = typ;
    var dl = $('mc-briefing'), druckDl = $('mc-druck-antworten');
    dl.innerHTML = ''; druckDl.innerHTML = '';
    FRAGEN.forEach(function (f, n) {
      [dl, druckDl].forEach(function (ziel) {
        var d = document.createElement('div');
        var dt = document.createElement('dt'); dt.textContent = f.kurz;
        var dd = document.createElement('dd'); dd.textContent = antwortText(n);
        d.appendChild(dt); d.appendChild(dd); ziel.appendChild(d);
      });
    });
    var weg = anzahlUebersprungen();
    var geschaetzt = $('mc-geschaetzt');
    geschaetzt.hidden = !weg;
    geschaetzt.textContent = weg === FRAGEN.length
      ? '(Du hast alle Fragen übersprungen, diese Persona ist also frei geschätzt. Nimm sie mit einem Augenzwinkern.)'
      : '(Du hast ' + (weg === 1 ? 'eine Frage' : weg + ' Fragen') + ' übersprungen, das Ergebnis ist deshalb etwas mehr geschätzt. Ohnehin ist es eher ein spielerischer Eindruck als eine endgültige Einordnung.)';
    mitschickenVorbereiten(typ);
    druckVorbereiten(typ);
    zeige(ergebnisBox);
    oben();
    rad.zeigen(typ);
  }

  /* Weg 1: Ergebnis beim Erstgespräch mitschicken. Cal.com füllt das Notizfeld über den Parameter notes vor.
     Die Person sieht den Text im Buchungsformular und kann ihn vor dem Absenden noch ändern oder löschen. */
  function mitschickenVorbereiten(typ) {
    var link = $('mc-mitschicken');
    var url = new URL(link.href);
    var weg = anzahlUebersprungen();
    var notiz = 'Assessment: ' + TYPEN[typ].name + (weg ? ' (' + weg + ' von ' + FRAGEN.length + ' Fragen übersprungen)' : '') + '\n\n' +
      FRAGEN.map(function (f, n) { return f.kurz + ': ' + antwortText(n); }).join('\n');
    url.searchParams.set('notes', notiz);
    link.href = url.href;
  }

  // PDF: der Browser speichert die Druckansicht als PDF. Gedruckt wird immer die eigene Persona.
  function druckVorbereiten(typ) {
    var bild = $('mc-druck-bild');
    bild.src = 'assets/img/schnelltest/' + (typ < 9 ? '0' : '') + (typ + 1) + '.png';
    bild.alt = 'Illustration: ' + TYPEN[typ].name;
    $('mc-druck-name').textContent = TYPEN[typ].name;
    $('mc-druck-text').textContent = TYPEN[typ].text;
  }
  $('mc-pdf').addEventListener('click', function () {
    var titel = document.title;
    document.title = 'Assessment ' + TYPEN[ergebnisTyp].name + ' · Lara & Johanna';
    var bild = $('mc-druck-bild');
    var drucken = function () { window.print(); document.title = titel; };
    if (bild.complete) drucken(); else bild.addEventListener('load', drucken, { once: true });
  });

  /* ---------- Sternbild Scheibe ----------
     Hinten eine drehbare Scheibe mit den zehn Figuren, davor eine dunkle Platte mit einem Fenster.
     Beim Ergebnis dreht sich nichts: die Scheibe steht schon richtig, Platte, Figur und Text erscheinen nacheinander.
     Danach kann man selbst drehen (Pfeile, Wischen, Pfeiltasten). */
  var rad = (function () {
    var W = 1080, CX = 540, CY = 1400;
    var R_DISC = 1120, R_PLATE = 1060, R_FIG = 760, R_TXT = 1083;
    var HOLE_Y = CY - R_FIG, HOLE_W = 360, HOLE_H = 470, HOLE_RAD = 36;
    var STEP = 360 / TYPEN.length, SUN = R_PLATE * 2 - 40;
    var OBEN = 150, UNTEN = 930; // sichtbarer Ausschnitt der Bühne
    var NS = 'http://www.w3.org/2000/svg';

    var box = $('mc-rad'), buehne = box.querySelector('.rad__buehne'), welt = box.querySelector('.rad__welt');
    var nameEl = $('mc-titel'), textEl = $('mc-text'), markeEl = $('mc-marke'), heimBtn = $('mc-heim');
    var scheibe, muster, ergebnisIdx = 0, pos = 0, ziel = 0, anim = null, gebaut = false;

    function rrect(o) {
      var w = HOLE_W / 2 + o, h = HOLE_H / 2 + o, r = HOLE_RAD + o, x0 = CX - w, y0 = HOLE_Y - h;
      return 'M ' + (x0 + r) + ' ' + y0 + ' H ' + (CX + w - r) + ' A ' + r + ' ' + r + ' 0 0 1 ' + (CX + w) + ' ' + (y0 + r) +
        ' V ' + (HOLE_Y + h - r) + ' A ' + r + ' ' + r + ' 0 0 1 ' + (CX + w - r) + ' ' + (HOLE_Y + h) +
        ' H ' + (x0 + r) + ' A ' + r + ' ' + r + ' 0 0 1 ' + x0 + ' ' + (HOLE_Y + h - r) + ' V ' + (y0 + r) +
        ' A ' + r + ' ' + r + ' 0 0 1 ' + (x0 + r) + ' ' + y0 + ' Z';
    }
    var PLATTE = 'M ' + (CX - R_PLATE) + ' ' + CY + ' a ' + R_PLATE + ' ' + R_PLATE + ' 0 1 0 ' + (R_PLATE * 2) + ' 0 a ' + R_PLATE + ' ' + R_PLATE + ' 0 1 0 ' + (-R_PLATE * 2) + ' 0 Z';

    function bauen() {
      if (gebaut) return;
      gebaut = true;
      var html = '<div class="rad__scheibe" style="left:' + (CX - R_DISC) + 'px;top:' + (CY - R_DISC) + 'px;width:' + (R_DISC * 2) + 'px;height:' + (R_DISC * 2) + 'px">';
      TYPEN.forEach(function (t, i) {
        html += '<div class="rad__figur" style="left:' + (R_DISC - 165) + 'px;top:' + (R_DISC - R_FIG - 215) + 'px;transform-origin:165px ' + (R_FIG + 215) + 'px;transform:rotate(' + (i * STEP) + 'deg)">' +
          '<img src="assets/img/schnelltest/' + (i < 9 ? '0' : '') + (i + 1) + '.png" alt="" loading="' + (i ? 'lazy' : 'eager') + '" decoding="async"></div>' +
          '<i class="rad__strich" style="left:' + (R_DISC - 0.75) + 'px;transform-origin:0.75px ' + (R_DISC - 8) + 'px;transform:rotate(' + (i * STEP + STEP / 2) + 'deg)"></i>';
      });
      html += '<svg class="rad__rand" width="' + (R_DISC * 2) + '" height="' + (R_DISC * 2) + '"><defs><path id="rad-bogen" d="M ' + (R_DISC - R_TXT) + ' ' + R_DISC + ' A ' + R_TXT + ' ' + R_TXT + ' 0 0 1 ' + (R_DISC + R_TXT) + ' ' + R_DISC + '"/></defs>';
      TYPEN.forEach(function (t, i) {
        html += '<g transform="rotate(' + (i * STEP) + ' ' + R_DISC + ' ' + R_DISC + ')"><text><textPath href="#rad-bogen" startOffset="50%" text-anchor="middle">' + t.name + '</textPath></text></g>';
      });
      html += '</svg></div>';
      // Zeiger über dem Fenster
      html += '<img class="rad__zeiger" src="assets/img/schnelltest/pfeil.png" alt="" width="72" height="113" style="left:' + (CX - 36) + 'px;top:' + (CY - R_DISC - 96) + 'px">';
      // Platte mit Fenster, Sonnenmuster dreht mit der Scheibe
      html += '<svg class="rad__platte" width="' + W + '" height="1350" viewBox="0 0 ' + W + ' 1350">' +
        '<defs><linearGradient id="rad-verlauf" gradientUnits="userSpaceOnUse" x1="0" y1="' + (HOLE_Y - 40) + '" x2="0" y2="' + (UNTEN - 20) + '"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="rad-maske"><rect width="' + W + '" height="1350" fill="url(#rad-verlauf)"/></mask><clipPath id="rad-clip"><path clip-rule="evenodd" d="' + PLATTE + ' ' + rrect(40) + '"/></clipPath></defs>' +
        '<path class="rad__platte-flaeche" fill-rule="evenodd" d="' + PLATTE + ' ' + rrect(0) + '"/>' +
        '<g clip-path="url(#rad-clip)" mask="url(#rad-maske)"><g class="rad__muster"><image href="assets/img/schnelltest/muster.png" x="' + (CX - SUN / 2) + '" y="' + (CY - SUN / 2) + '" width="' + SUN + '" height="' + SUN + '"/></g></g>' +
        '<path class="rad__linie" pathLength="1" d="' + rrect(0) + '"/><path class="rad__linie rad__linie--hell rad__linie--zieh" pathLength="1" d="' + rrect(16) + '"/>' +
        '<path class="rad__linie rad__linie--hell rad__linie--lauf" d="' + rrect(32) + '"/></svg>';
      welt.innerHTML = html;
      scheibe = welt.querySelector('.rad__scheibe');
      muster = welt.querySelector('.rad__muster');
      new ResizeObserver(skalieren).observe(buehne);
      skalieren();
      bedienung();
    }

    // Auf schmalen Bildschirmen wird enger um das Fenster geschnitten, damit die Figur groß genug bleibt
    function skalieren() {
      var breite = buehne.clientWidth < 520 ? 720 : W, x0 = (W - breite) / 2, k = buehne.clientWidth / breite;
      buehne.style.height = ((UNTEN - OBEN) * k) + 'px';
      welt.style.transform = 'scale(' + k + ') translate(' + (-x0) + 'px,' + (-OBEN) + 'px)';
    }

    function drehen(p) {
      pos = p;
      scheibe.style.transform = 'rotate(' + (-p * STEP) + 'deg)';
      muster.setAttribute('transform', 'rotate(' + (-p * STEP) + ' ' + CX + ' ' + CY + ')');
    }

    function idxVon(p) { return ((Math.round(p) % TYPEN.length) + TYPEN.length) % TYPEN.length; }

    var textIdx = -1, textTimer;
    function textSetzen(i, sofort) {
      if (i === textIdx) return;
      textIdx = i;
      var anzeigen = function () {
        nameEl.textContent = TYPEN[i].name;
        textEl.textContent = TYPEN[i].text;
        var eigenes = i === ergebnisIdx;
        markeEl.textContent = eigenes ? 'Deine Persona' : 'Eine andere Persona';
        heimBtn.hidden = eigenes;
        box.classList.toggle('rad--fremd', !eigenes);
        box.querySelector('.rad__text').classList.remove('is-weg');
      };
      clearTimeout(textTimer);
      if (sofort) { anzeigen(); return; }
      box.querySelector('.rad__text').classList.add('is-weg');
      textTimer = setTimeout(anzeigen, 220);
    }

    function easeInOutQuart(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }

    function nach(z, dauer) {
      ziel = z;
      if (anim) cancelAnimationFrame(anim);
      var von = pos, t0 = performance.now();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) dauer = 0;
      textSetzen(idxVon(z));
      function bild(t) {
        var e = dauer ? Math.min(1, (t - t0) / dauer) : 1;
        drehen(von + (z - von) * easeInOutQuart(e));
        anim = e < 1 ? requestAnimationFrame(bild) : null;
      }
      anim = requestAnimationFrame(bild);
    }

    function bedienung() {
      box.querySelector('.rad__pfeil--zurueck').addEventListener('click', function () { nach(Math.round(ziel) - 1, 900); });
      box.querySelector('.rad__pfeil--weiter').addEventListener('click', function () { nach(Math.round(ziel) + 1, 900); });
      heimBtn.addEventListener('click', function () {
        // kürzester Weg zurück zum eigenen Ergebnis
        var d = ((ergebnisIdx - idxVon(ziel)) % TYPEN.length + TYPEN.length) % TYPEN.length;
        if (d > TYPEN.length / 2) d -= TYPEN.length;
        nach(Math.round(ziel) + d, 700 + Math.abs(d) * 120);
      });
      buehne.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); nach(Math.round(ziel) + 1, 900); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); nach(Math.round(ziel) - 1, 900); }
      });
      // Wischen oder Ziehen: waagerecht dreht die Scheibe, senkrecht scrollt die Seite
      var x0 = null, p0 = 0, gezogen = false;
      buehne.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button')) return;
        x0 = e.clientX; p0 = pos; gezogen = false;
        if (anim) { cancelAnimationFrame(anim); anim = null; }
      });
      buehne.addEventListener('pointermove', function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0;
        if (!gezogen && Math.abs(dx) < 6) return;
        if (!gezogen) { gezogen = true; buehne.setPointerCapture(e.pointerId); }
        // eine Fensterbreite Ziehen entspricht einem Typ
        var p = p0 - dx / (HOLE_W * parseFloat(welt.style.transform.slice(6)));
        drehen(p);
        textSetzen(idxVon(p));
      });
      function loslassen() {
        if (x0 === null) return;
        x0 = null;
        if (gezogen) nach(Math.round(pos), 450);
      }
      buehne.addEventListener('pointerup', loslassen);
      buehne.addEventListener('pointercancel', loslassen);
    }

    return {
      zeigen: function (i) {
        bauen();
        ergebnisIdx = i;
        if (anim) { cancelAnimationFrame(anim); anim = null; }
        drehen(i); ziel = i;
        textIdx = -1;
        textSetzen(i, true);
        // Reveal ohne Drehung: Platte steigt auf, Figur erscheint im Fenster, dann Name und Text
        box.classList.remove('is-da');
        $('mc-auswertung').classList.remove('is-da');
        void box.offsetWidth;
        box.classList.add('is-da');
        var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
        setTimeout(function () { $('mc-auswertung').classList.add('is-da'); nameEl.focus({ preventScroll: true }); }, ruhig ? 0 : 2600);
      }
    };
  })();

  $('mc-neu').addEventListener('click', function () {
    antworten = []; aktuell = 0;
    zeige(start);
    oben();
  });

  // Aus der Terminbuchung kommend (Hey Fenster, Assessment starten) geht es direkt mit Frage 1 los, ohne Vorseite
  if (ausBuchung) { zeige(fragenBox); frageZeigen(); }

  // Nur zum Prüfen in der lokalen Vorschau: window.__assessment.typ(antworten)
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    window.__assessment = { TYPEN: TYPEN, typ: function (a) { antworten = a; return TYPEN[typBestimmen()].name; } };
  }
})();
