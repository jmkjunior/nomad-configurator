// ============================================================================
// STYLES AJOUTÉS POUR L'IMPORT D'IMAGES ET BIBLIOTHÈQUE
// ============================================================================

export const styles = {
  // ... (vos styles existants)

  // Image Upload
  imageUploadContainer: {
    marginBottom: '24px'
  },
  imageUploadArea: {
    border: '2px dashed rgba(255,255,255,0.2)',
    borderRadius: '16px',
    padding: '32px',
    textAlign: 'center',
    background: 'rgba(255,255,255,0.03)',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  imageUploadAreaDragging: {
    borderColor: '#3b82f6',
    background: 'rgba(59,130,246,0.1)'
  },
  imageUploadIcon: {
    color: 'rgba(255,255,255,0.4)',
    marginBottom: '16px'
  },
  imageUploadText: {
    color: 'white',
    fontSize: '14px',
    marginBottom: '8px'
  },
  imageUploadSubtext: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: '12px',
    margin: '8px 0'
  },
  imageUploadButton: {
    display: 'inline-block',
    padding: '8px 24px',
    background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
    borderRadius: '8px',
    color: 'white',
    fontSize: '14px',
    cursor: 'pointer',
    marginTop: '12px',
    border: 'none'
  },
  imageUploadFormat: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: '10px',
    marginTop: '12px'
  },
  imagePreviewContainer: {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '16px',
    padding: '16px',
    textAlign: 'center'
  },
  imagePreviewWrapper: {
    position: 'relative',
    display: 'inline-block'
  },
  imagePreview: {
    width: '120px',
    height: '120px',
    objectFit: 'cover',
    borderRadius: '12px',
    border: '2px solid #3b82f6'
  },
  imageRemoveBtn: {
    position: 'absolute',
    top: '-8px',
    right: '-8px',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: '#ef4444',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  imagePreviewInfo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginTop: '12px'
  },
  imagePreviewText: {
    fontSize: '12px',
    color: '#22c55e'
  },

  // Modal Library
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    backdropFilter: 'blur(8px)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px'
  },
  modalContainer: {
    backgroundColor: '#0a0a0a',
    borderRadius: '24px',
    border: '1px solid rgba(255,255,255,0.1)',
    width: '100%',
    maxWidth: '900px',
    maxHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
  },
  modalHeader: {
    padding: '20px 24px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '4px'
  },
  modalSubtitle: {
    fontSize: '12px',
    color: 'rgba(255,255,255,0.4)'
  },
  modalCloseBtn: {
    background: 'rgba(255,255,255,0.1)',
    border: 'none',
    borderRadius: '12px',
    padding: '8px',
    cursor: 'pointer',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalBody: {
    padding: '24px',
    overflowY: 'auto',
    flex: 1
  },

  // Themes Grid
  themesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '16px'
  },
  themeCard: {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '16px',
    padding: '20px',
    textAlign: 'center',
    cursor: 'pointer',
    border: '1px solid rgba(255,255,255,0.1)',
    transition: 'all 0.3s ease',
    width: '100%'
  },
  themeIcon: {
    fontSize: '40px',
    marginBottom: '12px'
  },
  themeName: {
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '8px'
  },
  themeDescription: {
    fontSize: '11px',
    color: 'rgba(255,255,255,0.4)',
    marginBottom: '12px'
  },
  themeImagesCount: {
    fontSize: '10px',
    color: '#3b82f6',
    background: 'rgba(59,130,246,0.2)',
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '20px'
  },

  // Theme Header
  themeHeader: {
    marginBottom: '24px'
  },
  backButton: {
    background: 'rgba(255,255,255,0.05)',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 16px',
    color: 'white',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '16px',
    fontSize: '13px'
  },
  themeTitleSection: {
    textAlign: 'center'
  },
  themeTitleIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '8px'
  },
  themeTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '8px'
  },
  themeTitleDesc: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.4)'
  },

  // Search
  searchContainer: {
    position: 'relative',
    marginBottom: '24px'
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'rgba(255,255,255,0.3)'
  },
  searchInput: {
    width: '100%',
    padding: '12px 12px 12px 40px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    color: 'white',
    fontSize: '14px',
    outline: 'none'
  },

  // Images Grid
  imagesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '16px'
  },
  imageCard: {
    position: 'relative',
    aspectRatio: '1/1',
    borderRadius: '12px',
    overflow: 'hidden',
    cursor: 'pointer',
    border: 'none',
    padding: 0,
    background: 'transparent',
    transition: 'transform 0.3s ease'
  },
  imageCardImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  imageCardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    opacity: 0,
    transition: 'opacity 0.3s ease'
  },
  imageCardName: {
    fontSize: '11px',
    color: 'white',
    marginBottom: '8px'
  },
  imageCardSelectBtn: {
    background: '#3b82f6',
    border: 'none',
    borderRadius: '20px',
    padding: '4px 12px',
    color: 'white',
    fontSize: '10px',
    cursor: 'pointer'
  },
  noResults: {
    textAlign: 'center',
    padding: '40px',
    color: 'rgba(255,255,255,0.4)'
  }
};

// Ajouter le hover pour imageCardOverlay
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    .image-card:hover .image-card-overlay {
      opacity: 1 !important;
    }
  `;
  document.head.appendChild(style);
}