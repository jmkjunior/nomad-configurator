// Propositions d'assemblage : images importées + couleur du vêtement + motif + technique.
import { toutesLesCouleurs } from '../../data/couleurs';

const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rgb2hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l];
}
export function hsl2rgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const k = Math.floor((((h % 360) + 360) % 360) / 60);
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][k];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
export const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
export const contraste = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

// Couleurs dominantes d'une image (pixels RGBA), en ignorant les zones transparentes
export function extrairePalette(data, W, H, n = 5) {
  const pas = Math.max(1, Math.floor(Math.sqrt((W * H) / 8000))), cases = new Map();
  let total = 0;
  for (let y = 0; y < H; y += pas) for (let x = 0; x < W; x += pas) {
    const i = (y * W + x) * 4; if (data[i + 3] < 128) continue;
    const k = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4), c = cases.get(k) || [0, 0, 0, 0];
    c[0]++; c[1] += data[i]; c[2] += data[i + 1]; c[3] += data[i + 2]; cases.set(k, c); total++;
  }
  if (!total) return { couleurs: [], lumMoy: 0.5, colore: 0, total: 0 };
  const liste = [...cases.values()].sort((a, b) => b[0] - a[0]).map((c) => ({ rgb: [c[1] / c[0], c[2] / c[0], c[3] / c[0]], part: c[0] / total }));
  const choisies = [];
  for (const c of liste) { if (choisies.length >= n) break; if (choisies.every((d) => Math.hypot(c.rgb[0] - d.rgb[0], c.rgb[1] - d.rgb[1], c.rgb[2] - d.rgb[2]) > 56)) choisies.push(c); }
  const couleurs = choisies.map((c) => { const [h, s, l] = rgb2hsl(...c.rgb); return { hex: rgb2hex(...c.rgb), rgb: c.rgb, part: c.part, h, s, l }; });
  const lumMoy = couleurs.reduce((a, c) => a + c.part * lum(...c.rgb), 0) / (couleurs.reduce((a, c) => a + c.part, 0) || 1);
  return { couleurs, lumMoy, colore: couleurs.filter((c) => c.s > 0.3 && c.part > 0.06).length, total };
}
export function analyserCanvas(canvas) {
  const k = Math.min(1, 96 / Math.max(canvas.width, canvas.height)), W = Math.max(1, Math.round(canvas.width * k)), H = Math.max(1, Math.round(canvas.height * k));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.drawImage(canvas, 0, 0, W, H);
  return extrairePalette(x.getImageData(0, 0, W, H).data, W, H);
}

const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// Disposition de plusieurs images en lignes/colonnes autour du centre d'une face
function disposer(ids, face, tc, largeurTot, c, rot = 0) {
  const n = ids.length, cols = n <= 3 ? n : Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), gap = 0.03 * c.FW;
  const cellW = (largeurTot - (cols - 1) * gap) / cols, cellH = Math.min(cellW * 1.25, (c.H * 0.5) / rows);
  return ids.map((id, k) => {
    const r = Math.floor(k / cols), col = k % cols, nc = Math.min(cols, n - r * cols), asp = c.A[id] || 1;
    let w = cellW, h = w / asp; if (h > cellH) { h = cellH; w = h * asp; }
    return { calque: id, s: c.centres[face] + (col - (nc - 1) / 2) * (cellW + gap), t: tc - (r - (rows - 1) / 2) * (cellH + gap), w, rot };
  });
}
const MODELES = [
  ['Poitrine centrée', (c) => disposer(c.tous, 'F', c.Y(0.62), 0.5 * c.FW, c)],
  ['Grand devant', (c) => { const [a, ...r] = c.tous; return [{ calque: a, s: 0, t: c.Y(0.56), w: Math.min(0.8 * c.FW, 0.62 * c.H * (c.A[a] || 1)), rot: 0 }, ...(r.length ? disposer(r, 'F', c.Y(0.16), 0.4 * c.FW, c) : [])]; }],
  ['Poitrine + dos', (c) => { const [a, ...r] = c.tous; return [{ calque: a, s: -0.3 * c.FW, t: c.Y(0.72), w: 0.17 * c.FW, rot: 0 }, ...disposer(r.length ? r : [a], 'B', c.Y(0.56), 0.6 * c.FW, c)]; }],
  ['Dos seul', (c) => disposer(c.tous, 'B', c.Y(0.58), 0.62 * c.FW, c)],
  ['Bas du vêtement', (c) => disposer(c.tous, 'F', c.Y(0.22), 0.7 * c.FW, c)],
  ['Côté + devant', (c) => { const [a, ...r] = c.tous; return [{ calque: a, s: c.centres.R, t: c.Y(0.55), w: Math.min(1.4 * c.az, 0.3 * c.FW), rot: 0 }, ...disposer(r.length ? r : [a], 'F', c.Y(0.7), 0.22 * c.FW, c)]; }],
  ['Diagonale', (c) => { const n = c.tous.length, w = Math.min(0.26 * c.FW, (0.7 * c.FW) / n), pas = n > 1 ? Math.min(0.3 * c.FW, (0.72 * c.FW - w) / (n - 1)) : 0; return c.tous.map((id, k) => { const d = k - (n - 1) / 2; return { calque: id, s: d * pas, t: c.Y(0.62) - d * 0.1 * c.H, w, rot: k % 2 ? 8 : -8 }; }); }],
];
const MOTIFS_DISCRETS = ['pin', 'rvf', 'rhf', 'rdf', 'mpois', 'grain', 'sable', 'scan', 'd16', 'd32', 'carb', 'ond', 'gri', 'tatt', 'pcroix', 'lin', 'jean', 'toile', 'cote', 'maille', 'marin', 'papier', 'metal'];
const MOTIFS_AUDACIEUX = ['rd', 'vag', 'chev', 'half', 'cer', 'seig', 'camo7', 'camo8', 'wax1', 'wax2', 'kente', 'flam', 'eclair', 'losc', 'leo', 'zebre', 'soleil', 'cubes', 'etoil2', 'bambou', 'fleur', 'grecque'];

const ecartCirculaire = (x, c, P) => Math.abs((((x - c + P / 2) % P) + P) % P - P / 2);
export const faceDuPlacement = (s, dims) => ['F', 'B', 'R', 'L'].reduce((best, f) => (ecartCirculaire(s, dims.centres[f], dims.P) < ecartCirculaire(s, dims.centres[best], dims.P) ? f : best), 'F');

export function genererAssemblages({ calques, dims, couleurActuelle, motifActuel = { pat: null, pColor: '#c9a24b' }, options = {}, graine = 1, palette = toutesLesCouleurs.map((c) => c.hex) }) {
  const n = calques.length;
  if (!n) return [];
  const rnd = mulberry(graine * 7919 + 13);
  const snap = (hex) => { const [r, g, b] = hex2rgb(hex); let best = hex, bd = 1e9; palette.forEach((p) => { const q = hex2rgb(p), d = (q[0] - r) ** 2 + (q[1] - g) ** 2 + (q[2] - b) ** 2; if (d < bd) { bd = d; best = p; } }); return best; };
  const lumImages = calques.reduce((a, c) => a + c.lumMoy, 0) / n;
  const colorees = calques.reduce((a, c) => a + c.colore, 0);
  const dom = calques.flatMap((c) => c.couleurs).sort((a, b) => b.part * b.s - a.part * a.s);
  const accent = dom.find((c) => c.s > 0.25) || dom[0] || { h: 30, s: 0.4, hex: '#c9a24b', rgb: [201, 162, 75] };
  const second = dom.find((c) => c !== accent && c.s > 0.2) || accent;
  const sombre = lumImages > 0.4;   // images claires → vêtement foncé, et inversement
  const teinte = (h, s) => { const [r, g, b] = hsl2rgb(h, s, sombre ? 0.15 + rnd() * 0.08 : 0.83 + rnd() * 0.07); return snap(rgb2hex(r, g, b)); };
  const neutres = sombre ? ['#1d1d1f', '#2b2d31', '#0a0a0a'] : ['#f0ece2', '#e8dcc4', '#f3f0e9'];
  const strategies = [
    ['Contraste', snap(neutres[Math.floor(rnd() * neutres.length)])],
    ['Complémentaire', teinte((accent.h + 180) % 360, 0.35)],
    ['Harmonie', teinte(accent.h + (rnd() < 0.5 ? -30 : 30), 0.3)],
    ['Accent', teinte(second.h, Math.min(0.5, second.s))],
    ['Couleur actuelle', couleurActuelle],
  ].filter(([, c]) => !options.garderCouleur || c === couleurActuelle);
  const FW = 2 * (dims.mode ? dims.ax * 1.1 : dims.ax), H = dims.y1 - dims.y0, az = dims.az || dims.ax * 0.5;
  const ctx = { FW, H, az, centres: dims.centres, A: calques.map((c) => c.aspectVisible || 1), tous: calques.map((_, i) => i), Y: (f) => dims.y0 + f * H };
  const candidats = [];
  MODELES.forEach(([nomM, f]) => strategies.forEach(([nomS, couleur]) => {
    const [r, g, b] = hex2rgb(couleur), ratio = contraste(lum(r, g, b), lumImages);
    candidats.push({ modele: nomM, strategie: nomS, couleur, score: Math.min(ratio, 7) / 7 + rnd() * 0.25, placements: f(ctx) });
  }));
  candidats.sort((a, b) => b.score - a.score);
  const choisis = [], parM = {}, parS = {};
  for (const c of candidats) {
    if (choisis.length >= 8) break;
    if ((parM[c.modele] || 0) >= 2 || (parS[c.strategie] || 0) >= 3) continue;
    parM[c.modele] = (parM[c.modele] || 0) + 1; parS[c.strategie] = (parS[c.strategie] || 0) + 1; choisis.push(c);
  }
  for (const c of candidats) { if (choisis.length >= 8) break; if (!choisis.includes(c)) choisis.push(c); }
  return choisis.map((c, i) => {
    const [h, s, l] = rgb2hsl(...hex2rgb(c.couleur));
    let motif = null, couleurMotif = '#c9a24b', style = 'sans motif';
    if (options.garderMotif) { motif = motifActuel.pat; couleurMotif = motifActuel.pColor; style = motif ? 'motif conservé' : 'sans motif'; }
    else if (i % 4 === 1) { motif = MOTIFS_DISCRETS[Math.floor(rnd() * MOTIFS_DISCRETS.length)]; couleurMotif = snap(rgb2hex(...hsl2rgb(h, s, cl(l + (l > 0.5 ? -0.09 : 0.09), 0, 1)))); style = 'motif ton sur ton'; }
    else if (i % 4 === 3) { motif = MOTIFS_AUDACIEUX[Math.floor(rnd() * MOTIFS_AUDACIEUX.length)]; couleurMotif = accent.hex; style = 'motif de couleur'; }
    const techniqueIndex = colorees >= 3 ? 2 : (i % 2 ? 1 : (sombre ? 0 : 2));
    return { id: 'as-' + graine + '-' + i, titre: c.modele + ' · ' + c.strategie, description: style, couleur: c.couleur, motif, couleurMotif, techniqueIndex, placements: c.placements, score: c.score };
  });
}
