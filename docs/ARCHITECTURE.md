# Architecture NOMAD By You

```
nomad-configurator/
├─ public/                      Fichiers servis tels quels (à remplir)
│  ├─ models/                   Modèles 3D .glb (Meshy)
│  │  ├─ 01-sports-collectifs/…  un dossier par catégorie, puis par sous-catégorie
│  │  └─ generiques/             modèles de secours
│  ├─ images/
│  │  ├─ catalogue/              photos produits (même arborescence que models/)
│  │  ├─ bibliotheque/           images prêtes à imprimer (animaux, sport, symboles, lettres-chiffres…)
│  │  ├─ formes-graphiques/      formes vectorielles (géométrie, étoiles, flèches…)
│  │  ├─ motifs/                 motifs en images (rayures, carreaux, camouflage…)
│  │  ├─ logo/                   logo officiel NOMAD
│  │  ├─ fonds/ · inspiration/
│  ├─ textures/                  tissus/ · reliefs/
│  └─ polices/
├─ src/
│  ├─ data/
│  │  ├─ catalogue/              categories.json + articles/NN-categorie.json (tous les articles)
│  │  ├─ prix/                   articles.json · categories.json · techniques.json · options.json · calcul.js
│  │  ├─ couleurs/               palette.json (252 couleurs)
│  │  ├─ motifs/                 styles.json + generateurs.js (41 motifs dessinés par code)
│  │  ├─ formes/                 formes.json (10 formes 3D) + regles-forme.json
│  │  ├─ inspiration/            univers.json + looks.json
│  │  └─ assets.manifest.json    généré par `npm run assets`
│  ├─ features/                  catalogue · configurateur/{viewer3d,couleurs,motifs,image,technique,recapitulatif} · inspiration · panier · theme · admin
│  ├─ three/                     formes · decals · shaders · poignees · modeles
│  ├─ services/                  meshy · panier · paiement
│  └─ components · hooks · styles · utils
├─ scripts/                      scan-assets.js · valider-donnees.js
└─ docs/                         ARCHITECTURE.md · maquette/ (maquette HTML de référence) · captures/
```

## Comment ajouter…

| Je veux ajouter | Je fais |
|---|---|
| **Un modèle 3D** | Déposer `<id-article>.glb` dans `public/models/<categorie>/<sous-categorie>/` (ex. `05-t-shirt-oversize.glb`), puis `npm run assets` |
| **Un motif en image** | Déposer un .png/.svg dans `public/images/motifs/<groupe>/`, puis `npm run assets` |
| **Un motif dessiné par code** | Ajouter une ligne `P('Groupe','id','Nom',fonction)` dans `src/data/motifs/generateurs.js` et son entrée dans `styles.json` |
| **Une image de la bibliothèque** | Déposer dans `public/images/bibliotheque/<theme>/`, puis `npm run assets` |
| **Une forme graphique** | Déposer un .svg dans `public/images/formes-graphiques/<type>/`, puis `npm run assets` |
| **Une forme 3D** | Créer le constructeur dans `src/three/formes/`, puis l'entrée dans `src/data/formes/formes.json` |
| **Un article** | Ajouter l'article dans `src/data/catalogue/articles/NN-….json`, son prix dans `src/data/prix/articles.json`, mettre à jour `nbArticles`, puis `npm run valider` |
| **Une couleur** | Ajouter le code dans `src/data/couleurs/palette.json` |
| **Une technique** | Ajouter une entrée dans `src/data/prix/techniques.json` |
| **Changer un prix** | Modifier la ligne de l'article dans `src/data/prix/articles.json` |

## Règles de nommage
- Id d'article = `NN-nom-sans-accents` (NN = numéro de catégorie), ex. `05-hoodie-oversize`.
- Le fichier `.glb` porte le même nom que l'id de l'article : c'est ainsi qu'il est relié automatiquement.
- Pas d'espaces ni d'accents dans les noms de fichiers.
