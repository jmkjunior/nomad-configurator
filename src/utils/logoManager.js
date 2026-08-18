// ============================================================================
// GESTIONNAIRE DU LOGO NOMAD - VERSION COMPLÈTE
// ============================================================================

import * as THREE from 'three';

// Charger le logo officiel depuis le dossier public
export const loadOfficialLogo = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  
  // Charger l'image depuis le dossier public
  const img = new Image();
  img.src = '/logo_officiel.png';
  
  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height) * 0.8;
    const x = (canvas.width - size) / 2;
    const y = (canvas.height - size) / 2;
    ctx.drawImage(img, x, y, size, size);
    canvas.needsUpdate = true;
  };
  
  // Fallback si l'image n'est pas trouvée (logo texte)
  img.onerror = () => {
    ctx.fillStyle = '#d4af37';
    ctx.font = 'Bold 60px "Arial Black", Impact';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NOMAD', canvas.width / 2, canvas.height / 2);
    ctx.font = '24px Arial';
    ctx.fillStyle = '#3b82f6';
    ctx.fillText('PERFORMANCE & RÉSILIENCE', canvas.width / 2, canvas.height / 2 + 80);
    ctx.font = '18px Arial';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('BY YOU', canvas.width / 2, canvas.height / 2 + 130);
  };
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
};

// Configuration du logo par type de produit
export const LOGO_POSITIONS = {
  default: { scale: 0.65, posY: 0.45, posZ: 0.75, margin: 0.05, maxSize: 0.9 },
  ballon: { scale: 0.55, posY: 0.35, posZ: 0.88, margin: 0.08, maxSize: 0.7, isSphere: true },
  tshirt: { scale: 0.6, posY: 0.45, posZ: 0.72, margin: 0.05, maxSize: 0.85 },
  hoodie: { scale: 0.65, posY: 0.48, posZ: 0.75, margin: 0.05, maxSize: 0.9 },
  pantalon: { scale: 0.5, posY: 0.4, posZ: 0.68, margin: 0.05, maxSize: 0.7 },
  short: { scale: 0.55, posY: 0.42, posZ: 0.7, margin: 0.05, maxSize: 0.75 },
  veste: { scale: 0.6, posY: 0.48, posZ: 0.78, margin: 0.05, maxSize: 0.85 },
  casquette: { scale: 0.45, posY: 0.35, posZ: 0.68, margin: 0.05, maxSize: 0.6, isTop: true },
  gant: { scale: 0.5, posY: 0.4, posZ: 0.7, margin: 0.05, maxSize: 0.7 },
  sac: { scale: 0.55, posY: 0.42, posZ: 0.7, margin: 0.05, maxSize: 0.75 }
};

// Détecter le type de produit
export const detectProductType = (productName) => {
  const name = productName.toLowerCase();
  if (name.includes('ballon') || name.includes('football') || name.includes('basket') || name.includes('rugby') || name.includes('volley')) return 'ballon';
  if (name.includes('t-shirt') || name.includes('débardeur') || name.includes('tee')) return 'tshirt';
  if (name.includes('hoodie') || name.includes('sweat') || name.includes('pull')) return 'hoodie';
  if (name.includes('pantalon') || name.includes('jean') || name.includes('jogging') || name.includes('legging')) return 'pantalon';
  if (name.includes('short') || name.includes('bermuda')) return 'short';
  if (name.includes('veste') || name.includes('bomber') || name.includes('doudoune') || name.includes('manteau')) return 'veste';
  if (name.includes('casquette') || name.includes('bonnet') || name.includes('beanie')) return 'casquette';
  if (name.includes('gant') || name.includes('mitaine')) return 'gant';
  if (name.includes('sac') || name.includes('bag')) return 'sac';
  return 'default';
};

// Obtenir la configuration du logo pour un produit
export const getLogoConfig = (productName) => {
  const type = detectProductType(productName);
  return LOGO_POSITIONS[type] || LOGO_POSITIONS.default;
};

// Calculer la taille optimale du logo
export const calculateOptimalLogoSize = (productType, baseScale, maxSize = 0.9, margin = 0.05) => {
  let finalScale = Math.min(baseScale, maxSize);
  finalScale = finalScale * (1 - margin);
  return finalScale;
};

// Créer le matériau du logo selon la technique
export const createLogoMaterial = (texture, technique = 'sublimation') => {
  const materials = {
    sublimation: { roughness: 0.3, metalness: 0.1, emissive: new THREE.Color(0x1a3a5a), emissiveIntensity: 0.05 },
    embroidery: { roughness: 0.8, metalness: 0.0, emissive: new THREE.Color(0x000000), emissiveIntensity: 0 },
    bleach: { roughness: 0.6, metalness: 0.0, emissive: new THREE.Color(0x442200), emissiveIntensity: 0.15 }
  };
  
  const mat = materials[technique] || materials.sublimation;
  
  return new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    side: THREE.DoubleSide,
    roughness: mat.roughness,
    metalness: mat.metalness,
    emissive: mat.emissive,
    emissiveIntensity: mat.emissiveIntensity
  });
};

// Vérifier si le logo est dans les limites
export const isLogoWithinBounds = (logoScale, productWidth, productHeight, margin = 0.05) => {
  const maxAllowedWidth = productWidth * (1 - margin * 2);
  const maxAllowedHeight = productHeight * (1 - margin * 2);
  return logoScale <= maxAllowedWidth && logoScale <= maxAllowedHeight;
};