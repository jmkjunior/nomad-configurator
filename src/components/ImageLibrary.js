import React, { useState } from 'react';
import { styles } from '../styles/styles.js';
import { X, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { IMAGES_LIBRARY } from '../data/imagesLibrary.js';

export const ImageLibrary = ({ isOpen, onClose, onSelectImage }) => {
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const themes = IMAGES_LIBRARY.themes;
  const selectedThemeData = themes.find(t => t.id === selectedTheme);
  
  const filteredImages = selectedThemeData?.images.filter(img =>
    img.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContainer} onClick={e => e.stopPropagation()}>
        
        {/* Modal Header */}
        <div style={styles.modalHeader}>
          <div>
            <h2 style={styles.modalTitle}>📚 Bibliothèque de visuels</h2>
            <p style={styles.modalSubtitle}>Choisissez une image pour personnaliser votre produit</p>
          </div>
          <button onClick={onClose} style={styles.modalCloseBtn}>
            <X size={24} />
          </button>
        </div>

        {/* Themes Grid */}
        {!selectedTheme ? (
          <div style={styles.modalBody}>
            <div style={styles.themesGrid}>
              {themes.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme.id)}
                  style={styles.themeCard}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <div style={styles.themeIcon}>{theme.icon}</div>
                  <h3 style={styles.themeName}>{theme.name}</h3>
                  <p style={styles.themeDescription}>{theme.description}</p>
                  <div style={styles.themeImagesCount}>
                    {theme.images.length} visuels
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          // Images Grid by Theme
          <div style={styles.modalBody}>
            {/* Theme Header */}
            <div style={styles.themeHeader}>
              <button
                onClick={() => setSelectedTheme(null)}
                style={styles.backButton}
              >
                <ChevronLeft size={20} /> Tous les thèmes
              </button>
              <div style={styles.themeTitleSection}>
                <span style={styles.themeTitleIcon}>{selectedThemeData?.icon}</span>
                <h3 style={styles.themeTitle}>{selectedThemeData?.name}</h3>
                <p style={styles.themeTitleDesc}>{selectedThemeData?.description}</p>
              </div>
            </div>

            {/* Search Bar */}
            <div style={styles.searchContainer}>
              <Search size={18} style={styles.searchIcon} />
              <input
                type="text"
                placeholder="Rechercher une image..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={styles.searchInput}
              />
            </div>

            {/* Images Grid */}
            <div style={styles.imagesGrid}>
              {filteredImages.map(image => (
                <button
                  key={image.id}
                  onClick={() => {
                    onSelectImage(image.url);
                    onClose();
                  }}
                  style={styles.imageCard}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <img src={image.url} alt={image.name} style={styles.imageCardImg} />
                  <div style={styles.imageCardOverlay}>
                    <span style={styles.imageCardName}>{image.name}</span>
                    <button style={styles.imageCardSelectBtn}>Sélectionner</button>
                  </div>
                </button>
              ))}
            </div>

            {filteredImages.length === 0 && (
              <div style={styles.noResults}>
                <p>Aucune image trouvée</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};