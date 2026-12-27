/* The model resort. One scene, four states driven by scroll:
   0 resort on one layer · 1 disconnected vendors · 2 locked to two blocks · 3 the layer between systems and guests */
{
const stage=document.getElementById('stage'),canvas=document.getElementById('gl'),labels=document.getElementById('labels');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R=null;
try{R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){document.documentElement.classList.add('nogl')}
if(R){
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,1,300);
scene.add(new T.HemisphereLight('#ffffff','#a9bff0',2.1));
const sun=new T.DirectionalLight('#fff3e4',2.3);sun.position.set(-6,26,15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;sun.shadow.radius=4;
Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70});scene.add(sun);

const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o});
const M={white:mat('#ffffff'),glass:mat('#7ea6f5',{roughness:.35}),warm:mat('#ffc48f'),navy:mat('#0f1f3d',{roughness:.6}),blue:mat('#2563eb'),orange:mat('#ff8a28',{emissive:'#ff8a28',emissiveIntensity:.35}),leaf:mat('#1fb394'),trunk:mat('#d8b48c'),water:mat('#6ea4ff',{roughness:.2}),slate:mat('#5b6a8c'),slab:mat('#0f1f3d',{roughness:.6,transparent:true})};
const mesh=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rr=(w,d,r)=>{const s=new T.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+d-r);s.absarc(x+w-r,y+d-r,r,0,Math.PI/2);s.lineTo(x+r,y+d);s.absarc(x+r,y+d-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
/* drop near-duplicate outline points, which would tear the bevels */
const tidy=s=>{const o=[];for(const p of s.getPoints(28))if(!o.length||p.distanceTo(o[o.length-1])>1e-4)o.push(p);if(o[0].distanceTo(o[o.length-1])<1e-4)o.pop();return new T.Shape(o)};
/* extrude a plan upwards, base at y=0 */
const up=(s,h,b=0)=>{const g=new T.ExtrudeGeometry(tidy(s),{depth:h-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:3,curveSegments:28});g.translate(0,0,b);g.rotateX(-Math.PI/2);return g};
const box=(w,h,d,r=.12,b=.05)=>up(rr(w,d,Math.max(r,b+.01)),h,b);
const face=(s,t)=>new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:20}); /* stands upright, facing +z */

/* buildings */
const B={},mk=k=>{const g=new T.Group();scene.add(g);B[k]={g,tile:mesh(up(rr(5.2,5.2,1),.3,.06),M.white,g,0,-.32,0)};return g};
{const g=mk('hotel');const sec=(a,b,w)=>{const s=new T.Shape(),c=-Math.PI/4;s.absarc(0,0,b,c-w,c+w,false);s.absarc(0,0,a,c+w,c-w,true);return s};
 const o=new T.Group();o.position.set(-2.83,0,-2.83);g.add(o);const n=11,f=.66;
 mesh(up(sec(3.25,4.55,.62),n*f),M.glass,o);
 for(let i=0;i<=n;i++)mesh(up(sec(3.1,i===n?5:4.85,.655),i===n?.28:.15),M.white,o,0,i*f,0);
 const fin=new T.BoxGeometry(.34,n*f,.07);for(let i=0;i<=12;i++){const a=Math.PI/4+lerp(-.62,.62,i/12),m=mesh(fin,M.white,o,Math.cos(a)*4.6,n*f/2,Math.sin(a)*4.6);m.rotation.y=-a}
 const win=new T.InstancedMesh(new T.BoxGeometry(.04,.44,.3),M.warm,40),q=new T.Object3D();let k=0,seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<n;i++)for(let j=0;j<12;j++)if(k<40&&rnd()<.27){const a=Math.PI/4+lerp(-.62,.62,(j+.5)/12);q.position.set(Math.cos(a)*4.57,i*f+.4,Math.sin(a)*4.57);q.rotation.y=-a;q.updateMatrix();win.setMatrixAt(k++,q.matrix)}win.count=k;o.add(win);
 mesh(box(2.6,.7,1.5,.5),M.white,g,1.5,0,1.5).rotation.y=Math.PI/4;B.hotel.top=n*f+.6}
{const g=mk('floor');mesh(box(5.6,1.5,3.8,.2),M.white,g);
 for(let i=0;i<4;i++){const s=new T.Shape();s.absarc(0,0,.68,0,Math.PI,false);const v=mesh(face(s,3.6),M.white,g,-2.04+i*1.36,1.46,-1.8);const w=new T.Shape();w.absarc(0,0,.52,0,Math.PI,false);mesh(face(w,.04),M.glass,g,-2.04+i*1.36,1.5,1.8)}
 for(let i=0;i<6;i++){const s=new T.Shape();s.moveTo(-.3,0);s.lineTo(.3,0);s.lineTo(.3,.75);s.absarc(0,.75,.3,0,Math.PI,false);mesh(face(s,.05),i===2||i===3?M.warm:M.glass,g,-2.2+i*.88,.02,1.88)}
 for(let i=0;i<3;i++){const p=mesh(new T.PlaneGeometry(.75,1),M.glass,g,2.81,.75,-1.1+i*1.1);p.rotation.y=Math.PI/2}B.floor.top=2.5}
{const g=mk('sportsbook');for(let i=0;i<4;i++){const s=new T.Shape(),a=1.3+i*.55;s.absarc(0,0,a+.55,Math.PI*1.03,Math.PI*1.97,false);s.absarc(0,0,a,Math.PI*1.97,Math.PI*1.03,true);mesh(up(s,.3+i*.32),M.white,g,0,0,-.4)}
 mesh(box(4.4,3,.35,.1),M.white,g,0,.3,-1.9);mesh(new T.PlaneGeometry(4,2.5),M.blue,g,0,1.85,-1.71);
 for(let i=0;i<5;i++)mesh(new T.BoxGeometry(.34,.5+[.5,1.1,.8,1.5,1.2][i],.05),i===3?M.orange:M.white,g,-1.4+i*.7,.85+[.5,1.1,.8,1.5,1.2][i]/2,-1.69);
 g.rotation.y=.35;B.sportsbook.top=3.5}
{const g=mk('cage');mesh(box(3.4,1.9,2.2,.15),M.white,g);mesh(box(3.8,.22,2.6,.2),M.white,g,0,1.9,0);
 for(let i=0;i<3;i++){const s=new T.Shape();s.moveTo(-.36,0);s.lineTo(.36,0);s.lineTo(.36,.55);s.absarc(0,.55,.36,0,Math.PI,false);mesh(face(s,.04),i===1?M.warm:M.glass,g,-1.05+i*1.05,.6,1.1)}mesh(box(3.2,.12,.5,.05,.02),M.navy,g,0,.5,1.25);B.cage.top=2.4}
{const g=mk('kiosk');for(const x of[-.7,.7]){mesh(box(.95,.22,.8,.2),M.white,g,x,0,0);mesh(box(.8,2.1,.36,.1),M.white,g,x,.15,-.1);const p=mesh(new T.PlaneGeometry(.6,.95),M.blue,g,x,1.55,.085);const q=mesh(new T.PlaneGeometry(.36,.12),M.white,g,x,1.3,.09);mesh(box(.6,.1,.4,.04,.02),M.navy,g,x,.85,.2)}B.kiosk.top=2.7}
{const g=mk('app');const b=mesh(new T.ExtrudeGeometry(rr(2,3.9,.34),{depth:.18,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,curveSegments:20}),M.navy,g,0,2.1,-.1);mesh(face(rr(1.8,3.7,.26),.02),M.white,g,0,2.1,.12);
 mesh(face(rr(1.5,.95,.14),.02),M.blue,g,0,3.15,.15);for(let i=0;i<3;i++){mesh(face(rr(1.5,.42,.1),.02),mat('#dbe6fb'),g,0,2.3-i*.54,.15)}mesh(new T.CylinderGeometry(.09,.09,.03,20),M.orange,g,-.55,2.3,.19).rotation.x=Math.PI/2;
 mesh(box(1.6,.2,1,.2),M.white,g);g.rotation.y=.62;B.app.top=4.5}

/* the layer, planting and pool */
const slab=mesh(up(rr(16.4,16.4,2.6),.9,.12),M.slab,scene),garden=new T.Group();scene.add(garden);
mesh(up(rr(15.5,15.5,2.2),.12,.03),M.white,garden,0,0,0);
{const s=new T.Shape();s.absellipse(0,0,1.9,1,0,Math.PI*2,false,.3);mesh(up(s,.08),M.water,garden,.5,.09,-2.5);
 const tree=(x,z,h)=>{mesh(new T.CylinderGeometry(.05,.08,h,8),M.trunk,garden,x,h/2+.1,z);for(let i=0;i<7;i++){const a=i/7*6.283,l=mesh(new T.SphereGeometry(.5,10,6),M.leaf,garden,x+Math.cos(a)*.38,h+.08,z+Math.sin(a)*.38);l.scale.set(1,.13,.3);l.rotation.set(0,-a,-.42,'YXZ')}};
 [[-1.6,-1.5,1.9],[2.4,-1.2,1.6],[.3,-4.3,2.1],[-6.6,.4,1.8],[-6.3,-1.2,1.4],[3.4,3.4,1.7],[6.6,-1.3,1.9],[4.7,6.3,1.6],[-2.3,6.5,1.8],[-6.4,6.2,1.5],[6.5,5,1.3],[-1.2,-6.6,1.7],[.6,-6.4,1.4]].forEach(t=>tree(...t))}
const shade=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({color:'#061431',opacity:.32}));shade.rotation.x=-Math.PI/2;shade.position.y=-2.6;shade.receiveShadow=true;scene.add(shade);

/* where each building sits in each state [x,y,z] */
const P={hotel:[[-3.3,0,-3.7],[-6.2,1.2,-4.6],[-3.1,0,-3.2],[-4.4,3.4,-4.4]],floor:[[-.7,0,1.9],[-1.2,-.4,1.6],[-2.6,0,2.3],[-.8,3.4,1.4]],sportsbook:[[4,0,-4.2],[5,1.6,-5.4],[3,0,-3.6],[4.4,3.4,-4.6]],cage:[[-5,0,4.6],[-7,-.9,4.8],[-3.4,0,5.1],[-5.4,3.4,4.8]],kiosk:[[1.4,0,5.9],[6.6,-.6,7],[2.4,0,5.4],[5.2,3.4,6.8]],app:[[5.2,0,2],[7.6,.6,.6],[4.4,0,1],[7.6,3.4,.6]]};
const front={hotel:[-.9,-1.4],sportsbook:[3.7,-1.9],app:[5.6,4],kiosk:[2.4,7],floor:[-.4,4.6],cage:[-4.2,6.6]},order=Object.keys(front);
const loop=new T.CatmullRomCurve3(order.map(k=>V(front[k][0],.42,front[k][1])),true,'centripetal');
const guest=mesh(new T.SphereGeometry(.36,28,20),M.orange,scene);

/* words printed on the face of a block, so they turn with it. lines, height of the letters, colour; x is the left edge */
const prints=[],print=(lines,em,c,p,x,y,z)=>{const k=192,cv=document.createElement('canvas'),g=cv.getContext('2d'),f=`600 ${em*k}px Outfit,"Avenir Next",sans-serif`,o=mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),p);o.castShadow=o.receiveShadow=false;
 const draw=()=>{g.font=f;const w=Math.ceil(Math.max(...lines.map(l=>g.measureText(l).width))+8),h=Math.ceil(lines.length*em*k*1.12+em*k*.2);cv.width=w;cv.height=h;g.font=f;g.fillStyle=c;g.textBaseline='middle';lines.forEach((l,n)=>g.fillText(l,4,em*k*(.66+n*1.12)));o.material.map?.dispose();const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();o.material.map=t;o.material.needsUpdate=true;o.scale.set(w/k,h/k,1);o.position.set(x+w/k/2,y,z)};draw();prints.push(draw);return o};

/* state 1: eight vendors, each on a line of its own [name, building, across, height] */
const vend=[[['Cage cash'],'cage',-9,-4.6],[['ACH'],'floor',-5.1,-4.9],[['Hotel','and POS'],'hotel',-1.25,-4.6],[['Sportsbook'],'sportsbook',8.4,-4],[['Markers','and credit'],'cage',-7,-8],[['ATMs'],'floor',-3.1,-8.3],[['Cashless','wallet'],'app',1,-8],[['Kiosks'],'kiosk',5.6,-7.4]];
const mess=new T.Group();scene.add(mess);
vend.forEach(([n,b,u,y],i)=>{const x=.878*u+1.4,z=-.479*u+2.6,p=P[b][1],a=V(p[0]+(i%3-1)*.6,p[1]-.1,p[2]+(i%2)*.5),e=V(x,y+1.6,z),c=new T.CubicBezierCurve3(a,V(a.x,a.y-2.4,a.z),V(e.x,e.y+2.4,e.z),e);
 mesh(box(3.5,1.45,1.5,.3,.08),M.slate,mess,x,y,z);mesh(new T.SphereGeometry(.24,18,14),M.orange,mess,x,y+1.6,z);mesh(new T.TubeGeometry(c,48,.075,10),M.slate,mess);print(n,.43,'#ffffff',mess,x-1.35,y+.73,z+.76)});

/* state 2: two heavy blocks */
const lock=new T.Group();scene.add(lock);const lA=mesh(box(7.3,5.4,14.6,.9,.12),M.slate,lock,-3.75,-5.8,0),lB=mesh(box(7.3,5.4,14.6,.9,.12),M.navy,lock,3.75,-5.8,0);
print(['CMS','vendor'],.66,'#ffffff',lA,-2.8,4,7.31);print(['Payment stack','vendor'],.66,'#ffffff',lB,-2.8,4,7.31);

/* state 3: systems below, rods through the layer */
const sys=[[['CMS'],-7.2,6.6,-7.7],[['Payment','providers'],-2.7,6.6,-7.7],[['KYC / AML'],1.8,6.6,-7.7],[['Loyalty'],6.3,6.6,-7.7],[['PMS / POS'],7.2,.9,-6.2],[['Data and AI'],7.2,-6.2,-6.2]],under=new T.Group();scene.add(under);
sys.forEach(([n,x,z,y])=>{mesh(box(3.6,1.8,2.2,.4,.1),M.white,under,x,y,z);const h=-.6-y-1.7;mesh(new T.CylinderGeometry(.08,.08,h,10),M.glass,under,x,y+1.7+h/2,z);print(n,.46,'#0f1f3d',under,x-1.28,y+.9,z+1.11)});
document.fonts?.load('600 40px Outfit').then(()=>prints.forEach(d=>d()));
const rods=order.map(k=>mesh(new T.CylinderGeometry(.08,.08,1,10),M.glass,scene));

/* HTML labels pinned to 3D points */
const L=[],pin=(txt,cls,w,at,tag='span')=>{const el=document.createElement(tag);el.className=cls;el.textContent=txt;labels.append(el);L.push({el,w,at});return el};
const names={hotel:'Hotel',sportsbook:'Sportsbook',app:'App',kiosk:'Kiosk',floor:'Floor',cage:'Cage'},btn={};
let cur=2,next=2,t=1,wait=calm?1e9:1.6,from=0,span=0;
order.forEach((k,i)=>{const e=btn[k]=pin(names[k],'tag',0,()=>B[k].g.position.clone().add(V(0,B[k].top+.5,0)),'button');e.type='button';e.setAttribute('aria-label','Send the guest to '+names[k]);e.onclick=()=>{go(i);wait=calm?1e9:4}});
[['Patrons',()=>guest.position.clone().add(V(0,.55,0))],['Properties',()=>B.hotel.g.position.clone().add(V(0,B.hotel.top-.3,0))],['Every channel',()=>B.app.g.position.clone().add(V(0,4.1,0))],['Operator teams',()=>B.cage.g.position.clone().add(V(0,2.2,0))]].forEach(a=>pin(a[0],'pin',3,a[1]));
document.querySelectorAll('.pin').forEach(e=>e.setAttribute('aria-hidden','true'));
const go=i=>{const N=order.length,u=((from+span*ease(t))%1+1)%1;from=u;let d=i/N-u;d-=Math.round(d);span=d;next=i;t=calm?1:0;order.forEach((k,j)=>btn[k].classList.remove('here'))};
const ease=x=>x*x*(3-2*x);from=2/6;

/* camera per state */
const C=[{az:.72,el:.52,d:55,y:2.2},{az:.5,el:.3,d:62,y:.6},{az:.56,el:.36,d:60,y:.6},{az:.62,el:.27,d:70,y:1.6}];
const secs=[...document.querySelectorAll('[data-state]')],tint=secs.map(s=>getComputedStyle(s).backgroundColor);
let W=0,H=0,phone=false,s=-1,mx=0,my=0,ax=0,ay=0,seen=true,last=0;
const size=()=>{W=stage.clientWidth;H=stage.clientHeight;phone=innerWidth<=860;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(W,H,false);cam.aspect=W/H;s=-1};
new ResizeObserver(size).observe(stage);size();
if(!calm&&matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const target=()=>{let v=0;const base=phone?H:0;for(let i=1;i<secs.length;i++){const r=secs[i].getBoundingClientRect();v+=phone?smooth(base+innerHeight*.34,base+innerHeight*.02,r.top):smooth(innerHeight*.85,innerHeight*-.05,r.top)}return calm?Math.round(v):v};
const mix=(a,v)=>{const i=Math.min(2,Math.floor(v)),f=v-i;return lerp(a[i],a[i+1],f)};
function frame(now){requestAnimationFrame(frame);if(!seen)return;const dt=Math.min(.05,(now-last)/1000||0);last=now;
 const g=target();s=s<0||calm?g:s+(g-s)*Math.min(1,dt*7);const w=[0,1,2,3].map(i=>clamp(1-Math.abs(s-i)));
 for(const k of order){const p=P[k];B[k].g.position.set(mix(p.map(a=>a[0]),s),mix(p.map(a=>a[1]),s)+(calm?0:Math.sin(now/900+p[0][0])*.12*(w[1]+w[3]*.6)),mix(p.map(a=>a[2]),s));B[k].tile.scale.setScalar(Math.max(.001,w[1]+w[3]));B[k].tile.visible=w[1]+w[3]>.02}
 const on=w[0]+w[3],q=smooth(.15,.95,on);slab.visible=on>.03;M.slab.opacity=q;M.slab.color.set('#0f1f3d').lerp(new T.Color('#2563eb'),w[3]);slab.position.y=-.9-(1-q)*7;slab.scale.set(1+w[3]*.12,1,1+w[3]*.12);
 garden.visible=w[0]>.03;garden.position.y=-.02-(1-smooth(.1,.9,w[0]))*7;garden.scale.setScalar(Math.max(.001,smooth(0,.7,w[0])));shade.visible=w[0]>.03;shade.material.opacity=.32*w[0];
 mess.visible=w[1]>.03;mess.scale.setScalar(Math.max(.001,smooth(.2,1,w[1])));mess.position.y=-(1-w[1])*3;
 lock.visible=w[2]>.03;lA.position.x=-3.75-(1-w[2])*9;lB.position.x=3.75+(1-w[2])*9;lock.position.y=-(1-smooth(0,.8,w[2]))*6-.35;
 under.visible=w[3]>.03;under.scale.set(1,Math.max(.001,smooth(.2,1,w[3])),1);
 rods.forEach((r,i)=>{const b=B[order[i]].g.position;r.visible=w[3]>.05;r.scale.y=Math.max(.01,b.y);r.position.set(b.x,b.y/2-.2,b.z)});
 /* guest */
 if(t<1){t=Math.min(1,t+dt/(.7+Math.abs(span)*5));if(t===1){cur=next}}else if((wait-=dt)<0&&w[0]>.5){go((cur+1)%6);wait=1.5}
 const u=((from+span*ease(t))%1+1)%1,gp=loop.getPoint(u);guest.position.set(gp.x*(1+w[3]*.05),gp.y+(t<1?Math.abs(Math.sin(t*Math.PI*Math.max(2,Math.round(Math.abs(span)*14))))*.35:0),gp.z);guest.scale.setScalar(Math.max(.001,q*(1+w[3]*.5)));guest.visible=on>.05;
 order.forEach((k,i)=>btn[k].classList.toggle('here',t===1&&i===cur));
 /* camera */
 ax+=(mx-ax)*Math.min(1,dt*3);ay+=(my-ay)*Math.min(1,dt*3);const c=k=>mix(C.map(o=>o[k]),s),az=c('az')+ax*.28,el=c('el')+ay*.1,fit=phone?Math.max(1,1.22/cam.aspect)*.94:Math.max(1,1.5/cam.aspect),d=c('d')*fit,y=c('y');
 cam.position.set(Math.sin(az)*Math.cos(el)*d,y+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);cam.lookAt(0,y,0);
 cam.setViewOffset(W,H,phone?0:-W*.225,phone?-H*.05:0,W,H);cam.updateMatrixWorld();
 R.render(scene,cam);
 for(const l of L){const o=smooth(.72,.98,w[l.w]);l.el.style.visibility=o>.02?'visible':'hidden';if(o<=.02)continue;const p=l.at().project(cam),x=(p.x*.5+.5)*W,yy=(.5-p.y*.5)*H,hw=l.el.offsetWidth/2;l.el.style.opacity=o;l.el.style.transform=`translate(${clamp(x-hw,6,W-hw*2-6)}px,${yy}px) translateY(${l.w===3?'calc(-100% - 9px)':'-50%'})`}
 if(phone){let i=0;secs.forEach((e,k)=>{if(e.getBoundingClientRect().top<H+innerHeight*.2)i=k});stage.style.background=tint[i]}else stage.style.background='';
}
new IntersectionObserver(e=>{seen=e[0].isIntersecting}).observe(stage);
requestAnimationFrame(frame);
}}
