// Catalogue complet NOMAD : point d'entrée unique
import categories from './categories.json';
import a0 from './articles/01-sports-collectifs.json';
import a1 from './articles/02-sports-de-combat.json';
import a2 from './articles/03-arts-martiaux.json';
import a3 from './articles/04-musculation.json';
import a4 from './articles/05-hauts-quotidiens.json';
import a5 from './articles/06-bas-quotidiens.json';
import a6 from './articles/07-vestes-exterieur.json';
import a7 from './articles/08-sous-vetements.json';
import a8 from './articles/09-accessoires.json';
import a9 from './articles/10-recuperation-maintien.json';
import a10 from './articles/11-transport-rangement.json';
import a11 from './articles/12-arbitrage-coaching.json';
import a12 from './articles/13-hygiene-entretien.json';
import a13 from './articles/14-vetements-de-saison.json';
const fichiers = [a0, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11, a12, a13];

export const catalogue = categories.map((c, i) => ({ ...c, articles: fichiers[i].articles }));
export const tousLesArticles = catalogue.flatMap((c) => c.articles);
export const trouverArticle = (id) => tousLesArticles.find((a) => a.id === id);
export const articlesDeLaCategorie = (categorieId) => catalogue.find((c) => c.id === categorieId)?.articles ?? [];
export const rechercher = (texte) => {
  const n = (t) => t.toLowerCase().replace(/[’]/g, "'");
  const q = n(texte.trim());
  return q ? tousLesArticles.filter((a) => a.actif && n(a.nom).includes(q)) : tousLesArticles;
};
export default catalogue;
