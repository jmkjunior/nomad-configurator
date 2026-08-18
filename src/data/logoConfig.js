// ============================================================================
// CONFIGURATION DU LOGO NOMAD PAR TYPE DE PRODUIT
// ============================================================================

export const LOGO_CONFIG = {
  // Configuration par défaut
  default: {
    scale: 0.65,           // Taille du logo (0-1)
    positionY: 0.45,       // Position verticale
    positionZ: 0.75,       // Position en profondeur
    opacity: 1,            // Opacité
    rotation: 0,           // Rotation en degrés
    maxSize: 0.9,          // Taille maximale (ne pas dépasser)
    margin: 0.05           // Marge par rapport aux bords
  },
  
  // Ballons (sphère)
  ballon: {
    scale: 0.55,
    positionY: 0.35,
    positionZ: 0.88,
    opacity: 1,
    rotation: 0,
    maxSize: 0.7,
    margin: 0.08,
    isSphere: true
  },
  
  // T-shirts (cylindre fin)
  tshirt: {
    scale: 0.6,
    positionY: 0.45,
    positionZ: 0.72,
    opacity: 1,
    rotation: 0,
    maxSize: 0.85,
    margin: 0.05
  },
  
  // Hoodies (cylindre épais)
  hoodie: {
    scale: 0.65,
    positionY: 0.48,
    positionZ: 0.75,
    opacity: 1,
    rotation: 0,
    maxSize: 0.9,
    margin: 0.05
  },
  
  // Pantalons (cylindre long)
  pantalon: {
    scale: 0.5,
    positionY: 0.4,
    positionZ: 0.68,
    opacity: 1,
    rotation: 0,
    maxSize: 0.7,
    margin: 0.05
  },
  
  // Shorts (cylindre court)
  short: {
    scale: 0.55,
    positionY: 0.42,
    positionZ: 0.7,
    opacity: 1,
    rotation: 0,
    maxSize: 0.75,
    margin: 0.05
  },
  
  // Vestes (cylindre large)
  veste: {
    scale: 0.6,
    positionY: 0.48,
    positionZ: 0.78,
    opacity: 1,
    rotation: 0,
    maxSize: 0.85,
    margin: 0.05
  },
  
  // Casquettes (demi-sphère)
  casquette: {
    scale: 0.45,
    positionY: 0.35,
    positionZ: 0.68,
    opacity: 1,
    rotation: 0,
    maxSize: 0.6,
    margin: 0.05,
    isTop: true
  },
  
  // Gants (boîte)
  gant: {
    scale: 0.5,
    positionY: 0.4,
    positionZ: 0.7,
    opacity: 1,
    rotation: 0,
    maxSize: 0.7,
    margin: 0.05
  },
  
  // Sacs (boîte rectangulaire)
  sac: {
    scale: 0.55,
    positionY: 0.42,
    positionZ: 0.7,
    opacity: 1,
    rotation: 0,
    maxSize: 0.75,
    margin: 0.05
  }
};

// Détection du type de produit
export const detectProductType = (productName) => {
  const name = productName.toLowerCase();
  
  if (name.includes('ballon') || name.includes('football') || name.includes('basket') || name.includes('rugby') || name.includes('volley')) {
    return 'ballon';
  }
  if (name.includes('t-shirt') || name.includes('débardeur') || name.includes('tee')) {
    return 'tshirt';
  }
  if (name.includes('hoodie') || name.includes('sweat') || name.includes('pull')) {
    return 'hoodie';
  }
  if (name.includes('pantalon') || name.includes('jean') || name.includes('jogging') || name.includes('legging')) {
    return 'pantalon';
  }
  if (name.includes('short') || name.includes('bermuda')) {
    return 'short';
  }
  if (name.includes('veste') || name.includes('bomber') || name.includes('doudoune') || name.includes('manteau')) {
    return 'veste';
  }
  if (name.includes('casquette') || name.includes('bonnet') || name.includes('beanie')) {
    return 'casquette';
  }
  if (name.includes('gant') || name.includes('mitaine')) {
    return 'gant';
  }
  if (name.includes('sac') || name.includes('bag')) {
    return 'sac';
  }
  return 'default';
};

// Obtenir la configuration adaptée au produit
export const getLogoConfig = (productName) => {
  const type = detectProductType(productName);
  return LOGO_CONFIG[type] || LOGO_CONFIG.default;
};