import React, { useEffect, useRef, useState } from 'react';
import { useEtat, ajouterImages, supprimerCalque, dupliquerCalque, deplacerCalque, choisirCalque, majCalque, fondCalque, restaurerFond, setModeEdition, allerSurFace, reinitialiserCalque, faceDe, toast } from '../api';

const FACES = [['F', 'Devant'], ['B', 'Dos'], ['L', 'Côté gauche'], ['R', 'Côté droit']];
const NOM_FACE = Object.fromEntries(FACES);

// Aperçu de l'image d'origine : un clic choisit la couleur du fond à retirer ; à droite, le résultat sur damier
function ApercuFond({ calque }) {
  const orig = useRef(null), res = useRef(null);
  useEffect(() => {
    const c = orig.current, k = Math.min(1, 220 / calque.orig.width);
    c.width = Math.max(1, Math.round(calque.orig.width * k)); c.height = Math.max(1, Math.round(calque.orig.height * k));
    c.getContext('2d').drawImage(calque.orig, 0, 0, c.width, c.height);
  }, [calque.id]);
  useEffect(() => {
    const c = res.current, o = orig.current;
    c.width = o.width; c.height = o.height;
    const x = c.getContext('2d');
    x.drawImage(calque.src, 0, 0, c.width, c.height);
  }, [calque.id, calque.ver]);
  const choisir = (e) => {
    const c = orig.current, r = c.getBoundingClientRect();
    const px = Math.min(c.width - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * c.width)));
    const py = Math.min(c.height - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * c.height)));
    const d = c.getContext('2d').getImageData(px, py, 1, 1).data;
    fondCalque(calque.id, { on: true, color: [d[0], d[1], d[2]] });
  };
  return (
    <div className="fond-apercus">
      <div><canvas ref={orig} onClick={choisir} title="Clique sur la couleur à retirer" style={{ cursor: 'crosshair' }} /><small>Original · clique la couleur à retirer</small></div>
      <div><canvas ref={res} className="damier" /><small>Résultat</small></div>
    </div>
  );
}

function ReglagesFond({ calque }) {
  const [tol, setTol] = useState(calque.bg.tol);
  const valider = () => fondCalque(calque.id, { tol });
  return (
    <div className="reg-fond">
      <label className="coche"><input type="checkbox" checked={calque.bg.on} onChange={(e) => fondCalque(calque.id, { on: e.target.checked, tol })} /> Retirer le fond de l’image</label>
      {calque.bg.on && (
        <>
          <ApercuFond calque={calque} />
          <div className="opt-t">Sensibilité <span>{tol}</span></div>
          <input type="range" className="rg" min="3" max="80" value={tol} onChange={(e) => setTol(+e.target.value)} onPointerUp={valider} onKeyUp={valider} />
          <div className="sl2-e"><span>Fond uni seulement</span><span>Retire plus de nuances</span></div>
          <label className="coche"><input type="checkbox" checked={calque.bg.interieur} onChange={(e) => fondCalque(calque.id, { interieur: e.target.checked })} /> Retirer aussi cette couleur à l’intérieur du dessin</label>
          <div className="reg-boutons">
            <button className="btn-top btn-ghost" onClick={() => fondCalque(calque.id, { color: null })}>Détection automatique</button>
            <button className="btn-top btn-ghost" onClick={() => restaurerFond(calque.id)}>Restaurer l’original</button>
          </div>
          <p className="help">Fonctionne très bien sur un fond uni (logo, dessin, papier). Pour une photo au fond complexe, détoure-la d’abord dans un outil dédié.</p>
        </>
      )}
    </div>
  );
}

export default function CalquesBloc() {
  const e = useEtat(), actif = e.calques.find((c) => c.id === e.actif);
  const importer = async (ev) => {
    const f = [...ev.target.files]; ev.target.value = '';
    if (!f.length) return;
    const n = await ajouterImages(f);
    if (n) toast(n + (n > 1 ? ' images importées' : ' image importée'));
  };
  return (
    <>
      <div className="cfg-block">
        <div className="cfg-block-label">Vos images · {e.calques.length}/6</div>
        <p className="help">Ajoute un ou plusieurs logos, photos ou dessins : chacun se règle séparément (<b>+5 000 F</b> par image).</p>
        <label className="upload-zone">
          <input type="file" accept="image/*" multiple onChange={importer} />
          <div className="upload-ic">⬆</div>
          <div className="upload-txt"><strong>Choisir un ou plusieurs fichiers</strong><br />JPG, PNG ou SVG</div>
        </label>
        {e.calques.length > 0 && (
          <div className="calques">
            {[...e.calques].reverse().map((c) => (
              <div key={c.id} className={'calque' + (c.id === e.actif ? ' actif' : '') + (c.visible ? '' : ' cache')} onClick={() => choisirCalque(c.id)}>
                <img src={c.thumb} alt="" />
                <div className="calque-nom">{c.nom}<small>{NOM_FACE[faceDe(c)]}{c.bg.on ? ' · fond retiré' : ''}</small></div>
                <div className="calque-actions" onClick={(ev) => ev.stopPropagation()}>
                  <button title="Afficher / masquer" onClick={() => majCalque(c.id, { visible: !c.visible })}>{c.visible ? '👁' : '—'}</button>
                  <button title="Passer au-dessus" onClick={() => deplacerCalque(c.id, 1)}>↑</button>
                  <button title="Passer en dessous" onClick={() => deplacerCalque(c.id, -1)}>↓</button>
                  <button title="Dupliquer" onClick={() => dupliquerCalque(c.id)}>⧉</button>
                  <button title="Supprimer" onClick={() => supprimerCalque(c.id)}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {actif && (
        <div className="cfg-block">
          <div className="cfg-block-label">Réglages · {actif.nom}</div>
          <p className="help">Glisse l’image sur le modèle 3D pour la déplacer : elle suit la surface (devant, côtés, dos). Les petits carrés sur ses bords servent à la modifier, le rond à la pivoter.</p>
          <div className="opt-t">Aller sur</div>
          <div className="chips" style={{ margin: '0 0 12px' }}>{FACES.map(([f, n]) => <button key={f} className={'chip' + (faceDe(actif) === f ? ' on' : '')} onClick={() => allerSurFace(actif.id, f)}>{n}</button>)}</div>
          <div className="opt-t">Les bords de l’image servent à…</div>
          <div className="chips" style={{ margin: '0 0 6px' }}>
            <button className={'chip' + (e.modeEdition === 'etirer' ? ' on' : '')} onClick={() => setModeEdition('etirer')}>Élargir / réduire</button>
            <button className={'chip' + (e.modeEdition === 'rogner' ? ' on' : '')} onClick={() => setModeEdition('rogner')}>Rogner</button>
          </div>
          <p className="help">{e.modeEdition === 'etirer' ? 'Tire un bord pour élargir ou réduire l’image de ce côté ; un coin la redimensionne sans la déformer.' : 'Tire un bord pour couper l’image de ce côté, sans la déformer. Pour la faire grandir, repasse en « Élargir / réduire ».'}</p>
          <div className="chips" style={{ margin: '0 0 12px' }}>
            <button className={'chip' + (actif.flip ? ' on' : '')} onClick={() => majCalque(actif.id, { flip: !actif.flip })}>⇋ Miroir</button>
            <button className="chip" onClick={() => reinitialiserCalque(actif.id)}>Recentrer / réinitialiser</button>
          </div>
          <div className="opt-t">Opacité <span>{Math.round(actif.op * 100)} %</span></div>
          <input type="range" className="rg" min="10" max="100" value={Math.round(actif.op * 100)} onChange={(ev) => majCalque(actif.id, { op: ev.target.value / 100 })} />
          <ReglagesFond key={actif.id} calque={actif} />
        </div>
      )}
    </>
  );
}
