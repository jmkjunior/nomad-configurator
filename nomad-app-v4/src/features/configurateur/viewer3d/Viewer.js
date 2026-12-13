import React, { useEffect, useRef } from 'react';
import { initMoteur } from '../../../three/moteur';
import { useEtat, doZoom, toggleAR, resetCam, prixActuel, techniqueActive } from '../api';
import { formaterPrix } from '../../../data/prix';
import { LOGO } from '../../../utils/chemins';

const BANDEAU = ['T-shirt Oversize', 'Hoodie Premium', 'Ballon de football', 'Short de combat', 'Casquette', 'Sublimation Pro-Tech', 'Bleach Art', 'Broderie', 'NOMAD x You'];

export default function Viewer() {
  const vue = useRef(null), canvas = useRef(null), ov = useRef(null);
  const etat = useEtat();
  useEffect(() => initMoteur({ viewer: vue.current, canvas: canvas.current, ov: ov.current, logoUrl: LOGO.complet }), []);
  return (
    <div className="viewer" id="viewer" ref={vue}>
      <div className="viewer-mark" style={{ backgroundImage: `url(${LOGO.embleme})` }} />
      <canvas id="three-canvas" ref={canvas} />
      <canvas id="ov" ref={ov} />
      <div className="viewer-top">
        <div className="prod-title-block">
          <div className="prod-eyebrow">{etat.prodCat}{etat.prodType === 'item' && !etat.modeleUrl ? ' · modèle 3D générique' : ''}</div>
          <div className="prod-title">{etat.prodName}</div>
        </div>
        <div className="prod-price-block">
          <div className="prod-price-label">Total personnalisé</div>
          <div className="prod-price-val">{formaterPrix(prixActuel().total)}</div>
        </div>
      </div>
      <div className="viewer-controls">
        <div className={'vc-btn' + (etat.auto ? ' on' : '')} onClick={toggleAR} title="Rotation automatique">⟳</div>
        <div className="vc-sep" />
        <div className="vc-btn" onClick={() => doZoom(-0.6)}>+</div>
        <div className="vc-btn" onClick={() => doZoom(0.6)}>−</div>
        <div className="vc-sep" />
        <div className="vc-btn" onClick={resetCam} title="Réinitialiser">↺</div>
      </div>
      <div className="tech-pill">{techniqueActive().nom}</div>
      <div className="ticker-wrap"><div className="ticker-track">
        {[...BANDEAU, ...BANDEAU].map((t, i) => <div className="ticker-item" key={i}><span>{t}</span></div>)}
      </div></div>
    </div>
  );
}
