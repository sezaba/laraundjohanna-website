/* Klick-Sound für Buttons: zufällig einer von zwei kurzen Klicks.
   Die Sounds werden beim Laden geholt; der Audio-Kontext startet erst beim ersten Tippen,
   weil Browser Ton nur nach einer Nutzeraktion erlauben.
   Ein kleiner Knopf unten links schaltet zwischen laut, leise und aus. Die Wahl bleibt im
   Browser gespeichert (Local Storage, Schlüssel lj-ton) und wird nirgendwohin übertragen. */
(function () {
  'use strict';

  var DATEIEN = ['assets/sounds/klick-1.wav', 'assets/sounds/klick-2.wav'];
  var STUFEN = { laut: 0.5, leise: 0.15, aus: 0 };
  var REIHE = ['laut', 'leise', 'aus'];
  var TEXT = { laut: 'laut', leise: 'leise', aus: 'aus' };
  var ZIELE = 'button, .btn, .kachel, .coin, [role="button"], [role="tab"]';

  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !window.fetch) return;

  var stufe = 'laut';
  try { if (STUFEN.hasOwnProperty(localStorage.getItem('lj-ton'))) stufe = localStorage.getItem('lj-ton'); } catch (e) {}

  var rohdaten = null;
  var ctx = null;
  var puffer = null;
  var gain = null;

  function holen() {
    if (rohdaten) return;
    rohdaten = DATEIEN.map(function (url) {
      return fetch(url).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).catch(function () { return null; });
    });
  }
  // Wer den Ton ausgeschaltet hat, lädt die Sounds gar nicht erst
  if (stufe !== 'aus') holen();

  function vorbereiten() {
    if (ctx) return;
    holen();
    ctx = new AC();
    gain = ctx.createGain();
    gain.gain.value = STUFEN[stufe];
    gain.connect(ctx.destination);
    puffer = Promise.all(rohdaten).then(function (liste) {
      return Promise.all(liste.map(function (ab) {
        if (!ab) return null;
        return new Promise(function (ok) { ctx.decodeAudioData(ab.slice(0), ok, function () { ok(null); }); });
      }));
    });
  }

  function abspielen() {
    if (stufe === 'aus') return;
    vorbereiten();
    if (ctx.state === 'suspended') ctx.resume();
    puffer.then(function (liste) {
      var nutzbar = liste.filter(Boolean);
      if (!nutzbar.length) return;
      var quelle = ctx.createBufferSource();
      quelle.buffer = nutzbar[Math.floor(Math.random() * nutzbar.length)];
      quelle.connect(gain);
      quelle.start();
    });
  }

  // Mini Knopf: Lautsprecher mit zwei, einer oder keiner Welle
  var knopf = document.createElement('button');
  knopf.type = 'button';
  knopf.className = 'ton';
  knopf.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>' +
    '<path class="ton__welle1" d="M15.5 9.5a3.5 3.5 0 0 1 0 5"/>' +
    '<path class="ton__welle2" d="M18 7a7 7 0 0 1 0 10"/>' +
    '<path class="ton__aus" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';

  function anzeigen() {
    knopf.setAttribute('data-stufe', stufe);
    var naechste = REIHE[(REIHE.indexOf(stufe) + 1) % REIHE.length];
    var label = 'Klick-Sound: ' + TEXT[stufe] + '. Tippen für ' + TEXT[naechste] + '.';
    knopf.setAttribute('aria-label', label);
    knopf.title = label;
    if (gain) gain.gain.value = STUFEN[stufe];
  }
  anzeigen();

  knopf.addEventListener('click', function () {
    stufe = REIHE[(REIHE.indexOf(stufe) + 1) % REIHE.length];
    try { localStorage.setItem('lj-ton', stufe); } catch (e) {}
    anzeigen();
    abspielen(); // Hörprobe in der neuen Lautstärke
  });

  // In #site, damit der Knopf die Farben von Tag und Nacht übernimmt
  function einhaengen() { (document.getElementById('site') || document.body).appendChild(knopf); }
  if (document.body) einhaengen(); else document.addEventListener('DOMContentLoaded', einhaengen);

  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    var ziel = e.target.closest(ZIELE);
    if (!ziel || ziel === knopf || ziel.disabled || ziel.getAttribute('aria-disabled') === 'true') return;
    abspielen();
  }, { passive: true });
})();
