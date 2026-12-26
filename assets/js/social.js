/* Post di Instagram e Facebook in home. I dati (data/social.json) e le foto stanno sul nostro sito:
   nessun contatto con Meta finché il visitatore non apre un post. Li aggiorna strumenti\online\social-sito sul NAS. */
(() => {
  const PER_VOLTA = 8;
  const griglia = document.getElementById("social-griglia");
  const altri = document.getElementById("social-altri");
  if (!griglia || !altri) return;

  const RETI = { instagram: ["Instagram", "https://www.instagram.com/"], facebook: ["Facebook", "https://www.facebook.com/"] };
  const linkValido = (rete, url) => typeof url === "string" && url.startsWith(RETI[rete][1]);
  const fotoValida = (f) => typeof f === "string" && /^assets\/img\/social\/[a-z0-9-]+\.jpg$/.test(f);

  function scheda(p) {
    const reti = Object.keys(RETI).filter((r) => p.link && linkValido(r, p.link[r]));
    if (!reti.length) return "";
    const giorno = new Date(p.data);
    const data = isNaN(giorno) ? "" : giorno.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
    const foto = fotoValida(p.foto);
    const apri = (r, dentro, attributi) => `<a href="${esc(p.link[r])}" target="_blank" rel="noopener noreferrer" ${attributi}>${dentro}</a>`;
    return `<article class="social-post">
      ${apri(reti[0], `<img src="${foto ? esc(p.foto) : "assets/img/logo-100-anni.png"}" alt="" loading="lazy">${p.video ? '<span class="social-video">▶ Video</span>' : ""}`,
        `class="social-foto${foto ? "" : " senza"}" aria-label="Apri il post del ${esc(data)} su ${RETI[reti[0]][0]}"`)}
      <div class="social-testo">
        <time datetime="${esc(p.data)}">${esc(data)}</time>
        ${p.testo ? `<p>${esc(p.testo)}</p>` : ""}
        <div class="social-link">${reti.map((r) => apri(r, RETI[r][0], "")).join("")}</div>
      </div></article>`;
  }

  async function carica() {
    const res = await fetch("data/social.json", { cache: "no-cache" });
    if (!res.ok) return;
    const { post = [] } = await res.json();
    const schede = post.map(scheda).filter(Boolean);
    let visti = 0;
    const mostra = () => {
      griglia.insertAdjacentHTML("beforeend", schede.slice(visti, visti + PER_VOLTA).join(""));
      visti += PER_VOLTA;
      altri.hidden = visti >= schede.length;
    };
    altri.addEventListener("click", mostra);
    mostra();
  }
  // Senza dati restano i due tasti verso i profili
  carica().catch((e) => console.warn("Post social non disponibili:", e));
})();
