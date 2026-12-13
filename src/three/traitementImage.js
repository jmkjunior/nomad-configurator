// Traitement d'image : retrait du fond par la couleur. Fonctions pures (testables sans navigateur) + enveloppe canvas.
const dist = (r, g, b, c) => Math.sqrt((r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2);
const cl255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

// Couleur du fond = médiane des pixels du pourtour de l'image
export function couleurDeFond(data, W, H) {
  const pts = [], pas = Math.max(1, Math.floor(Math.max(W, H) / 200));
  const ajoute = (x, y) => { const i = (y * W + x) * 4; if (data[i + 3] > 200) pts.push([data[i], data[i + 1], data[i + 2]]); };
  for (let x = 0; x < W; x += pas) { ajoute(x, 0); ajoute(x, H - 1); }
  for (let y = 0; y < H; y += pas) { ajoute(0, y); ajoute(W - 1, y); }
  if (!pts.length) return null;
  const med = (k) => { const a = pts.map((p) => p[k]).sort((u, v) => u - v); return a[a.length >> 1]; };
  return [med(0), med(1), med(2)];
}

// tol : 0 à 100 | color : [r,g,b] ou null (détection automatique) | interieur : retire aussi le fond enfermé dans le dessin
export function retirerFondPixels(data, W, H, { tol = 25, color = null, interieur = false } = {}) {
  const bg = color || couleurDeFond(data, W, H);
  if (!bg) return { data, retire: 0, fond: null };
  const seuil = tol * 1.8, N = W * H, sup = new Uint8Array(N);
  const proche = (i) => data[i * 4 + 3] < 16 || dist(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], bg) <= seuil;
  if (interieur) {
    for (let i = 0; i < N; i++) if (proche(i)) sup[i] = 1;
  } else {
    const pile = new Int32Array(N); let sp = 0;
    const poser = (i) => { if (!sup[i] && proche(i)) { sup[i] = 1; pile[sp++] = i; } };
    for (let x = 0; x < W; x++) { poser(x); poser((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { poser(y * W); poser(y * W + W - 1); }
    const graines = sp;
    while (sp) {
      const i = pile[--sp], x = i % W, y = (i / W) | 0;
      if (x > 0) poser(i - 1); if (x < W - 1) poser(i + 1); if (y > 0) poser(i - W); if (y < H - 1) poser(i + W);
    }
    if (!graines && color) for (let i = 0; i < N; i++) if (proche(i)) sup[i] = 1;   // couleur choisie absente du bord : retirée partout
  }
  let retire = 0;
  for (let i = 0; i < N; i++) {
    const o = i * 4;
    if (sup[i]) { data[o + 3] = 0; retire++; continue; }
    const x = i % W, y = (i / W) | 0;
    const lisiere = (x > 0 && sup[i - 1]) || (x < W - 1 && sup[i + 1]) || (y > 0 && sup[i - W]) || (y < H - 1 && sup[i + W]);
    if (lisiere) {   // bord adouci : transparence progressive + couleur débarrassée de la teinte du fond
      const a = Math.min(1, Math.max(0, (dist(data[o], data[o + 1], data[o + 2], bg) - seuil * 0.45) / (seuil * 0.9)));
      if (a < 1) {
        if (a > 0.03) for (let k = 0; k < 3; k++) data[o + k] = cl255((data[o + k] - (1 - a) * bg[k]) / a);
        data[o + 3] = Math.round(data[o + 3] * a);
      }
    }
  }
  return { data, retire, fond: bg };
}

export function retirerFondCanvas(src, opts) {
  const W = src.width, H = src.height, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  const im = x.getImageData(0, 0, W, H);
  const r = retirerFondPixels(im.data, W, H, opts);
  x.putImageData(im, 0, 0);
  c.fondRetire = r.retire; c.fondCouleur = r.fond;
  return c;
}
