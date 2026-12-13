/* eslint-disable */
// MOTEUR 3D NOMAD : extrait de la maquette validée (nomad_ui_v3.html) et branché sur les dossiers de données.
// L'interface React ne fait que lire/modifier `etat` (S) puis appeler build() / placeDecals().
import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { drawPat } from '../data/motifs';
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
  articleId:'05-t-shirt-oversize', modeleUrl:null, auto:false,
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
function logoTex(light){const c=document.createElement('canvas');c.width=320;c.height=96;const x=c.getContext('2d');x.fillStyle=light?'#f4f1ea':'#1d1d1f';x.font='bold 62px Arial, sans-serif';x.textBaseline='middle';let px=12;
for(const ch of 'NOMAD'){x.fillText(ch,px,46);px+=x.measureText(ch).width+12;}x.fillRect(12,84,px-24,4);return cTex(c);}
function placeDecal(){cancelAnimationFrame(_pd);_pd=requestAnimationFrame(placeDecals);}
let inkC={k:'',t:null},wv=null;
function bumpT(rx,ry){if(!wv){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#9a9a9a':'#5a5a5a';x.fillRect(i*8,j*8,8,8);}
 x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<64;i+=2)x.fillRect(0,i,64,1);wv=cTex(c);}
 const t=wv.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.max(1,rx),Math.max(1,ry));return t;}
function inkTex(){const im=imgTex.image,k=S.techN+'|'+S.color+'|'+imgTex.uuid;if(inkC.k===k)return inkC.t;
 const sc=Math.min(1,768/Math.max(im.width,im.height)),W=Math.max(8,Math.round(im.width*sc)),H=Math.max(8,Math.round(im.height*sc)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 try{x.filter='blur(0.7px)';}catch(e){}x.drawImage(im,0,0,W,H);try{x.filter='none';}catch(e){}
 const d=x.getImageData(0,0,W,H),p=d.data,f=new THREE.Color(S.color),fr=f.r*255,fg=f.g*255,fb=f.b*255,t=S.techN;
 for(let i=0;i<p.length;i+=4){const a=p[i+3]/255;if(!a)continue;
  if(t==='Bleach Art'){const lum=(.3*p[i]+.59*p[i+1]+.11*p[i+2])/255;p[i]=Math.min(255,fr+(255-fr)*.7+20);p[i+1]=Math.min(255,fg+(255-fg)*.6+8);p[i+2]=Math.min(255,fb+(255-fb)*.45);p[i+3]=a*(1-lum*.65)*235;}
  else if(t==='Broderie'){const th=.86+.14*Math.sin(((i/4)%W+Math.floor(i/4/W))*1.3);p[i]*=th;p[i+1]*=th;p[i+2]*=th;}
  else{p[i]=p[i]*.68+p[i]*fr/255*.32;p[i+1]=p[i+1]*.68+p[i+1]*fg/255*.32;p[i+2]=p[i+2]*.68+p[i+2]*fb/255*.32;p[i+3]=a*242;}}
 x.putImageData(d,0,0);const tx=cTex(c);tx.anisotropy=4;inkC={k,t:tx};return tx;}
let planImg=null,PB={x0:-1,x1:1,y0:-1.2,y1:1.2},_dr=null;
const dims=()=>{const b=S.imgS*1.4;return {b,w:b*(imgA>=1?1:imgA)*S.imgSX,h:b*(imgA>=1?1/imgA:1)*S.imgSY};};
const loc=(st,wx,wy)=>{const r=st.R*Math.PI/180,dx=wx-st.cx,dy=wy-st.cy;return [dx*Math.cos(r)-dy*Math.sin(r),dx*Math.sin(r)+dy*Math.cos(r)];};
const toW=(st,lx,ly)=>{const r=st.R*Math.PI/180;return [st.cx+lx*Math.cos(r)+ly*Math.sin(r),st.cy-lx*Math.sin(r)+ly*Math.cos(r)];};
function calcDrag(st,z,wx,wy,wx0,wy0){if(z.M)return {cx:st.cx+wx-wx0,cy:st.cy+wy-wy0,w:st.w,h:st.h};
 const [lx,ly]=loc(st,wx,wy);let l=-st.w/2,r=st.w/2,t=st.h/2,b=-st.h/2;const m=.12;
 if(z.R)r=Math.max(l+m,lx);if(z.L)l=Math.min(r-m,lx);if(z.T)t=Math.max(b+m,ly);if(z.B)b=Math.min(t-m,ly);
 const [cx,cy]=toW(st,(l+r)/2,(t+b)/2);return {cx,cy,w:r-l,h:t-b};}
const planSt=()=>{const d=dims();return {cx:S.imgX,cy:S.imgY,w:d.w,h:d.h,R:S.imgR};};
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
function initDU(){if(DU.uOn)return;Object.assign(DU,{uTex:{value:null},uOn:{value:0},uC:{value:new THREE.Vector2()},uSz:{value:new THREE.Vector2(1,1)},uRot:{value:0},uMode:{value:0},uAx:{value:1.2},uAz:{value:.49},uCy:{value:0},uInv:{value:new THREE.Matrix4()}});}
const GLF=`uniform sampler2D uTex;uniform float uOn;uniform float uRot;uniform float uMode;uniform float uAx;uniform float uAz;uniform float uCy;uniform vec2 uC;uniform vec2 uSz;varying vec3 vObj;
vec2 decST(vec3 p){
 if(uMode>0.5){p.y-=uCy;float r=uAx;return vec2(r*atan(p.x,p.z),r*asin(clamp(p.y/max(length(p),0.0001),-1.0,1.0)));}
 float ax=uAx;float az=uAz;float sx=abs(p.x)/ax;float sz=abs(p.z)/az;float m=max(max(sx,sz),0.0001);float s=0.0;
 if(sz>=sx){ if(p.z>=0.0){s=p.x/m;}else{s=ax+2.0*az+(ax-p.x/m);} }
 else{ if(p.x>=0.0){s=ax+(az-p.z/m);}else{s=3.0*ax+2.0*az+(az+p.z/m);} }
 float P=4.0*(ax+az);s=mod(s+P*0.5,P)-P*0.5;return vec2(s,p.y);}`;
const GLD=`if(uOn>0.5){vec2 q=decST(vObj);vec2 d=q-uC;float P=uMode>0.5?6.2831853*uAx:4.0*(uAx+uAz);d.x=mod(d.x+P*0.5,P)-P*0.5;
 float cr=cos(uRot);float sr=sin(uRot);vec2 l=vec2(cr*d.x-sr*d.y,sr*d.x+cr*d.y)/uSz+0.5;
 if(l.x>0.0&&l.x<1.0&&l.y>0.0&&l.y<1.0){vec4 k=texture2D(uTex,l);diffuseColor.rgb=mix(diffuseColor.rgb,k.rgb,k.a);}}`;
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
function updHandles(){const st=planSt(),R=S.imgR*Math.PI/180,cr=Math.cos(R),sr=Math.sin(R),c=fabs();
 HP=S.hasImg&&S.imgD?[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1],[0,0]].map(([a,b],i)=>{const rot=i===8,lx=rot?0:a*st.w/2,ly=rot?st.h/2+.28:b*st.h/2,
  {o,d}=invRay(st.cx+cr*lx+sr*ly,st.cy-sr*lx+cr*ly),h=new THREE.Raycaster(o,d).intersectObjects(c,false)[0];
  return h?{a:rot?0:a,b:rot?0:b,rot,p:h.point.clone(),n:h.face.normal.clone().transformDirection(h.object.matrixWorld)}:null;}):null;}
function placeDecals(){if(!pGrp)return;
 pGrp.children.filter(c=>c.userData.decal).forEach(g=>{pGrp.remove(g);g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});});
 const rx=pGrp.rotation.x,ry=pGrp.rotation.y;pGrp.rotation.set(0,0,0);pGrp.updateMatrixWorld(true);
 try{
  const W=GLB?[0,GLB.ax,GLB.az,0]:(WRP[S.prodType]||WRP.item);WR={mode:W[0],ax:W[1],az:W[2],cy:W[3]};DU.uMode.value=W[0];DU.uAx.value=W[1];DU.uAz.value=W[2];DU.uCy.value=W[3];
  const on=S.imgD&&imgTex,d=dims();DU.uOn.value=on?1:0;if(on){DU.uTex.value=inkTex();DU.uC.value.set(S.imgX,S.imgY);DU.uSz.value.set(d.w,d.h);DU.uRot.value=S.imgR*Math.PI/180;}
  updHandles();
  const lp=LP[S.prodType]||LP.item,lm=new THREE.MeshStandardMaterial({map:logoTex(isDark(S.color)),bumpMap:bumpT(4,1.5),bumpScale:.7,roughness:.92,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});
  const lg=mkDecal(lp[0],lp[1],'F',.26,.078,0,lm);if(lg)pGrp.add(lg);
 }finally{pGrp.rotation.set(rx,ry,0);pGrp.updateMatrixWorld(true);}}
function setFace(f){const q=WR.mode?WR.ax*Math.PI/2:WR.ax+WR.az,c={F:0,B:Pw()/2,R:q,L:-q}[f],a=FC[f].a;S.imgFace=f;S.imgX=c;S.imgY=0;S.imgR=0;tRX=0;tRY=a+2*Math.PI*Math.round((tRY-a)/(2*Math.PI));autoR=false;notify();placeDecals();}
function resetImg(){Object.assign(S,{imgX:0,imgY:0,imgS:.5,imgSX:1,imgSY:1,imgR:0,imgFace:'F'});notify();placeDecals();}
const visN=h=>h.n.clone().transformDirection(pGrp.matrixWorld).dot(cam.position.clone().sub(pGrp.localToWorld(h.p.clone())).normalize())>.05;
function drawHandles(){const c=ENV.ov,vc=ENV.viewer;if(!c||!vc)return;if(c.width!==vc.clientWidth||c.height!==vc.clientHeight){c.width=vc.clientWidth;c.height=vc.clientHeight;}
 const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);if(!S.hasImg||!HP)return;pGrp.updateMatrixWorld();
 const P=HP.map(h=>h&&{h,s:projS(h.p),v:visN(h)}),A=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#1f3a5f',pt=(a,b)=>P.find(q=>q&&!q.h.rot&&q.h.a===a&&q.h.b===b);
 x.strokeStyle=A;x.lineWidth=2;x.setLineDash([6,4]);
 [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]],[[0,1],[0,0]]].forEach(([u,w])=>{const a=u[0]===0&&u[1]===1?pt(0,1):pt(u[0],u[1]),b=w[0]===0&&w[1]===0?P[8]:pt(w[0],w[1]);if(a&&b&&a.v&&b.v){x.beginPath();x.moveTo(a.s[0],a.s[1]);x.lineTo(b.s[0],b.s[1]);x.stroke();}});x.setLineDash([]);
 P.forEach(q=>{if(!q||!q.v)return;x.beginPath();if(q.h.rot)x.arc(q.s[0],q.s[1],7,0,7);else x.rect(q.s[0]-6,q.s[1]-6,12,12);x.fillStyle='#fff';x.fill();x.stroke();});}
function hdDrag(q){const st=HD.st,s=st.cx+wrapD(q[0]-st.cx),t=q[1],m=HD.mode,cl=(v,a,b)=>Math.max(a,Math.min(b,v));let cx=st.cx,cy=st.cy,w=st.w,h=st.h;
 if(m==='move'){cx+=s-HD.q0[0];cy+=t-HD.q0[1];}
 else if(m==='rot'){const l=loc(st,s,t);S.imgR=st.R+Math.atan2(l[0],l[1])*180/Math.PI;}
 else if(m==='edge'){const a=HD.best.a,b=HD.best.b,o=calcDrag(st,{L:a<0,R:a>0,T:b>0,B:b<0},s,t,0,0);cx=o.cx;cy=o.cy;w=o.w;h=o.h;}
 else{const a=HD.best.a,b=HD.best.b,l=loc(st,s,t),ax=-a*st.w/2,ay=-b*st.h/2,k=Math.max(.15,Math.abs(l[0]-ax)/st.w,Math.abs(l[1]-ay)/st.h);w=st.w*k;h=st.h*k;const c=toW(st,ax+a*w/2,ay+b*h/2);cx=c[0];cy=c[1];}
 if(m!=='rot'){const d=dims();S.imgX=wrapD(cx);S.imgY=cl(cy,-2.5,2.5);S.imgSX=cl(w/(d.b*(imgA>=1?1:imgA)),.1,8);S.imgSY=cl(h/(d.b*(imgA>=1?1/imgA:1)),.1,8);}
 placeDecals();}
function hdlInit(){const cv=ENV.canvas,mp=e=>{const r=ENV.viewer.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 const near=e=>{const [mx,my]=mp(e);let best=null,bd=18;pGrp.updateMatrixWorld();(HP||[]).forEach(h=>{if(!h||!visN(h))return;const q=projS(h.p),d=Math.hypot(q[0]-mx,q[1]-my);if(d<bd){bd=d;best=h;}});return best;};
 const inside=(st,q)=>{const l=loc(st,st.cx+wrapD(q[0]-st.cx),q[1]);return Math.abs(l[0])<st.w/2&&Math.abs(l[1])<st.h/2;};
 cv.addEventListener('pointerdown',e=>{if(!S.hasImg||!HP)return;const b=near(e),q=ptST(e),st=planSt();let mode=b?(b.rot?'rot':(b.a&&b.b?'corner':'edge')):null;
  if(!mode&&q&&inside(st,q))mode='move';if(!mode)return;
  HD={mode,best:b,st,q0:q?[st.cx+wrapD(q[0]-st.cx),q[1]]:[st.cx,st.cy]};autoR=false;e.preventDefault();e.stopPropagation();try{cv.setPointerCapture(e.pointerId);}catch(x){}},true);
 cv.addEventListener('pointermove',e=>{if(HD){const q=ptST(e);if(q)hdDrag(q);e.preventDefault();return;}
  if(!S.hasImg||!HP){cv.style.cursor='';return;}const b=near(e);let c='';if(b)c=b.rot?'crosshair':b.a&&b.b?'nwse-resize':b.a?'ew-resize':'ns-resize';else{const q=ptST(e);if(q&&inside(planSt(),q))c='move';}cv.style.cursor=c;});
 const end=()=>{HD=null;};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);}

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

export function chargerImage(dataUrl) {
  S.imgD = dataUrl; S.hasImg = true;
  new THREE.TextureLoader().load(dataUrl, (t) => {
    if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    imgTex = t; imgA = (t.image.width / t.image.height) || 1;
    placeDecals(); notify();
  });
  notify();
}
export function retirerImage() { S.imgD = null; S.hasImg = false; imgTex = null; placeDecals(); notify(); }

// ═══ Démarrage / arrêt (compatible React StrictMode) ═══
function avecSignal(cibles, fn, signal) {
  const orig = cibles.map((t) => t.addEventListener);
  cibles.forEach((t) => { const o = t.addEventListener; t.addEventListener = function (e, f, opt) { return o.call(this, e, f, { ...(typeof opt === 'object' && opt ? opt : { capture: !!opt }), signal }); }; });
  try { fn(); } finally { cibles.forEach((t, i) => { t.addEventListener = orig[i]; }); }
}
export function initMoteur(env) {
  ENV = env;
  const ab = new AbortController();
  avecSignal([env.canvas, window], () => { initThree(); hdlInit(); }, ab.signal);
  notify();
  return () => {
    ab.abort(); cancelAnimationFrame(RAF);
    if (ren) { ren.dispose(); }
    scene = cam = ren = pGrp = null; imgTex = null;
  };
}
export { build, placeDecals, resetCam, doZoom, toggleAR, setFace, resetImg };
export const etat = S;

export const _debug = () => ({ pGrp, GLB, WR, HP });
