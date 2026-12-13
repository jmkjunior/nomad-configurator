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
Expand-Archive -Path .\nomad-app-v1.zip -DestinationPath . -Force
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
