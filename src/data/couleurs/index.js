import palette from './palette.json';
export { default as couleursRapidesMotif } from './couleurs-rapides-motif.json';
export const toutesLesCouleurs = palette.flatMap((g) => g.couleurs.map((hex) => ({ hex, groupe: g.groupe })));
export default palette;
