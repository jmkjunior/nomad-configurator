/* eslint-disable */
// MOTEUR 3D NOMAD : extrait de la maquette validée (nomad_ui_v3.html) et branché sur les dossiers de données.
// L'interface React ne fait que lire/modifier `etat` (S) puis appeler build() / placeDecals().
import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { drawPat } from '../data/motifs';
import { retirerFondCanvas } from './traitementImage';
import formes from '../data/formes/formes.json';

let ENV = {}, RAF = 0, GLB = null;
export const hooks = { toast: () => {} };
const subs = new Set();
let ver = 0;
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const getVersion = () => ver;
export function notify() { S.auto = autoR; ver++; subs.forEach((f) => f()); }

const LK = parseInt(THREE.REVISION) >= 155 ? Math.PI : 1;   // unités de lumière des Three.js récents
const cTex = (c) => { const t = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t; };
// Paramètres de chaque forme (enroulement de l'image + place du logo) : src/data/formes/formes.json
const WRP = Object.fromEntries(formes.map((f) => [f.id, [f.enroulement.mode === 'sphere' ? 1 : 0, f.enroulement.ax, f.enroulement.az, f.enroulement.cy]]));
const LP = Object.fromEntries(formes.map((f) => [f.id, f.logo]));
export const S = {
  articleId:'05-t-shirt-oversize', modeleUrl:null, auto:false, calques:[], actif:null, modeEdition:'etirer',
  prodName:'T-shirt oversize', prodCat:'Hauts Quotidiens',
  prodType:'shirt', base:35000, techP:12000, techN:'Sublimation Pro-Tech',
  color:'#0a0a0a', pat:null, pColor:'#c9a24b', pScale:2, imgSX:1, imgSY:1, imgR:0, imgFace:'F', imgD:null, hasImg:false, imgS:0.5, imgX:0, imgY:0,
};
let scene, cam, ren, pGrp, imgTex=null;
let mDown=false, px=0, py=0;
let tRX=0, tRY=0.3, cRX=0, cRY=0.3;
let tZ=4.5, cZ=4.5, autoR=false;
function initThree() {
  initDU();
  const cv = ENV.canvas;
  const vc = ENV.viewer;
  scene = new THREE.Scene();
  const W=vc.clientWidth, H=vc.clientHeight;
  cam = new THREE.PerspectiveCamera(42, W/H, 0.1, 200);
  cam.position.set(0, 0.3, 4.5);
  ren = new THREE.WebGLRenderer({canvas:cv, antialias:true, alpha:true});
  ren.setSize(W,H);
  ren.setPixelRatio(Math.min(devicePixelRatio,2));
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFSoftShadowMap;
  // Compatible r150+
  if (ren.outputColorSpace !== undefined) ren.outputColorSpace = THREE.SRGBColorSpace;

  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.15;

  // Lumières
  scene.add(new THREE.AmbientLight(0xffffff,0.35*LK));
  const kl = new THREE.DirectionalLight(0xffffff,1.1*LK);
  kl.position.set(4,7,5); kl.castShadow=true;
  scene.add(kl);
  scene.add(OA(new THREE.DirectionalLight(0x8899ff,.4*LK), {position: new THREE.Vector3(-4,3,-3)}));
  scene.add(OA(new THREE.DirectionalLight(0xfff3dc,.2*LK), {position: new THREE.Vector3(0,-3,-4)}));

  // Grille
  const grid = new THREE.GridHelper(10, 30, 0x222222, 0x1a1a1a);
  grid.position.y = -1.5; grid.material.transparent=true; grid.material.opacity=.12;
  scene.add(grid);

  pGrp = new THREE.Group(); scene.add(pGrp);
  build();

  cv.addEventListener('mousedown', e => { mDown=true; px=e.clientX; py=e.clientY; autoR=false; S.auto=false;notify(); });
  window.addEventListener('mouseup', () => mDown=false);
  window.addEventListener('mousemove', e => {
    if(!mDown) return;
    tRY += (e.clientX-px)*.011; tRX += (e.clientY-py)*.007;
    tRX = Math.max(-.7, Math.min(.7, tRX));
    px=e.clientX; py=e.clientY;
  });
  cv.addEventListener('wheel', e => { tZ=Math.max(2,Math.min(9,tZ+e.deltaY*.004)); e.preventDefault(); }, {passive:false});
  let tx=0;
  cv.addEventListener('touchstart', e=>{tx=e.touches[0].clientX; autoR=false;}, {passive:true});
  cv.addEventListener('touchmove', e=>{if(HD)return;tRY+=(e.touches[0].clientX-tx)*.015; tx=e.touches[0].clientX; e.preventDefault();}, {passive:false});
  window.addEventListener('resize', () => {
    const W=vc.clientWidth,H=vc.clientHeight;
    cam.aspect=W/H; cam.updateProjectionMatrix(); ren.setSize(W,H);
  });
  animate();
}
function animate() {
  RAF=requestAnimationFrame(animate);
  if(autoR) tRY+=.007;
  cRX+=(tRX-cRX)*.09; cRY+=(tRY-cRY)*.09; cZ+=(tZ-cZ)*.07;
  pGrp.rotation.x=cRX; pGrp.rotation.y=cRY;
  cam.position.z=cZ;
  frameU();ren.render(scene,cam);drawHandles();
}
function resetCam() { tRX=0; tRY=0.3; tZ=4.5; autoR=false; S.auto=false;notify(); }
function doZoom(d) { tZ=Math.max(2,Math.min(9,tZ+d)); }
function toggleAR() { autoR=!autoR; notify(); }
function OA(obj, props) {
  for (const k in props) {
    if (k === 'position') obj.position.copy(props[k]);
    else if (k === 'rotation') obj.rotation.copy(props[k]);
    else obj[k] = props[k];
  }
  return obj;
}
function clr() {
  if(!pGrp) return;
  while(pGrp.children.length) {
    const c=pGrp.children[0];
    c.geometry?.dispose(); c.material?.dispose(); pGrp.remove(c);
  }
}
function mStd(color,rough=.78,metal=0) {
  return new THREE.MeshStandardMaterial({color:new THREE.Color(color),roughness:rough,metalness:metal,side:THREE.DoubleSide});
}
function dk(h,f) {
  const r=Math.max(0,parseInt(h.slice(1,3)||'22',16)*(1-f))|0;
  const g=Math.max(0,parseInt(h.slice(3,5)||'22',16)*(1-f))|0;
  const b=Math.max(0,parseInt(h.slice(5,7)||'22',16)*(1-f))|0;
  return `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`;
}
function isDark(h) {
  return (.299*parseInt(h.slice(1,3)||'22',16)+.587*parseInt(h.slice(3,5)||'22',16)+.114*parseInt(h.slice(5,7)||'22',16))<140;
}
function build() {
  if(!pGrp) return;
  clr();GLB=null;
  if(S.modeleUrl){buildGlb(S.modeleUrl);return;}
  const t=S.prodType, c=S.color;
  if(t==='shirt')   buildShirt(c);
  else if(t==='hoodie') buildHoodie(c);
  else if(t==='sweat')  buildSweat(c);
  else if(t==='soccer') buildSoccer(c);
  else if(t==='basket') buildBasket(c);
  else if(t==='pants')  buildPants(c);
  else if(t==='shorts') buildShorts(c);
  else if(t==='cap')    buildCap(c);
  else if(t==='bag')    buildBag(c);
  else buildBag(c);
  finBuild();
}
function finBuild() {
  flagFab();
  if(S.pat) applyPattern();
  shadeFab();
  setTimeout(chkShader,700);
  placeDecals();
}
function buildSoccer(c) {
  const bc=c==='#050505'?'#f0f0f0':c;
  const ball=new THREE.Mesh(new THREE.SphereGeometry(1.2,64,64),mStd(bc,.82));
  ball.castShadow=true; pGrp.add(ball);
  const panCol=isDark(bc)?'#1a1a1a':'#111';
  for(let i=0;i<12;i++) {
    const phi=Math.acos(-1+(2*i)/12), theta=Math.sqrt(12*Math.PI)*phi;
    const pm=new THREE.Mesh(new THREE.CircleGeometry(.3,5),mStd(panCol,.9,0));
    pm.material.depthWrite=false; pm.material.transparent=true; pm.material.opacity=.85;
    pm.position.setFromSphericalCoords(1.22,phi,theta);
    pm.lookAt(new THREE.Vector3(0,0,0).addScaledVector(pm.position,-1)); pm.rotateY(Math.PI);
    pGrp.add(pm);
  }
  floor(-1.4);
}
function buildBasket(c) {
  const bc=c==='#050505'?'#C87533':c;
  pGrp.add(OA(new THREE.Mesh(new THREE.SphereGeometry(1.2,64,64),mStd(bc,.85)),{castShadow:true}));
  [[0,0,0],[0,Math.PI/2,0],[Math.PI/2,0,0]].forEach(([rx,ry,rz])=>{
    const pts=[]; for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*1.22,Math.sin(a)*1.22,0));}
    const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#5a2800',linewidth:2}));
    l.rotation.set(rx,ry,rz); pGrp.add(l);
  });
  floor(-1.4);
}
function buildPants(c) {
  const f=mStd(c,.8), dk2=mStd(dk(c,.15),.88);
  pGrp.add(OA(new THREE.Mesh(new THREE.CylinderGeometry(.6,.58,.22,40),dk2),{position:new THREE.Vector3(0,.95,0)}));
  pGrp.add(OA(new THREE.Mesh(new THREE.CylinderGeometry(.58,.54,.5,40),f),{position:new THREE.Vector3(0,.6,0)}));
  [-1,1].forEach(s=>{
    const sh=new THREE.Shape();
    sh.moveTo(-.28,0); sh.lineTo(-.28,-1.7); sh.bezierCurveTo(-.28,-1.82,-.22,-1.88,-.14,-1.9);
    sh.lineTo(.14,-1.9); sh.bezierCurveTo(.22,-1.88,.28,-1.82,.28,-1.7); sh.lineTo(.28,0); sh.closePath();
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false});
    const leg=new THREE.Mesh(geo,f); leg.position.set(s*.24,.35,-.08); pGrp.add(leg);
    const pk=new THREE.Mesh(new THREE.BoxGeometry(.22,.28,.05),dk2); pk.position.set(s*.44,.1,.11); pGrp.add(pk);
  });
  floor(-1.75);
}
function buildShorts(c) {
  const f=mStd(c,.8), dk2=mStd(dk(c,.15),.88);
  pGrp.add(OA(new THREE.Mesh(new THREE.CylinderGeometry(.6,.58,.2,40),dk2),{position:new THREE.Vector3(0,.62,0)}));
  pGrp.add(OA(new THREE.Mesh(new THREE.CylinderGeometry(.58,.55,.42,40),f),{position:new THREE.Vector3(0,.3,0)}));
  [-1,1].forEach(s=>{
    pGrp.add(OA(new THREE.Mesh(new THREE.CylinderGeometry(.28,.24,.7,28),f),{position:new THREE.Vector3(s*.24,-.24,0)}));
    pGrp.add(OA(new THREE.Mesh(new THREE.BoxGeometry(.045,1.1,.07),mStd(isDark(c)?'#c9a24b':dk(c,.3),.8)),{position:new THREE.Vector3(s*.58,.08,0)}));
  });
  floor(-0.92);
}
function buildCap(c) {
  const f=mStd(c,.82), dk2=mStd(dk(c,.15),.88);
  pGrp.add(OA(new THREE.Mesh(new THREE.SphereGeometry(.72,32,32,0,Math.PI*2,0,Math.PI*.58),f),{position:new THREE.Vector3(0,.14,0)}));
  pGrp.add(OA(new THREE.Mesh(new THREE.CylinderGeometry(.74,.74,.2,40,1,true),dk2),{position:new THREE.Vector3(0,-.04,0)}));
  const bS=new THREE.Shape();
  bS.absarc(0,0,.74,-Math.PI*.5,Math.PI*.5,false); bS.lineTo(1.42,0);
  bS.absarc(0,0,1.42,Math.PI*.5,-Math.PI*.5,true); bS.closePath();
  const brim=new THREE.Mesh(new THREE.ShapeGeometry(bS),dk2);
  brim.rotation.x=-Math.PI/2; brim.position.set(0,-.1,.1); pGrp.add(brim);
  pGrp.add(OA(new THREE.Mesh(new THREE.SphereGeometry(.06,10,10),dk2),{position:new THREE.Vector3(0,.83,0)}));
  floor(-0.78);
}
function buildBag(c) {
  const f=mStd(c,.78), dk2=mStd(dk(c,.15),.85);
  const metal=new THREE.MeshStandardMaterial({color:'#999',metalness:.85,roughness:.15});
  pGrp.add(OA(new THREE.Mesh(new THREE.BoxGeometry(1.5,.9,.85),f),{castShadow:true}));
  const hPts=[new THREE.Vector3(-.35,.46,0),new THREE.Vector3(-.35,.85,0),new THREE.Vector3(.35,.85,0),new THREE.Vector3(.35,.46,0)];
  pGrp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hPts),24,.042,8,false),dk2));
  const zip=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.46,8),metal);
  zip.rotation.z=Math.PI/2; zip.position.set(0,.44,.43); pGrp.add(zip);
  [-1,1].forEach(s=>{
    pGrp.add(OA(new THREE.Mesh(new THREE.BoxGeometry(.22,.6,.15),dk2),{position:new THREE.Vector3(s*.86,0,.5)}));
  });
  floor(-.65);
}
function floor(y) {
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshStandardMaterial({color:'#000',transparent:true,opacity:0,roughness:1}));
  plane.rotation.x=-Math.PI/2; plane.position.y=y; plane.receiveShadow=true; pGrp.add(plane);
}
function applyPattern(){const cv=document.createElement('canvas');cv.width=cv.height=512;drawPat(cv,S.color,S.pat,S.pColor);
const t=cTex(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(S.pScale,S.pScale);const want=new THREE.Color(S.color).getHex();
pGrp.traverse(m=>{if(!m.isMesh||m.userData.decal)return;const mt=m.material;if(!mt||!mt.color||(mt.transparent&&mt.opacity<1)||mt.color.getHex()!==want)return;mt.map=t;mt.color.set(0xffffff);mt.needsUpdate=true;});}
function teeShape(w,h,sl,T,ld){const s=new THREE.Shape(),a=T-.95;
s.moveTo(-w,-h);s.lineTo(w,-h);s.lineTo(w,a);s.lineTo(w+sl,a+.18-ld);s.lineTo(w+sl-.14,a+.58-ld);s.lineTo(w-.1,T-.02);s.lineTo(.34,T);
s.quadraticCurveTo(0,T-.42,-.34,T);s.lineTo(-w+.1,T-.02);s.lineTo(-w-sl+.14,a+.58-ld);s.lineTo(-w-sl,a+.18-ld);s.lineTo(-w,a);s.closePath();return s;}
let imgA=1,_pd=0;
const RB={soccer:1.2,basket:1.2,cap:.72};
let LOGO_IMG = null, LOGO_OK = false;
function chargerLogo(url) {
  if (LOGO_IMG || !url) return;
  LOGO_IMG = new Image();
  LOGO_IMG.onload = () => { LOGO_OK = true; if (pGrp) placeDecals(); };
  LOGO_IMG.onerror = () => { LOGO_OK = false; };
  LOGO_IMG.src = url;
}
const LOGO_RATIO = () => (LOGO_OK && LOGO_IMG.naturalWidth ? LOGO_IMG.naturalHeight / LOGO_IMG.naturalWidth : 0.3);
function logoTex(light){
  const c = document.createElement('canvas'), x = c.getContext('2d');
  if (LOGO_OK) {   // vrai logo détouré, en clair sur les vêtements foncés
    c.width = 256; c.height = Math.round(256 * LOGO_RATIO());
    x.drawImage(LOGO_IMG, 0, 0, c.width, c.height);
    if (light) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, c.width, c.height); }
    return cTex(c);
  }
  c.width = 320; c.height = 96;   // repli : le mot NOMAD dessiné
  x.fillStyle = light ? '#f4f1ea' : '#1d1d1f'; x.font = 'bold 62px Arial, sans-serif'; x.textBaseline = 'middle';
  let px = 12;
  for (const ch of 'NOMAD') { x.fillText(ch, px, 46); px += x.measureText(ch).width + 12; }
  x.fillRect(12, 84, px - 24, 4);
  return cTex(c);
}
function placeDecal(){cancelAnimationFrame(_pd);_pd=requestAnimationFrame(placeDecals);}
let inkC={k:'',t:null},wv=null;
function bumpT(rx,ry){if(!wv){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#9a9a9a':'#5a5a5a';x.fillRect(i*8,j*8,8,8);}
 x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<64;i+=2)x.fillRect(0,i,64,1);wv=cTex(c);}
 const t=wv.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.max(1,rx),Math.max(1,ry));return t;}

let planImg=null,PB={x0:-1,x1:1,y0:-1.2,y1:1.2},_dr=null;

const loc=(st,wx,wy)=>{const r=st.R*Math.PI/180,dx=wx-st.cx,dy=wy-st.cy;return [dx*Math.cos(r)-dy*Math.sin(r),dx*Math.sin(r)+dy*Math.cos(r)];};
const toW=(st,lx,ly)=>{const r=st.R*Math.PI/180;return [st.cx+lx*Math.cos(r)+ly*Math.sin(r),st.cy-lx*Math.sin(r)+ly*Math.cos(r)];};
function calcDrag(st,z,wx,wy,wx0,wy0){if(z.M)return {cx:st.cx+wx-wx0,cy:st.cy+wy-wy0,w:st.w,h:st.h};
 const [lx,ly]=loc(st,wx,wy);let l=-st.w/2,r=st.w/2,t=st.h/2,b=-st.h/2;const m=.12;
 if(z.R)r=Math.max(l+m,lx);if(z.L)l=Math.min(r-m,lx);if(z.T)t=Math.max(b+m,ly);if(z.B)b=Math.min(t-m,ly);
 const [cx,cy]=toW(st,(l+r)/2,(t+b)/2);return {cx,cy,w:r-l,h:t-b};}

function teeBody(c,w,h,sl,T,ld,rib){const D=.46,bt=.26,b=new THREE.Group();b.position.set(0,-(T-h)/2,-D/2);
const m=new THREE.Mesh(new THREE.ExtrudeGeometry(teeShape(w,h,sl,T,ld),{depth:D,bevelEnabled:true,bevelThickness:bt,bevelSize:.2,bevelSegments:5,curveSegments:8}),mStd(c,.82));m.castShadow=true;b.add(m);
const V=(x,y)=>new THREE.Vector3(x,y,D+bt*.75);
b.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.34,T),V(.17,T-.17),V(0,T-.21),V(-.17,T-.17),V(-.34,T)]),24,rib,8,false),mStd(dk(c,.2),.88)));
pGrp.add(b);return b;}
function buildShirt(c){teeBody(c,1,1.45,.5,.95,0,.04);floor(-1.5);}
function buildHoodie(c){teeBody(c,1.05,1.5,.55,1,.55,.05);
const h=new THREE.Mesh(new THREE.SphereGeometry(.5,32,24,0,Math.PI*2,0,Math.PI*.62),mStd(c,.8));h.position.set(0,1.3,-.12);h.rotation.x=-.2;pGrp.add(h);
const p=new THREE.Mesh(new THREE.BoxGeometry(.8,.3,.05),mStd(dk(c,.15),.88));p.position.set(0,-.55,.5);pGrp.add(p);floor(-1.6);}
function buildSweat(c){teeBody(c,1,1.4,.5,.95,.5,.06);floor(-1.5);}
let DF=null,HD=null;
const FC={F:{r:[1,0,0],n:[0,0,1],a:0},B:{r:[-1,0,0],n:[0,0,-1],a:Math.PI},R:{r:[0,0,-1],n:[1,0,0],a:-Math.PI/2},L:{r:[0,0,1],n:[-1,0,0],a:Math.PI/2}};
const V3=a=>new THREE.Vector3(a[0],a[1],a[2]);
function surfHit(u,v,f){const F=FC[f],n=V3(F.n),o=V3(F.r).multiplyScalar(u).add(new THREE.Vector3(0,v,0)).addScaledVector(n,6),c=[];
pGrp.traverse(m=>{if(m.isMesh&&!m.userData.decal&&!m.material.transparent)c.push(m);});
const h=new THREE.Raycaster(o,n.clone().negate()).intersectObjects(c,false)[0];if(!h)return null;
const nn=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(nn.dot(n)<0)nn.negate();return {p:h.point,n:nn,c};}
function mkDecal(u,v,f,w,h,rot,mat,keep){const hit=surfHit(u,v,f);if(!hit)return null;const r=RB[S.prodType],depth=r?.1+w*w/(8*r):.14;
const o=new THREE.Object3D();o.position.copy(hit.p);o.lookAt(hit.p.clone().add(hit.n));o.rotateZ(rot);
if(keep)DF={f,p:hit.p.clone(),n:hit.n.clone(),rx:new THREE.Vector3(1,0,0).applyQuaternion(o.quaternion),ry:new THREE.Vector3(0,1,0).applyQuaternion(o.quaternion),w,h};
const g=new THREE.Group();g.userData.decal=true;
if(DecalGeometry)hit.c.forEach(m=>{let geo;try{geo=new DecalGeometry(m,hit.p,o.rotation,new THREE.Vector3(w,h,depth));}catch(e){return;}
if(geo.attributes.position.count){const d=new THREE.Mesh(geo,mat);d.userData.decal=true;d.renderOrder=2;g.add(d);}});
if(!g.children.length){const d=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);d.position.copy(hit.p).addScaledVector(hit.n,.004);d.quaternion.copy(o.quaternion);d.userData.decal=true;d.renderOrder=2;g.add(d);}
return g;}
function projS(v){const w=pGrp.localToWorld(v.clone()).project(cam),vc=ENV.viewer;return [(w.x*.5+.5)*vc.clientWidth,(-w.y*.5+.5)*vc.clientHeight];}
let WR={mode:0,ax:1.2,az:.49,cy:0},HP=null;
const DU={};



function flagFab(){const w=new THREE.Color(S.color).getHex();pGrp.traverse(m=>{if(m.isMesh&&!m.userData.decal&&m.material&&m.material.color&&!m.material.transparent&&m.material.color.getHex()===w)m.userData.fab=true;});}
function shadeFab(){pGrp.traverse(m=>{if(!m.isMesh||!m.userData.fab)return;const mt=m.material;
 mt.onBeforeCompile=sh=>{Object.assign(sh.uniforms,DU);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uInv;\nvarying vec3 vObj;').replace('#include <begin_vertex>','#include <begin_vertex>\nvObj=(uInv*modelMatrix*vec4(position,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+GLF).replace('#include <map_fragment>','#include <map_fragment>\n'+GLD);};
 mt.customProgramCacheKey=()=>'fab';mt.needsUpdate=true;});}
function chkShader(){if(!ren||!ren.properties||!pGrp)return;let bad=false;pGrp.traverse(m=>{if(!m.isMesh||!m.userData.fab)return;const pr=ren.properties.get(m.material).currentProgram;if(pr&&pr.diagnostics&&pr.diagnostics.runnable===false){bad=true;m.material.onBeforeCompile=()=>{};m.material.customProgramCacheKey=()=>'plain';m.material.needsUpdate=true;}});if(bad)hooks.toast('Fusion de l’image indisponible sur cet appareil');}
function frameU(){if(!pGrp)return;pGrp.updateMatrixWorld();DU.uInv.value.copy(pGrp.matrixWorld).invert();}
const Pw=()=>WR.mode?2*Math.PI*WR.ax:4*(WR.ax+WR.az);
const wrapD=d=>{const P=Pw();return ((d+P/2)%P+P)%P-P/2;};
function stOf(p){if(WR.mode){const y=p.y-WR.cy,r=WR.ax;return [r*Math.atan2(p.x,p.z),r*Math.asin(Math.max(-1,Math.min(1,y/Math.max(Math.hypot(p.x,y,p.z),1e-4))))];}
 const ax=WR.ax,az=WR.az,sx=Math.abs(p.x)/ax,sz=Math.abs(p.z)/az,m=Math.max(sx,sz,1e-4);let s;
 if(sz>=sx)s=p.z>=0?p.x/m:ax+2*az+(ax-p.x/m);else s=p.x>=0?ax+(az-p.z/m):3*ax+2*az+(az+p.z/m);return [wrapD(s),p.y];}
function invRay(s,t){if(WR.mode){const r=WR.ax,lo=s/r,la=t/r,d=new THREE.Vector3(Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo));return {o:d.clone().multiplyScalar(6).add(new THREE.Vector3(0,WR.cy,0)),d:d.negate()};}
 const ax=WR.ax,az=WR.az,P=4*(ax+az),u=(((s+ax)%P)+P)%P-ax;let x,z;
 if(u<=ax){x=u;z=az;}else if(u<=ax+2*az){x=ax;z=az-(u-ax);}else if(u<=3*ax+2*az){x=ax-(u-ax-2*az);z=-az;}else{x=-ax;z=-az+(u-3*ax-2*az);}
 return {o:new THREE.Vector3(x*4,t,z*4),d:new THREE.Vector3(-x,0,-z).normalize()};}
const fabs=()=>{const c=[];pGrp.traverse(m=>{if(m.isMesh&&m.userData.fab)c.push(m);});return c;};
function ptST(e){const r=ENV.viewer.getBoundingClientRect(),rc=new THREE.Raycaster();pGrp.updateMatrixWorld();
 rc.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);
 const h=rc.intersectObjects(fabs(),false)[0];return h?stOf(pGrp.worldToLocal(h.point.clone())):null;}




const visN=h=>h.n.clone().transformDirection(pGrp.matrixWorld).dot(cam.position.clone().sub(pGrp.localToWorld(h.p.clone())).normalize())>.05;
function drawHandles(){const c=ENV.ov,vc=ENV.viewer;if(!c||!vc)return;if(c.width!==vc.clientWidth||c.height!==vc.clientHeight){c.width=vc.clientWidth;c.height=vc.clientHeight;}
 const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);if(!S.hasImg||!HP)return;pGrp.updateMatrixWorld();
 const P=HP.map(h=>h&&{h,s:projS(h.p),v:visN(h)}),A=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#1f3a5f',pt=(a,b)=>P.find(q=>q&&!q.h.rot&&q.h.a===a&&q.h.b===b);
 x.strokeStyle=A;x.lineWidth=2;x.setLineDash([6,4]);
 [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]],[[0,1],[0,0]]].forEach(([u,w])=>{const a=u[0]===0&&u[1]===1?pt(0,1):pt(u[0],u[1]),b=w[0]===0&&w[1]===0?P[8]:pt(w[0],w[1]);if(a&&b&&a.v&&b.v){x.beginPath();x.moveTo(a.s[0],a.s[1]);x.lineTo(b.s[0],b.s[1]);x.stroke();}});x.setLineDash([]);
 P.forEach(q=>{if(!q||!q.v)return;x.beginPath();if(q.h.rot)x.arc(q.s[0],q.s[1],7,0,7);else x.rect(q.s[0]-6,q.s[1]-6,12,12);x.fillStyle='#fff';x.fill();x.stroke();});}



// ═══ MODÈLES .glb (Meshy) : remplacent la forme générique quand un fichier existe pour l'article ═══
function buildGlb(url) {
  new GLTFLoader().load(url, (g) => {
    if (!pGrp || S.modeleUrl !== url) return;
    clr();
    const o = g.scene, b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    const k = 2.4 / Math.max(sz.x, sz.y, sz.z, 1e-4);
    o.scale.setScalar(k); o.position.sub(c.multiplyScalar(k));
    o.traverse((m) => { if (m.isMesh) { m.material = mStd(S.color, 0.8); m.userData.fab = true; } });
    pGrp.add(o);
    GLB = { ax: Math.max(sz.x * k / 2, 0.2), az: Math.max(sz.z * k / 2, 0.2) };
    finBuild();
  }, undefined, () => { hooks.toast('Modèle 3D introuvable : forme générique utilisée'); S.modeleUrl = null; build(); notify(); });
}




// ═══ Démarrage / arrêt (compatible React StrictMode) ═══
function avecSignal(cibles, fn, signal) {
  const orig = cibles.map((t) => t.addEventListener);
  cibles.forEach((t) => { const o = t.addEventListener; t.addEventListener = function (e, f, opt) { return o.call(this, e, f, { ...(typeof opt === 'object' && opt ? opt : { capture: !!opt }), signal }); }; });
  try { fn(); } finally { cibles.forEach((t, i) => { t.addEventListener = orig[i]; }); }
}
export function initMoteur(env) {
  ENV = env;
  chargerLogo(env.logoUrl);
  const ab = new AbortController();
  avecSignal([env.canvas, window], () => { initThree(); hdlInit(); }, ab.signal);
  notify();
  return () => {
    ab.abort(); cancelAnimationFrame(RAF);
    if (ren) { ren.dispose(); }
    scene = cam = ren = pGrp = null; imgTex = null;
  };
}
export { build, placeDecals, resetCam, doZoom, toggleAR };
export const etat = S;

export const _debug = () => ({ pGrp, GLB, WR, HP, LOGO_IMG, DU, hdDrag, setHD: (v) => { HD = v; }, rectVisible, PB });

// ═══════════════════════════════════════════════════════════════
// CALQUES : plusieurs images, chacune avec ses propres réglages
// (position, taille, étirement, rognage, rotation, miroir, opacité, fond retiré)
// ═══════════════════════════════════════════════════════════════
const MAXL = 6;
let _idc = 0;
const GLF = 'varying vec3 vObj;uniform float uMode;uniform float uAx;uniform float uAz;uniform float uCy;'
  + Array.from({ length: MAXL }, (_, i) => `uniform sampler2D uTex${i};uniform float uOn${i};uniform float uRot${i};uniform float uFlip${i};uniform float uOp${i};uniform vec2 uC${i};uniform vec2 uSz${i};uniform vec4 uCrop${i};`).join('')
  + `
vec2 decST(vec3 p){
 if(uMode>0.5){p.y-=uCy;float r=uAx;return vec2(r*atan(p.x,p.z),r*asin(clamp(p.y/max(length(p),0.0001),-1.0,1.0)));}
 float ax=uAx;float az=uAz;float sx=abs(p.x)/ax;float sz=abs(p.z)/az;float m=max(max(sx,sz),0.0001);float s=0.0;
 if(sz>=sx){ if(p.z>=0.0){s=p.x/m;}else{s=ax+2.0*az+(ax-p.x/m);} }
 else{ if(p.x>=0.0){s=ax+(az-p.z/m);}else{s=3.0*ax+2.0*az+(az+p.z/m);} }
 float P=4.0*(ax+az);s=mod(s+P*0.5,P)-P*0.5;return vec2(s,p.y);}
vec4 couche(sampler2D tex,float on,vec2 c,vec2 sz,float rot,vec4 crop,float flip,float op,vec2 q,float P){
 vec2 d=q-c;d.x=mod(d.x+P*0.5,P)-P*0.5;float cr=cos(rot);float sr=sin(rot);
 vec2 l=vec2(cr*d.x-sr*d.y,sr*d.x+cr*d.y)/sz+0.5;
 float m=step(crop.x,l.x)*step(l.x,crop.y)*step(crop.z,l.y)*step(l.y,crop.w);
 vec2 uv=vec2(flip>0.5?1.0-l.x:l.x,l.y);
 vec4 k=texture2D(tex,clamp(uv,0.0,1.0));
 k.a*=m*op*on;return k;}`;
const GLD = '{vec2 q=decST(vObj);float P=uMode>0.5?6.2831853*uAx:4.0*(uAx+uAz);vec4 k;'
  + Array.from({ length: MAXL }, (_, i) => `k=couche(uTex${i},uOn${i},uC${i},uSz${i},uRot${i},uCrop${i},uFlip${i},uOp${i},q,P);diffuseColor.rgb=mix(diffuseColor.rgb,k.rgb,k.a);`).join('') + '}';
function initDU() {
  if (DU.uOn0) return;
  Object.assign(DU, { uMode: { value: 0 }, uAx: { value: 1.2 }, uAz: { value: 0.49 }, uCy: { value: 0 }, uInv: { value: new THREE.Matrix4() } });
  for (let i = 0; i < MAXL; i++) Object.assign(DU, { ['uTex' + i]: { value: null }, ['uOn' + i]: { value: 0 }, ['uRot' + i]: { value: 0 }, ['uFlip' + i]: { value: 0 }, ['uOp' + i]: { value: 1 }, ['uC' + i]: { value: new THREE.Vector2() }, ['uSz' + i]: { value: new THREE.Vector2(1, 1) }, ['uCrop' + i]: { value: new THREE.Vector4(0, 1, 0, 1) } });
}

export const calqueActif = () => S.calques.find((c) => c.id === S.actif) || null;
const parId = (id) => S.calques.find((c) => c.id === id);
const majDerives = () => { S.hasImg = S.calques.length > 0; if (!parId(S.actif)) S.actif = S.calques.length ? S.calques[S.calques.length - 1].id : null; };
const centreFace = (f) => { const q = WR.mode ? WR.ax * Math.PI / 2 : WR.ax + WR.az; return { F: 0, B: Pw() / 2, R: q, L: -q }[f]; };
export const faceDe = (L) => { let best = 'F', bd = 1e9; ['F', 'B', 'R', 'L'].forEach((f) => { const d = Math.abs(wrapD(L.x - centreFace(f))); if (d < bd) { bd = d; best = f; } }); return best; };
export const dimsProduit = () => ({ mode: WR.mode, ax: WR.ax, az: WR.az, cy: WR.cy, P: Pw(), y0: PB.y0, y1: PB.y1, centres: { F: centreFace('F'), B: centreFace('B'), R: centreFace('R'), L: centreFace('L') } });

// Zone réellement visible d'une image (après rognage) : centre, taille et rotation
const rectVisible = (L) => {
  const c = L.crop, R = L.rot * Math.PI / 180, ox = ((c.l + c.r) / 2 - 0.5) * L.w, oy = ((c.b + c.t) / 2 - 0.5) * L.h, cr = Math.cos(R), sr = Math.sin(R);
  return { cx: L.x + cr * ox + sr * oy, cy: L.y - sr * ox + cr * oy, w: L.w * (c.r - c.l), h: L.h * (c.t - c.b), R: L.rot };
};
function poserRect(L, v) {
  const c = L.crop;
  L.w = Math.max(0.05, v.w / (c.r - c.l)); L.h = Math.max(0.05, v.h / (c.t - c.b));
  const R = L.rot * Math.PI / 180, ox = ((c.l + c.r) / 2 - 0.5) * L.w, oy = ((c.b + c.t) / 2 - 0.5) * L.h;
  L.x = wrapD(v.cx - (Math.cos(R) * ox + Math.sin(R) * oy)); L.y = v.cy - (-Math.sin(R) * ox + Math.cos(R) * oy);
}
function canvasDe(img, max = 1400) {
  const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}
function vignette(canvas) {
  const k = 96 / Math.max(canvas.width, canvas.height), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(canvas.width * k)); c.height = Math.max(1, Math.round(canvas.height * k));
  c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
  try { return c.toDataURL() || ''; } catch (e) { return ''; }
}

// Texture de l'image : traitée selon la technique (Bleach Art, Broderie, Sublimation) et la couleur du vêtement
function encreTex(L) {
  const k = S.techN + '|' + S.color + '|' + L.ver;
  if (L.tex && L.texKey === k) return L.tex;
  const im = L.src, sc = Math.min(1, 1024 / Math.max(im.width, im.height)), W = Math.max(8, Math.round(im.width * sc)), H = Math.max(8, Math.round(im.height * sc));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  try { x.filter = 'blur(0.7px)'; } catch (e) { /* non supporté */ }
  x.drawImage(im, 0, 0, W, H);
  try { x.filter = 'none'; } catch (e) { /* non supporté */ }
  const d = x.getImageData(0, 0, W, H), p = d.data, f = new THREE.Color(S.color), fr = f.r * 255, fg = f.g * 255, fb = f.b * 255, t = S.techN;
  for (let i = 0; i < p.length; i += 4) {
    const a = p[i + 3] / 255; if (!a) continue;
    if (t === 'Bleach Art') { const lm = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255; p[i] = Math.min(255, fr + (255 - fr) * 0.7 + 20); p[i + 1] = Math.min(255, fg + (255 - fg) * 0.6 + 8); p[i + 2] = Math.min(255, fb + (255 - fb) * 0.45); p[i + 3] = a * (1 - lm * 0.65) * 235; }
    else if (t === 'Broderie') { const th = 0.86 + 0.14 * Math.sin(((i / 4) % W + Math.floor(i / 4 / W)) * 1.3); p[i] *= th; p[i + 1] *= th; p[i + 2] *= th; }
    else { p[i] = p[i] * 0.68 + p[i] * fr / 255 * 0.32; p[i + 1] = p[i + 1] * 0.68 + p[i + 1] * fg / 255 * 0.32; p[i + 2] = p[i + 2] * 0.68 + p[i + 2] * fb / 255 * 0.32; p[i + 3] = a * 242; }
  }
  x.putImageData(d, 0, 0);
  if (L.tex) L.tex.dispose();
  L.tex = cTex(c); L.tex.anisotropy = 4; L.texKey = k;
  return L.tex;
}

export function ajouterCalque(canvas, nom = 'Image') {
  if (S.calques.length >= MAXL) { hooks.toast('Maximum ' + MAXL + ' images'); return null; }
  const n = S.calques.length, asp = canvas.width / canvas.height;
  let w = Math.min(WR.mode ? WR.ax * 0.7 : WR.ax * 0.6, 1.1), h = w / asp;
  if (h > 1.1) { h = 1.1; w = h * asp; }
  const L = { id: ++_idc, nom, orig: canvas, src: canvas, aspect: asp, x: (n % 3 - 1) * 0.18, y: PB.y0 + (PB.y1 - PB.y0) * 0.58 - (n % 2) * 0.14, w, h, rot: 0, crop: { l: 0, r: 1, b: 0, t: 1 }, flip: false, op: 1, visible: true, bg: { on: false, tol: 25, color: null, interieur: false }, ver: 0, tex: null, texKey: '', thumb: vignette(canvas) };
  S.calques.push(L); S.actif = L.id; majDerives(); placeDecals(); notify();
  return L;
}
export function ajouterImageUrl(url, nom) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res(ajouterCalque(canvasDe(img), nom));
    img.onerror = () => { hooks.toast('Image illisible : ' + nom); res(null); };
    img.src = url;
  });
}
export async function ajouterImages(fichiers) {
  let ok = 0;
  for (const f of fichiers) {
    if (S.calques.length >= MAXL) { hooks.toast('Maximum ' + MAXL + ' images'); break; }
    const url = URL.createObjectURL(f);
    if (await ajouterImageUrl(url, f.name.replace(/\.[^.]+$/, ''))) ok++;
    URL.revokeObjectURL(url);
  }
  return ok;
}
export const chargerImage = ajouterImageUrl;
export function supprimerCalque(id) { const L = parId(id); if (!L) return; if (L.tex) L.tex.dispose(); S.calques = S.calques.filter((c) => c.id !== id); majDerives(); placeDecals(); notify(); }
export function dupliquerCalque(id) {
  const L = parId(id); if (!L || S.calques.length >= MAXL) return;
  const C = { ...L, id: ++_idc, nom: L.nom + ' (copie)', x: wrapD(L.x + 0.15), y: L.y - 0.1, crop: { ...L.crop }, bg: { ...L.bg }, tex: null, texKey: '' };
  S.calques.push(C); S.actif = C.id; majDerives(); placeDecals(); notify();
}
export function deplacerCalque(id, sens) {   // sens +1 : vers le dessus, -1 : vers le dessous
  const i = S.calques.findIndex((c) => c.id === id), j = i + sens;
  if (i < 0 || j < 0 || j >= S.calques.length) return;
  [S.calques[i], S.calques[j]] = [S.calques[j], S.calques[i]]; placeDecals(); notify();
}
export function choisirCalque(id) { if (!parId(id)) return; S.actif = id; placeDecals(); notify(); }
export function majCalque(id, patch) { const L = parId(id); if (!L) return; Object.assign(L, patch); placeDecals(); notify(); }
export function fondCalque(id, opts) {
  const L = parId(id); if (!L) return;
  L.bg = { ...L.bg, ...opts };
  L.src = L.bg.on ? retirerFondCanvas(L.orig, { tol: L.bg.tol, color: L.bg.color, interieur: L.bg.interieur }) : L.orig;
  L.ver++; L.thumb = vignette(L.src); placeDecals(); notify();
}
export const restaurerFond = (id) => fondCalque(id, { on: false, color: null, interieur: false });
export function setModeEdition(m) { S.modeEdition = m; notify(); }
export function allerSurFace(id, f) {
  const L = parId(id); if (!L) return;
  L.x = centreFace(f); L.rot = 0;
  const a = FC[f].a; tRX = 0; tRY = a + 2 * Math.PI * Math.round((tRY - a) / (2 * Math.PI)); autoR = false;
  placeDecals(); notify();
}
export function reinitialiserCalque(id) {
  const L = parId(id); if (!L) return;
  const c = L.crop; c.l = 0; c.r = 1; c.b = 0; c.t = 1; L.flip = false; L.rot = 0; L.op = 1;
  let w = Math.min(WR.mode ? WR.ax * 0.7 : WR.ax * 0.6, 1.1), h = w / L.aspect; if (h > 1.1) { h = 1.1; w = h * L.aspect; }
  L.w = w; L.h = h; L.x = centreFace(faceDe(L)); L.y = PB.y0 + (PB.y1 - PB.y0) * 0.58;
  placeDecals(); notify();
}
// Applique une proposition d'assemblage : place chaque image (en dupliquant au besoin)
export function definirPlacements(pl) {
  const base = S.calques.slice(), utilises = new Set(), sortie = [];
  pl.forEach((p) => {
    const B = base[p.calque]; if (!B || sortie.length >= MAXL) return;
    let L = B;
    if (utilises.has(B.id)) L = { ...B, id: ++_idc, nom: B.nom + ' (copie)', crop: { ...B.crop }, bg: { ...B.bg }, tex: null, texKey: '' }; else utilises.add(B.id);
    const c = L.crop, va = L.aspect * (c.r - c.l) / (c.t - c.b);
    L.rot = p.rot || 0; poserRect(L, { cx: p.s, cy: p.t, w: p.w, h: p.w / va }); sortie.push(L);
  });
  base.forEach((B) => { if (!utilises.has(B.id) && sortie.length < MAXL) sortie.push(B); });
  S.calques = sortie; S.actif = sortie.length ? sortie[0].id : null; majDerives(); placeDecals(); notify();
}

function placeDecals() {
  if (!pGrp) return;
  pGrp.children.filter((c) => c.userData.decal).forEach((g) => { pGrp.remove(g); g.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); });
  const rx = pGrp.rotation.x, ry = pGrp.rotation.y; pGrp.rotation.set(0, 0, 0); pGrp.updateMatrixWorld(true);
  try {
    const bb = new THREE.Box3(); pGrp.traverse((m) => { if (m.isMesh && !m.userData.decal && !m.material.transparent) bb.expandByObject(m); });
    if (!bb.isEmpty()) PB = { x0: bb.min.x, x1: bb.max.x, y0: bb.min.y, y1: bb.max.y };
    const W = GLB ? [0, GLB.ax, GLB.az, 0] : (WRP[S.prodType] || WRP.item);
    WR = { mode: W[0], ax: W[1], az: W[2], cy: W[3] };
    initDU(); DU.uMode.value = W[0]; DU.uAx.value = W[1]; DU.uAz.value = W[2]; DU.uCy.value = W[3];
    for (let i = 0; i < MAXL; i++) {
      const L = S.calques[i], on = !!(L && L.visible);
      DU['uOn' + i].value = on ? 1 : 0;
      if (on) { DU['uTex' + i].value = encreTex(L); DU['uC' + i].value.set(L.x, L.y); DU['uSz' + i].value.set(L.w, L.h); DU['uRot' + i].value = L.rot * Math.PI / 180; DU['uCrop' + i].value.set(L.crop.l, L.crop.r, L.crop.b, L.crop.t); DU['uFlip' + i].value = L.flip ? 1 : 0; DU['uOp' + i].value = L.op; }
    }
    updHandles();
    const lp = LP[S.prodType] || LP.item, lm = new THREE.MeshStandardMaterial({ map: logoTex(isDark(S.color)), bumpMap: bumpT(4, 1.5), bumpScale: 0.7, roughness: 0.92, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
    const lw = LOGO_OK ? 0.2 : 0.26, lh = LOGO_OK ? 0.2 * LOGO_RATIO() : 0.078, lg = mkDecal(lp[0], lp[1], 'F', lw, lh, 0, lm);
    if (lg) pGrp.add(lg);
  } finally { pGrp.rotation.set(rx, ry, 0); pGrp.updateMatrixWorld(true); }
}

// ═══ Poignées de l'image sélectionnée : bords, coins, rotation (suivent la surface) ═══
function updHandles() {
  const L = calqueActif(); if (!L || !L.visible) { HP = null; return; }
  const st = rectVisible(L), R = L.rot * Math.PI / 180, cr = Math.cos(R), sr = Math.sin(R), c = fabs();
  HP = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 0]].map(([a, b], i) => {
    const rot = i === 8, lx = rot ? 0 : a * st.w / 2, ly = rot ? st.h / 2 + 0.28 : b * st.h / 2;
    const { o, d } = invRay(st.cx + cr * lx + sr * ly, st.cy - sr * lx + cr * ly), h = new THREE.Raycaster(o, d).intersectObjects(c, false)[0];
    return h ? { a: rot ? 0 : a, b: rot ? 0 : b, rot, p: h.point.clone(), n: h.face.normal.clone().transformDirection(h.object.matrixWorld) } : null;
  });
}
function hdDrag(q) {
  const L = parId(HD.id); if (!L) return;
  const r0 = HD.r0, s = r0.cx + wrapD(q[0] - r0.cx), t = q[1], m = HD.mode, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  if (m === 'move') poserRect(L, { cx: r0.cx + s - HD.q0[0], cy: r0.cy + t - HD.q0[1], w: r0.w, h: r0.h });
  else if (m === 'rot') { const l = loc(r0, s, t); L.rot = HD.L0.rot + Math.atan2(l[0], l[1]) * 180 / Math.PI; poserRect(L, { cx: r0.cx, cy: r0.cy, w: r0.w, h: r0.h }); }
  else if (S.modeEdition === 'rogner') {   // ROGNER : le bord choisi découpe l'image sans la déformer
    const l = loc({ cx: HD.L0.x, cy: HD.L0.y, R: HD.L0.rot }, HD.L0.x + wrapD(q[0] - HD.L0.x), t), c = HD.L0.crop, a = HD.best.a, b = HD.best.b, u = l[0] / HD.L0.w + 0.5, v = l[1] / HD.L0.h + 0.5;
    L.crop = { ...c };
    if (a > 0) L.crop.r = cl(u, c.l + 0.05, 1); if (a < 0) L.crop.l = cl(u, 0, c.r - 0.05);
    if (b > 0) L.crop.t = cl(v, c.b + 0.05, 1); if (b < 0) L.crop.b = cl(v, 0, c.t - 0.05);
  } else if (m === 'edge') {               // ÉTIRER : le bord choisi élargit ou rétrécit l'image de ce côté
    const a = HD.best.a, b = HD.best.b; poserRect(L, calcDrag(r0, { L: a < 0, R: a > 0, T: b > 0, B: b < 0 }, s, t, 0, 0));
  } else {                                  // coin : redimensionne en gardant les proportions
    const a = HD.best.a, b = HD.best.b, l = loc(r0, s, t), ax = -a * r0.w / 2, ay = -b * r0.h / 2;
    const k = Math.max(0.15, Math.abs(l[0] - ax) / r0.w, Math.abs(l[1] - ay) / r0.h), w = r0.w * k, h = r0.h * k, c = toW(r0, ax + a * w / 2, ay + b * h / 2);
    poserRect(L, { cx: c[0], cy: c[1], w, h });
  }
  placeDecals();
}
function hdlInit() {
  const cv = ENV.canvas, mp = (e) => { const r = ENV.viewer.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const near = (e) => { const [mx, my] = mp(e); let best = null, bd = 18; pGrp.updateMatrixWorld(); (HP || []).forEach((h) => { if (!h || !visN(h)) return; const q = projS(h.p), d = Math.hypot(q[0] - mx, q[1] - my); if (d < bd) { bd = d; best = h; } }); return best; };
  const sous = (q) => { for (let i = S.calques.length - 1; i >= 0; i--) { const C = S.calques[i]; if (!C.visible) continue; const r = rectVisible(C), l = loc(r, r.cx + wrapD(q[0] - r.cx), q[1]); if (Math.abs(l[0]) < r.w / 2 && Math.abs(l[1]) < r.h / 2) return C; } return null; };
  cv.addEventListener('pointerdown', (e) => {
    if (!S.calques.length) return;
    const b = near(e), q = ptST(e); let L = calqueActif(), mode = b ? (b.rot ? 'rot' : (b.a && b.b ? 'corner' : 'edge')) : null;
    if (!mode && q) { const C = sous(q); if (C) { L = C; mode = 'move'; if (C.id !== S.actif) { S.actif = C.id; placeDecals(); notify(); } } }
    if (!mode || !L) return;
    const r0 = rectVisible(L);
    HD = { mode, best: b, id: L.id, r0, L0: { x: L.x, y: L.y, rot: L.rot, w: L.w, h: L.h, crop: { ...L.crop } }, q0: q ? [r0.cx + wrapD(q[0] - r0.cx), q[1]] : [r0.cx, r0.cy] };
    autoR = false; e.preventDefault(); e.stopPropagation(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignoré */ }
  }, true);
  cv.addEventListener('pointermove', (e) => {
    if (HD) { const q = ptST(e); if (q) hdDrag(q); e.preventDefault(); return; }
    if (!S.calques.length) { cv.style.cursor = ''; return; }
    const b = near(e); let c = '';
    if (b) c = b.rot ? 'crosshair' : b.a && b.b ? 'nwse-resize' : b.a ? 'ew-resize' : 'ns-resize'; else { const q = ptST(e); if (q && sous(q)) c = 'move'; }
    cv.style.cursor = c;
  });
  const fin = () => { if (HD) { HD = null; notify(); } };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
}
