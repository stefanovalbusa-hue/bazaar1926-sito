/* Bazaar dal 1926, pagina Gift card: richiesta via email (nessun dato salvato sul sito).
   Il cliente sceglie l'importo, si apre la sua posta con la richiesta pronta per commerciale@ressrl.eu;
   il cliente paga in negozio (contanti o carta; pagamento online coming soon) e riceve la gift card per email. */
(function () {
  const IMPORTI = [25, 50, 75, 100, 150, 200];
  const MIN = 10, MAX = 1000;
  const form = document.getElementById("gc-form");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const box = form.querySelector(".gc-importi");
  const err = form.querySelector(".gc-errore");
  const riep = form.querySelector(".gc-riepilogo");
  const cardImp = document.querySelector(".gc-card-imp");
  const bonusBox = form.querySelector(".gc-bonus");
  const PROMO = { fine: 0, valori: {} }; // Promo di Natale tolta il 29/11/2026 (decisione della direzione): la Gift card vale quanto si paga
  const promoAttiva = () => Date.now() < PROMO.fine;
  const valoreBonus = (v) => (promoAttiva() && PROMO.valori[v]) || 0;
  let scelto = 50;
  let online = false; // diventa true solo se il servizio pagamenti risponde "attivi"
  const pagBox = form.querySelector(".gc-modo");
  async function controllaOnline() {
    const P = (typeof SHOP !== "undefined" && SHOP.pagamenti) || {};
    if (!P.attivi || !/^https:\/\//.test(P.url || "")) return;
    try {
      const r = await fetch(P.url.replace(/\/$/, "") + "/stato", { cache: "no-store" });
      online = r.ok && (await r.json()).attivi === true;
    } catch { online = false; }
    if (!online || !pagBox) return;
    pagBox.hidden = false;
    form.querySelector(".gc-presto")?.remove();
    form.querySelector(".gc-pag").textContent = "Puoi pagare subito con la carta, sulla pagina sicura di Nexi, oppure in negozio, in contanti o con carta.";
    aggiornaTasto(); aggiorna();
  }
  const modo = () => (online && form.querySelector('input[name="gc-modo"]:checked')?.value) || "negozio";
  function aggiornaTasto() {
    const b = form.querySelector(".gc-invia"), nota = form.querySelector(".gc-nota-invio");
    if (modo() === "carta") { b.textContent = "Paga ora con carta"; if (nota) nota.textContent = "Ti portiamo sulla pagina di pagamento di Nexi: i dati della carta li vede solo Nexi. Dopo il pagamento ti mandiamo la Gift card per email entro un giorno."; }
    else { b.textContent = "Invia la richiesta"; if (nota) nota.textContent = "Il tasto apre il tuo programma di posta con la richiesta già scritta: ti basta premere Invia. Ti rispondiamo entro un giorno, poi passi in negozio a pagare (siamo aperti tutti i giorni, festivi compresi, 9:30-12:30 e 16:00-19:00)."; }
  }
  form.addEventListener("change", (e) => { if (e.target.name === "gc-modo") { aggiornaTasto(); aggiorna(); } });
  async function pagaConCarta(d) {
    const b = form.querySelector(".gc-invia"); b.disabled = true; b.textContent = "Un attimo...";
    try {
      const r = await fetch(SHOP.pagamenti.url.replace(/\/$/, "") + "/giftcard/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ importo: d.imp, nome: d.nome, mail: d.mail, tel: d.tel, per: d.per, a: d.a, maildest: d.maildest, msg: d.msg, privacy: d.ok }) });
      const j = await r.json();
      if (!r.ok || !j.action || !j.campi) throw new Error(j.errore || "Pagamento non disponibile");
      const f = document.createElement("form"); f.method = "POST"; f.action = j.action;
      Object.entries(j.campi).forEach(([k, v]) => { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; f.appendChild(i); });
      document.body.appendChild(f); f.submit();
    } catch (e) {
      err.hidden = false; err.textContent = "Il pagamento online non è disponibile in questo momento (" + e.message + "). Puoi inviare la richiesta e pagare in negozio.";
      b.disabled = false; aggiornaTasto();
    }
  }

  box.innerHTML = IMPORTI.map((v) => `<button type="button" role="radio" class="gc-imp-btn" data-v="${v}" aria-checked="${v === scelto}">${euro(v)}</button>`).join("");

  const pulisci = (s, n) => String(s || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
  const mailOk = (m) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);

  function importo() {
    const libero = String($("gc-imp").value || "").replace(",", ".").trim();
    if (libero !== "") return Math.round(Number(libero) * 100) / 100;
    return scelto;
  }
  function aggiorna() {
    const v = importo();
    box.querySelectorAll(".gc-imp-btn").forEach((b) => b.setAttribute("aria-checked", String($("gc-imp").value === "" && +b.dataset.v === scelto)));
    const ok = Number.isFinite(v) && v >= MIN && v <= MAX;
    const vb = ok ? valoreBonus(v) : 0;
    if (cardImp) cardImp.textContent = ok ? euro(vb || v) : "—";
    riep.textContent = ok ? (vb ? "Paghi " + euro(v) + ", la Gift card vale " + euro(vb) : "Gift card da " + euro(v)) : "";
    bonusBox.hidden = !(promoAttiva() && ok);
    if (!promoAttiva()) { bonusBox.textContent = ""; return; } // nessuna promo attiva: niente testo, nemmeno nascosto
    const dove = modo() === "carta" ? "pagando entro il 24/12" : "pagamento in negozio entro il 24/12";
    bonusBox.textContent = vb ? "🎁 Promo di Natale: con " + euro(v) + " la tua Gift card vale " + euro(vb) + " (" + dove + ")."
      : "🎁 Promo di Natale: scegli 50 € (vale 60 €) o 100 € (vale 120 €) e ricevi il 20% in più, " + dove + ".";
  }
  box.addEventListener("click", (e) => {
    const b = e.target.closest(".gc-imp-btn"); if (!b) return;
    scelto = +b.dataset.v; $("gc-imp").value = ""; aggiorna();
  });
  $("gc-imp").addEventListener("input", aggiorna);
  form.querySelectorAll('input[name="gc-a"]').forEach((r) => r.addEventListener("change", () => {
    $("gc-maildest-box").hidden = form.querySelector('input[name="gc-a"]:checked').value !== "lui";
  }));

  function dati() {
    const a = form.querySelector('input[name="gc-a"]:checked').value;
    return {
      imp: importo(), nome: pulisci($("gc-nome").value, 80), mail: pulisci($("gc-mail").value, 120).toLowerCase(),
      tel: pulisci($("gc-tel").value, 30), per: pulisci($("gc-per").value, 80), a,
      maildest: pulisci($("gc-maildest").value, 120).toLowerCase(), msg: pulisci($("gc-msg").value, 200), ok: $("gc-ok").checked,
    };
  }
  function controlla(d) {
    if (!Number.isFinite(d.imp) || d.imp < MIN || d.imp > MAX) return { id: "gc-imp", m: "Scegli un importo da 10 € a 1.000 €." };
    if (d.nome.length < 3) return { id: "gc-nome", m: "Scrivi nome e cognome." };
    if (!mailOk(d.mail)) return { id: "gc-mail", m: d.mail ? "L'indirizzo email non è completo: deve essere come nome@esempio.it" : "Scrivi il tuo indirizzo email." };
    if (d.a === "lui" && !mailOk(d.maildest)) return { id: "gc-maildest", m: d.maildest ? "L'email di chi riceve il regalo non è completa: deve essere come nome@esempio.it" : "Scrivi l'email di chi riceve il regalo." };
    if (!d.ok) return { id: "gc-ok", m: "Spunta la casella dell'informativa privacy." };
    return null;
  }
  // l'errore si vede accanto al campo sbagliato: bordo rosso, messaggio sotto, pagina portata li' e cursore nel campo
  function togliErrori() {
    form.querySelectorAll(".gc-campo-err").forEach((x) => x.remove());
    form.querySelectorAll('[aria-invalid="true"]').forEach((x) => { x.removeAttribute("aria-invalid"); x.style.borderColor = ""; x.style.boxShadow = ""; x.style.outline = ""; });
  }
  function segnaErrore(e) {
    togliErrori();
    const el = $(e.id); if (!el) return;
    el.setAttribute("aria-invalid", "true");
    if (el.type === "checkbox") el.style.outline = "3px solid #B23A3A"; else { el.style.borderColor = "#B23A3A"; el.style.boxShadow = "0 0 0 3px rgba(178,58,58,.25)"; }
    const p = document.createElement("div"); p.className = "gc-campo-err"; p.id = e.id + "-err"; p.setAttribute("role", "alert");
    p.style.cssText = "color:#B23A3A;font-weight:600;font-size:.9rem;margin-top:4px";
    p.textContent = e.m; el.setAttribute("aria-describedby", p.id);
    const dopo = el.closest("label") || el; dopo.insertAdjacentElement("afterend", p);
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => { try { el.focus({ preventScroll: true }); } catch { el.focus(); } }, 350);
  }
  form.addEventListener("input", (ev) => { if (ev.target.getAttribute && ev.target.getAttribute("aria-invalid") === "true") { togliErrori(); err.hidden = true; } });
  form.addEventListener("change", (ev) => { if (ev.target.getAttribute && ev.target.getAttribute("aria-invalid") === "true") { togliErrori(); err.hidden = true; } });
  function testo(d) {
    const righe = [
      "Buongiorno, vorrei acquistare una Gift card di Bazaar dal 1926.",
      "",
      "Importo: " + euro(d.imp) + (valoreBonus(d.imp) ? " (Promo di Natale: la Gift card vale " + euro(valoreBonus(d.imp)) + ")" : ""),
      "Nome e cognome: " + d.nome,
      "Email: " + d.mail,
    ];
    if (d.tel) righe.push("Telefono: " + d.tel);
    if (d.per) righe.push("Per chi è: " + d.per);
    righe.push("Mandare la Gift card a: " + (d.a === "lui" ? d.maildest + " (chi riceve il regalo)" : d.mail + " (a me)"));
    if (d.msg) righe.push("Messaggio sulla Gift card: " + d.msg);
    righe.push("", "Passerò in negozio a pagare (contanti o carta). Grazie!", "", "(Richiesta dal sito bazaar1926.com/gift-card.html)");
    return righe.join("\n");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = dati(), e1 = controlla(d);
    togliErrori();
    err.hidden = !e1; err.textContent = e1 ? e1.m + " Il campo da correggere è evidenziato in rosso." : "";
    if (e1) { segnaErrore(e1); return; }
    if (modo() === "carta") { pagaConCarta(d); return; }
    const oggetto = "Richiesta Gift card " + euro(d.imp) + " - " + d.nome;
    const corpo = testo(d);
    const href = "mailto:" + SHOP.email + "?subject=" + encodeURIComponent(oggetto) + "&body=" + encodeURIComponent(corpo);
    $("gc-testo").value = "A: " + SHOP.email + "\nOggetto: " + oggetto + "\n\n" + corpo;
    $("gc-mailto-link").href = href;
    form.hidden = true; $("gc-fatto").hidden = false;
    $("gc-fatto").scrollIntoView({ behavior: "smooth", block: "start" });
    window.location.href = href;
  });
  $("gc-rifai").addEventListener("click", () => { $("gc-fatto").hidden = true; form.hidden = false; });
  $("gc-copia").addEventListener("click", async () => {
    const t = $("gc-testo");
    try { await navigator.clipboard.writeText(t.value); toast("Testo copiato"); }
    catch { t.select(); toast("Testo selezionato: copialo con Ctrl+C"); }
  });
  aggiorna();
  controllaOnline();
})();
