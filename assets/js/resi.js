/* Bazaar dal 1926, pagina Resi e recesso: funzione di recesso online (art. 54-bis Codice del Consumo).
   Il cliente compila il modulo, si apre la sua posta con la dichiarazione di recesso gia' scritta
   per commerciale@ressrl.eu; nessun dato salvato sul sito. La conferma di ricevimento la manda il negozio. */
(function () {
  const EMAIL = "commerciale@ressrl.eu";
  const form = document.getElementById("re-form");
  const apri = document.getElementById("re-apri");
  if (!form || !apri) return;
  const $ = (id) => document.getElementById(id);
  const err = form.querySelector(".re-errore");
  const fatto = form.querySelector(".re-fatto");
  const val = (id) => ($(id).value || "").trim();
  const dataIt = (v) => (v ? v.split("-").reverse().join("/") : "non indicata");

  apri.addEventListener("click", () => { form.hidden = false; apri.hidden = true; $("re-nome").focus(); });
  if (location.hash === "#recedi-ora") { form.hidden = false; apri.hidden = true; }

  form.addEventListener("change", (e) => {
    if (e.target.name === "re-tipo") $("re-cambio-box").hidden = e.target.value !== "cambio";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    err.hidden = true;
    const mancanti = [];
    if (!val("re-nome")) mancanti.push("nome e cognome");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("re-email"))) mancanti.push("un'email valida");
    if (!val("re-ordine")) mancanti.push("il numero d'ordine");
    if (!val("re-articoli")) mancanti.push("gli articoli da restituire");
    if (mancanti.length) { err.textContent = "Manca: " + mancanti.join(", ") + "."; err.hidden = false; return; }

    const ora = new Date();
    const p2 = (n) => String(n).padStart(2, "0");
    const pratica = "REC-" + ora.getFullYear() + p2(ora.getMonth() + 1) + p2(ora.getDate()) + "-" + p2(ora.getHours()) + p2(ora.getMinutes()) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    const tipo = form.querySelector('input[name="re-tipo"]:checked').value;
    const righe = [
      "Spett.le RES S.r.l. (Bazaar dal 1926), Piazza della Chiesa 43/44, 37021 Bosco Chiesanuova (VR)",
      "",
      "Con la presente notifico il recesso dal mio contratto di vendita dei seguenti beni:",
      val("re-articoli"),
      "",
      "Numero d'ordine: " + val("re-ordine"),
      "Ordinato il: " + dataIt(val("re-data-ord")) + " / ricevuto il: " + dataIt(val("re-data-ric")),
      "Nome del consumatore: " + val("re-nome"),
      "Indirizzo del consumatore: " + (val("re-ind") || "non indicato"),
      "Email: " + val("re-email") + (val("re-tel") ? " - Telefono: " + val("re-tel") : ""),
      "",
      "Preferenza: " + (tipo === "cambio" ? "cambio taglia/colore" + (val("re-cambio") ? " (" + val("re-cambio") + ")" : "") : "rimborso con lo stesso mezzo di pagamento"),
      val("re-motivo") ? "Motivo (facoltativo): " + val("re-motivo") : "",
      "",
      "Riferimento pratica: " + pratica,
      "Data: " + ora.toLocaleString("it-IT"),
    ].filter((r, i, a) => !(r === "" && a[i - 1] === ""));
    const oggetto = "Recesso dal contratto - ordine " + val("re-ordine") + " - " + pratica;
    const testo = righe.join("\n");
    location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(oggetto) + "&body=" + encodeURIComponent(testo);

    fatto.hidden = false;
    fatto.textContent = "";
    const p = document.createElement("p");
    p.textContent = "Abbiamo preparato la tua richiesta (pratica " + pratica + "). Se il programma di posta non si è aperto, copia il testo qui sotto e mandalo a " + EMAIL + ". Entro un giorno lavorativo ti confermiamo il ricevimento per email.";
    const ta = document.createElement("textarea");
    ta.readOnly = true; ta.rows = 10; ta.value = "Oggetto: " + oggetto + "\n\n" + testo;
    ta.style.cssText = "width:100%;margin-top:8px;font-family:monospace;font-size:.85rem";
    fatto.append(p, ta);
  });
})();
