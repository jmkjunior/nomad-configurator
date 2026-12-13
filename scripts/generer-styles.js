// Met à jour src/data/motifs/styles.json à partir des lignes P('Famille','id','Nom', …) de generateurs.js
// Utilisation : npm run styles   (à relancer après avoir ajouté ou retiré un motif)
const fs = require('fs');
const path = require('path');
const racine = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(racine, 'src/data/motifs/generateurs.js'), 'utf8')
  .split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');   // ignore les commentaires
const styles = [], ids = new Set(), doubles = [];
for (const m of source.matchAll(/\bP\('([^']+)',\s*'([^']+)',\s*'([^']+)'/g)) {
  const [, groupe, id, nom] = m;
  if (ids.has(id)) doubles.push(id);
  ids.add(id);
  styles.push({ id, nom, groupe });
}
if (doubles.length) { console.log('ERREUR : identifiants en double : ' + doubles.join(', ')); process.exit(1); }
fs.writeFileSync(path.join(racine, 'src/data/motifs/styles.json'), JSON.stringify(styles, null, 2) + '\n');
const familles = [...new Set(styles.map((s) => s.groupe))];
console.log(`${styles.length} motifs dans ${familles.length} familles : ` + familles.map((f) => `${f} (${styles.filter((s) => s.groupe === f).length})`).join(', '));
