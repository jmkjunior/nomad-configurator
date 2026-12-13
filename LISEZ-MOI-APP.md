# NOMAD By You : application React (v1)

## Installation (PowerShell, dans C:\PROJET-PERSO\nomad-configurator)

1. Sauvegarder l'ancienne version :
```powershell
New-Item -ItemType Directory -Path docs\ancien -Force
Copy-Item src\App.js docs\ancien\App.js
Copy-Item src\components\ModelViewer.js docs\ancien\ModelViewer.js
```
2. Extraire le zip (il écrase seulement `src\App.js` et ajoute les nouveaux fichiers) :
```powershell
Expand-Archive -Path .\nomad-app-v5.zip -DestinationPath . -Force
```
3. Lancer : `npm start`

## Contenu
- `src/App.js` : page complète (barre du haut, catalogue, viewer 3D, configuration, Inspiration, thème clair / sombre)
- `src/three/moteur.js` : moteur 3D unique (formes, motifs, image fusionnée dans le tissu, poignées, modèles .glb)
- `src/features/configurateur/api.js` : pont entre l'interface et le moteur
- `src/features/{catalogue,configurateur,inspiration,theme}` et `src/components/Topbar.js` : interface
- `src/styles/nomad.css` : styles et thèmes

## Modèles Meshy (.glb)
Déposer `<id-article>.glb` dans `public/models/<categorie>/<sous-categorie>/`
(ex. `05-t-shirt-oversize.glb`), puis `npm run assets`. L'article utilise alors ce modèle au lieu de la forme générique ;
couleur, motifs, image et poignées fonctionnent dessus. Si le fichier est introuvable, la forme générique est reprise.

## Données
Tout vient de `src/data/` (catalogue, prix, couleurs, motifs, formes, looks) : on modifie les JSON, pas le code.

## Logo NOMAD (v2)
Fichiers dans `public/images/logo/` :
- `logo_officiel.png` : ton fichier d'origine (fond papier), conservé tel quel
- `logo_nomad_transparent.png` : logo complet détouré (utilisé en petit sur les produits)
- `logo_nomad_embleme.png` : couronne, cornes et feuille seules (barre du haut, filigrane du viewer, page Inspiration)

Le logo apparaît : barre du haut, filigrane discret derrière le produit, page Inspiration, onglet du navigateur
(titre + icône `favicon.ico`, `logo192.png`, `logo512.png` remplacés), et collé en tout petit sur le devant de chaque produit.
En mode sombre et sur les vêtements foncés, il passe automatiquement en version claire.
Pour changer de logo : remplacer les deux fichiers détourés en gardant les mêmes noms.

## Images multiples, retrait du fond, assemblages (v3)
- **Jusqu'à 6 images** : chacune a ses propres réglages (face, position, taille, étirement, rognage, rotation, miroir, opacité, fond).
- **Retrait du fond** : par la couleur (détection automatique, ou clic sur l'aperçu pour choisir la couleur), avec réglage de sensibilité
  et option « aussi à l'intérieur du dessin ». Très efficace sur un fond uni ; pas conçu pour les photos à fond complexe.
- **Bords de l'image** : mode « Élargir / réduire » (déforme) ou « Rogner » (découpe sans déformer).
- **Assemblages proposés** : 8 compositions (couleur du vêtement, motif, technique, placement devant / dos / côté) calculées à partir
  des couleurs de tes images et de la couleur actuelle. Cases « garder la couleur » et « garder le motif ».
- **Prix** : `src/data/prix/options.json` -> `"calculImages": "parImage"` (5 000 F par image). Mettre `"forfait"` pour une seule fois.

Fichiers ajoutés : `src/three/traitementImage.js`, `src/features/assemblages/`, `src/features/configurateur/images/CalquesBloc.js`.
Fichiers modifiés : `src/three/moteur.js`, `src/features/configurateur/{api.js,Configuration.js}`, `src/data/prix/{calcul.js,options.json}`, `src/styles/nomad.css`.

## 153 motifs (v4)
13 familles : Rayures (15), Carreaux (13), Points (12), Ondes (13), Camouflage (10), Dégradés (14), Organique (14), Géométrique (17),
Textures (14), Animalier (8), Wax et pagne (7), Sport et streetwear (9), Floral et nature (7).
Dans l'application, des onglets par famille affichent les motifs sans surcharger le panneau.

**Ajouter un motif** : dans `src/data/motifs/generateurs.js`, ajouter une ligne
`P('Famille', 'identifiant', 'Nom affiché', fonction)` (des outils `rep`, `reph`, `rnd` aident à répéter un dessin), puis lancer `npm run styles`
pour mettre à jour `styles.json`. Pour que cette commande existe, ajouter dans `package.json` (section `scripts`) :
`"styles": "node scripts/generer-styles.js"` ou lancer une seule fois :
```powershell
node -e "const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json','utf8'));p.scripts.styles='node scripts/generer-styles.js';fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n')"
```
Les « Wax et pagne » sont des motifs géométriques d'inspiration, pas des reproductions de tissus précis.

## Inspiration : 140 looks (v5)
10 univers de 14 looks : Streetwear, Sport collectif, Combat & arts martiaux, Fitness & musculation, Casual & ville,
Wax & héritage, Nature & bambou, Minimaliste, Premium & broderie, Été & vacances.
Les données sont dans `src/data/inspiration/` (`univers.json`, `looks.json`). Un look = un article, une couleur, un motif,
la couleur du motif et une technique : on ajoute ou modifie une entrée du JSON, sans toucher au code.
Les aperçus ne sont dessinés qu'à l'approche de l'écran pour garder la page fluide.
