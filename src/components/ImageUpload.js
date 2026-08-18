import React, { useState } from 'react';
import { styles } from '../styles/styles.js';
import { UploadCloud, X, Image as ImageIcon, CheckCircle } from 'lucide-react';

export const ImageUpload = ({ onImageSelect, currentImage }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        onImageSelect(ev.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        onImageSelect(ev.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const removeImage = () => {
    onImageSelect(null);
  };

  return (
    <div style={styles.imageUploadContainer}>
      {!currentImage ? (
        <div
          style={{
            ...styles.imageUploadArea,
            ...(isDragging ? styles.imageUploadAreaDragging : {})
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <UploadCloud size={40} style={styles.imageUploadIcon} />
          <p style={styles.imageUploadText}>Glissez votre image ici</p>
          <p style={styles.imageUploadSubtext}>ou</p>
          <label style={styles.imageUploadButton}>
            Parcourir
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
          </label>
          <p style={styles.imageUploadFormat}>PNG, JPG, SVG jusqu'à 5MB</p>
        </div>
      ) : (
        <div style={styles.imagePreviewContainer}>
          <div style={styles.imagePreviewWrapper}>
            <img src={currentImage} alt="Preview" style={styles.imagePreview} />
            <button onClick={removeImage} style={styles.imageRemoveBtn}>
              <X size={16} />
            </button>
          </div>
          <div style={styles.imagePreviewInfo}>
            <CheckCircle size={14} style={{ color: '#22c55e' }} />
            <span style={styles.imagePreviewText}>Image importée avec succès</span>
          </div>
        </div>
      )}
    </div>
  );
};