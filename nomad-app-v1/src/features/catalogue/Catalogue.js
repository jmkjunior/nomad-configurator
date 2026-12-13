import React, { useMemo, useState } from 'react';
import { catalogue, rechercher } from '../../data/catalogue';
import { prixDeBase } from '../../data/prix';
import { useEtat, choisirArticle } from '../configurateur/api';

const prixK = (n) => (n / 1000).toFixed(n % 1000 ? 1 : 0) + 'K';

export default function Catalogue({ onPick }) {
  const etat = useEtat();
  const [q, setQ] = useState('');
  const [ouvertes, setOuvertes] = useState(() => new Set(['05-hauts-quotidiens']));
  const visibles = useMemo(() => new Set(rechercher(q).map((a) => a.id)), [q]);
  const filtre = q.trim() !== '';
  const bascule = (id) => setOuvertes((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <div className="sidebar-left">
      <div className="sl-top">
        <div className="sl-search">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
          <input type="text" placeholder="Rechercher..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="sl-scroll">
        {catalogue.map((c) => {
          const articles = c.articles.filter((a) => visibles.has(a.id));
          if (!articles.length) return null;
          const ouverte = filtre || ouvertes.has(c.id);
          const groupes = [];
          articles.forEach((a) => {
            const g = groupes[groupes.length - 1];
            if (g && g.id === a.sousCategorieId) g.items.push(a); else groupes.push({ id: a.sousCategorieId, nom: a.sousCategorie, items: [a] });
          });
          return (
            <div className="cat-section" key={c.id}>
              <div className={'cat-header' + (ouverte ? ' open' : '')} onClick={() => bascule(c.id)}>
                <div className="cat-h-left"><span className="cat-h-em">{c.emoji}</span><span className="cat-h-name">{c.nom}</span></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span className="cat-h-count">{c.nbArticles}</span><span className="cat-h-arr">▶</span></div>
              </div>
              <div className={'cat-items' + (ouverte ? ' open' : '')}>
                {groupes.map((g) => (
                  <div className="sub" key={g.id}>
                    {g.nom !== 'Général' && <div className="sub-h">{g.nom}</div>}
                    {g.items.map((a) => (
                      <div key={a.id} className={'prod-item' + (etat.articleId === a.id ? ' active' : '')} onClick={() => { choisirArticle(a); if (onPick) onPick(); }}>
                        <span className="prod-name">{a.nom}</span><span className="prod-price">{prixK(prixDeBase(a))}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
