import React, { useEffect, useState } from 'react';
import './styles/nomad.css';
import Topbar from './components/Topbar';
import Catalogue from './features/catalogue/Catalogue';
import Viewer from './features/configurateur/viewer3d/Viewer';
import Configuration from './features/configurateur/Configuration';
import Inspiration from './features/inspiration/Inspiration';
import { setToaster } from './features/configurateur/api';
import { useTheme } from './features/theme/useTheme';

export default function App() {
  const [vue, setVue] = useState('create');
  const [catOuvert, setCatOuvert] = useState(false);
  const [message, setMessage] = useState('');
  const theme = useTheme();

  useEffect(() => {
    let t;
    setToaster((m) => { setMessage(m); clearTimeout(t); t = setTimeout(() => setMessage(''), 2800); });
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { document.title = 'NOMAD By You · Configurateur'; }, []);
  useEffect(() => {
    document.body.classList.toggle('cat-open', catOuvert);
    document.body.classList.toggle('v-insp', vue === 'insp');
  }, [catOuvert, vue]);

  return (
    <>
      <div className={'toast' + (message ? ' on' : '')}>{message}</div>
      <Topbar vue={vue} setVue={setVue} openCat={() => setCatOuvert(true)} theme={theme} />
      <div className="drawer-backdrop" onClick={() => setCatOuvert(false)} />
      <Inspiration onUse={() => setVue('create')} />
      <div className="app">
        <Catalogue onPick={() => setCatOuvert(false)} />
        <Viewer />
        <Configuration />
      </div>
    </>
  );
}
