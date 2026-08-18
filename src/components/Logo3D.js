// ============================================================================
// COMPOSANT 3D DU LOGO NOMAD
// ============================================================================

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createNomadLogoTexture, createLogoMaterial, calculateOptimalLogoSize } from '../utils/logoManager';
import { getLogoConfig } from '../data/logoConfig';

export const Logo3D = ({ productName, technique, color, position = null, customScale = null }) => {
  const logoRef = useRef(null);
  const textureRef = useRef(null);
  
  useEffect(() => {
    // Obtenir la configuration adaptée au produit
    const config = getLogoConfig(productName);
    
    // Calculer la taille optimale
    let scale = customScale || config.scale;
    scale = calculateOptimalLogoSize(
      detectProductType(productName),
      scale,
      config.maxSize,
      config.margin
    );
    
    // Créer la texture du logo
    const texture = createNomadLogoTexture({
      primaryColor: '#d4af37',
      accentColor: technique === 'bleach' ? '#f59e0b' : technique === 'embroidery' ? '#3b82f6' : '#ec4899'
    });
    textureRef.current = texture;
    
    // Créer le matériau
    const material = createLogoMaterial(texture, technique);
    
    // Créer le plan du logo
    const geometry = new THREE.PlaneGeometry(scale, scale);
    const logoPlane = new THREE.Mesh(geometry, material);
    
    // Positionner le logo
    const usePosition = position || {
      x: 0,
      y: config.positionY,
      z: config.positionZ
    };
    
    logoPlane.position.set(usePosition.x, usePosition.y, usePosition.z);
    logoPlane.castShadow = false;
    logoPlane.receiveShadow = false;
    
    if (logoRef.current && logoRef.current.parent) {
      // Nettoyer l'ancien logo
      if (logoRef.current.parent.children.includes(logoRef.current)) {
        logoRef.current.parent.remove(logoRef.current);
      }
    }
    
    // Stocker la référence
    logoRef.current = logoPlane;
    
    return () => {
      // Nettoyage
      if (textureRef.current) textureRef.current.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, [productName, technique, color, customScale, position]);
  
  return logoRef.current;
};

// Fonction helper pour détecter le type de produit
const detectProductType = (productName) => {
  const name = productName.toLowerCase();
  if (name.includes('ballon')) return 'ballon';
  if (name.includes('t-shirt')) return 'tshirt';
  if (name.includes('hoodie')) return 'hoodie';
  if (name.includes('pantalon')) return 'pantalon';
  if (name.includes('short')) return 'short';
  if (name.includes('veste')) return 'veste';
  return 'default';
};