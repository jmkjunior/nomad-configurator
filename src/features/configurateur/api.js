// Pont entre l'interface React et le moteur 3D
import { useSyncExternalStore } from 'react';
import {
  etat, subscribe, getVersion, notify, build, placeDecals, hooks, resetCam, doZoom, toggleAR,
  ajouterImages, supprimerCalque, dupliquerCalque, deplacerCalque, choisirCalque, majCalque, fondCalque, restaurerFond,
  setModeEdition, allerSurFace, reinitialiserCalque, definirPlacements, calqueActif, faceDe, dimsProduit,
} from '../../three/moteur';
import { prixDeBase, calculerPrix, techniques } from '../../data/prix';
import { tousLesArticles, catalogue } from '../../data/catalogue';
import manifest from '../../data/assets.manifest.json';

let diffuser = () => {};
export const setToaster = (f) => { diffuser = f; };
export const toast = (m) => diffuser(m);
hooks.toast = toast;

export const useEtat = () => { useSyncExternalStore(subscribe, getVersion); return etat; };
export {
  resetCam, doZoom, toggleAR, ajouterImages, supprimerCalque, dupliquerCalque, deplacerCalque, choisirCalque, majCalque, fondCalque,
  restaurerFond, setModeEdition, allerSurFace, reinitialiserCalque, calqueActif, faceDe, dimsProduit,
};

const urlModele = (article) => {
  const lie = manifest.modeles.find((m) => m.articleId === article.id);
  const chemin = article.modele3d || lie?.fichier;
  return chemin ? '/' + chemin.replace(/^\//, '') : null;
};
export function choisirArticle(article) {
  const cat = catalogue.find((c) => c.id === article.categorieId);
  Object.assign(etat, { articleId: article.id, prodName: article.nom, prodCat: cat?.nom ?? '', prodType: article.forme3d, base: prixDeBase(article), modeleUrl: urlModele(article) });
  resetCam(); build(); notify();
}
export const choisirCouleur = (hex) => { etat.color = hex; build(); notify(); };
export const choisirStyle = (id) => { etat.pat = id; build(); notify(); };
export const choisirCouleurMotif = (hex) => { etat.pColor = hex; build(); notify(); };
export const choisirTailleMotif = (v) => { etat.pScale = +v; build(); notify(); };
export const choisirTechnique = (t) => { etat.techN = t.nom; etat.techP = t.supplement; placeDecals(); notify(); };

export const techniqueActive = () => techniques.find((t) => t.nom === etat.techN) ?? techniques[0];
export const prixActuel = () => calculerPrix({ article: tousLesArticles.find((a) => a.id === etat.articleId), techniqueId: techniqueActive().id, nbImages: etat.calques.length });

export function appliquerLook(look) {
  const article = tousLesArticles.find((a) => a.nom === look.article);
  if (article) choisirArticle(article);
  Object.assign(etat, { color: look.couleur, pat: look.motif, pColor: look.couleurMotif });
  choisirTechnique(techniques[look.techniqueIndex] ?? techniques[0]);
  build(); notify();
}
// Applique une proposition d'assemblage (couleur, motif, technique, placement de chaque image)
export function appliquerAssemblage(p, { garderCouleur = false, garderMotif = false } = {}) {
  if (!garderCouleur) etat.color = p.couleur;
  if (!garderMotif) { etat.pat = p.motif; etat.pColor = p.couleurMotif; }
  const t = techniques[p.techniqueIndex] ?? techniques[0];
  etat.techN = t.nom; etat.techP = t.supplement;
  build();
  definirPlacements(p.placements);
}
