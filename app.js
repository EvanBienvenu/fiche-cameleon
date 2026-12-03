let produits = [];
let produitActuel = null;
let niveau = "debutant";

fetch("produits.json")
  .then(reponse => reponse.json())
  .then(data => {
    produits = data;
    afficher(produits[0]);
  });

document.querySelectorAll("nav button").forEach(bouton => {
  bouton.addEventListener("click", () => {
    const p = produits.find(x => x.id === bouton.dataset.id);
    afficher(p);
  });
});

function afficher(p) {
  produitActuel = p;
  speechSynthesis.cancel();
  document.body.dataset.profil = p.profil;

  document.getElementById("fiche").innerHTML = `
    <section class="haut-fiche">
      <img src="${p.images[0]}" alt="${p.nom}">
      <div class="infos">
        <p class="marque">${p.marque}</p>
        <h1>${p.nom}</h1>
        <p>⭐ ${p.avis.notation} / 5 (${p.avis.count} avis)</p>
        <p class="prix">${p.prix} €</p>
        <p>${p.accroche}</p>
      </div>
    </section>
    ${blocMusee(p)}
    ${p.profil === "simple" ? blocSimple(p) : blocTechnique(p)}
    ${blocAccessoires(p)}
    ${blocDurable(p)}
    ${blocAvis(p)}
  `;
}

function blocSimple(p) {
  return `
    <h2>Quelle taille prendre ?</h2>
    <label for="pointure">Ta pointure :</label>
    <input id="pointure" type="number" min="30" max="50" oninput="conseillerPointure()">
    <p id="conseil-pointure" aria-live="polite"></p>

    <h2>Choisis ton lot</h2>
    <button onclick="choisirLot(1, ${p.prix})">1 lot (${p.lot} paires)</button>
    <button onclick="choisirLot(2, ${p.prix})">2 lots</button>
    <button onclick="choisirLot(3, ${p.prix})">3 lots</button>
    <p id="total" aria-live="polite"></p>

    ${niveau === "expert" ? ficheExpertSimple(p) : ficheDebutantSimple(p)}
  `;
}

function conseillerPointure() {
  const pointure = Number(document.getElementById("pointure").value);
  const conseil = document.getElementById("conseil-pointure");

  if (!pointure) {
    conseil.textContent = "";
    return;
  }

  const taille = produitActuel.tailles.find(t => {
    const [min, max] = t.taille.split("/").map(Number);
    return pointure >= min && pointure <= max;
  });

  conseil.textContent = taille
    ? `✅ Prends la taille ${taille.taille}`
    : "Pas de taille pour ta pointure dans ce modèle : demande conseil en magasin.";
}

function choisirLot(nombre, prix) {
  const total = (nombre * prix).toFixed(2);
  document.getElementById("total").textContent = `Total : ${total} €`;
}

function ficheDebutantSimple(p) {
  const points = p.benefices.map(b => `<li>✔️ ${b.texte}</li>`).join("");
  return `
    <h2>Pourquoi elles sont bien pour débuter</h2>
    <ul class="en-clair">${points}</ul>
  `;
}

function ficheExpertSimple(p) {
  return `
    <p><strong>Composition :</strong> ${p.composition}</p>
    <p><strong>Poids :</strong> ${p.poids}</p>
    ${ficheExpert(p, lignesTechniques(p))}
  `;
}

function blocTechnique(p) {
  return `
    <h2>Quelle taille de vélo ?</h2>
    <label for="hauteur">Ta taille (en cm) :</label>
    <input id="hauteur" type="number" min="140" max="210" oninput="conseillerTaille()">
    <p id="conseil" aria-live="polite"></p>

    ${niveau === "expert" ? ficheExpert(p, lignesTechniques(p)) : ficheDebutant(p)}
    <p>⚠️ ${p.restriction}</p>
  `;
}

function conseillerTaille() {
  const cm = Number(document.getElementById("hauteur").value);
  const conseil = document.getElementById("conseil");

  const grille = [
    { taille: "XS", max: 165 },
    { taille: "S",  max: 173 },
    { taille: "M",  max: 180 },
    { taille: "L",  max: 188 },
    { taille: "XL", max: 200 },
  ];

  if (!cm) {
    conseil.textContent = "";
    return;
  }

  if (cm < 154 || cm > 200) {
    conseil.textContent = "Ce vélo n'est pas prévu pour ta taille : demande conseil en magasin.";
    return;
  }

  const choix = grille.find(g => cm <= g.max);
  conseil.textContent = `✅ Taille conseillée : ${choix.taille}`;
}

const glossaire = [
  { mot: "sram apex",    clair: "⚙️ Un dérailleur de qualité : les vitesses passent de façon fluide et précise." },
  { mot: "12 vitesses",  clair: "⛰️ 12 vitesses : assez pour grimper les côtes sans te mettre dans le rouge." },
  { mot: "mono plateau", clair: "🎯 Un seul plateau devant : moins de réglages, moins de risque de déraillement." },
  { mot: "hydrauliques", clair: "🛑 Des freins puissants qui demandent peu d'effort, même sous la pluie." },
  { mot: "45mm",         clair: "🛞 Des pneus larges : plus de confort et d'adhérence sur les chemins." },
  { mot: "tubeless",     clair: "🔧 Pneus compatibles sans chambre à air : beaucoup moins de crevaisons." },
  { mot: "carbone",      clair: "🪶 Une fourche en carbone : elle absorbe les vibrations, tes bras te remercient." },
];

function ficheDebutant(p) {
  const texteProduit = (p.accroche + " " + p.benefices.map(b => b.texte).join(" ")).toLowerCase();

  const explications = glossaire
    .filter(g => texteProduit.includes(g.mot))
    .map(g => `<li>${g.clair}</li>`)
    .join("");

  return `
    <h2>Ce vélo, expliqué simplement</h2>
    <ul class="en-clair">${explications}</ul>
  `;
}

function lignesTechniques(p) {
  return p.benefices
    .map(b => `<tr><th>${b.titre}</th><td>${b.texte}</td></tr>`)
    .join("");
}

function ficheExpert(p, lignes) {
  const details = p.fonctionnalites
    .map(f => `<details><summary>${f.titre}</summary><p>${f.texte.replaceAll("\n", "<br>")}</p></details>`)
    .join("");

  return `
    <h2>Fiche technique</h2>
    <table>${lignes}</table>
    <h2>Détails complets</h2>
    ${details}
  `;
}

document.getElementById("niveau").addEventListener("change", (e) => {
  niveau = e.target.value;
  afficher(produitActuel);
});

const musee = {
  gravel: [
    { annee: "2006",  reel: true,  titre: "Le pneu sans chambre à air arrive sur la route", texte: "Hutchinson, la marque des pneus de ce vélo, lance avec Shimano les premiers pneus route tubeless." },
    { annee: "2013",  reel: true,  titre: "Le frein à disque hydraulique sur route", texte: "Les premiers freins à disque hydrauliques pour vélos de route arrivent : on freine fort, même sous la pluie." },
    { annee: "~2015", reel: true,  titre: "Naissance du gravel", texte: "Le gravel devient une vraie catégorie : un vélo de route capable de quitter le bitume." },
    { annee: "2016",  reel: true,  titre: "12 vitesses, un seul plateau", texte: "SRAM lance une transmission 1x12 : plus simple, et assez de vitesses pour tout grimper." },
    { annee: "2034",  reel: false, titre: "Le pneu qui se répare seul", texte: "Une crevaison ? Le pneu se referme en roulant. Le kit de réparation entre au musée." },
    { annee: "2046",  reel: false, titre: "Le vélo 100 % circulaire", texte: "Cadre en aluminium entièrement recyclé, chaque pièce réparable en atelier en 10 minutes." },
  ],
  chaussettes: [
    { annee: "2006",  reel: true,  titre: "Le coton domine encore", texte: "La plupart des chaussettes de sport sont surtout en coton : confortables, mais elles gardent l'humidité." },
    { annee: "2010s", reel: true,  titre: "Les fibres techniques", texte: "Polyester et polyamide se généralisent : ils sèchent plus vite. Ta chaussette en contient 20 %." },
    { annee: "2031",  reel: false, titre: "Le fil infini", texte: "Une chaussette usée est défibrée puis retricotée en chaussette neuve, sans perte." },
    { annee: "2046",  reel: false, titre: "La chaussette thermique", texte: "Elle réchauffe en hiver et rafraîchit en été en s'adaptant à la température du pied." },
  ],
};

function blocMusee(p) {
  const salles = musee[p.nature] || [];
  const cartes = salles.map((s, i) => `
    <li class="expo ${s.reel ? "" : "futur flou"}" id="expo-${i}">
      <span class="annee">${s.annee}</span>
      <strong>${s.titre}</strong>
      <p>${s.texte}</p>
      <small>${s.reel ? "✅ Fait réel" : "🔮 Souvenir du futur"}</small>
      ${s.reel ? "" : `<button class="raviver" onclick="raviver(${i})">Raviver le souvenir</button>`}
    </li>
  `).join("");

  return `
    <h2>🏛️ Salle d'exposition : de 2006 à 2046</h2>
    <p>Revenu de 2046, tes souvenirs du futur s'effacent… Clique pour les raviver.</p>
    <ol class="frise">${cartes}</ol>
  `;
}

function raviver(i) {
  const carte = document.getElementById("expo-" + i);
  carte.classList.remove("flou");
  carte.querySelector("button").remove();
}

const accessoires = {
  chaussettes: [
    { emoji: "🎾", nom: "Balles de tennis", raison: "Pour tes premiers échanges" },
    { emoji: "👟", nom: "Chaussures de tennis", raison: "Tes chaussettes + le bon amorti" },
    { emoji: "🧽", nom: "Poignets éponge", raison: "Garde les mains sèches" },
  ],
  gravel: [
    { emoji: "⛑️", nom: "Casque vélo", raison: "Indispensable sur les chemins" },
    { emoji: "🔧", nom: "Kit réparation tubeless", raison: "Tes pneus sont tubeless ready" },
    { emoji: "💧", nom: "Bidon + porte-bidon", raison: "Pour les longues sorties" },
  ],
};

function blocAccessoires(p) {
  const liste = accessoires[p.nature] || [];
  const cartes = liste
    .map(a => `<li class="carte">${a.emoji} <strong>${a.nom}</strong><br><small>${a.raison}</small></li>`)
    .join("");
  return `
    <h2>Pour aller avec</h2>
    <ul class="accessoires">${cartes}</ul>
  `;
}

function blocDurable(p) {
  const lignesGarantie = p.garantie.split("\n");
  const garantie = lignesGarantie[1] || `Garantie ${lignesGarantie[0]} an`;

  let contenu = `<li>🛡️ ${garantie}</li>`;
  contenu += `<li>🧼 ${p.entretien.replaceAll("\n", " ")}</li>`;

  if (p.co2kg) {
    contenu += `<li>🌍 Impact climat : ${p.co2kg} kg CO₂e</li>`;
  }

  if (p.profil === "technique") {
    contenu += `<li>🔧 Révision et réparations possibles en atelier Decathlon</li>`;
    contenu += `<li>📄 <a href="${p.notice}" target="_blank">Mode d'emploi (PDF)</a></li>`;
    contenu += `<li>♻️ Plus tard, pense à la revente d'occasion pour lui donner une seconde vie</li>`;
  } else {
    contenu += `<li>♻️ Une fois usées, dépose-les dans un point de collecte textile</li>`;
  }

  return `
    <h2>Durabilité & seconde vie</h2>
    <ul class="durable">${contenu}</ul>
  `;
}

const avisDemo = {
  chaussettes: [
    { note: 5, niveau: "debutant", texte: "Parfaites pour débuter le tennis, confortables dès le premier match." },
    { note: 4, niveau: "expert",   texte: "Bon renfort bouclette au talon, mais un peu chaudes pour les longs matchs l'été." },
    { note: 5, niveau: "debutant", texte: "Prix imbattable pour un lot de 3 paires." },
    { note: 3, niveau: "expert",   texte: "Le coton garde l'humidité au-delà de 2 h de jeu." },
  ],
  gravel: [
    { note: 5, niveau: "debutant", texte: "Mon premier gravel : rassurant sur les chemins et les freins sont top." },
    { note: 4, niveau: "expert",   texte: "Apex 1x12 bien étagé, le plateau de 40 dents limite un peu sur le plat rapide." },
    { note: 5, niveau: "debutant", texte: "Le guide des tailles m'a aidé, la position est confortable." },
    { note: 4, niveau: "expert",   texte: "Cadre alu assez rigide, la fourche carbone filtre bien. Passage en tubeless conseillé." },
  ],
};

function blocAvis(p) {
  const liste = [...(avisDemo[p.nature] || [])];

  liste.sort((a, b) => {
    const aPourMoi = a.niveau === niveau ? 1 : 0;
    const bPourMoi = b.niveau === niveau ? 1 : 0;
    return (bPourMoi - aPourMoi) || (b.note - a.note);
  });

  const html = liste.map(a => `
    <li class="avis">
      ${"★".repeat(a.note)}${"☆".repeat(5 - a.note)}
      ${a.niveau === niveau ? '<span class="badge">Pertinent pour toi</span>' : ""}
      <p>${a.texte}</p>
    </li>
  `).join("");

  return `
    <h2>Avis clients</h2>
    <p><small>Avis d'exemple : les données fournies ne contiennent que la note moyenne.</small></p>
    <ul class="liste-avis">${html}</ul>
  `;
}

let tailleTexte = 100;

document.getElementById("btn-plus").addEventListener("click", () => {
  tailleTexte = Math.min(tailleTexte + 10, 160);
  document.documentElement.style.fontSize = tailleTexte + "%";
});

document.getElementById("btn-moins").addEventListener("click", () => {
  tailleTexte = Math.max(tailleTexte - 10, 80);
  document.documentElement.style.fontSize = tailleTexte + "%";
});

document.getElementById("btn-epure").addEventListener("click", (e) => {
  const actif = document.body.classList.toggle("epure");
  e.target.setAttribute("aria-pressed", actif);
});

function enFrancais(nombre) {
  return String(nombre).replace(".", ",");
}

document.getElementById("btn-audio").addEventListener("click", () => {
  if (speechSynthesis.speaking) {
    speechSynthesis.cancel();
    return;
  }

  const p = produitActuel;
  let texte = `${p.nom}. Prix : ${enFrancais(p.prix)} euros. `;
  texte += `Noté ${enFrancais(p.avis.notation)} sur 5 par ${p.avis.count} clients. `;
  texte += p.accroche;

  if (p.profil === "technique") {
    const points = p.benefices.slice(0, 3).map(b => b.texte).join(". ");
    texte += ` Points clés : ${points}.`;
  }

  const voix = new SpeechSynthesisUtterance(texte);
  voix.lang = "fr-FR";
  voix.rate = 0.95;
  speechSynthesis.speak(voix);
});
