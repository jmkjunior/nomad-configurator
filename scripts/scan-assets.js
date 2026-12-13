// Scanne les dossiers de dépôt et écrit src/data/assets.manifest.json
// Utilisation : npm run assets   (à relancer après chaque ajout de fichier)
const fs = require('fs');
const path = require('path');

const racine = path.join(__dirname, '..');
const pub = path.join(racine, 'public');
const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const lire = (dossier) => {
  const sortie = [];
  const aller = (p) => {
    if (!fs.existsSync(p)) return;
    for (const f of fs.readdirSync(p, { withFileTypes: true })) {
      const q = path.join(p, f.name);
      f.isDirectory() ? aller(q) : sortie.push(q);
    }
  };
  aller(dossier);
  return sortie;
};
const rel = (p) => path.relative(pub, p).split(path.sep).join('/');
const base = (p) => path.basename(p, path.extname(p));
const nom = (s) => s.replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const est3d = /\.(glb|gltf)$/i;
const estImage = /\.(png|jpe?g|webp|svg)$/i;

// Articles connus (pour relier chaque .glb à son article)
const dossierArticles = path.join(racine, 'src/data/catalogue/articles');
const articles = {};
for (const f of fs.readdirSync(dossierArticles).filter((x) => x.endsWith('.json'))) {
  for (const a of JSON.parse(fs.readFileSync(path.join(dossierArticles, f), 'utf8')).articles) articles[a.id] = a;
}

const groupes = (dossier) =>
  lire(path.join(pub, dossier)).filter((p) => estImage.test(p)).map((p) => {
    const r = path.relative(path.join(pub, dossier), p).split(path.sep);
    const groupe = r.length > 1 ? r[0] : 'autres';
    return { id: slug(groupe) + '-' + slug(base(p)), nom: nom(base(p)), groupe, fichier: rel(p) };
  });

const modeles = lire(path.join(pub, 'models')).filter((p) => est3d.test(p)).map((p) => {
  const articleId = articles[base(p)] ? base(p) : null;
  return { articleId, fichier: rel(p), relie: !!articleId };
});

const manifest = {
  genereLe: new Date().toISOString(),
  modeles,
  motifs: groupes('images/motifs'),
  bibliotheque: groupes('images/bibliotheque'),
  formesGraphiques: groupes('images/formes-graphiques'),
  textures: lire(path.join(pub, 'textures')).filter((p) => estImage.test(p)).map((p) => ({ id: slug(base(p)), nom: nom(base(p)), fichier: rel(p) })),
  logos: lire(path.join(pub, 'images/logo')).filter((p) => estImage.test(p)).map((p) => ({ id: slug(base(p)), fichier: rel(p) })),
};
fs.writeFileSync(path.join(racine, 'src/data/assets.manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

const orphelins = modeles.filter((m) => !m.relie);
console.log(`Modèles 3D : ${modeles.length} (${modeles.length - orphelins.length} reliés à un article)`);
console.log(`Motifs : ${manifest.motifs.length} | Bibliothèque : ${manifest.bibliotheque.length} | Formes graphiques : ${manifest.formesGraphiques.length} | Textures : ${manifest.textures.length}`);
if (orphelins.length) {
  console.log('\nModèles non reliés (le nom du fichier doit être l’id de l’article, ex. 05-t-shirt-oversize.glb) :');
  orphelins.forEach((m) => console.log('  - ' + m.fichier));
}
