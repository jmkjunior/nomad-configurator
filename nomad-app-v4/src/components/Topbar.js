import React from 'react';
import { resetCam, toast } from '../features/configurateur/api';
import { LOGO } from '../utils/chemins';

const LIENS = [['create', 'Création'], ['cat', 'Catalogue'], ['insp', 'Inspiration'], ['sup', 'Support']];

export default function Topbar({ vue, setVue, openCat, theme }) {
  const clic = (id) => {
    if (id === 'cat') { setVue('create'); openCat(); }
    else if (id === 'sup') toast('Support : bientôt disponible');
    else setVue(id);
  };
  return (
    <div className="topbar">
      <div className="top-left">
        <button className="btn-top btn-acc menu-btn" onClick={openCat}>☰ Catalogue</button>
        <div className="logo-mark">
          <img className="logo-img" src={LOGO.embleme} alt="NOMAD" />
          <div className="logo-text">NOMAD<sub>BY YOU</sub></div>
        </div>
        <nav className="top-nav">
          {LIENS.map(([id, nom]) => <a key={id} className={vue === id ? 'active' : ''} onClick={() => clic(id)}>{nom}</a>)}
        </nav>
      </div>
      <div className="top-right">
        <button className="btn-top btn-ghost" title="Mode sombre / clair" onClick={theme.toggle}>{theme.theme === 'dark' ? '☀' : '☾'}</button>
        <button className="btn-top btn-ghost" onClick={resetCam}>↺</button>
      </div>
    </div>
  );
}
