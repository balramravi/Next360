/* Shared 3D kit and the model resort. One WebGL renderer draws every scene and copies it into each section's canvas. */
const E3=(()=>{
const T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),V=(x,y,z)=>new T.Vector3(x,y,z);
let R=null;try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){document.documentElement.classList.add('nogl');return{ok:false}}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setClearColor(0,0);
let bw=0,bh=0;
/* draw a scene and copy it to a 2D canvas */
function paint(canvas,scene,cam,w,h,dpr=Math.min(devicePixelRatio||1,2)){const pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(pw<2||ph<2)return;if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
 if(pw>bw||ph>bh){bw=Math.max(bw,pw);bh=Math.max(bh,ph);R.setPixelRatio(1);R.setSize(bw,bh,false)}
 R.setViewport(0,0,pw,ph);R.setScissor(0,0,pw,ph);R.setScissorTest(true);R.clear();R.render(scene,cam);const c=canvas.getContext('2d');c.clearRect(0,0,pw,ph);c.drawImage(R.domElement,0,bh-ph,pw,ph,0,0,pw,ph)}
/* a section's live view: v.step(dt) returns true when the picture has changed */
const views=[];let last=0;
function view(canvas,v){v.canvas=canvas;v.dirty=true;v.on=false;const size=()=>{v.w=canvas.clientWidth;v.h=canvas.clientHeight;v.dirty=true};new ResizeObserver(size).observe(canvas);size();new IntersectionObserver(e=>{v.on=e[0].isIntersecting;v.dirty=true},{rootMargin:'60px'}).observe(canvas);views.push(v);return v}
(function run(t){requestAnimationFrame(run);const dt=Math.min(.05,(t-last)/1000||0);last=t;for(const v of views){if(!v.on||!v.w||!v.h)continue;const moved=v.step?.(dt,t);if(moved||v.dirty){v.dirty=false;v.fit(v.w,v.h);paint(canvasOf(v),v.scene,v.cam,v.w,v.h);v.after?.()}}})(0);
const canvasOf=v=>v.canvas;

/* materials: soft clay with a little sheen */
const mats={},M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=new T.MeshStandardMaterial({color:c,roughness:.78,...o}))};
const mesh=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rr=(w,d,r)=>{r=Math.min(r,w/2-.001,d/2-.001);const s=new T.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+d-r);s.absarc(x+w-r,y+d-r,r,0,Math.PI/2);s.lineTo(x+r,y+d);s.absarc(x+r,y+d-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
/* drop near-duplicate outline points, which would tear the bevels */
const tidy=(s,n)=>{const f=P=>{const o=[];for(const p of P)if(!o.length||p.distanceTo(o[o.length-1])>1e-4)o.push(p);if(o.length>2&&o[0].distanceTo(o[o.length-1])<1e-4)o.pop();return o},r=new T.Shape(f(s.getPoints(n)));r.holes=s.holes.map(h=>new T.Path(f(h.getPoints(n))));return r};
const up=(s,h,b=0,n=24)=>{const g=new T.ExtrudeGeometry(tidy(s,n),{depth:h-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:3,curveSegments:n});g.translate(0,0,b);g.rotateX(-Math.PI/2);return g};
const box=(w,h,d,r=.1,b=.04)=>up(rr(w,d,Math.max(r,b+.01)),h,Math.min(b,h/2.2),8);
const archS=(w,h)=>{const s=new T.Shape(),q=w/2;s.moveTo(-q,0);s.lineTo(q,0);s.lineTo(q,h-q);s.absarc(0,h-q,q,0,Math.PI,false);s.lineTo(-q,0);return s};
const face=(s,t,b=0)=>new T.ExtrudeGeometry(tidy(s,20),{depth:t,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:3,curveSegments:20});
const cyl=(r,h,n=20,r2=r)=>{const g=new T.CylinderGeometry(r2,r,h,n);g.translate(0,h/2,0);return g};
/* people: one turned body and a head */
const bodyG=new T.LatheGeometry([[0,0],[.3,0],[.335,.03],[.34,.1],[.32,.45],[.3,.7],[.25,.88],[.16,.99],[0,1.03]].map(a=>new T.Vector2(...a)),28),headG=new T.SphereGeometry(.215,24,18);
const person=(p,c,x,y,z,s=1,o)=>{const g=new T.Group(),m=o||M(c,{roughness:.6});g.position.set(x,y,z);g.scale.setScalar(s);mesh(bodyG,m,g);mesh(headG,m,g,0,1.25,0);p.add(g);return g};
/* join still meshes that share a material, so the whole resort is a few draws */
function bake(root){root.updateMatrixWorld(true);const by=new Map(),inv=root.matrixWorld.clone().invert();root.traverse(o=>{if(o.isMesh&&!o.userData.live&&!o.isInstancedMesh){const k=o.material.uuid+o.castShadow;(by.get(k)||by.set(k,[]).get(k)).push(o)}});
 for(const L of by.values()){const P=[],N=[];for(const o of L){const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld));P.push(g.attributes.position.array);N.push(g.attributes.normal.array);o.removeFromParent()}
  const cat=A=>{const r=new Float32Array(A.reduce((s,a)=>s+a.length,0));let i=0;for(const a of A){r.set(a,i);i+=a.length}return r},g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(cat(P),3));g.setAttribute('normal',new T.BufferAttribute(cat(N),3));const m=new T.Mesh(g,L[0].material);m.castShadow=L[0].castShadow;m.receiveShadow=true;root.add(m)}}
const text=(t,w,h,bg,fg,px,font='600')=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),tx=new T.CanvasTexture(c),go=()=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=`${font} ${px}px Outfit,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+px*.04);tx.needsUpdate=true};go();tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;document.fonts?.load(`${font} ${px}px Outfit`).then(()=>{go();views.forEach(v=>v.dirty=true)});return tx};
/* a small studio to reflect, so glass and lacquer read as real surfaces */
const env=(()=>{const s=new T.Scene(),b=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.background=new T.Color('#8f7fb8');b('#ffe2c4',6,8,6,6,7,7);b('#ffffff',3,-8,5,3,5,8);b('#ffb98c',2.4,0,1,-9,18,5);b('#5a3a86',.6,0,-8,0,20,20);const p=new T.PMREMGenerator(R),t=p.fromScene(s,.05).texture;p.dispose();return t})();
const lights=(s,o={})=>{const h=new T.HemisphereLight(o.sky||'#ffffff',o.ground||'#e7b9c4',o.hemi??1.7),d=new T.DirectionalLight(o.sun||'#fff0dc',o.int??2.6);d.position.set(...(o.pos||[7,12,12]));d.castShadow=true;d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.0005;d.shadow.normalBias=.03;d.shadow.radius=5;const q=o.span||12;Object.assign(d.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:.5,far:80});s.add(h,d,d.target);s.environment=env;return{h,d}};
return{ok:true,T,R,M,V,lerp,clamp,calm,mesh,rr,up,box,archS,face,cyl,person,bake,text,lights,view,views,paint}
})();

const ROOMS={hotel:[-11.6,-7.4,0,3.1],kiosk:[-7.1,-3.3,0,3.1],floor:[-3,4.4,0,3.1],sportsbook:[-3,4.4,3.35,6.35],cage:[4.7,9.1,0,3.1],app:[9.5,14.3,0,3.1]};
let pitch;const RESORT=E3.ok&&(()=>{
const{T,M,V,lerp,clamp,mesh,rr,up,box,archS,face,cyl,person,bake,lights}=E3;
const NAVY=M('#0f1f3d',{roughness:.45}),PLUM=M('#5a3a86',{roughness:.6}),ORANGE=M('#ff8a28',{roughness:.55}),ROSE=M('#ef7f78'),WHITE=M('#fff8f1'),CREAM=M('#ffe6cf'),PEACH=M('#ffc795'),LILAC=M('#b7a5e2'),LAV=M('#e4dbf7'),LEAF=M('#1f9f80',{roughness:.7}),LEAF2=M('#2fbf98',{roughness:.7}),WOOD=M('#c98a5e'),TRUNK=M('#b57f58'),BRASS=M('#f0b05c',{metalness:.75,roughness:.3}),GLASS=M('#8d7bc0',{roughness:.12,metalness:.35});
const glow=(c,i=1)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.4});
const LIT=glow('#ffc476',0),BULB=glow('#ffe7b8',0),SCREEN=glow('#ffb45c',.4),POOLM=new T.MeshStandardMaterial({color:'#4fb9d6',roughness:.08,metalness:.1,emissive:'#2fd0e6',emissiveIntensity:0});
const scene=new T.Scene(),root=new T.Group();scene.add(root);const L=lights(scene,{span:19});L.d.shadow.mapSize.set(4096,2048);
const D=4.4,zb=-D/2,zf=D/2,mid=(a,b)=>(a+b)/2;
/* the layer everything stands on */
const SLAB=new T.MeshStandardMaterial({color:'#ff8a28',roughness:.5,emissive:'#ff6a10',emissiveIntensity:0});mesh(up(rr(28.6,8.4,1.6),.7,.14),SLAB,root,1.35,-.72,1.1);mesh(up(rr(27.8,7.7,1.3),.1,.03),WHITE,root,1.35,-.06,1.1);
/* a cutaway room: floor, back and side walls */
function room(k,wall,floor,a){const[x0,x1,y,yt]=a||ROOMS[k],w=x1-x0,h=yt-y,m=mid(x0,x1);mesh(box(w,.1,D,.05,.02),floor,root,m,y,0);mesh(new T.BoxGeometry(w,h,.14),wall,root,m,y+h/2,zb);for(const x of[x0,x1])mesh(new T.BoxGeometry(.16,h,D),wall,root,x,y+h/2,0);for(const x of[x0,x1])mesh(box(.3,h,.22,.09,.03),WHITE,root,x,y,zf);return{m,w,h,y}}
const slabAt=(x0,x1,y,m=WHITE,o=.22,t=.26)=>mesh(box(x1-x0+o*2,t,D+.45,.16,.06),m,root,mid(x0,x1),y,.05);
const lamp=(x,y,drop,z=.3,m=ORANGE)=>{mesh(cyl(.018,drop,6),NAVY,root,x,y-drop,z);const s=mesh(new T.SphereGeometry(.34,24,12,0,Math.PI*2,0,Math.PI/2),m.side===2?m:Object.assign(m.clone(),{side:2}),root,x,y-drop-.26,z);mesh(new T.SphereGeometry(.12,14,10),BULB,root,x,y-drop-.2,z)};
const table=(x,y,z,s=1)=>{mesh(cyl(.32*s,.05),NAVY,root,x,y,z);mesh(cyl(.05,.72*s,10),BRASS,root,x,y,z);mesh(cyl(.52*s,.07,30),WHITE,root,x,y+.72*s,z);mesh(cyl(.07,.13,12),PEACH,root,x,y+.79*s,z);mesh(new T.SphereGeometry(.05,10,8),BULB,root,x,y+.95*s,z)};
const plant=(x,y,z,s=1)=>{mesh(cyl(.17*s,.34*s,18,.23*s),WHITE,root,x,y,z);for(let i=0;i<9;i++){const l=mesh(new T.SphereGeometry(.34*s,10,8),i%2?LEAF:LEAF2,root,x,y+.34*s,z);l.scale.set(.22,1.25,.12);const a=i*.7;l.rotation.set(Math.sin(a)*.55,a,Math.cos(a)*.55);l.position.x+=-Math.sin(Math.cos(a)*.55)*.35*s;l.position.z+=Math.sin(Math.sin(a)*.55)*.35*s;l.position.y+=.32*s}};
const palm=(x,y,z,h,lean=.25)=>{const c=new T.QuadraticBezierCurve3(V(x,y,z),V(x+lean*.2,y+h*.6,z),V(x+lean,y+h,z));mesh(new T.TubeGeometry(c,14,.1,9),TRUNK,root);for(let i=0;i<9;i++){const a=i/9*6.283,q=new T.QuadraticBezierCurve3(V(0,0,0),V(.6,.42,0),V(1.35,-.32,0)),pts=q.getPoints(10),pos=[],ix=[];pts.forEach((p,k)=>{const w=.23*Math.sin(Math.PI*(.12+k/11.5));pos.push(p.x,p.y-.06,-w,p.x,p.y+.05,0,p.x,p.y-.06,w);if(k<10){const b=k*3;for(const o of[0,1])ix.push(b+o,b+o+1,b+o+3,b+o+1,b+o+4,b+o+3)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const m=mesh(g,PALM[i%2],root,x+lean,y+h,z);m.rotation.y=a}mesh(new T.SphereGeometry(.14,12,10),TRUNK,root,x+lean,y+h,z)};
const PALM=[LEAF,LEAF2].map(m=>Object.assign(m.clone(),{side:2}));
const niche=(x,y,w,h,m,z=zb+.08)=>{mesh(face(archS(w+.16,h+.08),.05,.015),WHITE,root,x,y,z);mesh(face(archS(w,h),.05),m,root,x,y,z+.03)};
/* hotel: lobby and tower */
{const r=room('hotel',M('#ffd9bd'),WOOD);const x=r.m;slabAt(-11.6,-7.4,3.1,WHITE);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)mesh(box(.42,.3,.12,.05,.02),(i*j)%3===1?ORANGE:WHITE,root,x-.1+i*.5,1.45+j*.42,zb+.13);
 mesh(up(rr(2.3,.75,.36),.95,.05),PLUM,root,x+.7,.1,-.55);mesh(up(rr(2.5,.95,.44),.1,.03),NAVY,root,x+.7,1.04,-.55);person(root,'#5a3a86',x+.7,.1,-1.35,1.05);lamp(x-1.3,3.1,.75,-.3,ROSE);lamp(x+.7,3.1,.5,-.5,ROSE);
 mesh(cyl(1,.03,36),ROSE,root,x-.7,.1,.9);mesh(box(.5,.62,.26,.08),ROSE,root,x-1.62,.1,1.1);mesh(box(.2,.12,.05,.02,.01),NAVY,root,x-1.62,.72,1.1);plant(x-1.75,.1,-1.6,1.1);
 const fl=5,fh=1.12,y0=3.36,W=4.35;for(let i=0;i<fl;i++){const y=y0+i*fh;mesh(up(rr(W-.35,D-.35,.7),fh,.02),M('#fff1e4'),root,x,y,0);mesh(up(rr(W+.25,D+.25,.85),.13,.04),WHITE,root,x,y+fh-.13,0);
  for(let j=0;j<4;j++){const lit=(i*3+j*2)%5<2,wx=x-1.38+j*.92;mesh(face(archS(.56,.78),.07,.02),lit?LIT:GLASS,root,wx,y+.12,D/2-.2);mesh(box(.74,.07,.26,.05,.02),WHITE,root,wx,y+.04,D/2-.1);
   const lz=(i*2+j*3)%5<2,wz=-1.38+j*.92,q=mesh(face(archS(.56,.78),.07,.02),lz?LIT:GLASS,root,x+W/2-.2,y+.12,wz);q.rotation.y=Math.PI/2}}
 const ty=y0+fl*fh;mesh(up(rr(W+.5,D+.5,.95),.26,.08),PLUM,root,x,ty,0);mesh(up(rr(1.8,1.5,.3),.6,.05),WHITE,root,x-.4,ty+.24,-.4);mesh(cyl(.42,.7,26),WHITE,root,x+1.2,ty+.24,.3);mesh(cyl(.5,.1,26),PLUM,root,x+1.2,ty+.92,.3)}
/* kiosks and the terrace above */
{const r=room('kiosk',M('#ffcfc4'),M('#f7e3d6'));const x=r.m;slabAt(-7.1,-3.3,3.1,PLUM,.1);niche(x-1.05,.1,1,2.35,CREAM);niche(x+.2,.1,1,2.35,CREAM);niche(x+1.35,.1,.8,2.35,CREAM);
 for(const k of[-.25,.95]){mesh(box(.85,.14,.75,.16),NAVY,root,x+k,.1,.1);mesh(box(.68,1.75,.36,.12),NAVY,root,x+k,.2,0);const s=mesh(face(rr(.5,.72,.07),.03,.01),SCREEN,root,x+k,1.45,.19);mesh(box(.5,.08,.34,.06,.02),ORANGE,root,x+k,.95,.28)}
 plant(x-1.3,.1,.5,1.15);lamp(x+.35,3.1,.42,.4,ROSE);
 const y=3.36;mesh(cyl(.05,1.75,10),WHITE,root,x+.3,y,.5);const um=mesh(new T.ConeGeometry(1.15,.5,8,1,true),Object.assign(ROSE.clone(),{side:2}),root,x+.3,y+1.85,.5);um.rotation.y=.4;table(x+.3,y,.5,.8);person(root,'#0f1f3d',x+1.15,y,.6,.88);person(root,'#fff8f1',x-.6,y,.35,.88);plant(x-1.5,y,1.5,.9);plant(x+1.5,y,1.6,.9);
 mesh(box(3.7,.06,.06,.03,.01),WHITE,root,x,y+.72,2.05);for(let i=0;i<8;i++)mesh(cyl(.025,.72,6),WHITE,root,x-1.75+i*.5,y,2.05)}
/* the floor */
{const r=room('floor',M('#e3c6ea'),M('#a96a86'));const x=r.m;slabAt(-3,4.4,3.1,WHITE,.1);for(let i=0;i<5;i++)niche(x-2.8+i*1.4,.1,.95,2.4,LAV);
 mesh(cyl(1.55,.03,44),PLUM,root,x,.1,.3);mesh(up(rr(1.9,.95,.42),.45,.1),ROSE,root,x,.12,-.1);mesh(up(rr(2.1,.4,.19),.98,.1),ROSE,root,x,.12,-.65);person(root,'#fff8f1',x+.4,.38,-.05,.95);person(root,'#5a3a86',x-.45,.38,-.05,.95);
 for(const k of[-2.3,2.4]){table(x+k,.1,.35);person(root,k<0?'#0f1f3d':'#5a3a86',x+k-.85,.1,.35,1.02);person(root,k<0?'#ef7f78':'#0f1f3d',x+k+.8,.1,.1,1.02);lamp(x+k,3.1,.55,.3)}lamp(x,3.1,.95,.1);plant(x-3.35,.1,-1.5,1.1);plant(x+3.35,.1,-1.5,1.1)}
/* sportsbook */
{const r=room('sportsbook',M('#c6bdec'),M('#8d7bc0'));const x=r.m,y=r.y;slabAt(-3,4.4,6.35,PLUM,.3,.3);
 mesh(box(5.3,2.05,.18,.12),NAVY,root,x,y+.75,zb+.16);const c=document.createElement('canvas');c.width=1024;c.height=384;const g=c.getContext('2d');for(let i=0;i<8;i++){g.fillStyle=i%2?'#2f957f':'#288873';g.fillRect(i*128,0,128,384)}g.strokeStyle='#ffffffd9';g.lineWidth=6;g.strokeRect(20,20,984,344);g.beginPath();g.moveTo(512,20);g.lineTo(512,364);g.arc(512,192,66,-Math.PI/2,Math.PI*1.5);g.rect(20,92,130,200);g.rect(874,92,130,200);g.stroke();
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const pm=new T.MeshStandardMaterial({map:tx,emissive:'#fff',emissiveMap:tx,emissiveIntensity:.35,roughness:.5});pitch=pm;const q=mesh(new T.PlaneGeometry(5,1.8),pm,root,x,y+1.78,zb+.36);q.userData.live=true;q.castShadow=false;
 for(let i=0;i<2;i++){mesh(box(5.8,.26+.26*i,.8,.1),i?PLUM:M('#9c8ad2'),root,x,y+.1,.1+i*.85)}
 [['#0f1f3d',-2.1,0],['#ef7f78',-1.1,0],['#fff8f1',0,0],['#0f1f3d',1.2,0],['#ff8f7a',2.2,0],['#fff8f1',-1.7,1],['#5a3a86',-.5,1],['#ef7f78',.65,1],['#0f1f3d',1.75,1]].forEach(a=>person(root,a[0],x+a[1],y+.36+a[2]*.26,.1+a[2]*.85,.74));lamp(x-3.1,6.35,.4,.2);lamp(x+3.1,6.35,.4,.2)}
/* cage, with dining upstairs */
{const r=room('cage',M('#ffd3a6'),WOOD);const x=r.m;slabAt(4.7,9.1,3.1,WHITE,.1);for(let i=0;i<3;i++)niche(x-1.35+i*1.35,.95,.95,1.75,i===1?LIT:CREAM);
 mesh(box(3.9,.98,.8,.14),NAVY,root,x,.1,-.35);mesh(box(4.05,.12,1,.16,.04),ORANGE,root,x,1.07,-.35);person(root,'#5a3a86',x,.1,-1.25,1.12);for(let i=0;i<4;i++)mesh(cyl(.04,1.35,10),BRASS,root,x-1.95+i*1.3,1.15,-.3);mesh(box(4.05,.1,.16,.05,.02),BRASS,root,x,2.5,-.3);lamp(x-1.4,3.1,.35,.6);lamp(x+1.4,3.1,.35,.6);
 const y=3.35;room('',M('#ffc6a1'),WOOD,[4.7,9.1,y,6.35]);slabAt(4.7,9.1,6.35,PLUM,.3,.3);niche(x-1.25,y+.2,1.05,2.1,LILAC);niche(x+1.25,y+.2,1.05,2.1,LILAC);table(x-.95,y+.1,.4);table(x+1.1,y+.1,.2);person(root,'#5a3a86',x-1.7,y+.1,.4,.98);person(root,'#fff8f1',x-.2,y+.1,.3,.98);person(root,'#0f1f3d',x+1.8,y+.1,.2,.98);lamp(x-.95,6.35,.6,.4,ROSE);lamp(x+1.1,6.35,.6,.2,ROSE)}
/* pool */
{const x=11.9;mesh(up(rr(4.5,4.3,.5),.16,.04),M('#f7dcc3'),root,x,.02,.6);mesh(up(rr(3.3,1.7,.8),.05,.01),WHITE,root,x+.15,.17,1.35);mesh(up(rr(3,1.42,.7),.06,.01),POOLM,root,x+.15,.18,1.35);
 for(const k of[-.95,.75]){mesh(box(.62,.12,1.25,.1),WHITE,root,x+k,.4,-.45);const b=mesh(box(.62,.12,.8,.1),WHITE,root,x+k,.46,-1);b.rotation.x=-.75;b.position.set(x+k,.46,-1.05);for(const s of[-.22,.22])mesh(cyl(.03,.26,8),NAVY,root,x+k+s,.17,-.1)}
 mesh(cyl(.05,1.9,10),WHITE,root,x-.1,.15,-.7);const u=mesh(new T.ConeGeometry(1.1,.45,8,1,true),Object.assign(ORANGE.clone(),{side:2}),root,x-.1,2.1,-.7);palm(9.75,.1,-1.3,3.1,.3);palm(13.8,.1,-.9,3.7,-.35);person(root,'#ef7f78',x+1.75,.18,-.2,1)}
/* landscape */
const land=new T.Group();scene.add(land);
const ground=new T.Mesh(new T.CircleGeometry(60,64),new T.MeshStandardMaterial({color:'#f6b487',roughness:1,transparent:true}));ground.rotation.x=-Math.PI/2;ground.position.y=-.72;ground.receiveShadow=true;{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),q=g.createRadialGradient(256,256,90,256,256,250);q.addColorStop(0,'#fff');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,512,512);ground.material.alphaMap=new T.CanvasTexture(c)}land.add(ground);
[[-15.6,-.72,.6,3.4,.4],[-17.4,-.72,-2.6,2.6,-.3],[17.6,-.72,.4,3,-.3],[19.4,-.72,-2.4,3.8,.4],[-20.5,-.72,1.4,2.2,.3]].forEach(a=>palm(...a));
[[-14.2,1.8,.5],[-16.4,2,.7],[-19,-.6,.6],[16.9,2,.6],[18.7,1.4,.45],[21,-.4,.8],[-22.5,-1.2,.9]].forEach(([x,z,s],i)=>{const b=mesh(new T.IcosahedronGeometry(s,3),i%2?LEAF:LEAF2,root,x,-.62+s*.3,z);b.scale.y=.75;const c=mesh(new T.IcosahedronGeometry(s*.65,3),i%2?LEAF2:LEAF,root,x+s*.9,-.66+s*.2,z+.3);c.scale.y=.75});
bake(root);
const guest=person(scene,'',0,0,0,1.18,new T.MeshStandardMaterial({color:'#ff7a14',emissive:'#ff7a14',emissiveIntensity:.25,roughness:.45}));guest.children.forEach(c=>c.userData.live=true);
const halo=new T.PointLight('#ffb066',0,3.4,1.6);halo.position.set(0,1.6,.9);guest.add(halo);
/* room lights */
const pts=[['hotel',-9.5,2.3,.6],['kiosk',-5.2,2.3,.9],['floor',-1.2,2.3,.7],['floor',2.6,2.3,.7],['sportsbook',.7,5.5,.8],['cage',6.9,2.3,1],['',6.9,5.6,.8],['app',11.9,1.7,.9]].map(a=>{const p=new T.PointLight(a[0]==='app'?'#ffd2a0':'#ffcf95',0,5.2,1.5);p.position.set(a[1],a[2],a[3]);p.userData.k=a[0];scene.add(p);return p});
/* the evening: 4 pm to midnight */
const col=(a,i,f)=>new T.Color(a[i]).lerp(new T.Color(a[i+1]),f),SUN=['#fff1dd','#ffdcb0','#ffb176','#f58f96','#9aa6ff','#b3c0ff'],SI=[2.05,2.1,2.1,1.1,.8,1],SKY=['#ffffff','#ffeedd','#ffd3c6','#b9a0e0','#7f83da','#6a74cf'],GR=['#f2b79c','#f2ad92','#d98f98','#80599a','#473a86','#363474'],HI=[1.2,1.15,1.05,.95,.8,.72],GND=['#f9bd8f','#f7ac84','#e79386','#a3689a','#4b3f86','#33306f'];
let now=-1,room0='';
function time(v,room){const i=Math.min(4,Math.floor(v)),f=v-i,g=a=>lerp(a[i],a[i+1],f);now=v;L.d.color.copy(col(SUN,i,f));L.d.intensity=g(SI);const a=v<3.2?v/3.2:clamp((v-3.2)/1.4),day=v<3.2;L.d.position.set(day?lerp(9,19,a):lerp(-6,-9,a),day?lerp(15,5.5,a):lerp(9,15,a),day?lerp(14,9,a):13).add(V(1.3,0,0));L.d.target.position.set(1.3,1.5,0);
 L.h.color.copy(col(SKY,i,f));L.h.groundColor.copy(col(GR,i,f));L.h.intensity=g(HI);ground.material.color.copy(col(GND,i,f));const n=clamp((v-1.2)/2);LIT.emissiveIntensity=.12+n*1.15;BULB.emissiveIntensity=.35+n*1.6;SCREEN.emissiveIntensity=.35+n*.8;pitch.emissiveIntensity=.3+n*.6;POOLM.emissiveIntensity=n*.55;SLAB.emissiveIntensity=n*.6;scene.traverse(o=>{if(o.isMesh)o.material.envMapIntensity=lerp(.55,.2,n)});
 pts.forEach(p=>p.intensity=(p.userData.k===room?1.5+n*13:n*7));halo.intensity=n*5}
const spot=[[-10.55,.13,.75],[10.05,.18,1.6],[-5.45,.1,1],[.7,.1,1.35],[.75,3.45,1.75],[6.9,.1,.75]];
return{scene,time,guest,spot,cam:()=>new T.PerspectiveCamera(16,1,1,260)}
})();

