// Calcul du prix : base de l'article + technique + impression des images
import categories from './categories.json';
import articles from './articles.json';
import techniques from './techniques.json';
import options from './options.json';

export const prixDeBase = (article) => articles[article.id] ?? categories[article.categorieId]?.prixBase ?? options.produitDeBaseParDefaut;
export const trouverTechnique = (id) => techniques.find((t) => t.id === id);

// nbImages : nombre d'images imprimées. Mode « parImage » (défaut) : le supplément est facturé pour chaque image ; « forfait » : une seule fois.
export function calculerPrix({ article, techniqueId, nbImages, avecImage = false }) {
  const n = nbImages ?? (avecImage ? 1 : 0);
  const base = prixDeBase(article);
  const technique = trouverTechnique(techniqueId)?.supplement ?? 0;
  const unite = options.impressionImage.supplement;
  const image = n <= 0 ? 0 : options.calculImages === 'forfait' ? unite : unite * n;
  return { base, technique, image, nbImages: n, total: base + technique + image };
}
export const formaterPrix = (n) => n.toLocaleString('fr-FR') + ' ' + options.devise;
