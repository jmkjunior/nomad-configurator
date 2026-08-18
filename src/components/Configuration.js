import React, { useState } from 'react';
import { styles } from '../styles/styles.js';
import { TECHNIQUES } from '../data/techniques.js';
import { ImageUpload } from './ImageUpload.js';
import { ImageLibrary } from './ImageLibrary.js';
import { Library, UploadCloud } from 'lucide-react';

export const Configuration = ({ config, onUpdateConfig, totalPrice, tech }) => {
  const [showLibrary, setShowLibrary] = useState(false);

  const handleImageSelect = (imageUrl) => {
    onUpdateConfig({ customImage: imageUrl });
  };

  return (
    <>
      <div style={styles.card}>
        <div style={styles.cardHeader}>⚙️ Configuration</div>
        <div style={styles.cardBody}>
          
          {/* Techniques */}
          <div>
            <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'rgba(255,255,255,0.4)', marginBottom: '12px' }}>
              🎨 TECHNIQUE DE PERSONNALISATION
            </div>
            {Object.entries(TECHNIQUES).map(([id, t]) => (
              <button
                key={id}
                onClick={() => onUpdateConfig({ technique: id })}
                style={{
                  ...styles.techBtn,
                  ...(config.technique === id ? { ...styles.techBtnActive, borderColor: t.color } : {})
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold' }}>{t.name}</span>
                  <span style={{ color: t.color, fontSize: '12px' }}>+{t.price.toLocaleString()} F</span>
                </div>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
                  {t.description}
                </div>
                {config.technique === id && (
                  <div style={{ fontSize: '10px', color: '#3b82f6', marginTop: '8px' }}>✓ Technique active</div>
                )}
              </button>
            ))}
          </div>

          {/* Couleurs */}
          <div style={{ marginTop: '24px' }}>
            <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'rgba(255,255,255,0.4)', marginBottom: '12px' }}>
              🎨 COULEUR DU PRODUIT
            </div>
            <div style={styles.colorGrid}>
              {['#0a0a0a', '#ffffff', '#2563eb', '#dc2626', '#16a34a', '#eab308', '#ec4899', '#8b5cf6', '#f97316', '#06b6d4'].map(c => (
                <button
                  key={c}
                  onClick={() => onUpdateConfig({ color: c })}
                  style={{
                    ...styles.colorBtn,
                    backgroundColor: c,
                    ...(config.color === c ? styles.colorBtnActive : {})
                  }}
                />
              ))}
            </div>
          </div>

          {/* Upload Image & Bibliothèque */}
          <div style={{ marginTop: '24px' }}>
            <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'rgba(255,255,255,0.4)', marginBottom: '12px' }}>
              🖼️ PERSONNALISATION VISUELLE
            </div>
            
            <ImageUpload 
              onImageSelect={handleImageSelect}
              currentImage={config.customImage}
            />
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button
                onClick={() => setShowLibrary(true)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '12px',
                  background: 'rgba(59,130,246,0.2)',
                  border: '1px solid rgba(59,130,246,0.3)',
                  borderRadius: '12px',
                  color: '#60a5fa',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                <Library size={18} /> Bibliothèque
              </button>
            </div>
          </div>

          {/* Position de l'image (si image importée) */}
          {config.customImage && (
            <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'rgba(255,255,255,0.4)', marginBottom: '12px' }}>
                📍 POSITION DE L'IMAGE
              </div>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '4px' }}>
                  <span>Horizontal X</span>
                  <span style={{ color: '#3b82f6' }}>{config.imagePosition?.x || 0}</span>
                </div>
                <input
                  type="range"
                  min="-1"
                  max="1"
                  step="0.01"
                  value={config.imagePosition?.x || 0}
                  onChange={(e) => onUpdateConfig({ 
                    imagePosition: { ...config.imagePosition, x: parseFloat(e.target.value) } 
                  })}
                  style={{ width: '100%', accentColor: '#3b82f6' }}
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '4px' }}>
                  <span>Vertical Y</span>
                  <span style={{ color: '#3b82f6' }}>{config.imagePosition?.y || 0}</span>
                </div>
                <input
                  type="range"
                  min="-0.8"
                  max="1.2"
                  step="0.01"
                  value={config.imagePosition?.y || 0}
                  onChange={(e) => onUpdateConfig({ 
                    imagePosition: { ...config.imagePosition, y: parseFloat(e.target.value) } 
                  })}
                  style={{ width: '100%', accentColor: '#3b82f6' }}
                />
              </div>
            </div>
          )}

          {/* Avantages */}
          <div style={styles.advantages}>
            <div style={styles.advantageItem}>🚚 Livraison 14j</div>
            <div style={styles.advantageItem}>🔒 Paiement sécurisé</div>
            <div style={styles.advantageItem}>✅ Garantie 2 ans</div>
            <div style={styles.advantageItem}>❤️ Satisfait ou remboursé</div>
          </div>
        </div>
      </div>

      {/* Modal Bibliothèque */}
      <ImageLibrary
        isOpen={showLibrary}
        onClose={() => setShowLibrary(false)}
        onSelectImage={handleImageSelect}
      />
    </>
  );
};