# NOMAD By You : arborescence du projet

## Installation (PowerShell)
```powershell
cd C:\PROJET-PERSO\nomad-configurator
Expand-Archive -Path "$HOME\Downloads\nomad-configurator-structure.zip" -DestinationPath . -Force
```
Puis ajouter ces deux lignes dans la section `"scripts"` de ton `package.json` :
```json
"assets": "node scripts/scan-assets.js",
"valider": "node scripts/valider-donnees.js"
```
Vérifier : `npm run valider` puis `npm run assets`.

Voir `docs/ARCHITECTURE.md` pour le plan complet et la façon d'ajouter modèles, images, motifs, formes, articles et prix.
Le dossier `docs/maquette/` contient la maquette HTML de référence (fonctionnalités à porter dans `src/features` et `src/three`).
