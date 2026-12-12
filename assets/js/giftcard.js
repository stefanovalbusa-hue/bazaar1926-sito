/* Bazaar dal 1926, pagina Gift card: un solo percorso sul sito, il pagamento con carta su Nexi.
   Il cliente sceglie l'importo, paga sulla pagina sicura di Nexi e vede la conferma su esito.html;
   la Gift card gli arriva per email. Chi preferisce i contanti la compra alla cassa del negozio. */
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
  const TEL = "045 7050167";
  const FUORI_SERVIZIO = "Il pagamento online in questo momento non è disponibile. Puoi comprare la Gift card in negozio (aperti tutti i giorni, 9:30-12:30 e 16:00-19:00) oppure chiamarci allo " + TEL + ".";
  const P = (typeof SHOP !== "undefined" && SHOP.pagamenti) || {};
  const urlPag = () => (P.attivi && /^https:\/\//.test(P.url || "") ? P.url.replace(/\/$/, "") : "");
  async function controllaOnline() {
    let ok = false;
    if (urlPag()) {
      try { const r = await fetch(urlPag() + "/stato", { cache: "no-store" }); ok = r.ok && (await r.json()).attivi === true; }
      catch { ok = false; }
    }
    if (ok) return;
    form.querySelector(".gc-pag").textContent = FUORI_SERVIZIO;
    const btn = form.querySelector(".gc-invia"); btn.disabled = true; btn.textContent = "Pagamento online non disponibile";
    form.querySelector(".gc-nota-invio")?.remove();
  }
  async function pagaConCarta(d) {
    const b = form.querySelector(".gc-invia"); b.disabled = true; b.textContent = "Un attimo...";
    try {
      if (!urlPag()) throw new Error("servizio non configurato");
      const r = await fetch(urlPag() + "/giftcard/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ importo: d.imp, nome: d.nome, mail: d.mail, tel: d.tel, per: d.per, a: d.a, maildest: d.maildest, msg: d.msg, privacy: d.ok }) });
      const j = await r.json();
      if (!r.ok || !j.action || !j.campi) throw new Error(j.errore || "Pagamento non disponibile");
      const f = document.createElement("form"); f.method = "POST"; f.action = j.action;
      Object.entries(j.campi).forEach(([k, v]) => { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; f.appendChild(i); });
      document.body.appendChild(f); f.submit();
    } catch (e) {
      err.hidden = false; err.textContent = "Non siamo riusciti ad aprire la pagina di pagamento (" + e.message + "). Riprova tra qualche minuto, oppure chiamaci allo " + TEL + " o passa in negozio.";
      b.disabled = false; b.textContent = "Paga con carta";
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
    const dove = "pagando entro il 24/12";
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
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = dati(), e1 = controlla(d);
    togliErrori();
    err.hidden = !e1; err.textContent = e1 ? e1.m + " Il campo da correggere è evidenziato in rosso." : "";
    if (e1) { segnaErrore(e1); return; }
    pagaConCarta(d);
  });
  aggiorna();
  controllaOnline();
})();
