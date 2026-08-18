import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
 
// ============================================================================
// CONSTANTES
// ============================================================================
const DECAL_DEPTH = 10; // profondeur de projection du décal (large = couvre toute surface)
 
// ============================================================================
// CHARGEMENT DE LA TEXTURE DU LOGO
// ============================================================================
const loadLogoTexture = (src, onLoad) => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
 
  const img = new Image();
  img.crossOrigin = 'Anonymous';
 
  img.onload = () => {
    ctx.clearRect(0, 0, 512, 512);
    // Centrer l'image dans le canvas carré
    const ratio = img.width / img.height;
    let dw = 512, dh = 512;
    if (ratio > 1) dh = 512 / ratio;
    else dw = 512 * ratio;
    ctx.drawImage(img, (512 - dw) / 2, (512 - dh) / 2, dw, dh);
    onLoad(new THREE.CanvasTexture(canvas));
  };
 
  img.onerror = () => {
    // Fallback texte NOMAD si image introuvable
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NOMAD', 256, 256);
    onLoad(new THREE.CanvasTexture(canvas));
  };
 
  img.src = src || '/logo_officiel.png';
};
 
// ============================================================================
// CONFIG PRODUIT (forme de base si pas de GLB fourni)
// ============================================================================
const getProductConfig = (productName) => {
  const n = (productName || '').toLowerCase();
  if (n.includes('ballon') || n.includes('ball'))
    return { type: 'sphere', radius: 0.85, scale: 1.2, posY: 0.1 };
  if (n.includes('hoodie'))
    return { type: 'cylinder', radiusTop: 0.75, radiusBottom: 0.82, height: 1.35, scale: 1.15, posY: 0.15 };
  if (n.includes('pantalon') || n.includes('jean') || n.includes('jogging'))
    return { type: 'cylinder', radiusTop: 0.55, radiusBottom: 0.6, height: 1.5, scale: 1.0, posY: 0.1 };
  if (n.includes('short'))
    return { type: 'cylinder', radiusTop: 0.6, radiusBottom: 0.65, height: 0.7, scale: 1.0, posY: 0.1 };
  if (n.includes('casquette') || n.includes('bonnet'))
    return { type: 'sphere', radius: 0.55, scale: 1.0, posY: 0.1 };
  // Défaut : t-shirt / haut
  return { type: 'cylinder', radiusTop: 0.65, radiusBottom: 0.72, height: 1.25, scale: 1.1, posY: 0.15 };
};
 
// ============================================================================
// CALCUL DU POINT DE SURFACE LE PLUS EN AVANT (raycasting interne)
// Fonctionne sur TOUT mesh (GLB, sphère, cylindre, géométrie custom)
// ============================================================================
const getFrontSurfacePoint = (mesh, scene, camera) => {
  // On lance un rayon depuis la caméra vers le centre du mesh
  const raycaster = new THREE.Raycaster();
  const meshCenter = new THREE.Vector3();
  const box = new THREE.Box3().setFromObject(mesh);
  box.getCenter(meshCenter);
 
  // Direction caméra → centre du mesh
  const dir = meshCenter.clone().sub(camera.position).normalize();
  raycaster.set(camera.position, dir);
 
  // On cherche l'intersection la plus proche sur ce mesh (et ses enfants si GLB)
  const targets = [];
  mesh.traverse(child => { if (child.isMesh) targets.push(child); });
  const hits = raycaster.intersectObjects(targets, false);
 
  if (hits.length > 0) {
    return {
      point: hits[0].point.clone(),
      normal: hits[0].face.normal.clone().transformDirection(hits[0].object.matrixWorld),
    };
  }
 
  // Fallback : point devant le centre
  return {
    point: meshCenter.clone().add(dir.negate().multiplyScalar(0.1)),
    normal: dir.negate(),
  };
};
 
// ============================================================================
// PLACEMENT DU DÉCAL — fonctionne sur tout type de mesh
// ============================================================================
const placeDecal = ({
  scene,
  targetMesh,      // le mesh THREE.js (primitif ou GLB)
  camera,
  logoTexture,
  size = 0.55,     // taille du décal (ajustable)
  offsetX = 0,     // décalage horizontal
  offsetY = 0,     // décalage vertical
  existingDecal,   // référence au décal précédent pour le supprimer
}) => {
  // 1. Supprimer l'ancien décal
  if (existingDecal) {
    scene.remove(existingDecal);
    existingDecal.geometry?.dispose();
    existingDecal.material?.dispose();
  }
 
  // 2. S'assurer que les matrices monde sont à jour — CRITIQUE
  scene.updateMatrixWorld(true);
  targetMesh.updateMatrixWorld(true);
 
  // 3. Trouver le vrai point sur la surface via raycasting
  const { point, normal } = getFrontSurfacePoint(targetMesh, scene, camera);
 
  // 4. Appliquer les offsets (déplacement X/Y du logo)
  // On calcule les axes perpendiculaires à la normale
  const up = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(up, normal).normalize();
  const realUp = new THREE.Vector3().crossVectors(normal, right).normalize();
  point.addScaledVector(right, offsetX);
  point.addScaledVector(realUp, offsetY);
  // Petite avance sur la normale pour éviter le z-fighting
  point.addScaledVector(normal, 0.002);
 
  // 5. Orientation du décal alignée sur la normale de surface
  const euler = new THREE.Euler();
  const lookMatrix = new THREE.Matrix4();
  lookMatrix.lookAt(new THREE.Vector3(0, 0, 0), normal, up);
  euler.setFromRotationMatrix(lookMatrix);
 
  // 6. Trouver le mesh cible (premier enfant mesh si GLB, sinon le mesh lui-même)
  let decalTarget = targetMesh;
  if (!targetMesh.geometry) {
    targetMesh.traverse(child => {
      if (child.isMesh && !decalTarget.geometry) decalTarget = child;
    });
  }
 
  // 7. Créer DecalGeometry
  const decalSize = new THREE.Vector3(size, size, DECAL_DEPTH);
  let decalGeo;
  try {
    decalGeo = new DecalGeometry(decalTarget, point, euler, decalSize);
  } catch (e) {
    console.warn('DecalGeometry failed, using plane fallback', e);
    // Fallback : plane simple si DecalGeometry échoue (ex: géométrie non-indexée)
    decalGeo = new THREE.PlaneGeometry(size, size);
  }
 
  // 8. Matériau du décal
  const decalMat = new THREE.MeshStandardMaterial({
    map: logoTexture,
    transparent: true,
    alphaTest: 0.05,       // coupe les pixels quasi-transparents
    depthTest: true,
    depthWrite: false,     // évite les artefacts de z-fighting
    polygonOffset: true,
    polygonOffsetFactor: -8,
    polygonOffsetUnits: -8,
    roughness: 0.6,
    metalness: 0.05,
  });
 
  const decal = new THREE.Mesh(decalGeo, decalMat);
  decal.name = 'logo_decal';
  decal.renderOrder = 999; // toujours au-dessus
  scene.add(decal);
 
  return decal;
};
 
// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================
export const ModelViewer = ({
  product,          // nom du produit (string)
  color = '#1a1a2e',
  technique,
  customImage,      // image uploadée par l'utilisateur (base64 ou URL)
  imagePosition = { x: 0, y: 0 },
  logoSrc,          // chemin vers le logo (défaut: /logo_officiel.png)
  logoSize = 0.55,  // taille du décal
  glbUrl,           // URL d'un modèle GLB (optionnel)
}) => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const meshRef = useRef(null);
  const decalRef = useRef(null);
  const frameRef = useRef(null);
  const rendererRef = useRef(null);
 
  // ── INIT SCÈNE ──────────────────────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    while (container.firstChild) container.removeChild(container.firstChild);
 
    const W = container.clientWidth;
    const H = container.clientHeight;
 
    // Scène
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    sceneRef.current = scene;
 
    // Caméra
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 1000);
    camera.position.set(0, 0.5, 4);
    cameraRef.current = camera;
 
    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    // Three.js r150+ : outputColorSpace remplace outputEncoding
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;
 
    // Contrôles orbitaux
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.3, 0);
    controls.minDistance = 1.5;
    controls.maxDistance = 8;
 
    // Lumières
    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(4, 8, 5); key.castShadow = true;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x8899ff, 0.4);
    fill.position.set(-4, 3, -3);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xE8FF1F, 0.2);
    rim.position.set(0, -3, -4);
    scene.add(rim);
 
    // Grille de sol
    const grid = new THREE.GridHelper(8, 24, 0x333333, 0x222222);
    grid.position.y = -1.2;
    grid.material.transparent = true;
    grid.material.opacity = 0.15;
    scene.add(grid);
 
    // ── CHARGEMENT DU MODÈLE ──────────────────────────────────────────────
    const cfg = getProductConfig(product);
 
    const onMeshReady = (mesh) => {
      meshRef.current = mesh;
 
      // Centrer et normaliser le modèle
      const box = new THREE.Box3().setFromObject(mesh);
      const center = new THREE.Vector3();
      box.getCenter(center);
      mesh.position.sub(center);
      mesh.position.y += 0.2;
 
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z);
      if (maxDim > 0) mesh.scale.multiplyScalar(2.2 / maxDim);
 
      scene.add(mesh);
      scene.updateMatrixWorld(true);
 
      // Appliquer la couleur
      applyColor(mesh, color);
 
      // Placer le décal logo
      loadLogoTexture(logoSrc, (tex) => {
        decalRef.current = placeDecal({
          scene, targetMesh: mesh, camera,
          logoTexture: tex,
          size: logoSize,
          offsetX: imagePosition.x,
          offsetY: imagePosition.y,
          existingDecal: decalRef.current,
        });
      });
    };
 
    if (glbUrl) {
      // Chargement GLB
      const loader = new GLTFLoader();
      loader.load(
        glbUrl,
        (gltf) => {
          const model = gltf.scene;
          onMeshReady(model);
        },
        undefined,
        (err) => {
          console.warn('GLB load failed, using primitive fallback', err);
          onMeshReady(buildPrimitive(cfg, color));
        }
      );
    } else {
      // Primitif Three.js
      onMeshReady(buildPrimitive(cfg, color));
    }
 
    // Animation
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
 
    // Resize
    const onResize = () => {
      const W = container.clientWidth, H = container.clientHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    };
    window.addEventListener('resize', onResize);
 
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameRef.current);
      renderer.dispose();
      if (container.contains(renderer.domElement))
        container.removeChild(renderer.domElement);
    };
  }, [product, glbUrl]);
 
  // ── MISE À JOUR COULEUR ──────────────────────────────────────────────────
  useEffect(() => {
    if (meshRef.current) applyColor(meshRef.current, color);
  }, [color]);
 
  // ── MISE À JOUR POSITION / TAILLE DU DÉCAL ──────────────────────────────
  useEffect(() => {
    if (!meshRef.current || !sceneRef.current || !cameraRef.current) return;
    loadLogoTexture(logoSrc, (tex) => {
      decalRef.current = placeDecal({
        scene: sceneRef.current,
        targetMesh: meshRef.current,
        camera: cameraRef.current,
        logoTexture: tex,
        size: logoSize,
        offsetX: imagePosition.x,
        offsetY: imagePosition.y,
        existingDecal: decalRef.current,
      });
    });
  }, [imagePosition, logoSize, logoSrc]);
 
  // ── IMAGE CUSTOM (uploadée par l'utilisateur) ────────────────────────────
  useEffect(() => {
    if (!customImage || !meshRef.current || !sceneRef.current || !cameraRef.current) return;
    loadLogoTexture(customImage, (tex) => {
      decalRef.current = placeDecal({
        scene: sceneRef.current,
        targetMesh: meshRef.current,
        camera: cameraRef.current,
        logoTexture: tex,
        size: logoSize,
        offsetX: imagePosition.x,
        offsetY: imagePosition.y,
        existingDecal: decalRef.current,
      });
    });
  }, [customImage]);
 
  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '450px', borderRadius: '12px', overflow: 'hidden' }}
    />
  );
};
 
// ============================================================================
// HELPERS
// ============================================================================
 
// Construire une primitive Three.js (fallback sans GLB)
function buildPrimitive(cfg, color) {
  let geo;
  if (cfg.type === 'sphere') {
    geo = new THREE.SphereGeometry(cfg.radius, 64, 64);
  } else {
    geo = new THREE.CylinderGeometry(cfg.radiusTop, cfg.radiusBottom, cfg.height, 64, 8);
  }
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: 0.75,
    metalness: 0.05,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.setScalar(cfg.scale);
  mesh.position.y = cfg.posY;
  mesh.castShadow = true;
  return mesh;
}
 
// Appliquer une couleur sur tout mesh (primitif ou GLB)
function applyColor(mesh, color) {
  const c = new THREE.Color(color);
  if (mesh.isMesh && mesh.material) {
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach(m => { if (m.color) m.color.set(c); });
    } else {
      if (mesh.material.color) mesh.material.color.set(c);
    }
  }
  mesh.traverse(child => {
    if (child.isMesh && child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach(m => { if (m.color) m.color.set(c); });
      } else {
        if (child.material.color) child.material.color.set(c);
      }
    }
  });
}
 