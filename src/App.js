import React, { useState, useMemo } from 'react';
import { CATALOGUE_DATA } from './data/catalogueData.js';
import { ModelViewer } from './components/ModelViewer.js';

// ============================================================================
// TECHNIQUES DE PERSONNALISATION
// ============================================================================
const TECHNIQUES = {
  bleach: { id: 'bleach', name: 'Bleach Art', price: 10000, color: '#f59e0b', description: 'Effet décoloré unique sur le textile' },
  embroidery: { id: 'embroidery', name: 'Broderie', price: 15000, color: '#3b82f6', description: 'Finition brodée haut de gamme' },
  sublimation: { id: 'sublimation', name: 'Sublimation Pro-Tech', price: 12000, color: '#ec4899', description: 'Impression HD résistante dans le temps' }
};

// ============================================================================
// BIBLIOTHÈQUE D'IMAGES
// ============================================================================
const IMAGES_LIBRARY = [
  { id: 1, theme: 'Streetwear', url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=150&h=150&fit=crop', name: 'Graffiti Art' },
  { id: 2, theme: 'Streetwear', url: 'https://images.unsplash.com/photo-1574182245530-967d9b383daf?w=150&h=150&fit=crop', name: 'Urban Pattern' },
  { id: 3, theme: 'Nature', url: 'https://images.unsplash.com/photo-1567301566310-5f9c3f2c7f2a?w=150&h=150&fit=crop', name: 'Forest Vibes' },
  { id: 4, theme: 'Nature', url: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=150&h=150&fit=crop', name: 'Vintage Rose' },
  { id: 5, theme: 'Abstract', url: 'https://images.unsplash.com/photo-1597045566677-8e032e1ac6ca?w=150&h=150&fit=crop', name: 'Abstract Flow' },
  { id: 6, theme: 'Abstract', url: 'https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=150&h=150&fit=crop', name: 'Geometric Art' },
  { id: 7, theme: 'Sport', url: 'https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?w=150&h=150&fit=crop', name: 'Dynamic Move' },
  { id: 8, theme: 'Sport', url: 'https://images.unsplash.com/photo-1574182245530-967d9b383daf?w=150&h=150&fit=crop', name: 'Energy Blast' },
  { id: 9, theme: 'Minimal', url: 'https://images.unsplash.com/photo-1597045566677-8e032e1ac6ca?w=150&h=150&fit=crop', name: 'Clean Lines' },
  { id: 10, theme: 'Minimal', url: 'https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=150&h=150&fit=crop', name: 'Simple Shapes' }
];

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================
export default function App() {
  const [config, setConfig] = useState({
    item: "T-shirt oversize",
    category: "Hauts Quotidiens",
    color: "#3b82f6",
    technique: 'sublimation',
    customImage: null,
    imagePosition: { x: 0, y: 0 }
  });

  const [search, setSearch] = useState('');
  const [expandedCats, setExpandedCats] = useState(() => {
    const allOpen = {};
    CATALOGUE_DATA.forEach(cat => { allOpen[cat.id] = true; });
    return allOpen;
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);

  const basePrice = 35000;
  const tech = TECHNIQUES[config.technique];
  const totalPrice = basePrice + (tech?.price || 0) + (config.customImage ? 5000 : 0);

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

  const themes = [...new Set(IMAGES_LIBRARY.map(img => img.theme))];
  const [libraryTheme, setLibraryTheme] = useState(null);
  const [librarySearch, setLibrarySearch] = useState('');
  const filteredImages = libraryTheme 
    ? IMAGES_LIBRARY.filter(img => img.theme === libraryTheme && img.name.toLowerCase().includes(librarySearch.toLowerCase()))
    : [];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setConfig(prev => ({ ...prev, customImage: ev.target.result }));
      reader.readAsDataURL(file);
    }
  };

  const toggleCategory = (catId) => {
    setExpandedCats(prev => ({ ...prev, [catId]: !prev[catId] }));
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#050505',
      color: 'white',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      
      {/* HEADER */}
      <header style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        padding: '12px 24px',
        zIndex: 50
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'linear-gradient(135deg, #d4af37, #b8960c)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              boxShadow: '0 4px 15px rgba(212,175,55,0.3)'
            }}>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#0a0a0a' }}>N</span>
              <div style={{ position: 'absolute', top: '-6px', left: '50%', transform: 'translateX(-50%)', fontSize: '14px' }}>👑</div>
            </div>
            <div>
              <span style={{ fontSize: '22px', fontWeight: 'bold', background: 'linear-gradient(135deg, #d4af37, #ffffff, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                NOMAD
              </span>
              <span style={{ fontSize: '10px', color: '#d4af37', display: 'block', marginTop: '-4px' }}>PERFORMANCE & RÉSILIENCE</span>
            </div>
          </div>
          <nav style={{ display: 'flex', gap: '32px' }}>
            {['Création', 'Catalogue', 'Inspiration', 'Support'].map(item => (
              <a key={item} href="#" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '14px' }}>{item}</a>
            ))}
          </nav>
          <button style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 20px',
            background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
            border: 'none',
            borderRadius: '12px',
            color: 'white',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}>🛒 Panier</button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div style={{ paddingTop: '85px', paddingBottom: '60px', paddingLeft: '24px', paddingRight: '24px', maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* HERO */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 24px',
            background: 'linear-gradient(135deg, rgba(212,175,55,0.15), rgba(59,130,246,0.1))',
            border: '1px solid rgba(212,175,55,0.3)',
            borderRadius: '100px',
            marginBottom: '24px'
          }}>
            <span style={{ fontSize: '20px' }}>👑</span>
            <span style={{ fontSize: '11px', fontWeight: 'medium', color: '#d4af37', letterSpacing: '2px' }}>ÉDITION LIMITÉE 2024</span>
            <span style={{ fontSize: '20px' }}>🌿</span>
          </div>
          <h1 style={{
            fontSize: '52px',
            fontWeight: 'bold',
            marginBottom: '12px',
            background: 'linear-gradient(135deg, #d4af37, white, #60a5fa, #c084fc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Créez votre pièce unique
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px', maxWidth: '600px', margin: '0 auto' }}>
            Personnalisez chaque détail avec l'excellence NOMAD
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '20px', fontSize: '12px', color: '#d4af37' }}>
            <span>👑 Royauté structurée</span>
            <span>🌿 Humilité & origine</span>
            <span>🦷 Force protectrice</span>
          </div>
        </div>

        {/* 3 COLONNES */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: '24px' }}>
          
          {/* COLONNE 1 - CATALOGUE */}
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📦</span> Catalogue NOMAD
            </div>
            <div style={{ padding: '20px', maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
              <input 
                type="text"
                placeholder="🔍 Rechercher un produit..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: 'white',
                  marginBottom: '16px',
                  fontSize: '13px'
                }}
              />
              {filteredCatalogue.map(cat => (
                <div key={cat.id} style={{ marginBottom: '12px' }}>
                  <button 
                    onClick={() => toggleCategory(cat.id)} 
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(59,130,246,0.05))',
                      border: '1px solid rgba(212,175,55,0.2)',
                      borderRadius: '12px',
                      color: 'white',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '13px'
                    }}
                  >
                    <span>{cat.name}</span>
                    <span style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px', color: '#d4af37' }}>{cat.count} articles</span>
                      <span>{expandedCats[cat.id] ? '▲' : '▼'}</span>
                    </span>
                  </button>
                  
                  {expandedCats[cat.id] && (
                    <div style={{ paddingLeft: '16px', marginTop: '10px', borderLeft: '2px solid rgba(212,175,55,0.3)' }}>
                      {cat.subs.map(sub => (
                        <div key={sub.name} style={{ marginBottom: '12px' }}>
                          <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#d4af37', margin: '6px 0 6px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            {sub.name}
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '4px' }}>
                            {sub.items.map(item => (
                              <button
                                key={item}
                                onClick={() => setConfig(prev => ({ ...prev, item, category: cat.name }))}
                                style={{
                                  textAlign: 'left',
                                  padding: '6px 10px',
                                  background: config.item === item ? 'rgba(212,175,55,0.2)' : 'transparent',
                                  border: 'none',
                                  borderRadius: '6px',
                                  color: config.item === item ? '#d4af37' : 'rgba(255,255,255,0.7)',
                                  fontSize: '11px',
                                  cursor: 'pointer'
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
          
          {/* COLONNE 2 - VIEWER 3D */}
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '10px', color: '#d4af37', marginBottom: '4px', letterSpacing: '1px' }}>{config.category}</div>
                  <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{config.item}</div>
                  <div style={{ marginTop: '8px' }}>
                    <span style={{ fontSize: '11px', padding: '4px 12px', borderRadius: '20px', background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.3)', color: '#d4af37' }}>
                      {tech.name}
                    </span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>Total personnalisé</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#d4af37' }}>{totalPrice.toLocaleString()} F</div>
                </div>
              </div>
            </div>
            
            <ModelViewer 
              product={config.item}
              color={config.color}
              technique={config.technique}
              customImage={config.customImage}
              imagePosition={config.imagePosition}
            />
            
            <div style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,0.1)', textAlign: 'center', fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>
              🖱️ Cliquer-glisser pour faire pivoter | 🔍 Scroll pour zoomer
            </div>
          </div>
          
          {/* COLONNE 3 - CONFIGURATION */}
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>⚙️</span> Configuration NOMAD
            </div>
            <div style={{ padding: '20px' }}>
              
              {/* Techniques */}
              <div>
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#d4af37', marginBottom: '12px', letterSpacing: '1px' }}>🎨 TECHNIQUE EXCLUSIVE</div>
                {Object.entries(TECHNIQUES).map(([id, t]) => (
                  <button
                    key={id}
                    onClick={() => setConfig(prev => ({ ...prev, technique: id }))}
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: config.technique === id ? `rgba(212,175,55,0.1)` : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${config.technique === id ? '#d4af37' : 'rgba(255,255,255,0.1)'}`,
                      borderRadius: '10px',
                      color: 'white',
                      cursor: 'pointer',
                      textAlign: 'left',
                      marginBottom: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '13px' }}>{t.name}</span>
                      <span style={{ color: '#d4af37', fontSize: '11px' }}>+{t.price.toLocaleString()} F</span>
                    </div>
                    <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>{t.description}</div>
                    {config.technique === id && <div style={{ fontSize: '9px', color: '#d4af37', marginTop: '6px' }}>✓ Technique active</div>}
                  </button>
                ))}
              </div>

              {/* Couleurs */}
              <div style={{ marginTop: '20px' }}>
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#d4af37', marginBottom: '12px' }}>🎨 PALETTE NOMAD</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                  {['#0a0a0a', '#ffffff', '#2563eb', '#dc2626', '#16a34a', '#eab308', '#ec4899', '#8b5cf6', '#f97316', '#06b6d4'].map(c => (
                    <button
                      key={c}
                      onClick={() => setConfig(prev => ({ ...prev, color: c }))}
                      style={{
                        aspectRatio: '1/1',
                        borderRadius: '10px',
                        backgroundColor: c,
                        border: config.color === c ? '2px solid #d4af37' : '2px solid transparent',
                        cursor: 'pointer',
                        transform: config.color === c ? 'scale(1.05)' : 'scale(1)'
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Import Image */}
              <div style={{ marginTop: '20px' }}>
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#d4af37', marginBottom: '12px' }}>🖼️ PERSONNALISATION VISUELLE</div>
                <label style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '24px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '2px dashed rgba(212,175,55,0.3)',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}>
                  <span style={{ fontSize: '32px', marginBottom: '8px' }}>📷</span>
                  <span style={{ fontSize: '12px', marginBottom: '4px', color: '#d4af37' }}>Importer votre design</span>
                  <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)' }}>JPG, PNG, SVG</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                </label>
              </div>

              {/* Bibliothèque */}
              <div style={{ marginTop: '12px' }}>
                <button
                  onClick={() => setShowLibrary(true)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: 'rgba(212,175,55,0.1)',
                    border: '1px solid rgba(212,175,55,0.3)',
                    borderRadius: '10px',
                    color: '#d4af37',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  📚 Bibliothèque NOMAD
                </button>
              </div>

              {/* POSITION DE L'IMAGE - FONCTIONNALITÉ IMPORTANTE */}
              {config.customImage && (
                <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(212,175,55,0.05)', borderRadius: '10px', border: '1px solid rgba(212,175,55,0.2)' }}>
                  <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#d4af37', marginBottom: '10px' }}>📍 POSITIONNEMENT DE L'IMAGE</div>
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', marginBottom: '4px' }}>
                      <span>↔️ Horizontal X</span>
                      <span style={{ color: '#d4af37' }}>{config.imagePosition.x}</span>
                    </div>
                    <input 
                      type="range" 
                      min="-1" 
                      max="1" 
                      step="0.01" 
                      value={config.imagePosition.x} 
                      onChange={e => setConfig(prev => ({ ...prev, imagePosition: { ...prev.imagePosition, x: parseFloat(e.target.value) } }))} 
                      style={{ width: '100%' }} 
                    />
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', marginBottom: '4px' }}>
                      <span>↕️ Vertical Y</span>
                      <span style={{ color: '#d4af37' }}>{config.imagePosition.y}</span>
                    </div>
                    <input 
                      type="range" 
                      min="-0.8" 
                      max="1.2" 
                      step="0.01" 
                      value={config.imagePosition.y} 
                      onChange={e => setConfig(prev => ({ ...prev, imagePosition: { ...prev.imagePosition, y: parseFloat(e.target.value) } }))} 
                      style={{ width: '100%' }} 
                    />
                  </div>
                  <button 
                    onClick={() => setConfig(prev => ({ ...prev, customImage: null, imagePosition: { x: 0, y: 0 } }))} 
                    style={{ marginTop: '10px', width: '100%', padding: '6px', background: 'rgba(255,0,0,0.2)', border: '1px solid rgba(255,0,0,0.3)', borderRadius: '6px', color: '#ff6666', cursor: 'pointer', fontSize: '10px' }}
                  >
                    Supprimer l'image
                  </button>
                </div>
              )}

              {/* Avantages NOMAD */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginTop: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '9px', color: '#d4af37', background: 'rgba(212,175,55,0.05)', padding: '8px', borderRadius: '10px', border: '1px solid rgba(212,175,55,0.1)' }}>
                  👑 Excellence
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '9px', color: '#d4af37', background: 'rgba(212,175,55,0.05)', padding: '8px', borderRadius: '10px', border: '1px solid rgba(212,175,55,0.1)' }}>
                  🌿 Origine
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '9px', color: '#d4af37', background: 'rgba(212,175,55,0.05)', padding: '8px', borderRadius: '10px', border: '1px solid rgba(212,175,55,0.1)' }}>
                  🦷 Résilience
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '9px', color: '#d4af37', background: 'rgba(212,175,55,0.05)', padding: '8px', borderRadius: '10px', border: '1px solid rgba(212,175,55,0.1)' }}>
                  🛡️ Protection
                </div>
              </div>

              {/* Valider */}
              <button
                onClick={() => { setShowSuccess(true); setTimeout(() => setShowSuccess(false), 3000); }}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'linear-gradient(135deg, #d4af37, #b8960c)',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#0a0a0a',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  cursor: 'pointer',
                  marginTop: '20px'
                }}
              >
                👑 VALIDER MA CRÉATION NOMAD
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid rgba(212,175,55,0.2)', padding: '24px', textAlign: 'center', color: 'rgba(212,175,55,0.4)', fontSize: '11px' }}>
        <p>© 2024 NOMAD — PERFORMANCE & RÉSILIENCE. Tous droits réservés.</p>
        <p style={{ fontSize: '9px', marginTop: '8px' }}>👑 Couronne sobre | 🌿 Feuille de bambou | 🦷 Défenses d'éléphant</p>
      </footer>

      {/* MODAL BIBLIOTHÈQUE */}
      {showLibrary && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.95)',
          backdropFilter: 'blur(8px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }} onClick={() => { setShowLibrary(false); setLibraryTheme(null); }}>
          <div style={{
            backgroundColor: '#0a0a0a',
            borderRadius: '20px',
            border: '1px solid rgba(212,175,55,0.3)',
            width: '100%',
            maxWidth: '700px',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(212,175,55,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#d4af37', marginBottom: '2px' }}>📚 Bibliothèque NOMAD</h2>
                <p style={{ fontSize: '11px', color: 'rgba(212,175,55,0.6)' }}>Choisissez un visuel pour personnaliser</p>
              </div>
              <button onClick={() => { setShowLibrary(false); setLibraryTheme(null); }} style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '10px', padding: '6px 10px', cursor: 'pointer', color: '#d4af37' }}>✕</button>
            </div>
            
            <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
              {!libraryTheme ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px' }}>
                  {themes.map(theme => (
                    <button key={theme} onClick={() => setLibraryTheme(theme)} style={{
                      background: 'rgba(212,175,55,0.05)',
                      borderRadius: '12px',
                      padding: '16px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      border: '1px solid rgba(212,175,55,0.2)'
                    }}>
                      <div style={{ fontSize: '32px', marginBottom: '8px' }}>{theme === 'Streetwear' ? '👟' : theme === 'Nature' ? '🌿' : theme === 'Abstract' ? '🎨' : theme === 'Sport' ? '⚡' : '◻️'}</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#d4af37', marginBottom: '4px' }}>{theme}</div>
                      <div style={{ fontSize: '10px', color: 'rgba(212,175,55,0.5)' }}>{IMAGES_LIBRARY.filter(i => i.theme === theme).length} visuels</div>
                    </button>
                  ))}
                </div>
              ) : (
                <div>
                  <button onClick={() => setLibraryTheme(null)} style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '8px', padding: '6px 12px', color: '#d4af37', cursor: 'pointer', marginBottom: '16px', fontSize: '12px' }}>
                    ← Retour
                  </button>
                  <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#d4af37', marginBottom: '12px' }}>{libraryTheme}</h3>
                  <input 
                    type="text" 
                    placeholder="Rechercher..." 
                    value={librarySearch} 
                    onChange={e => setLibrarySearch(e.target.value)} 
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(212,175,55,0.3)',
                      borderRadius: '10px',
                      color: 'white',
                      marginBottom: '16px',
                      fontSize: '12px'
                    }} 
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '12px' }}>
                    {filteredImages.map(img => (
                      <button key={img.id} onClick={() => {
                        setConfig(prev => ({ ...prev, customImage: img.url }));
                        setShowLibrary(false);
                        setLibraryTheme(null);
                      }} style={{
                        aspectRatio: '1/1',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: '2px solid transparent'
                      }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = '#d4af37'}>
                        <img src={img.url} alt={img.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION */}
      {showSuccess && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: 'linear-gradient(135deg, #d4af37, #b8960c)',
          padding: '12px 20px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          zIndex: 100,
          animation: 'slideIn 0.3s ease-out',
          fontSize: '13px',
          color: '#0a0a0a',
          fontWeight: 'bold'
        }}>
          ✓ Configuration NOMAD validée avec succès !
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        a:hover { color: #d4af37 !important; }
        button:hover { opacity: 0.9; transform: translateY(-1px); }
        input[type=range] { -webkit-appearance: none; height: 3px; background: rgba(255,255,255,0.1); border-radius: 2px; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; background: #d4af37; border-radius: 50%; cursor: pointer; }
      `}</style>
    </div>
  );
}