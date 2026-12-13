import React, { useEffect, useRef, useState } from 'react';
import { analyserCanvas, genererAssemblages, faceDuPlacement } from './assemblages';
import { drawPat } from '../../data/motifs';
import { techniques } from '../../data/prix';
import { useEtat, dimsProduit, appliquerAssemblage, toast } from '../configurateur/api';

// Aperçu à plat : face avant et dos du vêtement avec la couleur, le motif et les images placées
function dessiner(canvas, p, calques, dims) {
  const x = canvas.getContext('2d'), W = canvas.width, H = canvas.height, pw = (W - 8) / 2, FW = 2 * (dims.mode ? dims.ax * 1.1 : dims.ax) * 1.12, hh = dims.y1 - dims.y0 || 1;
  x.clearRect(0, 0, W, H);
  const motif = document.createElement('canvas'); motif.width = motif.height = 64; drawPat(motif, p.couleur, p.motif, p.couleurMotif);
  ['F', 'B'].forEach((f, k) => {
    const ox = k * (pw + 8);
    x.save(); x.beginPath(); x.rect(ox, 0, pw, H); x.clip();
    x.drawImage(motif, ox, 0, pw, H);
    p.placements.forEach((pl) => {
      if (faceDuPlacement(pl.s, dims) !== f) return;
      const L = calques[pl.calque]; if (!L) return;
      const c = L.crop, va = (L.aspect * (c.r - c.l)) / (c.t - c.b) || 1, w = (pl.w / FW) * pw, h = w / va;
      x.save(); x.translate(ox + ((pl.s - dims.centres[f]) / FW) * pw + pw / 2, H - (((pl.t - dims.y0) / hh) * H * 0.9 + H * 0.05)); x.rotate(((pl.rot || 0) * Math.PI) / 180);
      try { x.drawImage(L.src, c.l * L.src.width, (1 - c.t) * L.src.height, (c.r - c.l) * L.src.width, (c.t - c.b) * L.src.height, -w / 2, -h / 2, w, h); } catch (er) { /* aperçu seulement */ }
      x.restore();
    });
    x.restore();
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(ox, H - 16, pw, 16); x.fillStyle = '#fff'; x.font = '10px sans-serif'; x.fillText(f === 'F' ? 'Devant' : 'Dos', ox + 6, H - 5);
  });
  if (p.placements.some((pl) => ['R', 'L'].includes(faceDuPlacement(pl.s, dims)))) { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(W - 62, 4, 58, 15); x.fillStyle = '#fff'; x.fillText('+ côté', W - 56, 15); }
}

function Carte({ p, calques, dims, onApply }) {
  const r = useRef(null);
  useEffect(() => { dessiner(r.current, p, calques, dims); }, [p]);
  return (
    <div className="asm">
      <canvas ref={r} width="240" height="130" />
      <div className="asm-t">{p.titre}</div>
      <small>{p.description} · {techniques[p.techniqueIndex].nom}</small>
      <div className="asm-c"><i style={{ background: p.couleur }} /><i style={{ background: p.couleurMotif, opacity: p.motif ? 1 : 0.15 }} /></div>
      <button className="btn-top btn-acc" onClick={onApply}>Appliquer</button>
    </div>
  );
}

export default function AssemblagesBloc() {
  const e = useEtat();
  const [liste, setListe] = useState([]), [graine, setGraine] = useState(1), [opts, setOpts] = useState({ garderCouleur: false, garderMotif: false });
  const [figes, setFiges] = useState({ calques: [], dims: null });
  const generer = (g) => {
    const dims = dimsProduit();
    const cal = e.calques.map((c) => { const a = analyserCanvas(c.src), k = c.crop; return { ...a, aspectVisible: (c.aspect * (k.r - k.l)) / (k.t - k.b) }; });
    const propositions = genererAssemblages({ calques: cal, dims, couleurActuelle: e.color, motifActuel: { pat: e.pat, pColor: e.pColor }, options: opts, graine: g });
    setFiges({ calques: e.calques.map((c) => ({ src: c.src, aspect: c.aspect, crop: { ...c.crop } })), dims });
    setListe(propositions); setGraine(g);
  };
  if (!e.calques.length) return (
    <div className="cfg-block"><div className="cfg-block-label">Assemblages proposés</div><div className="hint">Importe au moins une image : je te propose alors des assemblages (couleur du vêtement, motif, technique et placement) construits à partir de tes images.</div></div>
  );
  return (
    <div className="cfg-block">
      <div className="cfg-block-label">Assemblages proposés</div>
      <p className="help">À partir de tes {e.calques.length > 1 ? e.calques.length + ' images' : 'image'}, de la couleur du vêtement et des motifs, je propose des compositions. Tu peux ensuite tout ajuster.</p>
      <label className="coche"><input type="checkbox" checked={opts.garderCouleur} onChange={(ev) => setOpts({ ...opts, garderCouleur: ev.target.checked })} /> Garder la couleur actuelle du vêtement</label>
      <label className="coche"><input type="checkbox" checked={opts.garderMotif} onChange={(ev) => setOpts({ ...opts, garderMotif: ev.target.checked })} /> Garder le motif actuel</label>
      <div className="reg-boutons" style={{ marginTop: 10 }}>
        <button className="btn-top btn-acc" onClick={() => generer(1)}>{liste.length ? 'Recommencer' : 'Proposer des assemblages'}</button>
        {liste.length > 0 && <button className="btn-top btn-ghost" onClick={() => generer(graine + 1)}>Autres propositions</button>}
      </div>
      {liste.length > 0 && <div className="asm-grille">{liste.map((p) => <Carte key={p.id} p={p} calques={figes.calques} dims={figes.dims} onApply={() => { appliquerAssemblage(p, opts); toast('Assemblage appliqué : ' + p.titre); }} />)}</div>}
    </div>
  );
}
