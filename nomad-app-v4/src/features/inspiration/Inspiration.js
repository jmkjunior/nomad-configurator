import React, { useEffect, useRef, useState } from 'react';
import univers from '../../data/inspiration/univers.json';
import looks from '../../data/inspiration/looks.json';
import { PAT, drawPat } from '../../data/motifs';
import { techniques } from '../../data/prix';
import { appliquerLook } from '../configurateur/api';
import { LOGO } from '../../utils/chemins';

function Apercu({ look }) {
  const r = useRef(null);
  useEffect(() => { drawPat(r.current, look.couleur, look.motif, look.couleurMotif); }, [look]);
  return <canvas ref={r} width="220" height="220" />;
}

export default function Inspiration({ onUse }) {
  const [filtre, setFiltre] = useState('Tous');
  return (
    <div id="insp">
      <div className="insp-head"><img className="insp-logo" src={LOGO.embleme} alt="NOMAD" /><div className="insp-h">Inspiration</div></div>
      <p className="insp-p">{looks.length} looks classés par univers. Choisis-en un : il s’applique au configurateur et tu l’ajustes ensuite.</p>
      <div className="chips">{['Tous', ...univers.map((u) => u.nom)].map((k) => <button key={k} className={'chip' + (k === filtre ? ' on' : '')} onClick={() => setFiltre(k)}>{k}</button>)}</div>
      {univers.filter((u) => filtre === 'Tous' || filtre === u.nom).map((u) => {
        const ls = looks.filter((l) => l.univers === u.nom);
        return (
          <React.Fragment key={u.id}>
            <div className="sec-t">{u.nom}<small>{ls.length} looks · {u.description}</small></div>
            <div className="look-grid">
              {ls.map((l) => (
                <div className="look" key={l.id}>
                  <div className="pv"><Apercu look={l} /><span className="tag">{(techniques[l.techniqueIndex] || techniques[0]).nom}</span></div>
                  <div className="look-b"><div className="look-n">{l.titre}</div><div className="look-m">{l.article} · {PAT[l.motif] ? PAT[l.motif].n : ''}</div>
                    <button className="btn-top btn-acc" onClick={() => { appliquerLook(l); if (onUse) onUse(); }}>Utiliser ce look</button></div>
                </div>
              ))}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}
