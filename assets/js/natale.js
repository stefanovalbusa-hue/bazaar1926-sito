/* Chiusura di Natale 2026: pop-up d'invito e nota negli orari.
   Tutto compare e sparisce da solo in base all'ora italiana (+01:00). Dopo il 26/12/2026 il file si può togliere.
   Non salva nulla sul dispositivo: il pop-up si apre solo quando si arriva sul sito, non passando da una pagina all'altra. */
(() => {
  const CHIUSURA_VIGILIA = Date.parse("2026-12-24T19:00:00+01:00");
  const NATALE = Date.parse("2026-12-25T00:00:00+01:00");
  const RIAPERTURA = Date.parse("2026-12-26T00:00:00+01:00");
  const GIORNO = 24 * 60 * 60 * 1000;
  const RITARDO_APERTURA = 900;
  const PAGINE = ["home", "shop", "storia", "marche", "contatti"]; // mai durante carrello, pagamento o moduli
  const MAPPA = "https://www.google.com/maps/search/?api=1&query=Piazza+della+Chiesa+43%2F44+Bosco+Chiesanuova";

  function contoAllaRovescia(adesso) {
    const giorni = Math.ceil((NATALE - adesso) / GIORNO);
    if (giorni === 1) return "Oggi è la vigilia";
    if (giorni === 2) return "Dopodomani è Natale";
    return `Mancano ${giorni} giorni a Natale`;
  }

  function testiPrimaDiNatale(adesso) {
    const vigilia = NATALE - adesso <= GIORNO;
    return {
      sopra: contoAllaRovescia(adesso),
      titolo: "Il Natale dei nostri 100 anni",
      testo: "Il regalo giusto ti aspetta in negozio: un piumino per la neve, un maglione morbido, un berretto caldo. Passa a trovarci, lo scegliamo insieme.",
      aperto: vigilia ? "Oggi siamo aperti" : "Aperti fino a giovedì 24 dicembre",
      orario: "9:30-12:30 e 16:00-19:00",
      chiuso: `${vigilia ? "Domani, venerdì 25 dicembre," : "Venerdì 25 dicembre"} siamo chiusi. Riapriamo sabato 26 alle 9:30.`,
      tasti: `<a class="btn" href="${MAPPA}" target="_blank" rel="noopener noreferrer">Vieni a trovarci</a>
        <a class="btn ghost" href="gift-card.html">Regala una gift card</a>`,
    };
  }

  function testiNegozioChiuso(adesso) {
    return {
      sopra: "Buon Natale",
      titolo: "Auguri da tutti noi di Bazaar",
      testo: "Grazie per aver festeggiato con noi i nostri 100 anni. Ci godiamo il Natale in famiglia e poi torniamo in negozio.",
      aperto: "Ti aspettiamo da sabato 26 dicembre",
      orario: "9:30-12:30 e 16:00-19:00",
      chiuso: `${adesso < NATALE ? "Domani, venerdì 25 dicembre," : "Oggi, 25 dicembre,"} il negozio è chiuso.`,
      tasti: `<a class="btn" href="shop.html">Guarda lo shop</a>
        <a class="btn ghost" href="gift-card.html">Regala una gift card</a>`,
    };
  }

  function creaPopup(t) {
    const d = document.createElement("dialog");
    d.className = "natale";
    d.setAttribute("aria-labelledby", "natale-titolo");
    d.innerHTML = `
      <button type="button" class="natale-x" aria-label="Chiudi">×</button>
      <img class="natale-foto" src="assets/img/negozio-natale-cmp.jpg" alt="Il reparto montagna di Bazaar addobbato per Natale" width="512" height="382">
      <div class="natale-corpo">
        <p class="natale-sopra">${t.sopra}</p>
        <h2 id="natale-titolo" tabindex="-1" autofocus>${t.titolo}</h2>
        <p>${t.testo}</p>
        <div class="natale-orari"><b>${t.aperto}</b><span>${t.orario}</span><span class="natale-chiuso">${t.chiuso}</span></div>
        <div class="natale-tasti">${t.tasti}</div>
        <p class="natale-dove">Piazza della Chiesa 43/44, Bosco Chiesanuova</p>
      </div>`;
    d.querySelector(".natale-x").addEventListener("click", () => d.close());
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); // clic fuori dal riquadro
    d.addEventListener("close", () => d.remove());
    window.addEventListener("pagehide", () => d.remove(), { once: true }); // tornando indietro non deve riapparire
    return d;
  }

  function arrivaDaFuori() {
    const nav = performance.getEntriesByType("navigation")[0];
    if (nav && nav.type !== "navigate") return false; // ricarica o tasto indietro
    return !document.referrer.startsWith(location.origin + "/");
  }

  async function apriPopup() {
    if (!PAGINE.includes(document.body.dataset.page) || !arrivaDaFuori()) return;
    if (typeof HTMLDialogElement !== "function") return;
    const stato = await getSiteStatus();
    if (!stato.online || stato.editor) return;
    setTimeout(() => {
      const adesso = Date.now();
      if (adesso >= RIAPERTURA) return;
      const d = creaPopup(adesso < CHIUSURA_VIGILIA ? testiPrimaDiNatale(adesso) : testiNegozioChiuso(adesso));
      document.body.appendChild(d);
      d.showModal();
    }, RITARDO_APERTURA);
  }

  function notaOrari() {
    document.querySelectorAll("[data-orari]").forEach((e) => {
      const nota = document.createElement("strong");
      nota.className = "natale-nota";
      nota.textContent = "Chiuso venerdì 25 dicembre, Natale";
      e.appendChild(nota);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (Date.now() >= RIAPERTURA) return;
    notaOrari();
    apriPopup();
  });
})();
