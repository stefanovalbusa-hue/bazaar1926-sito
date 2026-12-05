/* Bazaar dal 1926, pagina Tessera cliente: registrazione via email (nessun dato salvato sul sito).
   Il cliente scrive i suoi dati, si apre la sua posta con la registrazione pronta per commerciale@ressrl.eu.
   In negozio la registrazione si incolla in Bazaar (Clienti > Registrazione dal sito), che crea il cliente con la tessera
   e prepara il messaggio WhatsApp con la tessera. Il blocco tra le righe "---" deve restare in questo formato. */
(function () {
  const form = document.getElementById("rg-form");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const err = form.querySelector(".gc-errore");
  const ETA_MIN = 14;
  const pulisci = (s, n) => String(s || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
  const mailOk = (m) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);
  /* cellulare: italiano (3xx, 9-10 cifre) o internazionale con + / 00 */
  function cellOk(c) {
    const s = c.trim(), n = s.replace(/\D/g, "");
    if (/^(\+|00)/.test(s)) return n.length >= 10 && n.length <= 15;
    return /^3\d{8,9}$/.test(n);
  }
  function eta(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); if (!m) return null;
    const oggi = new Date(), d = new Date(+m[1], +m[2] - 1, +m[3]);
    let e = oggi.getFullYear() - d.getFullYear();
    if (oggi.getMonth() < d.getMonth() || (oggi.getMonth() === d.getMonth() && oggi.getDate() < d.getDate())) e--;
    return e;
  }
  const dataIt = (iso) => iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : "";
  function dati() {
    return {
      nome: pulisci($("rg-nome").value, 40), cognome: pulisci($("rg-cognome").value, 40),
      cell: pulisci($("rg-cell").value, 20), mail: pulisci($("rg-mail").value, 120).toLowerCase(),
      nascita: $("rg-nascita").value || "", comune: pulisci($("rg-comune").value, 60),
      gift: String($("rg-gift").value || "").toUpperCase().replace(/[\s-]/g, "").slice(0, 16),
      wa: $("rg-wa").checked, ok: $("rg-ok").checked,
    };
  }
  function controlla(d) {
    if (d.nome.length < 2) return "Scrivi il tuo nome.";
    if (d.cognome.length < 2) return "Scrivi il tuo cognome.";
    if (!cellOk(d.cell)) return "Controlla il cellulare: serve per mandarti la tessera su WhatsApp.";
    if (d.mail && !mailOk(d.mail)) return "Controlla l'indirizzo email, oppure lascialo vuoto.";
    if (d.nascita) { const e = eta(d.nascita); if (e === null || e > 120) return "Controlla la data di nascita."; if (e < ETA_MIN) return "Per registrarti devi avere almeno 14 anni: chiedi a un genitore di passare in negozio."; }
    if (d.gift && !/^GC\d{10}$/.test(d.gift)) return "Il codice della gift card è fatto così: GC e 10 cifre (lo trovi sotto il codice a barre). Controllalo, oppure lascialo vuoto.";
    if (!d.ok) return "Spunta la casella dell'informativa privacy.";
    return "";
  }
  function testo(d) {
    return [
      "Buongiorno, vorrei registrarmi come cliente di Bazaar dal 1926 e ricevere la tessera su WhatsApp.",
      "",
      "--- REGISTRAZIONE CLIENTE ---",
      "Cognome: " + d.cognome,
      "Nome: " + d.nome,
      "Cellulare: " + d.cell,
      "Email: " + (d.mail || "-"),
      "Data di nascita: " + (dataIt(d.nascita) || "-"),
      "Comune: " + (d.comune || "-"),
      "Gift card da usare come tessera: " + (d.gift || "-"),
      "Consenso WhatsApp (auguri, novita, promozioni): " + (d.wa ? "SI" : "NO"),
      "Informativa privacy letta e almeno 14 anni: SI",
      "--- FINE ---",
      "",
      "(Registrazione dal sito bazaar1926.com/registrati.html)",
    ].join("\n");
  }
  $("rg-nome").addEventListener("input", () => {
    const c = document.querySelector(".rg-card-nome"); if (c) c.textContent = pulisci($("rg-nome").value, 20) || "Il tuo nome";
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = dati(), msg = controlla(d);
    err.hidden = !msg; err.textContent = msg;
    if (msg) return;
    const oggetto = "Registrazione cliente - " + d.cognome + " " + d.nome;
    const corpo = testo(d);
    const href = "mailto:" + SHOP.email + "?subject=" + encodeURIComponent(oggetto) + "&body=" + encodeURIComponent(corpo);
    $("rg-testo").value = "A: " + SHOP.email + "\nOggetto: " + oggetto + "\n\n" + corpo;
    $("rg-mailto-link").href = href;
    form.hidden = true; $("rg-fatto").hidden = false;
    $("rg-fatto").scrollIntoView({ behavior: "smooth", block: "start" });
    window.location.href = href;
  });
  $("rg-rifai").addEventListener("click", () => { $("rg-fatto").hidden = true; form.hidden = false; });
  $("rg-copia").addEventListener("click", async () => {
    const t = $("rg-testo");
    try { await navigator.clipboard.writeText(t.value); toast("Testo copiato"); }
    catch { t.select(); toast("Testo selezionato: copialo con Ctrl+C"); }
  });
})();
