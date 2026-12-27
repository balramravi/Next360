/* Every 3D scene on the page. site.js calls these; the kit and the resort are in world.js. */
const SCENES=E3.ok?(()=>{
const{T,M,V,lerp,clamp,calm,mesh,rr,up,box,archS,face,cyl,person,bake,text,lights,view,paint}=E3,$=i=>document.getElementById(i),phone=()=>innerWidth<=860;
const NAVY=M('#0f1f3d',{roughness:.45}),PLUM=M('#5a3a86',{roughness:.55}),ORANGE=M('#ff8a28',{roughness:.5}),ROSE=M('#ef7f78'),WHITE=M('#fff8f1'),CREAM=M('#ffe6cf'),PEACH=M('#ffc795'),LILAC=M('#b7a5e2'),BRASS=M('#f0b05c',{metalness:.75,roughness:.3}),GREEN=M('#1f9f80');
const glow=(c,i)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.4}),ease=(x,v,dt,k=7)=>{const n=calm?v:x+(v-x)*Math.min(1,dt*k);return Math.abs(v-n)<.0008?v:n};
let mx=0,my=0;if(!calm)addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
/* pointer sway shared by the scenes */
const sway=v=>{v.ax??=0;v.ay??=0;return dt=>{const a=ease(v.ax,mx,dt,3),b=ease(v.ay,my,dt,3),m=a!==v.ax||b!==v.ay;v.ax=a;v.ay=b;return m}};
const aim=(cam,w,h,c,az,el,viewH)=>{cam.aspect=w/h;const d=viewH/2/Math.tan(cam.fov*Math.PI/360);cam.position.set(c.x+Math.sin(az)*Math.cos(el)*d,c.y+Math.sin(el)*d,c.z+Math.cos(az)*Math.cos(el)*d);cam.near=Math.max(1,d-60);cam.far=d+140;cam.lookAt(c);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const px=(p,cam,w,h)=>{const q=p.clone().project(cam);return[(q.x*.5+.5)*w,(.5-q.y*.5)*h]};

/* ---------- the evening ---------- */
const K=Object.keys(ROOMS),hits=()=>[...document.querySelectorAll('.hit')],cam=new T.PerspectiveCamera(24,1,1,300);let tv=0,tr='hotel',H0=null;
const at=v=>{const i=Math.min(4,Math.floor(v)),f=v-i,a=RESORT.spot[i],b=RESORT.spot[i+1],e=x=>x*x*(3-2*x),o=e(clamp(f/.22)),q=e(clamp((f-.78)/.22)),m=e(clamp((f-.14)/.72)),out=3.5,z=f<.5?lerp(a[2],out,o):lerp(out,b[2],q),hop=f>0&&f<1?Math.abs(Math.sin(f*Math.PI*7))*.22:0,y=lerp(a[1],b[1],m)+hop+(Math.abs(a[1]-b[1])>1?Math.sin(m*Math.PI)*.9:0);return[lerp(a[0],b[0],m),y,z]};
function evening(v,room){tv=v;tr=room;if(!H0)start();H0.dirty=true}
function start(){const box0=$('view'),hero=$('top'),copy=hero.querySelector('.copy'),base=hero.querySelector('.base');
 H0=view($('world'),{scene:RESORT.scene,cam,fit(w,h){RESORT.time(tv,tr);const g=at(tv);RESORT.guest.position.set(...g);const bottom=base.offsetHeight,free=h-bottom-(copy.offsetTop+copy.offsetHeight),ph=phone();
  const ppu=ph?Math.min(free/12.4,w/10.5):Math.min(free/8.9,w/29.5),vh=h/ppu,yb=-1.7-bottom/ppu,cx=ph?clamp(g[0]+.6,-8.2,10.5):1.3;aim(cam,w,h,V(cx,yb+vh/2,0),(ph?.3:.24)+(this.ax||0)*.3,.015+(this.ay||0)*.05,vh)},
  after(){for(const b of hits()){const r=ROOMS[b.dataset.k],P=[[0,2],[1,2],[0,3],[1,3]].map(([i,j])=>px(V(r[i],r[j],2.2),cam,H0.w,H0.h)),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),l=Math.min(...X),t=Math.min(...Y);b.style.cssText=`transform:translate(${l}px,${t}px);width:${Math.max(...X)-l}px;height:${Math.max(...Y)-t}px`}}});H0.step=sway(H0)}

/* ---------- eight doors ---------- */
function doors(btns){const scene=new T.Scene(),dcam=new T.PerspectiveCamera(20,1,1,9000),C=['#ef7f78','#ffb067','#8d7bc0','#5a3a86'],host=$('doorsGl');lights(scene,{span:760,int:2.2,hemi:1.75,pos:[260,520,700]});const L=scene.children[1];Object.assign(L.shadow.camera,{near:10,far:2400});L.shadow.normalBias=1.5;L.shadow.camera.updateProjectionMatrix();
 const wall=new T.Mesh(new T.PlaneGeometry(4000,3000),new T.ShadowMaterial({color:'#3a1f5a',opacity:.2}));wall.receiveShadow=true;wall.position.z=-1;scene.add(wall);const ledges=[0,1].map(()=>mesh(new T.BoxGeometry(1,1,1),NAVY,scene));ledges.forEach(l=>l.castShadow=false);
 let D=[],ratio=0;const build=r=>{ratio=r;D.forEach(d=>d.g.removeFromParent());D=btns.map((b,i)=>{const g=new T.Group();scene.add(g);const o=archS(1.02,r),hole=archS(.84,r-.09);o.holes.push(new T.Path(hole.getPoints(20)));mesh(face(o,.1,.02),NAVY,g);
   const back=mesh(face(archS(.86,r-.08),.01),M('#1a2350'),g,0,0,.004);back.castShadow=false;const lit=new T.PointLight('#ffb67a',0,0,0);
   const p=person(g,'#a996dc',0,.02,.05,.36);p.scale.set(.36,.36,.12);const hinge=new T.Group();hinge.position.set(-.42,.01,.06);g.add(hinge);const c=M(C[i%4],{roughness:.5});mesh(face(archS(.83,r-.1),.05,.012),c,hinge,.42,0,0);mesh(face(archS(.5,r*.42),.03,.012),M(new T.Color(C[i%4]).lerp(new T.Color('#ffffff'),.22).getStyle()),hinge,.42,r*.47,.05);mesh(face(rr(.5,r*.27,.06),.03,.012),M(new T.Color(C[i%4]).lerp(new T.Color('#ffffff'),.22).getStyle()),hinge,.42,r*.22,.05);mesh(new T.SphereGeometry(.042,18,14),BRASS,hinge,.75,r*.4,.1);
   return{g,hinge,b,a:b.getAttribute('aria-expanded')==='true'?1.85:0}})};
 const v=view(host,{scene,cam:dcam,fit(w,h){const o=host.getBoundingClientRect(),f=btns.map(b=>b.querySelector('.frame').getBoundingClientRect());const r=Math.round(f[0].height/f[0].width*50)/50;if(r!==ratio)build(r);aim(dcam,w,h,V(w/2,-h/2,0),0,0,h);const d=dcam.position.z;dcam.position.x+=this.ax*160;dcam.position.y+=60;dcam.lookAt(w/2,-h/2,0);dcam.updateMatrixWorld();L.position.set(w/2+280,-h/2+560,900);L.target.position.set(w/2,-h/2,0);
   D.forEach((k,i)=>{const s=f[i].width;k.g.position.set(f[i].left-o.left+s/2,-(f[i].bottom-o.top),0);k.g.scale.setScalar(s/1.04);k.hinge.rotation.y=-k.a});const rows=phone()?2:1;ledges.forEach((l,i)=>{l.visible=i<rows;const q=f[i*4];l.scale.set(w-(rows>1?0:20),9,s0(q.width));l.position.set(w/2,-(q.bottom-o.top)-4,q.width*.2)})}});const s0=x=>x*.42;
 const sw=sway(v);v.step=dt=>{let m=sw(dt);for(const k of D){const open=k.b.getAttribute('aria-expanded')==='true',t=open?1.85:k.b.matches(':hover,:focus-visible')?.4:0,a=ease(k.a,t,dt,6);if(a!==k.a){k.a=a;m=true}}return m}}

/* ---------- one layer ---------- */
function layer(tops,sys){let S=null,ph=null;const lcam=new T.PerspectiveCamera(22,1,1,200),pulse=glow('#ffd9a0',1.4),dots=[];let from=0,t=calm?9:0;
 const v=view($('layerGl'),{cam:lcam,fit(w,h){if(ph!==phone()){ph=phone();build()}const vw=ph?Math.max(7.7,w/h*11):Math.max(15,w/h*7.9);aim(lcam,w,h,V(0,ph?-1.35:-.5,0),this.ax*.22,.27+this.ay*.08,vw/(w/h));place(w,h)}});
 function build(){const s=new T.Scene(),root=new T.Group();s.add(root);lights(s,{span:9,int:2.3,hemi:1.35,sky:'#ffe9dc',ground:'#6b4aa0',pos:[-5,11,9]});const W=ph?7.2:13,k=ph?.56:1,xs=ph?[-2.62,-.88,.88,2.62]:[-4.75,-1.6,1.6,4.75],sl=mesh(up(rr(W,ph?2.6:4,.5),1,.12),ORANGE,root,0,-1,0);
  const tx=text('Next360 orchestration layer',2048,180,'#ff8a28','#0f1f3d',118),q=mesh(new T.PlaneGeometry(ph?5.6:8.6,ph?.49:.755),new T.MeshStandardMaterial({map:tx,roughness:.5}),root,0,-.5,(ph?1.3:2)+.012);q.userData.live=true;q.castShadow=false;
  const G=xs.map(x=>{const g=new T.Group();g.position.set(x,0,.2);g.scale.setScalar(k);root.add(g);mesh(up(rr(2.5,2.1,.4),.08,.03),CREAM,g);return g});
  [['#ff8a28',-.8,.3],['#fff8f1',-.25,-.35],['#ef7f78',.3,.35],['#b7a5e2',.82,-.2]].forEach(a=>person(G[0],a[0],a[1],.08,a[2],.92));
  mesh(up(rr(.95,.95,.22),2.1,.05),WHITE,G[1],-.05,.08,-.25);mesh(up(rr(1.1,1.1,.26),.12,.04),PLUM,G[1],-.05,2.16,-.25);mesh(box(.8,1.1,.8,.14),PEACH,G[1],.78,.08,.1);mesh(box(.75,.8,.75,.14),ROSE,G[1],-.85,.08,.2);for(let i=0;i<4;i++)for(let j=0;j<2;j++)mesh(face(archS(.22,.32),.03,.01),(i+j)%2?ORANGE:LILAC,G[1],-.25+j*.4,.26+i*.45,.22);
  {const g=G[2];const p=new T.Group();p.position.set(-.72,.08,.25);p.rotation.y=.3;g.add(p);mesh(face(rr(.66,1.25,.12),.09,.02),NAVY,p,0,.66,0);mesh(face(rr(.55,1.1,.08),.01),CREAM,p,0,.66,.11);mesh(face(rr(.42,.32,.05),.02,.005),ORANGE,p,0,.92,.12);mesh(face(rr(.42,.12,.03),.02,.005),LILAC,p,0,.6,.12);mesh(face(rr(.42,.12,.03),.02,.005),LILAC,p,0,.42,.12);mesh(box(.62,1.5,.36,.1),PLUM,g,.12,.08,-.2);mesh(face(rr(.44,.52,.05),.03,.01),glow('#ffb45c',.4),g,.12,1.18,0);mesh(box(1,.62,.6,.1),NAVY,g,.8,.08,.35);mesh(box(1.1,.09,.7,.1,.03),ORANGE,g,.8,.7,.35)}
  {const g=G[3];person(g,'#b7a5e2',-.55,.08,-.35,.92);person(g,'#fff8f1',.5,.08,-.35,.92);mesh(up(rr(1.9,.6,.28),.62,.05),NAVY,g,0,.08,.3);mesh(up(rr(2.05,.75,.32),.08,.03),PEACH,g,0,.7,.3);for(const x of[-.45,.45]){mesh(box(.5,.34,.05,.04,.01),NAVY,g,x,.8,.25)}}
  const B=sys.map((_,i)=>ph?[(i%3-1)*2.35,i<3?-2.7:-4.55,i<3?-.3:.5]:[(i-2.5)*2.28,-3.65,.3]),blocks=B.map((p,i)=>{const m=new T.MeshStandardMaterial({color:'#4b478f',roughness:.55}),o=mesh(up(rr(ph?1.5:1.75,ph?1.1:1.6,.34),ph?.6:1,.09),m,root,...p);o.userData.live=true;o.receiveShadow=false;mesh(cyl(ph?.05:.07,-1-p[1]-(ph?.6:1),12),LILAC,root,p[0],p[1]+(ph?.6:1),p[2]);return o});
  bake(root);dots.length=0;for(let i=0;i<5;i++){const d=mesh(new T.SphereGeometry(ph?.11:.16,16,12),pulse,s);d.castShadow=false;d.visible=false;dots.push(d)}S={s,blocks,B,xs,k};v.scene=s;color()}
 const color=()=>{const on=Math.max(0,sys.findIndex(b=>b.getAttribute('aria-pressed')==='true'));S.blocks.forEach((b,i)=>{b.material.color.set(i===on?'#ffc795':'#4b478f')})};
 function place(w,h){tops.forEach((e,i)=>{const p=px(V(S.xs[i],(i===1?2.75:2)*S.k+.12,0),lcam,w,h);e.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-100%)`});sys.forEach((e,i)=>{const b=S.B[i],p=px(V(b[0],b[1]-.12,b[2]+.6),lcam,w,h);e.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,0)`})}
 const sw=sway(v);v.step=dt=>{let m=sw(dt);if(S&&t<2.2){t+=dt;m=true;const b=S.B[from];dots.forEach((d,i)=>{if(!i){const y=lerp(b[1]+.8,-1.05,clamp(t/.7));d.visible=t<.7;d.position.set(b[0],y,b[2]+.12)}else{const a=clamp((t-.75)/.75);d.visible=t>.75&&t<1.55;d.position.set(lerp(b[0],S.xs[i-1],a),.14+Math.sin(a*Math.PI)*.35,ph?1:1.55)}})}return m};
 return{send(i){from=i;t=calm?9:0;if(S)color();v.dirty=true}}}

/* ---------- a picture of each room, taken from the resort ---------- */
function rooms(cs,names){const rc=new T.PerspectiveCamera(24,1,1,200);const shoot=()=>{const g=RESORT.guest;g.visible=false;cs.forEach((c,i)=>{const r=ROOMS[names[i]],w=c.clientWidth||240,h=c.clientHeight||150;RESORT.time(3.3,names[i]);aim(rc,w,h,V((r[0]+r[1])/2+(names[i]==='app'?0:.1),(r[2]+r[3])/2-(names[i]==='app'?.35:0),.4),.2,.1,Math.min(3.5,((r[1]-r[0])*.98)/(w/h)));paint(c,RESORT.scene,rc,w,h)});g.visible=true;if(H0)H0.dirty=true};let id;new ResizeObserver(()=>{clearTimeout(id);id=setTimeout(shoot,120)}).observe($('rooms'))}

/* ---------- the door every request reaches ---------- */
function gate(el){const s=new T.Scene(),gcam=new T.PerspectiveCamera(22,1,1,200),root=new T.Group();s.add(root);lights(s,{span:9,int:2.4,hemi:1.5,pos:[-6,10,9]});
 mesh(up(rr(7.4,5,.6),.4,.08),PEACH,root,-3.95,-.4,0);mesh(up(rr(7.4,5,.6),.4,.08),LILAC,root,3.95,-.4,0);
 const W=new T.Group();W.rotation.y=-Math.PI/2;root.add(W);const o=new T.Shape(rr(4.3,4.3,.5).getPoints(10).map(p=>new T.Vector2(p.x,p.y+2.1))),h=archS(2.1,3.25);o.holes.push(new T.Path(h.getPoints(24).map(p=>new T.Vector2(p.x,p.y+.02))));mesh(face(o,.46,.05),NAVY,W,0,0,-.23);
 const trim=archS(2.36,3.4);trim.holes.push(new T.Path(archS(2.1,3.26).getPoints(24)));for(const z of[.24,-.34])mesh(face(trim,.1,.02),BRASS,W,0,.01,z);
 const status=glow('#ffcf95',.6),st=mesh(new T.SphereGeometry(.17,22,16),status,W,0,3.78,.3);st.userData.live=true;
 const half=new T.Shape();half.moveTo(0,0);half.lineTo(1.03,0);half.lineTo(1.03,3.2);half.absarc(1.03,2.16,1.03,Math.PI/2,Math.PI,false);half.lineTo(0,0);
 const leaf=q=>{const g=new T.Group();g.position.set(q*1.04,.03,0);g.scale.x=-q;W.add(g);const m=Object.assign(PLUM.clone(),{side:2});[mesh(face(half,.1,.015),m,g,0,0,-.05),mesh(face(rr(.6,.95,.08),.03,.01),Object.assign(M('#7a57ab').clone(),{side:2}),g,.55,.8,.06),mesh(new T.SphereGeometry(.07,14,10),BRASS,g,.9,1.45,.12)].forEach(x=>x.userData.live=true);return g},A=leaf(1),B=leaf(-1);
 mesh(up(rr(.9,2.3,.3),1,.06),NAVY,root,5.5,0,-.5);mesh(up(rr(1.05,2.5,.34),.1,.03),ORANGE,root,5.5,1,-.5);person(root,'#5a3a86',6.6,0,-.5,1.35);
 for(const[x,z]of[[-6.6,-1.7],[3.2,-1.9]]){mesh(cyl(.24,.5,20,.32),WHITE,root,x,0,z);const b=mesh(new T.IcosahedronGeometry(.5,3),GREEN,root,x,.95,z)}
 bake(root);const w=person(s,'#ff8a28',-5,0,0,1.35),glowL=new T.PointLight('#ffd3a0',0,7,1.4);glowL.position.set(1.6,2.2,0);s.add(glowL);let x=-5,a=0;
 const v=view($('gateGl'),{scene:s,cam:gcam,fit(cw,ch){const p=phone(),vw=p?9.6:Math.max(15,cw/ch*6.2);aim(gcam,cw,ch,V(p?.2:.5,p?2.15:1.8,0),-.72+this.ax*.2,.2+this.ay*.06,p?Math.max(vw/(cw/ch),6.4):vw/(cw/ch));w.position.x=x;w.position.z=1.35*clamp((x-1.2)/2.4);A.rotation.y=a*1.45;B.rotation.y=-a*1.45;glowL.intensity=a*16;const c=el.classList;status.color.set(c.contains('no')?'#ff8a28':a>.05?'#2fc79a':'#ffe0b8');status.emissive.copy(status.color)}});
 const sw=sway(v);let was='',run,size=1,leaving=false;
 /* each check starts with a new guest at the left: the last one fades out where they stand, nobody walks back. The guest only crosses while the door is open, and the door never closes on them */
 v.step=dt=>{const c=el.classList;let m=sw(dt);if(el.dataset.run!==run){run=el.dataset.run;leaving=x>-5;m=true}
  if(leaving){size=calm?0:Math.max(0,size-dt*6);if(!size){leaving=false;x=-5}m=true}else if(size<1){size=calm?1:Math.min(1,size+dt*6);m=true}w.scale.setScalar(1.35*Math.max(size,.001));
  const inside=x>-1.6&&x<1.5,na=ease(a,c.contains('open')&&!leaving||inside?1:0,dt,6);let tx=c.contains('through')?4.1:c.contains('near')?-1.75:-5;if(leaving)tx=x;else if(x<=-1.6&&na<.85)tx=Math.min(tx,-1.75);
  const d=tx-x,n=calm?tx:Math.abs(d)<.02?tx:x+Math.sign(d)*Math.min(Math.abs(d),dt*4.6);w.position.y=n!==x?Math.abs(Math.sin(n*3.2))*.14:0;if(n!==x||na!==a||c.value!==was)m=true;was=c.value;x=n;a=na;v.state={x,a,size};return m}}

/* ---------- a new floor for the CMS ---------- */
function site(el){const s=new T.Scene(),scam=new T.PerspectiveCamera(22,1,1,200),root=new T.Group();s.add(root);lights(s,{span:8,int:2.4,hemi:1.55,ground:'#ffb27a',pos:[8,11,8]});
 mesh(cyl(4.15,.35,72),NAVY,root,0,-.35,0);const W=5.2,D=4;for(let i=0;i<3;i++){mesh(up(rr(W,D,.35),1.35,.03),WHITE,root,0,i*1.35,0);mesh(up(rr(W+.25,D+.25,.42),.13,.04),CREAM,root,0,i*1.35+1.24,0);if(i)for(let j=0;j<5;j++)mesh(face(archS(.56,.82),.07,.02),(i+j)%3?PEACH:LILAC,root,-1.9+j*.95,i*1.35+.18,D/2-.02);for(let j=0;j<4;j++){const m=mesh(face(archS(.56,.82),.07,.02),(i+j)%3?PEACH:LILAC,root,W/2-.02,i*1.35+.18,-1.38+j*.92);m.rotation.y=Math.PI/2}}
 const sign=(t,bg,fg,p,y,z,w=3.6,h=.86)=>{const q=mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:text(t,1024,Math.round(1024*h/w),bg,fg,Math.round(1024*h/w*.72)),roughness:.6}),p,0,y,z);q.userData.live=true;q.castShadow=false};sign('Your CMS','#fff8f1','#0f1f3d',root,.66,D/2+.01);
 [[-3.1,2.3],[3.2,2.2]].forEach(([x,z])=>{const b=mesh(new T.IcosahedronGeometry(.42,3),GREEN,root,x,.28,z);b.scale.y=.85});person(root,'#ff8a28',-2.9,0,2.5,.85);person(root,'#b7a5e2',3.2,0,.6,.85);bake(root);
 const top=new T.Group();s.add(top);mesh(up(rr(W+.25,D+.25,.42),1.5,.09),NAVY,top);mesh(up(rr(W+.6,D+.6,.5),.18,.05),ORANGE,top,0,1.5,0);const LW=glow('#ffc476',.7);for(let j=0;j<4;j++){const m=mesh(face(archS(.56,.86),.06,.02),LW,top,W/2+.1,.3,-1.38+j*.92);m.rotation.y=Math.PI/2}for(const x of[-2.15,2.15])mesh(face(archS(.56,.86),.06,.02),LW,top,x,.3,D/2+.1);sign('Next360','#0f1f3d','#ffffff',top,.76,D/2+.14,3,.8);
 const rig=new T.Group();top.add(rig);mesh(cyl(.035,9,8),CREAM,rig,0,3,0);mesh(new T.TorusGeometry(.16,.05,10,24),BRASS,rig,0,2.95,0);for(const[x,z]of[[-2,-1.5],[2,-1.5],[-2,1.5],[2,1.5]]){const a=V(x,1.66,z),b=V(0,2.85,0),m=mesh(cyl(.025,a.distanceTo(b),6),CREAM,rig,...a.toArray());m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}
 let y=calm?0:1.5;const v=view($('siteGl'),{scene:s,cam:scam,fit(w,h){aim(scam,w,h,V(0,3.7,0),.5+this.ax*.35,.2+this.ay*.08,Math.max(11.5,9.6/(w/h)));top.position.y=4.07+y;rig.visible=y>.02;rig.scale.y=1}});const sw=sway(v);v.step=dt=>{const n=ease(y,el.classList.contains('up')?1.5:0,dt,3.2),m=sw(dt)||n!==y;y=n;return m}}

/* ---------- midnight, behind the form ---------- */
function skyline(c){const k=new T.PerspectiveCamera(24,1,1,300);let id;const shoot=()=>{const w=c.clientWidth,h=c.clientHeight,ph=phone();RESORT.time(5,'');RESORT.guest.position.set(...RESORT.spot[5]);const vw=ph?Math.max(19,w/h*14):Math.max(36,w/h*14.4);aim(k,w,h,V(ph?-4.1:1.3,vw/(w/h)/2-3.1,0),-.22,.02,vw/(w/h));paint(c,RESORT.scene,k,w,h);if(H0)H0.dirty=true};new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();shoot();new ResizeObserver(()=>{clearTimeout(id);id=setTimeout(shoot,150)}).observe(c)}},{rootMargin:'600px'}).observe(c)}
return{evening,doors,layer,rooms,gate,site,skyline};
})():null;
