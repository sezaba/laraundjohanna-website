(() => {
  'use strict';

  const bookingUrl = 'https://cal.com/laraundjohanna/erstgespraech';
  let dialog;
  let opener;
  let previousOverflow;
  let loadingTimer;
  let pendingUrl;

  function createDialog() {
    dialog = document.createElement('dialog');
    dialog.className = 'booking-dialog';
    dialog.setAttribute('aria-labelledby', 'booking-title');
    dialog.innerHTML = `
      <header class="booking-dialog__header">
        <h2 id="booking-title">Erstgespräch vereinbaren</h2>
        <button class="booking-dialog__close" type="button" aria-label="Terminfenster schließen" autofocus>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
      </header>
      <div class="booking-dialog__content">
        <p class="booking-dialog__status" role="status">Verfügbare Termine werden geladen …</p>
        <section class="booking-dialog__wahl" aria-labelledby="booking-wahl-titel" hidden>
          <div class="booking-dialog__faecher" aria-hidden="true">
            <span><img src="/assets/img/schnelltest/06.png" alt="" loading="lazy"></span>
            <span><img src="/assets/img/schnelltest/05.png" alt="" loading="lazy"></span>
            <span><img src="/assets/img/schnelltest/02.png" alt="" loading="lazy"></span>
          </div>
          <p class="booking-dialog__eyebrow">Freiwillig · etwa drei Minuten</p>
          <h3 id="booking-wahl-titel">Hey! Lust vorher einen kurzen Selbsttest zu machen?</h3>
          <p>Zwölf kurze Fragen zu deinem Unternehmen, deinem Marketing und deinen Wünschen. So bekommen wir einen ersten Eindruck und können uns gut auf das Gespräch vorbereiten. Du kannst den Test auch einfach überspringen.</p>
          <div class="booking-dialog__knoepfe">
            <a class="booking-dialog__knopf booking-dialog__knopf--voll" href="/schnelltest?buchung=1">Selbsttest starten</a>
            <button class="booking-dialog__knopf" type="button" data-booking-weiter>Ohne Selbsttest zur Buchung</button>
          </div>
        </section>
      </div>
      <footer class="booking-dialog__footer">
        <span>Buchung über Cal.com · <a href="datenschutz.html#terminbuchung" target="_blank" rel="noopener">Datenschutz</a></span>
        <a data-booking-external href="${bookingUrl}" target="_blank" rel="noopener noreferrer">Buchung in neuem Tab öffnen</a>
      </footer>`;
    document.body.append(dialog);
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.querySelector('[data-booking-weiter]').addEventListener('click', () => {
      dialog.querySelector('.booking-dialog__wahl').hidden = true;
      if (pendingUrl) loadFrame(pendingUrl);
    });
    dialog.addEventListener('close', () => {
      clearTimeout(loadingTimer);
      pendingUrl = null;
      dialog.querySelector('.booking-dialog__wahl').hidden = true;
      dialog.querySelector('iframe')?.remove();
      document.documentElement.style.overflow = previousOverflow;
      if (opener?.isConnected) opener.focus();
    });
  }

  function loadFrame(sourceUrl) {
    const status = dialog.querySelector('[role="status"]');
    status.textContent = 'Verfügbare Termine werden geladen …';
    status.hidden = false;
    const frame = document.createElement('iframe');
    frame.className = 'booking-dialog__frame booking-dialog__frame--loading';
    frame.title = 'Verfügbare Termine und Buchung des Erstgesprächs mit Lara und Johanna';
    frame.referrerPolicy = 'no-referrer';
    frame.addEventListener('load', () => {
      clearTimeout(loadingTimer);
      frame.classList.remove('booking-dialog__frame--loading');
      status.hidden = true;
    }, { once: true });
    frame.addEventListener('error', () => {
      clearTimeout(loadingTimer);
      status.textContent = 'Die Termine konnten nicht geladen werden. Bitte öffnet die Buchung über den Link unten in einem neuen Tab.';
    }, { once: true });
    // No Cal.com connection is made until the visitor opens the booking window.
    const frameUrl = new URL(sourceUrl.href);
    frameUrl.searchParams.set('embed', 'true');
    frameUrl.searchParams.set('theme', 'light');
    frameUrl.searchParams.set('layout', 'month_view');
    frame.src = frameUrl.href;
    dialog.querySelector('.booking-dialog__content').append(frame);
    loadingTimer = setTimeout(() => {
      status.textContent = 'Das Laden dauert länger. Ihr könnt die Buchung auch über den Link unten in einem neuen Tab öffnen.';
    }, 12000);
  }

  // composedPath supports the design export’s encapsulated components
  // as well as links in ordinary HTML.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const trigger = event.composedPath().find((node) =>
      node instanceof HTMLAnchorElement && node.hasAttribute('data-booking'));
    if (!trigger || !('showModal' in HTMLDialogElement.prototype)) return;
    event.preventDefault();
    if (!dialog) createDialog();
    if (dialog.open) return;

    // Use the page-specific link for both the iframe and its external fallback.
    // These tags describe our own page, never a visitor or their URL parameters.
    const sourceUrl = new URL(trigger.href);
    if (sourceUrl.origin !== 'https://cal.com' || sourceUrl.pathname !== '/laraundjohanna/erstgespraech') return;
    dialog.querySelector('[data-booking-external]').href = sourceUrl.href;
    opener = trigger;
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    // Optional zuerst das Self-Assessment anbieten. Nicht, wenn ein Ergebnis schon mitgeschickt wird
    // oder man gerade auf der Testseite ist.
    const offerAssessment = !sourceUrl.searchParams.has('notes') && !location.pathname.startsWith('/schnelltest');
    dialog.showModal();
    if (offerAssessment) {
      pendingUrl = sourceUrl;
      dialog.querySelector('[role="status"]').hidden = true;
      dialog.querySelector('.booking-dialog__wahl').hidden = false;
      dialog.querySelector('.booking-dialog__knopf--voll').focus();
    } else {
      loadFrame(sourceUrl);
    }
  });
})();
