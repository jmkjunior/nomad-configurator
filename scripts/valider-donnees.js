// Vérifie la cohérence du catalogue et des prix. Utilisation : npm run valider
const fs = require('fs');
const path = require('path');
const lireJson = (p) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', p), 'utf8'));

const categories = lireJson('src/data/catalogue/categories.json');
const prix = lireJson('src/data/prix/articles.json');
const techniques = lireJson('src/data/prix/techniques.json');
const formes = lireJson('src/data/formes/formes.json').map((f) => f.id);
const erreurs = [];
const avertissements = [];
const ids = new Set();
let total = 0;

for (const c of categories) {
  const { articles } = lireJson(`src/data/catalogue/articles/${c.id}.json`);
  if (articles.length !== c.nbArticles) erreurs.push(`${c.id} : ${articles.length} articles mais nbArticles = ${c.nbArticles}`);
  for (const a of articles) {
    total++;
    if (ids.has(a.id)) erreurs.push(`id en double : ${a.id}`);
    ids.add(a.id);
    if (!(a.id in prix)) erreurs.push(`prix manquant : ${a.id}`);
    else if (!(prix[a.id] >= 0)) erreurs.push(`prix invalide : ${a.id}`);
    if (!formes.includes(a.forme3d)) erreurs.push(`forme inconnue « ${a.forme3d} » pour ${a.id}`);
    if (!c.sousCategories.some((s) => s.id === a.sousCategorieId)) erreurs.push(`sous-catégorie inconnue pour ${a.id}`);
    if (a.modele3d && !fs.existsSync(path.join(__dirname, '..', 'public', a.modele3d))) avertissements.push(`fichier 3D introuvable : ${a.modele3d}`);
  }
}
for (const id of Object.keys(prix)) if (!ids.has(id)) avertissements.push(`prix sans article : ${id}`);
if (!techniques.length) erreurs.push('aucune technique définie');

console.log(`${categories.length} catégories, ${total} articles, ${techniques.length} techniques`);
avertissements.forEach((a) => console.log('Avertissement : ' + a));
if (erreurs.length) { erreurs.forEach((e) => console.log('ERREUR : ' + e)); process.exit(1); }
console.log('Données cohérentes.');
