// Motifs procéduraux dessinés sur un canvas 2D (512x512). Pour en ajouter un : une ligne P('Groupe','id','Nom',fonction)
/* eslint-disable */
export const PAT = {};
export const PG = [];
function P(g,id,n,f){PAT[id]={g,n,f};if(!PG.includes(g))PG.push(g);}
const R=s=>()=>(s=s*16807%2147483647)/2147483647;
const bars=(a,w,gp)=>(x,W,c)=>{x.fillStyle=c;x.save();x.translate(W/2,W/2);x.rotate(a*Math.PI/180);for(let i=-W;i<W;i+=w+gp)x.fillRect(i,-W,w,2*W);x.restore();};
const all=(...f)=>(x,W,c)=>f.forEach(g=>g(x,W,c));
const alp=(a,f)=>(x,W,c)=>{x.globalAlpha=a;f(x,W,c);x.globalAlpha=1;};
const chk=n=>(x,W,c)=>{x.fillStyle=c;const s=W/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if((i+j)%2==0)x.fillRect(i*s,j*s,s,s);};
const dots=(n,r)=>(x,W,c)=>{x.fillStyle=c;const s=W/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.beginPath();x.arc((i+.5+(j%2)*.5)*s,(j+.5)*s,s*r,0,7);x.fill();}};
const wave=(a,l,g)=>(x,W,c)=>{x.strokeStyle=c;x.lineWidth=W/60;for(let y=0;y<W+g;y+=g){x.beginPath();for(let i=0;i<=W;i+=4)x.lineTo(i,y+Math.sin(i/W*l*6.283)*a);x.stroke();}};
const zig=(n,h,g)=>(x,W,c)=>{x.strokeStyle=c;x.lineWidth=W/50;const s=W/n;for(let y=0;y<W+h;y+=g){x.beginPath();for(let i=0;i<=n;i++)x.lineTo(i*s,y+(i%2?h:0));x.stroke();}};
const camo=(sd,n,z,sq)=>(x,W,c)=>{const r=R(sd),q=32;[['c',1],['#000',.4],['#fff',.2]].forEach(([k,a])=>{x.fillStyle=k=='c'?c:k;x.globalAlpha=a;for(let i=0;i<n;i++){const px=r()*W,py=r()*W,u=z*(.5+r()),v=z*(.4+r()*.6);if(sq)x.fillRect(px-px%q,py-py%q,u-u%q+q,v-v%q+q);else{x.beginPath();x.ellipse(px,py,u,v,r()*3,0,7);x.fill();}}});x.globalAlpha=1;};
const lin=(a,b,d,e)=>(x,W,c)=>{const g=x.createLinearGradient(a*W,b*W,d*W,e*W);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,W,W);};
const blob=(pts,al)=>(x,W,c)=>{pts.forEach(([a,b,z])=>{const g=x.createRadialGradient(a*W,b*W,0,a*W,b*W,z*W);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=al;x.fillStyle=g;x.fillRect(0,0,W,W);});x.globalAlpha=1;};
P('Rayures','rvf','Fines',bars(0,8,12));P('Rayures','rvl','Larges',bars(0,60,60));P('Rayures','rh','Horizontales',bars(90,24,24));P('Rayures','rd','Diagonales',bars(45,22,22));P('Rayures','race','Racing',(x,W,c)=>{x.fillStyle=c;x.fillRect(W*.4,0,W*.06,W);x.fillRect(W*.54,0,W*.06,W);});P('Rayures','pin','Pinstripe',bars(0,3,26));
P('Carreaux','d8','Damier',chk(8));P('Carreaux','d16','Damier fin',chk(16));P('Carreaux','vichy','Vichy',all(alp(.45,bars(0,64,64)),alp(.45,bars(90,64,64))));P('Carreaux','los','Losanges',all(bars(45,3,36),bars(-45,3,36)));P('Carreaux','tart','Tartan',all(alp(.35,bars(0,50,70)),alp(.35,bars(90,50,70)),alp(.8,bars(0,3,117)),alp(.8,bars(90,3,117))));
P('Points','pois','Pois',dots(8,.18));P('Points','gpois','Gros pois',dots(4,.28));P('Points','mpois','Micro-pois',dots(20,.2));P('Points','half','Halftone',(x,W,c)=>{x.fillStyle=c;const n=16,s=W/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.beginPath();x.arc((i+.5)*s,(j+.5)*s,s*(.05+.42*j/n),0,7);x.fill();}});
P('Ondes','vag','Vagues',wave(14,2,40));P('Ondes','ond','Ondes fines',wave(6,5,22));P('Ondes','zig','Zigzag',zig(10,30,70));P('Ondes','chev','Chevrons',zig(6,60,90));
P('Camouflage','camo1','Classique',camo(7,26,70));P('Camouflage','camo2','Urbain',camo(11,40,45));P('Camouflage','camo3','Forêt',camo(3,30,90));P('Camouflage','camo4','Pixel',camo(5,60,60,1));
P('Dégradés','gv','Vertical',lin(0,0,0,1));P('Dégradés','gh','Horizontal',lin(0,0,1,0));P('Dégradés','gd','Diagonal',lin(0,0,1,1));P('Dégradés','gr','Radial',blob([[.5,.5,.7]],1));P('Dégradés','aur','Aurore',blob([[.2,.3,.5],[.8,.7,.5],[.5,.9,.5]],.8));
P('Organique','tie','Tie-dye',(x,W,c)=>{x.fillStyle=c;for(let r=W*.8,i=0;r>0;r-=W/14,i++){x.globalAlpha=i%2?.15:.7;x.beginPath();x.arc(W/2+Math.sin(i)*8,W/2+Math.cos(i)*8,r,0,7);x.fill();}x.globalAlpha=1;});
P('Organique','mar','Marbre',(x,W,c)=>{const r=R(3);x.strokeStyle=c;x.globalAlpha=.6;for(let i=0;i<26;i++){x.lineWidth=1+r()*3;x.beginPath();x.moveTo(r()*W,r()*W);x.bezierCurveTo(r()*W,r()*W,r()*W,r()*W,r()*W,r()*W);x.stroke();}x.globalAlpha=1;});
P('Organique','spl','Éclaboussures',(x,W,c)=>{const r=R(9);x.fillStyle=c;x.globalAlpha=.85;for(let i=0;i<140;i++){x.beginPath();x.arc(r()*W,r()*W,1+r()*r()*16,0,7);x.fill();}x.globalAlpha=1;});
P('Organique','aqu','Aquarelle',blob([[.2,.2,.3],[.7,.3,.35],[.4,.7,.3],[.9,.9,.3],[.1,.85,.25],[.55,.5,.3]],.45));
P('Géométrique','hex','Hexagones',(x,W,c)=>{x.strokeStyle=c;x.lineWidth=W/150;const r=W/10,h=r*Math.sqrt(3);for(let j=-1;j<W/h+1;j++)for(let i=-1;i<W/(r*1.5)+1;i++){const cx=i*r*1.5,cy=j*h+(i%2?h/2:0);x.beginPath();for(let k=0;k<6;k++)x.lineTo(cx+r*Math.cos(k*Math.PI/3),cy+r*Math.sin(k*Math.PI/3));x.closePath();x.stroke();}});
P('Géométrique','tri','Triangles',all(bars(90,2,50),bars(30,2,50),bars(-30,2,50)));P('Géométrique','gri','Grille',all(bars(0,2,30),bars(90,2,30)));
P('Géométrique','cer','Cible',(x,W,c)=>{x.strokeStyle=c;x.lineWidth=W/70;for(let r=W/16;r<W*.75;r+=W/16){x.beginPath();x.arc(W/2,W/2,r,0,7);x.stroke();}});
P('Géométrique','eto','Étoiles',(x,W,c)=>{x.fillStyle=c;x.font=(W/9)+'px sans-serif';x.textAlign='center';for(let i=0;i<5;i++)for(let j=0;j<5;j++)x.fillText('✦',(i+.5+(j%2)*.5)*W/5,(j+.8)*W/5);});
P('Textures','grain','Grain',(x,W,c)=>{const r=R(2);x.fillStyle=c;x.globalAlpha=.35;for(let i=0;i<7000;i++)x.fillRect(r()*W,r()*W,2,2);x.globalAlpha=1;});
P('Textures','sable','Sable',(x,W,c)=>{const r=R(4);x.fillStyle=c;x.globalAlpha=.4;for(let i=0;i<3500;i++)x.fillRect(r()*W,r()*W,4,4);x.globalAlpha=1;});
P('Textures','carb','Carbone',all(alp(.3,chk(64)),alp(.2,bars(45,2,8))));P('Textures','scan','Lignes',alp(.5,bars(90,2,6)));

export function drawPat(cv,base,id,pc){const x=cv.getContext('2d'),W=cv.width;x.save();x.scale(W/512,W/512);x.fillStyle=base;x.fillRect(0,0,512,512);if(id)PAT[id].f(x,512,pc);x.restore();}

// ═══════════════════════════════════════════════════════════════
// MOTIFS SUPPLÉMENTAIRES (voir le début du fichier pour les premiers)
// Outils : rep(n, f) grille n×n · reph(n, f) grille décalée · rnd(graine, n, f) tirages pseudo-aléatoires
// f(x, s, c, i, j) dessine dans une cellule de côté s avec la couleur c
// ═══════════════════════════════════════════════════════════════
const TAU = Math.PI * 2;
const rep = (n, f) => (x, W, c) => { const s = W / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.save(); x.translate(i * s, j * s); x.fillStyle = c; x.strokeStyle = c; f(x, s, c, i, j); x.restore(); } };
const reph = (n, f) => (x, W, c) => { const s = W / n; for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { x.save(); x.translate((i + (((j % 2) + 2) % 2) * 0.5) * s, j * s); x.fillStyle = c; x.strokeStyle = c; f(x, s, c, i, j); x.restore(); } };
const rnd = (sd, n, f) => (x, W, c) => { const r = R(sd); x.fillStyle = c; x.strokeStyle = c; for (let i = 0; i < n; i++) { x.save(); f(x, W, c, r, i); x.restore(); } };
const hsh = (i, j) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v); };
const losange = (x, s) => { x.beginPath(); x.moveTo(s / 2, 0); x.lineTo(s, s / 2); x.lineTo(s / 2, s); x.lineTo(0, s / 2); x.closePath(); };
const etoile = (x, cx, cy, ro, ri, n = 5) => { x.beginPath(); for (let k = 0; k < n * 2; k++) { const a = (k * Math.PI) / n - Math.PI / 2, r = k % 2 ? ri : ro; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); };
const camoX = (sd, n, z, sq, q, ov) => (x, W, c) => { const r = R(sd); (ov || [['c', 1], ['#000', 0.4], ['#fff', 0.2]]).forEach(([k, a]) => { x.fillStyle = k === 'c' ? c : k; x.globalAlpha = a; for (let i = 0; i < n; i++) { const px = r() * W, py = r() * W, u = z * (0.5 + r()), v = z * (0.4 + r() * 0.6); if (sq) x.fillRect(px - (px % q), py - (py % q), u - (u % q) + q, v - (v % q) + q); else { x.beginPath(); x.ellipse(px, py, u, v, r() * 3, 0, 7); x.fill(); } } }); x.globalAlpha = 1; };

// ── Rayures
P('Rayures', 'rdf', 'Diagonales fines', bars(45, 6, 10));
P('Rayures', 'rdl', 'Diagonales larges', bars(45, 50, 50));
P('Rayures', 'rhf', 'Horizontales fines', bars(90, 5, 9));
P('Rayures', 'rhl', 'Horizontales larges', bars(90, 60, 60));
P('Rayures', 'marin', 'Marinière', bars(90, 28, 28));
P('Rayures', 'duo', 'Double rayure', (x, W, c) => { x.fillStyle = c; for (let i = 0; i < W; i += 64) { x.fillRect(i, 0, 6, W); x.fillRect(i + 14, 0, 6, W); } });
P('Rayures', 'trio', 'Triple rayure', (x, W, c) => { x.fillStyle = c; for (let i = 0; i < W; i += 96) for (let k = 0; k < 3; k++) x.fillRect(i + k * 14, 0, 5, W); });
P('Rayures', 'bayad', 'Bayadère', (x, W, c) => { x.fillStyle = c; const L = [6, 14, 30, 14, 6, 44]; let i = 0, k = 0; while (i < W) { const w = L[k % L.length]; if (k % 2 === 0) x.fillRect(i, 0, w, W); i += w; k++; } });
P('Rayures', 'degr-r', 'Rayures dégradées', (x, W, c) => { x.fillStyle = c; for (let i = 0; i < 16; i++) { x.globalAlpha = i / 15; x.fillRect(i * 32, 0, 16, W); } x.globalAlpha = 1; });
// ── Carreaux
P('Carreaux', 'd4', 'Damier géant', chk(4));
P('Carreaux', 'd32', 'Damier micro', chk(32));
P('Carreaux', 'fen', 'Fenêtre', all(bars(0, 3, 125), bars(90, 3, 125)));
P('Carreaux', 'madras', 'Madras', all(alp(0.35, bars(0, 40, 24)), alp(0.3, bars(0, 14, 70)), alp(0.35, bars(90, 30, 40)), alp(0.3, bars(90, 10, 90))));
P('Carreaux', 'tatt', 'Tattersall', all(alp(0.9, bars(0, 2, 62)), alp(0.9, bars(90, 2, 62)), alp(0.4, bars(0, 2, 30)), alp(0.4, bars(90, 2, 30))));
P('Carreaux', 'argyle', 'Argyle', all(rep(4, (x, s, c, i, j) => { x.globalAlpha = (i + j) % 2 ? 0.35 : 0.95; losange(x, s); x.fill(); }), alp(0.6, all(bars(45, 1.5, 62.5), bars(-45, 1.5, 62.5)))));
P('Carreaux', 'pdp', 'Pied-de-poule', all(alp(0.9, chk(8)), alp(0.55, bars(45, 8, 8))));
P('Carreaux', 'dd', 'Damier diagonal', (x, W, c) => { x.save(); x.translate(W / 2, W / 2); x.rotate(Math.PI / 4); x.translate(-W, -W); const s = 64; x.fillStyle = c; for (let i = 0; i < (W * 2) / s; i++) for (let j = 0; j < (W * 2) / s; j++) if ((i + j) % 2 === 0) x.fillRect(i * s, j * s, s, s); x.restore(); });
// ── Points
P('Points', 'pois2', 'Pois mixtes', rep(4, (x, s, c, i, j) => { x.beginPath(); x.arc(s / 2, s / 2, s * ((i + j) % 2 ? 0.22 : 0.1), 0, TAU); x.fill(); }));
P('Points', 'poisg', 'Pois alignés', rep(8, (x, s) => { x.beginPath(); x.arc(s / 2, s / 2, s * 0.2, 0, TAU); x.fill(); }));
P('Points', 'confet', 'Confettis', rnd(3, 160, (x, W, c, r) => { x.globalAlpha = 0.5 + r() * 0.5; x.translate(r() * W, r() * W); x.rotate(r() * 6.3); x.fillRect(-4, -9, 8, 18); }));
P('Points', 'anneaux', 'Anneaux', rep(5, (x, s) => { x.lineWidth = s * 0.08; x.beginPath(); x.arc(s / 2, s / 2, s * 0.32, 0, TAU); x.stroke(); }));
P('Points', 'dalma', 'Dalmatien', rnd(11, 70, (x, W, c, r) => { x.beginPath(); x.ellipse(r() * W, r() * W, 6 + r() * 22, 5 + r() * 16, r() * 3, 0, TAU); x.fill(); }));
P('Points', 'pcarre', 'Petits carrés', rep(8, (x, s) => { x.fillRect(s * 0.25, s * 0.25, s * 0.5, s * 0.5); }));
P('Points', 'pcroix', 'Petites croix', rep(10, (x, s) => { x.fillRect(s * 0.4, s * 0.15, s * 0.2, s * 0.7); x.fillRect(s * 0.15, s * 0.4, s * 0.7, s * 0.2); }));
P('Points', 'half2', 'Halftone en diagonale', (x, W, c) => { x.fillStyle = c; const n = 18, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.beginPath(); x.arc((i + 0.5) * s, (j + 0.5) * s, (s * 0.46 * (i + j)) / (2 * n), 0, TAU); x.fill(); } });
// ── Ondes
P('Ondes', 'vag2', 'Grandes vagues', wave(30, 1, 70));
P('Ondes', 'vag3', 'Vagues doubles', all(wave(12, 3, 36), alp(0.4, wave(26, 1.5, 36))));
P('Ondes', 'sinus', 'Sinusoïdes croisées', all(wave(16, 2, 64), (x, W, c) => { x.save(); x.translate(W, 0); x.rotate(Math.PI / 2); wave(16, 2, 64)(x, W, c); x.restore(); }));
P('Ondes', 'seig', 'Vagues japonaises', (x, W, c) => { x.strokeStyle = c; x.lineWidth = W / 150; const s = W / 6; for (let j = -1; j < 14; j++) for (let i = -1; i < 8; i++) { const cx = (i + (((j % 2) + 2) % 2) * 0.5) * s, cy = j * s * 0.5; for (let k = 3; k >= 1; k--) { x.beginPath(); x.arc(cx, cy, (s * 0.5 * k) / 3, Math.PI, 0); x.stroke(); } } });
P('Ondes', 'zig2', 'Zigzag fin', zig(16, 18, 40));
P('Ondes', 'chev2', 'Chevrons géants', zig(3, 120, 160));
P('Ondes', 'epi', 'Épis', rep(8, (x, s) => { x.lineWidth = s * 0.14; x.beginPath(); x.moveTo(0, s); x.lineTo(s / 2, 0); x.lineTo(s, s); x.stroke(); }));
P('Ondes', 'houle', 'Houle', (x, W, c) => { x.fillStyle = c; for (let k = 0; k < 8; k++) { x.globalAlpha = 0.25 + k * 0.07; x.beginPath(); x.moveTo(0, W); for (let i = 0; i <= W; i += 8) x.lineTo(i, W * 0.2 + k * W * 0.1 + Math.sin((i / W) * TAU * 2 + k) * W * 0.04); x.lineTo(W, W); x.fill(); } x.globalAlpha = 1; });
P('Ondes', 'cour', 'Courants', (x, W, c) => { x.save(); x.translate(W / 2, W / 2); x.rotate(0.5); x.translate(-W, -W); wave(12, 3, 30)(x, W * 2, c); x.restore(); });
// ── Camouflage
P('Camouflage', 'camo5', 'Désert', camoX(21, 5, 95, 0));
P('Camouflage', 'camo6', 'Woodland', camoX(33, 9, 55, 0));
P('Camouflage', 'camo7', 'Pixel fin', camoX(8, 30, 22, 1, 16));
P('Camouflage', 'camo8', 'Facettes', rnd(14, 22, (x, W, c, r) => { x.globalAlpha = 0.55 + r() * 0.45; const px = r() * W, py = r() * W, k = 40 + r() * 50; x.beginPath(); for (let a = 0; a < 5; a++) { const t = a * 1.2566 + r() * 0.6; x.lineTo(px + Math.cos(t) * k * (0.6 + r() * 0.5), py + Math.sin(t) * k * (0.6 + r() * 0.5)); } x.closePath(); x.fill(); }));
P('Camouflage', 'camo9', 'Marine micro', camoX(12, 120, 14, 1, 8));
P('Camouflage', 'camo10', 'Neige', camoX(4, 4, 110, 0, 0, [['c', 1], ['#fff', 0.45]]));
// ── Dégradés et blocs de couleur
P('Dégradés', 'gv2', 'Vertical inversé', lin(0, 1, 0, 0));
P('Dégradés', 'gh2', 'Horizontal inversé', lin(1, 0, 0, 0));
P('Dégradés', 'gd2', 'Diagonal inversé', lin(1, 1, 0, 0));
P('Dégradés', 'paliers', 'Dégradé par paliers', (x, W, c) => { x.fillStyle = c; for (let i = 0; i < 8; i++) { x.globalAlpha = i / 7; x.fillRect(0, (i * W) / 8, W, W / 8 + 1); } x.globalAlpha = 1; });
P('Dégradés', 'bloc-h', 'Bloc du haut', (x, W, c) => { x.fillStyle = c; x.fillRect(0, 0, W, W / 2); });
P('Dégradés', 'bloc-v', 'Bloc de gauche', (x, W, c) => { x.fillStyle = c; x.fillRect(0, 0, W / 2, W); });
P('Dégradés', 'bloc-d', 'Bloc en diagonale', (x, W, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(0, W); x.closePath(); x.fill(); });
P('Dégradés', 'bloc3', 'Bande centrale', (x, W, c) => { x.fillStyle = c; x.fillRect(0, W / 3, W, W / 3); });
P('Dégradés', 'soleil', 'Rayons de soleil', (x, W, c) => { x.fillStyle = c; for (let k = 0; k < 24; k += 2) { x.beginPath(); x.moveTo(W / 2, W / 2); x.arc(W / 2, W / 2, W, (k * TAU) / 24, ((k + 1) * TAU) / 24); x.closePath(); x.fill(); } });
// ── Organique
P('Organique', 'marb2', 'Marbre dense', rnd(6, 60, (x, W, c, r) => { x.globalAlpha = 0.45; x.lineWidth = 0.8 + r() * 2; x.beginPath(); x.moveTo(r() * W, r() * W); x.bezierCurveTo(r() * W, r() * W, r() * W, r() * W, r() * W, r() * W); x.stroke(); }));
P('Organique', 'bleach2', 'Taches décolorées', rnd(8, 18, (x, W, c, r) => { const a = r() * W, b = r() * W, rad = 30 + r() * 90, g = x.createRadialGradient(a, b, 0, a, b, rad); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = 0.7; x.fillStyle = g; x.beginPath(); x.arc(a, b, rad, 0, TAU); x.fill(); }));
P('Organique', 'spiral', 'Tie-dye spirale', (x, W, c) => { x.strokeStyle = c; x.lineWidth = W / 22; x.beginPath(); for (let t = 0; t < 60; t += 0.1) { const r = t * W * 0.0085; x.lineTo(W / 2 + Math.cos(t) * r, W / 2 + Math.sin(t) * r); } x.stroke(); });
P('Organique', 'fumee', 'Fumée', rnd(2, 10, (x, W, c, r) => { const a = r() * W, b = r() * W, rad = 60 + r() * 120, g = x.createRadialGradient(a, b, 0, a, b, rad); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = 0.28; x.fillStyle = g; x.fillRect(0, 0, W, W); }));
P('Organique', 'goutte', 'Coulures', rnd(9, 22, (x, W, c, r) => { const px = r() * W, h = 40 + r() * W * 0.7, w = 4 + r() * 8; x.fillRect(px - w / 2, 0, w, h); x.beginPath(); x.arc(px, h, w * 0.9, 0, TAU); x.fill(); }));
P('Organique', 'pinceau', 'Coups de pinceau', rnd(15, 30, (x, W, c, r) => { x.globalAlpha = 0.6 + r() * 0.4; x.lineWidth = 10 + r() * 22; x.lineCap = 'round'; const px = r() * W, py = r() * W; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 60 + r() * 120, py + (r() - 0.5) * 40); x.stroke(); }));
P('Organique', 'encre', 'Éclaboussures d’encre', rnd(13, 12, (x, W, c, r) => { const px = r() * W, py = r() * W; x.beginPath(); x.arc(px, py, 14 + r() * 30, 0, TAU); x.fill(); for (let k = 0; k < 14; k++) { const a = r() * TAU, d = 30 + r() * 60; x.beginPath(); x.arc(px + Math.cos(a) * d, py + Math.sin(a) * d, 1.5 + r() * 5, 0, TAU); x.fill(); } }));
P('Organique', 'craq', 'Craquelé', rnd(21, 40, (x, W, c, r) => { x.lineWidth = 1.2; x.beginPath(); let px = r() * W, py = r() * W; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 70; py += (r() - 0.5) * 70; x.lineTo(px, py); } x.stroke(); }));
P('Organique', 'eau', 'Ondes d’eau', rnd(4, 10, (x, W, c, r) => { const px = r() * W, py = r() * W; x.lineWidth = 2; for (let k = 1; k < 6; k++) { x.globalAlpha = 1 - k / 7; x.beginPath(); x.ellipse(px, py, k * 14, k * 10, 0, 0, TAU); x.stroke(); } }));
P('Organique', 'galax', 'Galaxie', all(blob([[0.3, 0.4, 0.5], [0.7, 0.6, 0.4]], 0.5), rnd(31, 180, (x, W, c, r) => { x.globalAlpha = 0.4 + r() * 0.6; x.fillRect(r() * W, r() * W, 2, 2); })));
// ── Géométrique
P('Géométrique', 'losc', 'Losanges pleins', rep(6, (x, s, c, i, j) => { x.globalAlpha = (i + j) % 2 ? 0.35 : 1; losange(x, s); x.fill(); }));
P('Géométrique', 'tria', 'Triangles alternés', rep(6, (x, s, c, i, j) => { x.beginPath(); if ((i + j) % 2) { x.moveTo(0, s); x.lineTo(s, s); x.lineTo(s / 2, 0); } else { x.moveTo(0, 0); x.lineTo(s, 0); x.lineTo(s / 2, s); } x.closePath(); x.fill(); }));
P('Géométrique', 'hexp', 'Hexagones pleins', reph(5, (x, s, c, i, j) => { x.globalAlpha = [1, 0.5, 0.2][(((i + 2 * j) % 3) + 3) % 3]; x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(s / 2 + Math.cos((k * Math.PI) / 3 + Math.PI / 6) * s * 0.5, s / 2 + Math.sin((k * Math.PI) / 3 + Math.PI / 6) * s * 0.5); x.closePath(); x.fill(); }));
P('Géométrique', 'cercles', 'Cercles entrelacés', rep(6, (x, s) => { x.lineWidth = s * 0.035; x.beginPath(); x.arc(0, 0, s * 0.5, 0, TAU); x.stroke(); x.beginPath(); x.arc(s / 2, s / 2, s * 0.5, 0, TAU); x.stroke(); }));
P('Géométrique', 'carrn', 'Carrés emboîtés', rep(4, (x, s) => { x.lineWidth = s * 0.03; for (let k = 1; k <= 5; k++) { const m = s * 0.5 * (1 - k / 6); x.strokeRect(m, m, s - 2 * m, s - 2 * m); } }));
P('Géométrique', 'croix', 'Croix épaisses', rep(6, (x, s) => { x.fillRect(s * 0.38, s * 0.1, s * 0.24, s * 0.8); x.fillRect(s * 0.1, s * 0.38, s * 0.8, s * 0.24); }));
P('Géométrique', 'etoile6', 'Étoiles à six branches', rep(5, (x, s) => { etoile(x, s / 2, s / 2, s * 0.4, s * 0.2, 6); }));
P('Géométrique', 'pyram', 'Pyramides', rep(6, (x, s) => { x.lineWidth = s * 0.05; x.beginPath(); x.moveTo(0, s); x.lineTo(s / 2, 0); x.lineTo(s, s); x.closePath(); x.stroke(); }));
P('Géométrique', 'cubes', 'Cubes', reph(5, (x, s) => { const cx = s / 2, cy = s / 2, r = s * 0.5, p = (a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; [[-90, -30, 30, 1], [30, 90, 150, 0.45], [150, 210, 270, 0.2]].forEach(([a, b, d, al]) => { x.globalAlpha = al; x.beginPath(); x.moveTo(cx, cy); [a, b, d].forEach((deg) => x.lineTo(...p((deg * Math.PI) / 180))); x.closePath(); x.fill(); }); }));
P('Géométrique', 'mosaiq', 'Mosaïque', rep(12, (x, s, c, i, j) => { const h = hsh(i, j); x.globalAlpha = h > 0.35 ? h : 0; x.fillRect(1, 1, s - 2, s - 2); }));
P('Géométrique', 'grecque', 'Grecque', rep(4, (x, s) => { x.lineWidth = s * 0.07; x.beginPath(); x.moveTo(s * 0.05, s * 0.95); x.lineTo(s * 0.05, s * 0.05); x.lineTo(s * 0.95, s * 0.05); x.lineTo(s * 0.95, s * 0.7); x.lineTo(s * 0.3, s * 0.7); x.lineTo(s * 0.3, s * 0.3); x.lineTo(s * 0.7, s * 0.3); x.stroke(); }));
P('Géométrique', 'rosace', 'Rosaces', rep(4, (x, s) => { x.lineWidth = s * 0.015; for (let k = 0; k < 12; k++) { x.save(); x.translate(s / 2, s / 2); x.rotate((k * Math.PI) / 6); x.beginPath(); x.ellipse(0, s * 0.18, s * 0.07, s * 0.17, 0, 0, TAU); x.stroke(); x.restore(); } }));
// ── Textures
P('Textures', 'lin', 'Lin', rnd(1, 1500, (x, W, c, r) => { x.globalAlpha = 0.25 + r() * 0.35; const h = r() < 0.5; x.fillRect(r() * W, r() * W, h ? 14 + r() * 26 : 2, h ? 2 : 14 + r() * 26); }));
P('Textures', 'jean', 'Denim', all(alp(0.3, bars(63, 1.5, 3.5)), rnd(4, 1400, (x, W, c, r) => { x.globalAlpha = 0.3; x.fillRect(r() * W, r() * W, 2, 2); })));
P('Textures', 'cuir', 'Cuir', all(rnd(5, 1500, (x, W, c, r) => { x.globalAlpha = 0.4; x.beginPath(); x.arc(r() * W, r() * W, 1.6 + r() * 1.8, 0, TAU); x.fill(); }), rnd(6, 45, (x, W, c, r) => { x.globalAlpha = 0.45; x.lineWidth = 1.8; x.beginPath(); let px = r() * W, py = r() * W; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 60; py += (r() - 0.5) * 60; x.lineTo(px, py); } x.stroke(); })));
P('Textures', 'papier', 'Papier', rnd(7, 1700, (x, W, c, r) => { x.globalAlpha = 0.32; x.lineWidth = 1.5; x.translate(r() * W, r() * W); x.rotate(r() * TAU); x.beginPath(); x.moveTo(0, 0); x.lineTo(8 + r() * 20, 0); x.stroke(); }));
P('Textures', 'toile', 'Toile', all(alp(0.3, chk(64)), alp(0.3, bars(0, 1.5, 3.5)), alp(0.3, bars(90, 1.5, 3.5))));
P('Textures', 'metal', 'Métal brossé', rnd(8, 900, (x, W, c, r) => { x.globalAlpha = 0.08 + r() * 0.18; x.fillRect(r() * W, r() * W, 40 + r() * 140, 1); }));
P('Textures', 'bruit', 'Bruit fin', rnd(9, 7000, (x, W, c, r) => { x.globalAlpha = 0.35 + r() * 0.4; x.fillRect(r() * W, r() * W, 2, 2); }));
P('Textures', 'maille', 'Maille', rep(14, (x, s) => { x.lineWidth = s * 0.12; x.lineCap = 'round'; x.beginPath(); x.moveTo(s * 0.1, s * 0.9); x.lineTo(s * 0.5, s * 0.15); x.lineTo(s * 0.9, s * 0.9); x.stroke(); }));
P('Textures', 'cote', 'Côtes', alp(0.5, bars(0, 10, 8)));
P('Textures', 'pixn', 'Pixels aléatoires', rep(24, (x, s, c, i, j) => { x.globalAlpha = hsh(i, j); x.fillRect(0, 0, s, s); }));
// ── Animalier
P('Animalier', 'leo', 'Léopard', rnd(2, 55, (x, W, c, r) => { x.translate(r() * W, r() * W); x.rotate(r() * 3); x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, 15 + r() * 6, 0.5, 5.8); x.stroke(); x.beginPath(); x.arc(0, 2, 4, 0, TAU); x.fill(); }));
P('Animalier', 'zebre', 'Zèbre', (x, W, c) => { x.fillStyle = c; for (let k = 0; k < 10; k++) { x.beginPath(); for (let y = 0; y <= W; y += 8) x.lineTo(k * 52 + Math.sin(y / 50 + k) * 12 + 18 + Math.sin(y / 37 + k * 2) * 8, y); for (let y = W; y >= 0; y -= 8) x.lineTo(k * 52 + Math.sin(y / 50 + k) * 12, y); x.fill(); } });
P('Animalier', 'tigre', 'Tigre', rnd(5, 34, (x, W, c, r) => { const px = r() * W, py = r() * W, L = 60 + r() * 90, w = 4 + r() * 9; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + L / 2, py - w * 2, px + L, py + r() * 30); x.quadraticCurveTo(px + L / 2, py + w, px, py); x.fill(); }));
P('Animalier', 'girafe', 'Girafe', rep(5, (x, s, c, i, j) => { const cx = s / 2 + Math.sin(i * 5 + j * 3) * s * 0.08, cy = s / 2 + Math.cos(i * 3 + j * 7) * s * 0.08; x.beginPath(); for (let a = 0; a < 6; a++) { const t = a * 1.047 + Math.sin(i * 9 + j * 4 + a) * 0.25, rr = s * 0.38 * (0.8 + 0.25 * Math.sin(i * 7 + j * 11 + a * 2)); x.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr); } x.closePath(); x.fill(); }));
P('Animalier', 'serp', 'Serpent', reph(10, (x, s, c, i, j) => { x.globalAlpha = 0.45 + (((i * 7 + j * 3) % 5) + 5) % 5 * 0.12; losange(x, s); x.fill(); }));
P('Animalier', 'vache', 'Vache', rnd(13, 8, (x, W, c, r) => { x.beginPath(); x.ellipse(r() * W, r() * W, 40 + r() * 60, 30 + r() * 40, r() * 3, 0, TAU); x.fill(); }));
P('Animalier', 'plumes', 'Plumes', reph(6, (x, s) => { x.lineWidth = s * 0.05; x.beginPath(); x.arc(s / 2, s * 0.2, s * 0.35, 0, Math.PI); x.stroke(); x.beginPath(); x.moveTo(s / 2, s * 0.2); x.lineTo(s / 2, s * 0.95); x.stroke(); }));
P('Animalier', 'croco', 'Crocodile', rep(8, (x, s, c, i, j) => { x.lineWidth = s * 0.07; x.strokeRect(s * 0.1, s * 0.1, s * 0.8, s * 0.8); x.globalAlpha = 0.25 + hsh(i, j) * 0.3; x.fillRect(s * 0.1, s * 0.1, s * 0.8, s * 0.8); }));
// ── Wax et pagne (inspirations géométriques)
P('Wax et pagne', 'wax1', 'Cercles concentriques', reph(4, (x, s) => { x.lineWidth = s * 0.04; for (let k = 1; k <= 4; k++) { x.beginPath(); x.arc(s / 2, s / 2, (s * 0.46 * k) / 4, 0, TAU); x.stroke(); } x.beginPath(); x.arc(s / 2, s / 2, s * 0.06, 0, TAU); x.fill(); }));
P('Wax et pagne', 'wax2', 'Pétales', rep(4, (x, s) => { for (let k = 0; k < 8; k++) { x.save(); x.translate(s / 2, s / 2); x.rotate((k * Math.PI) / 4); x.beginPath(); x.ellipse(0, -s * 0.25, s * 0.07, s * 0.2, 0, 0, TAU); x.fill(); x.restore(); } x.beginPath(); x.arc(s / 2, s / 2, s * 0.05, 0, TAU); x.fill(); }));
P('Wax et pagne', 'wax3', 'Gouttes', reph(6, (x, s) => { x.beginPath(); x.moveTo(s / 2, s * 0.1); x.quadraticCurveTo(s * 0.85, s * 0.55, s / 2, s * 0.9); x.quadraticCurveTo(s * 0.15, s * 0.55, s / 2, s * 0.1); x.fill(); }));
P('Wax et pagne', 'kente', 'Bandes tissées', (x, W, c) => { x.fillStyle = c; const s = W / 16; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const b = (Math.floor(i / 4) + Math.floor(j / 4)) % 3; if (b === 0 || (b === 1 && (i + j) % 2 === 0)) x.fillRect(i * s, j * s, s, s); } });
P('Wax et pagne', 'bogo', 'Bogolan', rep(4, (x, s) => { x.lineWidth = s * 0.05; x.beginPath(); x.moveTo(s * 0.05, s * 0.3); for (let k = 1; k <= 6; k++) x.lineTo(s * (0.05 + k * 0.15), s * (k % 2 ? 0.2 : 0.4)); x.stroke(); for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(s * (0.15 + k * 0.18), s * 0.65, s * 0.03, 0, TAU); x.fill(); } x.fillRect(s * 0.45, s * 0.78, s * 0.1, s * 0.04); x.fillRect(s * 0.48, s * 0.75, s * 0.04, s * 0.1); }));
P('Wax et pagne', 'cauris', 'Cauris', reph(7, (x, s) => { x.lineWidth = s * 0.06; x.beginPath(); x.ellipse(s / 2, s / 2, s * 0.3, s * 0.18, 0.5, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(s * 0.32, s * 0.62); x.lineTo(s * 0.68, s * 0.38); x.stroke(); }));
P('Wax et pagne', 'ndop', 'Blocs géométriques', rep(4, (x, s, c, i, j) => { x.globalAlpha = (i + j) % 2 ? 0.95 : 0.35; x.fillRect(0, 0, s / 2, s / 2); x.fillRect(s / 2, s / 2, s / 2, s / 2); x.globalAlpha = 0.6; x.fillRect(s / 2, 0, s * 0.1, s / 2); }));
// ── Sport et streetwear
P('Sport et streetwear', 'racing2', 'Racing double', (x, W, c) => { x.fillStyle = c; x.fillRect(W * 0.38, 0, W * 0.1, W); x.fillRect(W * 0.52, 0, W * 0.03, W); });
P('Sport et streetwear', 'chevs', 'Chevrons sport', rep(5, (x, s) => { x.beginPath(); x.moveTo(0, s * 0.3); x.lineTo(s / 2, 0); x.lineTo(s, s * 0.3); x.lineTo(s, s * 0.5); x.lineTo(s / 2, s * 0.2); x.lineTo(0, s * 0.5); x.closePath(); x.fill(); }));
P('Sport et streetwear', 'flam', 'Flammes', (x, W, c) => { x.fillStyle = c; for (let k = 0; k < 8; k++) { const bx = (k * W) / 8; x.beginPath(); x.moveTo(bx, W); x.bezierCurveTo(bx + 10, W * 0.7, bx - 8, W * 0.5, bx + W / 16, W * 0.25 - (k % 3) * 18); x.bezierCurveTo(bx + W / 16 + 6, W * 0.5, bx + W / 8 + 10, W * 0.7, bx + W / 8, W); x.fill(); } });
P('Sport et streetwear', 'eclair', 'Éclairs', rep(5, (x, s) => { x.beginPath(); x.moveTo(s * 0.55, 0); x.lineTo(s * 0.2, s * 0.55); x.lineTo(s * 0.48, s * 0.55); x.lineTo(s * 0.38, s); x.lineTo(s * 0.8, s * 0.4); x.lineTo(s * 0.52, s * 0.4); x.closePath(); x.fill(); }));
P('Sport et streetwear', 'speed', 'Lignes de vitesse', rnd(3, 40, (x, W, c, r) => { x.globalAlpha = 0.3 + r() * 0.7; x.fillRect(r() * W, r() * W, 80 + r() * 180, 2 + r() * 5); }));
P('Sport et streetwear', 'drap', 'Damier de course', (x, W, c) => { x.fillStyle = c; const s = W / 16; for (let j = 6; j < 10; j++) for (let i = 0; i < 16; i++) if ((i + j) % 2 === 0) x.fillRect(i * s, j * s, s, s); });
P('Sport et streetwear', 'graff', 'Graffiti', rnd(41, 30, (x, W, c, r) => { x.lineWidth = 3 + r() * 4; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); let px = r() * W, py = r() * W; x.moveTo(px, py); for (let k = 0; k < 7; k++) { px += (r() - 0.5) * 70; py += (r() - 0.5) * 70; x.quadraticCurveTo(px + (r() - 0.5) * 40, py + (r() - 0.5) * 40, px, py); } x.stroke(); }));
P('Sport et streetwear', 'etoil2', 'Étoiles éparses', rnd(17, 26, (x, W, c, r) => { const R0 = 8 + r() * 22; etoile(x, r() * W, r() * W, R0, R0 * 0.45); }));
P('Sport et streetwear', 'halfr', 'Halftone radial', (x, W, c) => { x.fillStyle = c; const n = 16, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const d = Math.hypot(i - n / 2 + 0.5, j - n / 2 + 0.5) / (n * 0.7); x.beginPath(); x.arc((i + 0.5) * s, (j + 0.5) * s, s * 0.5 * Math.min(1, d), 0, TAU); x.fill(); } });
// ── Floral et nature
P('Floral et nature', 'fleur', 'Marguerites', reph(4, (x, s) => { for (let k = 0; k < 8; k++) { x.save(); x.translate(s / 2, s / 2); x.rotate((k * Math.PI) / 4); x.beginPath(); x.ellipse(0, -s * 0.2, s * 0.06, s * 0.14, 0, 0, TAU); x.fill(); x.restore(); } x.beginPath(); x.arc(s / 2, s / 2, s * 0.07, 0, TAU); x.fill(); }));
P('Floral et nature', 'feuil', 'Feuilles', reph(5, (x, s, c, i, j) => { x.translate(s / 2, s / 2); x.rotate((i + j) % 2 ? 0.6 : -0.6); x.beginPath(); x.ellipse(0, 0, s * 0.35, s * 0.14, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(0,0,0,0.3)'; x.lineWidth = s * 0.02; x.beginPath(); x.moveTo(-s * 0.33, 0); x.lineTo(s * 0.33, 0); x.stroke(); }));
P('Floral et nature', 'palme', 'Palmes', reph(4, (x, s) => { x.lineWidth = s * 0.04; x.lineCap = 'round'; for (let k = -4; k <= 4; k++) { x.beginPath(); x.moveTo(s / 2, s * 0.95); x.quadraticCurveTo(s / 2 + k * s * 0.1, s * 0.5, s / 2 + k * s * 0.16, s * 0.1); x.stroke(); } }));
P('Floral et nature', 'bambou', 'Bambous', (x, W, c) => { for (let k = 0; k < 7; k++) { const bx = (k * W) / 7 + W / 28, w = W / 20; x.fillStyle = c; x.globalAlpha = 0.55 + (k % 3) * 0.2; x.fillRect(bx, 0, w, W); x.globalAlpha = 1; x.fillStyle = 'rgba(0,0,0,0.3)'; for (let y = (k * 37) % 90; y < W; y += 90) x.fillRect(bx - 3, y, w + 6, 6); } });
P('Floral et nature', 'pluie', 'Pluie', rnd(2, 120, (x, W, c, r) => { x.globalAlpha = 0.5 + r() * 0.45; x.lineWidth = 2.2; const px = r() * W, py = r() * W; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 7, py + 30); x.stroke(); }));
P('Floral et nature', 'ceris', 'Fleurs de cerisier', rnd(5, 22, (x, W, c, r) => { const px = r() * W, py = r() * W, k = 10 + r() * 10; x.globalAlpha = 0.7 + r() * 0.3; for (let a = 0; a < 5; a++) { x.beginPath(); x.arc(px + Math.cos((a * TAU) / 5) * k * 0.9, py + Math.sin((a * TAU) / 5) * k * 0.9, k * 0.7, 0, TAU); x.fill(); } }));
P('Floral et nature', 'herbe', 'Herbe', rnd(23, 70, (x, W, c, r) => { const bx = r() * W, h = 50 + r() * 110; x.lineWidth = 2 + r() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(bx, W); x.quadraticCurveTo(bx + (r() - 0.5) * 30, W - h / 2, bx + (r() - 0.5) * 50, W - h); x.stroke(); }));
