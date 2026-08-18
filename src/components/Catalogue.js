import React, { useState, useMemo } from 'react';
import { styles } from '../styles/styles.js';
import { CATALOGUE_DATA } from '../data/catalogueData.js';

export const Catalogue = ({ selectedItem, onSelectItem, onSelectCategory }) => {
  const [search, setSearch] = useState('');
  // Par défaut, TOUTES les catégories sont ouvertes
  const [expandedCats, setExpandedCats] = useState(() => {
    // Ouverture automatique de toutes les catégories
    const allOpen = {};
    CATALOGUE_DATA.forEach(cat => {
      allOpen[cat.id] = true;
    });
    return allOpen;
  });

  const toggleCategory = (catId) => {
    setExpandedCats(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const filteredCatalogue = useMemo(() => {
    if (!search) return CATALOGUE_DATA;
    const s = search.toLowerCase();
    return CATALOGUE_DATA.map(cat => ({
      ...cat,
      subs: cat.subs.map(sub => ({
        ...sub,
        items: sub.items.filter(i => i.toLowerCase().includes(s))
      })).filter(sub => sub.items.length > 0)
    })).filter(cat => cat.subs.length > 0);
  }, [search]);

  // Compter le nombre total d'articles affichés
  const totalItems = filteredCatalogue.reduce((acc, cat) => {
    return acc + cat.subs.reduce((subAcc, sub) => subAcc + sub.items.length, 0);
  }, 0);

  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        📦 Catalogue 
        <span style={{ fontSize: '11px', color: '#3b82f6', marginLeft: '8px' }}>
          ({totalItems} articles)
        </span>
      </div>
      <div style={{...styles.cardBody, ...styles.scrollArea}}>
        <input 
          type="text"
          placeholder="🔍 Rechercher un produit..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            ...styles.searchInput,
            marginBottom: '16px'
          }}
        />
        
        {filteredCatalogue.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.4)' }}>
            Aucun produit trouvé
          </div>
        )}
        
        {filteredCatalogue.map(cat => (
          <div key={cat.id} style={{ marginBottom: '16px' }}>
            <button 
              onClick={() => toggleCategory(cat.id)} 
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 16px',
                background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(139,92,246,0.05))',
                border: '1px solid rgba(59,130,246,0.2)',
                borderRadius: '12px',
                color: 'white',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '14px'
              }}
            >
              <span>{cat.name}</span>
              <span style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: '#3b82f6' }}>{cat.count} articles</span>
                <span>{expandedCats[cat.id] ? '▼' : '▶'}</span>
              </span>
            </button>
            
            {expandedCats[cat.id] && (
              <div style={{ 
                paddingLeft: '16px', 
                marginTop: '12px',
                borderLeft: '2px solid rgba(59,130,246,0.3)',
                marginLeft: '8px'
              }}>
                {cat.subs.map(sub => (
                  <div key={sub.name} style={{ marginBottom: '16px' }}>
                    <div style={{ 
                      fontSize: '11px', 
                      fontWeight: 'bold', 
                      color: '#60a5fa', 
                      margin: '8px 0 8px 0',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {sub.name}
                    </div>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                      gap: '4px'
                    }}>
                      {sub.items.map(item => (
                        <button
                          key={item}
                          onClick={() => {
                            onSelectItem(item);
                            onSelectCategory(cat.name);
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '8px 12px',
                            background: selectedItem === item ? 'rgba(59,130,246,0.2)' : 'transparent',
                            border: 'none',
                            borderRadius: '8px',
                            color: selectedItem === item ? '#3b82f6' : 'rgba(255,255,255,0.7)',
                            fontSize: '12px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                          onMouseEnter={e => {
                            if (selectedItem !== item) {
                              e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                            }
                          }}
                          onMouseLeave={e => {
                            if (selectedItem !== item) {
                              e.currentTarget.style.background = 'transparent';
                            }
                          }}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};