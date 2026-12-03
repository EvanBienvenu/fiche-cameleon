# 🦎 Fiche produit Caméléon

Projet réalisé en équipe pendant la **Nuit de l'Info 2026** (3 et 4 décembre 2026), pour le défi **« Description Produit Caméléon »** proposé par **Decathlon Digital**.

👉 **[Voir la démo en ligne](https://evanbienvenu.github.io/fiche-cameleon/)**

[⬅ Retour au portfolio](https://github.com/EvanBienvenu)

## Le défi

Créer une page « fiche produit » qui change d'interface, de discours et de fonctionnalités selon l'article affiché. Une paire de chaussettes à 3 € et un vélo gravel à 1 149 € ne doivent pas partager la même page figée.

Le thème national de cette édition, **le Musée** (un musée des réussites de l'humanité entre 2006 et 2046), est intégré directement dans la fiche.

## Ce que fait la page

| Niveau du défi | Réalisation |
| --- | --- |
| **1. Interface à géométrie variable** | Chaussettes : page claire, choix du lot avec calcul du prix. Vélo : page sombre, fiche technique en tableau |
| **2. Créativité UX** | Guide des tailles (pointure pour les chaussettes, taille en cm pour le vélo), accessoires suggérés selon le produit, bloc durabilité et seconde vie |
| **3. Accessibilité** | Navigation au clavier avec focus visible, mode épuré anti-surcharge, lecture audio de la fiche, réglage de la taille du texte, attributs `aria-live` et `aria-pressed` |
| **4. Personnalisation** | Sélecteur Débutant / Expert : un glossaire traduit le jargon technique pour les débutants, les experts voient la fiche complète. Les avis sont triés selon le niveau |
| **Thème national** | Salle d'exposition 2006 → 2046 : de vrais faits sur les innovations du produit, puis des « souvenirs du futur » flous à raviver d'un clic |

## Structure du code

```
fiche-cameleon/
├─ index.html     structure de la page et barre d'accessibilité
├─ style.css      thèmes clair / sombre selon l'attribut data-profil
├─ app.js         toute la logique
└─ produits.json  données des deux produits
```

Le fonctionnement en résumé :

1. `app.js` charge `produits.json` avec `fetch()`.
2. La fonction `afficher(p)` place l'attribut `data-profil` (`simple` ou `technique`) sur la page : le CSS change alors tout le thème.
3. `afficher(p)` assemble la page bloc par bloc : `blocMusee()`, `blocSimple()` ou `blocTechnique()`, `blocAccessoires()`, `blocDurable()`, `blocAvis()`.

## Technologies

- HTML, CSS et JavaScript, sans framework ni dépendance
- Synthèse vocale du navigateur (`speechSynthesis`) pour la lecture audio
- Hébergement sur GitHub Pages

## Lancer le projet en local

Le navigateur bloque la lecture du fichier JSON si on ouvre `index.html` par double-clic. Il faut passer par un petit serveur local, par exemple l'extension **Live Server** de VS Code : clic droit sur `index.html`, puis **Open with Live Server**.

## Données

Les données viennent des fichiers JSON fournis par Decathlon pour le défi ([dépôt du défi](https://github.com/Weamix/nuit_info_2026_decathlon_smart_description)). Elles ont été allégées de 370 Ko à 12 Ko pour ne garder que les champs utiles.

À savoir :
- Les données ne contiennent que la note moyenne des avis : les textes d'avis affichés sont des **exemples**, et la page l'indique.
- Les « souvenirs du futur » du musée (après 2026) sont **imaginés** pour le thème, et signalés comme tels.

Ce projet est un exercice de compétition étudiante : ce n'est pas un site officiel Decathlon.
