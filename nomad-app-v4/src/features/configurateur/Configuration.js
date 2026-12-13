import React, { useEffect, useRef, useState } from 'react';
import palette, { toutesLesCouleurs, couleursRapidesMotif } from '../../data/couleurs';
import { PAT, PG, drawPat } from '../../data/motifs';
import { techniques, formaterPrix } from '../../data/prix';
import { tousLesArticles } from '../../data/catalogue';
import { useEtat, choisirCouleur, choisirStyle, choisirCouleurMotif, choisirTailleMotif, choisirTechnique, prixActuel, techniqueActive, toast } from './api';
import CalquesBloc from './images/CalquesBloc';
import AssemblagesBloc from '../assemblages/AssemblagesBloc';

function Vignette({ id, nom }) {
  const etat = useEtat(), r = useRef(null);
  useEffect(() => { drawPat(r.current, etat.color, id, etat.pColor); }, [id, etat.color, etat.pColor]);
  return (
    <button className={'sty' + ((etat.pat || '') === (id || '') ? ' active' : '')} title={nom} onClick={() => choisirStyle(id)}>
      <canvas ref={r} width="64" height="64" /><span>{nom}</span>
    </button>
  );
}

function Technique() {
  const etat = useEtat();
  return (
    <div className="cfg-block">
      <div className="cfg-block-label">Technique exclusive</div>
      <div className="tech-list">
        {techniques.map((t) => (
          <div key={t.id} className={'tech-card' + (etat.techN === t.nom ? ' active' : '')} onClick={() => choisirTechnique(t)}>
            <div className="tech-inf"><div className="tech-name">{t.nom}</div><div className="tech-desc">{t.description}</div></div>
            <div className="tech-price">+{t.supplement / 1000}K</div>
            <div className="tech-check">{etat.techN === t.nom ? '✓' : ''}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Couleurs() {
  const etat = useEtat(), c = etat.color.toLowerCase();
  return (
    <div className="cfg-block">
      <div className="cfg-block-label">Couleur du produit · {toutesLesCouleurs.length} couleurs</div>
      <p className="help">C’est la couleur de base du vêtement. Choisis dans la palette ou prends une couleur libre en bas.</p>
      <div className="pal-scroll">
        {palette.map((g) => (
          <React.Fragment key={g.groupe}>
            <div className="pal-g">{g.groupe}</div>
            <div className="pal-row">{g.couleurs.map((h, i) => <div key={h + i} className={'color-sw' + (h === c ? ' active' : '')} style={{ background: h }} title={g.groupe + ' ' + (i + 1) + ' · ' + h} onClick={() => choisirCouleur(h)} />)}</div>
          </React.Fragment>
        ))}
      </div>
      <div className="mini"><input type="color" value={c} onChange={(e) => choisirCouleur(e.target.value)} /><span>{c}</span><span>Couleur libre</span></div>
    </div>
  );
}

function Motifs() {
  const etat = useEtat(), pc = etat.pColor.toLowerCase();
  const [groupe, setGroupe] = useState(() => (PAT[etat.pat] ? PAT[etat.pat].g : PG[0]));
  useEffect(() => { if (etat.pat && PAT[etat.pat]) setGroupe(PAT[etat.pat].g); }, [etat.pat]);
  const libelles = ['Très grand', 'Grand', 'Moyen', 'Petit', 'Très petit', 'Minuscule'];
  const ids = Object.keys(PAT), dansGroupe = (g) => ids.filter((k) => PAT[k].g === g);
  return (
    <div className="cfg-block">
      <div className="cfg-block-label">Style graphique · {ids.length} styles</div>
      <p className="help"><b>① Choisis une famille puis un motif</b> (les aperçus montrent déjà tes couleurs), puis <b>② change sa couleur</b> et <b>③ sa taille</b>.</p>
      <div className="chips" style={{ margin: '0 0 10px' }}>
        {PG.map((g) => <button key={g} className={'chip chip-s' + (g === groupe ? ' on' : '')} onClick={() => setGroupe(g)}>{g} <small>{dansGroupe(g).length}</small></button>)}
      </div>
      <div className="pal-scroll">
        <div className="sty-grid"><Vignette id={null} nom="Aucun" />{dansGroupe(groupe).map((k) => <Vignette key={k} id={k} nom={PAT[k].n} />)}</div>
      </div>
      {!etat.pat && <div className="hint">Aucun motif choisi. Sélectionne-en un ci-dessus pour régler sa couleur et sa taille.</div>}
      <div id="patOpts" className={etat.pat ? '' : 'off'}>
        <div className="opt-t">② Couleur du motif <span className="chipc"><i style={{ background: pc }} /><b>{pc}</b></span></div>
        <div className="qc">{couleursRapidesMotif.map((h) => <button key={h} className={'qs' + (h === pc ? ' active' : '')} style={{ background: h }} title={h} onClick={() => choisirCouleurMotif(h)} />)}</div>
        <div className="mini"><input type="color" value={pc} onChange={(e) => choisirCouleurMotif(e.target.value)} /><span>Autre couleur…</span></div>
        <div className="opt-t">③ Taille du motif <span>{libelles[Math.min(5, Math.max(0, Math.round(etat.pScale) - 1))]}</span></div>
        <input type="range" className="rg" min="1" max="6" step="0.1" value={etat.pScale} onChange={(e) => choisirTailleMotif(e.target.value)} />
        <div className="sl2-e"><span>Grand motif</span><span>Petit motif</span></div>
      </div>
    </div>
  );
}

function Recap() {
  const etat = useEtat(), p = prixActuel();
  return (
    <div className="cfg-block">
      <div className="cfg-block-label">Récapitulatif</div>
      <div className="price-panel">
        <div className="price-row"><span className="price-row-label"><span className="price-dot" />Produit de base</span><span>{formaterPrix(p.base)}</span></div>
        <div className="price-row"><span className="price-row-label"><span className="price-dot" />{techniqueActive().nom}</span><span>{formaterPrix(p.technique)}</span></div>
        {p.nbImages > 0 && <div className="price-row"><span className="price-row-label"><span className="price-dot" />Impression design{p.nbImages > 1 ? ' × ' + p.nbImages : ''}</span><span>{formaterPrix(p.image)}</span></div>}
        <div className="price-total"><span className="price-total-lbl">Total</span><span className="price-total-val">{formaterPrix(p.total)}</span></div>
      </div>
    </div>
  );
}

export default function Configuration() {
  const etat = useEtat();
  return (
    <div className="sidebar-right">
      <div className="sr-header"><span className="sr-header-title">Configuration</span><span className="sr-header-badge">{tousLesArticles.length} articles</span></div>
      <div className="sr-scroll"><Technique /><Couleurs /><Motifs /><CalquesBloc /><AssemblagesBloc /><Recap /></div>
      <div className="sr-footer"><button className="btn-validate" onClick={() => toast('✅ ' + etat.prodName + ' — ' + formaterPrix(prixActuel().total) + ' · En cours de traitement...')}><span>🛒</span><span>Valider ma création NOMAD</span></button></div>
    </div>
  );
}
