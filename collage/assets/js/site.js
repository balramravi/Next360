/* Next360 motion. Everything is final and visible without this file, and when the visitor prefers reduced motion. */
(() => {
const root=document.documentElement, calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)], clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const theme=document.body.dataset.theme, E=theme==='e';
if(!calm) root.classList.add('js');
let paused=false; const live=()=>!paused&&!document.hidden;

/* navigation */
const nav=$('.nav'), mb=$('.mb');
const menu=o=>{nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);};
mb.addEventListener('click',()=>menu(!nav.classList.contains('open')));$$('#menu a').forEach(a=>a.addEventListener('click',()=>menu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);mb.focus();}});

/* reveal on enter, once */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');e.target.dispatchEvent(new Event('enter'));io.unobserve(e.target);}),{threshold:.18,rootMargin:'0px 0px -6% 0px'});
$$('.tangle,[data-enter]').forEach(n=>io.observe(n));
/* 01 (D) once the two sides have met the guest, the labels run through the other places and come back. Plays once and waits while paused. */
const labels=$$('.tiles .lb');
if(labels.length&&!calm)$('.tiles').addEventListener('enter',()=>{const show=n=>labels.forEach(l=>[...l.children].forEach((s,i)=>s.classList.toggle('on',i===n)));
 let left=2200,last=performance.now(),i=0;const tick=setInterval(()=>{const now=performance.now();if(live())left-=now-last;last=now;if(left>0)return;i=(i+1)%3;show(i);left=1500;if(!i)clearInterval(tick);},100);},{once:true});
const near=new Map(), vis=new IntersectionObserver(es=>es.forEach(e=>near.set(e.target,e.isIntersecting)));
const watch=n=>{near.set(n,false);vis.observe(n);return()=>near.get(n);};

/* 02 once the lines are drawn, one dot runs down each: it stops at the loose end (E) or leaves still separate (D). Plays once. */
const tangle=$$('.tangle').find(t=>t.getClientRects().length)||$('.tangle'), runs=[];
if(tangle&&!calm){const inn=$$('.a',tangle),out=$$('.b',tangle);inn.forEach((p,i)=>{const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',5);c.setAttribute('fill',getComputedStyle(p).stroke);c.style.opacity=0;tangle.insertBefore(c,$('.wall,.end',tangle));runs.push({c,a:p,b:out[i],la:p.getTotalLength(),lb:out[i]?.getTotalLength(),t:-.35-(i%3)*.08,s:.5+(i%4)*.05});});}
const tangleOn=tangle&&watch(tangle);
const drawRuns=dt=>runs.forEach(r=>{if(r.t>2.35)return;r.t+=dt*r.s*1.3;const t=r.t;let p,o=1;if(t<0){o=0;p=r.a.getPointAtLength(0);}else if(t<1){p=r.a.getPointAtLength(r.la*(t*t*(3-2*t)));}else if(!r.b){p=r.a.getPointAtLength(r.la);o=clamp(1-(t-1)/.3);}else if(t<1.35){p=r.a.getPointAtLength(r.la);o=.9;}else{const k=t-1.35;p=r.b.getPointAtLength(Math.min(r.lb,820)*k);o=Math.max(0,.55*(1-k));}
 r.c.setAttribute('cx',p.x);r.c.setAttribute('cy',p.y);r.c.style.opacity=o;});

/* 03 the two vendors close as you scroll */
const lock=$('.lockin'), pin=$('.pin');
const problem=$('.problem');
const fit=()=>{if(calm)return;lock.classList.remove('pinned');const need=$('.lk',pin).scrollHeight+(E?24:0);lock.classList.toggle('pinned',innerWidth>820&&need<=innerHeight+2&&need>innerHeight*.72);if(!E&&problem)problem.style.top=Math.min(0,innerHeight-problem.offsetHeight)+'px';};

/* 04 globe of guests */
const cv=$('.third canvas'), g=cv.getContext('2d'), stage=$('.third .stage'), core=$('.core'), sys=$$('.sys li'), gst=$$('.gst li'), globeOn=watch(stage);
const N=E?1000:950, pts=Array.from({length:N},(_,i)=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r,i%13===0?1:i%11===0?2:i%3===0?3:0];});
const PAL=E?['15,31,61','255,138,40','31,179,148','37,99,235']:['255,255,255','255,138,40','58,207,177','96,156,255'];
let W=0,Hh=0,box,spin=0,grow=calm?1:0,clock=0,px=0,py=0,tx=0,ty=0;
const size=()=>{const d=Math.min(2,devicePixelRatio||1),r=stage.getBoundingClientRect();W=r.width;Hh=r.height;cv.width=W*d;cv.height=Hh*d;g.setTransform(d,0,0,d,0,0);const q=n=>{const b=n.getBoundingClientRect();return{l:b.left-r.left,r:b.right-r.left,y:b.top-r.top+b.height/2};},c=core.getBoundingClientRect();const cw=c.width/2;box={cx:c.left-r.left+cw,cy:c.top-r.top+cw,cr:cw,R:cw*(E?2.34:2.2),wide:innerWidth>820,s:sys.map(q),g:gst.map(q)};};
const globe=dt=>{clock+=dt;spin+=dt*.12;px+=(tx-px)*.05;py+=(ty-py)*.05;if(grow<1&&stage.dataset.go)grow=clamp(grow+dt/1.8);const e=1-(1-grow)**3;const{cx,cy,cr}=box,R=box.R*(.82+.18*e);g.clearRect(0,0,W,Hh);
 const edge=y=>Math.sqrt(Math.max(0,(box.R+10)**2-(y-cy)**2)), LN=E?'rgba(15,31,61,.3)':'rgba(184,194,214,.65)';
 if(box.wide){g.lineCap='round';box.s.forEach((p,i)=>{const a=p.r+16,b=cx-edge(p.y),k=clamp(e*1.6-i*.1);g.strokeStyle=LN;g.lineWidth=1.5;g.beginPath();g.moveTo(a,p.y);g.lineTo(a+(b-a)*k,p.y);g.stroke();});
  box.g.forEach((p,i)=>{const a=cx+edge(p.y),b=p.l-16,k=clamp(e*2-.7-i*.1);g.strokeStyle=i?LN:'#ff8a28';g.lineWidth=i?1.5:4;g.beginPath();g.moveTo(a,p.y);g.lineTo(a+(b-a)*k,p.y);if(k)g.stroke();const t=(clock*.36)%1.7;if(!i&&k===1&&t<1&&!calm){g.fillStyle='#fff';g.beginPath();g.arc(a+(b-a)*t,p.y,2.4,0,7);g.fill();}});}
 const ca=Math.cos(spin+px),sa=Math.sin(spin+px),tl=.32+py,ct=Math.cos(tl),st=Math.sin(tl);
 for(const[x,y,z,c]of pts){const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*ct-Z*st,D=y*st+Z*ct;if(D<-.35)continue;const sx=cx+X*R,sy=cy+Y*R;if((sx-cx)**2+(sy-cy)**2<(cr+6)**2)continue;const o=(c===1?.95:c===0?(E?.42:.72):.85)*clamp((D+.35)/.9,.12,1)*e;g.fillStyle=`rgba(${PAL[c]},${o})`;g.beginPath();g.arc(sx,sy,c===1?3:1.45,0,7);g.fill();}};
new IntersectionObserver((es,o)=>es.forEach(x=>{if(x.isIntersecting){stage.dataset.go=1;o.disconnect();}}),{threshold:.25}).observe(stage);
stage.addEventListener('pointermove',ev=>{tx=(ev.clientX/innerWidth-.5)*.5;ty=(ev.clientY/innerHeight-.5)*-.3;});

/* 05 one integration reaches every channel. Steps replay it. */
const lv=$('.live'), steps=$$('.steps button');let timers=[];
const mark=i=>steps.forEach((s,k)=>s.setAttribute('aria-current',k===i?'step':'false'));
const at=p=>{const was=lv.dataset.p;lv.dataset.p=p;if(p===3&&was!=="3")lv.dispatchEvent(new Event("pay"));mark(p<2?0:p===2?1:2);};
lv.show=()=>{timers.forEach(clearTimeout);at(3);};
const play=(from=0)=>{timers.forEach(clearTimeout);at(from);timers=[1,2,3].filter(p=>p>from).map((p,i)=>setTimeout(()=>at(p),[20,420,900][p-1]-(from?[20,420,900][from-1]:0)));};
if(!calm){at(0);lv.addEventListener('enter',()=>play(0));}else{lv.dataset.p=3;mark(0);}
steps.forEach((b,i)=>b.addEventListener('click',()=>{if(!calm)play(i);mark(i);}));

/* 09 form: prototype only, nothing is sent */
const form=$('#demo-form'),role=$('#role');
$$('[data-role]').forEach(a=>a.addEventListener('click',()=>{role.value=a.dataset.role;}));
form.addEventListener('submit',e=>{e.preventDefault();$('.note').textContent='This is a prototype, so nothing was sent.';});

/* scroll-linked motion */
const scroll=()=>{const y=scrollY,vh=innerHeight;nav.classList.toggle('on',y>24);if(calm)return;
 const r=lock.getBoundingClientRect();const p=lock.classList.contains('pinned')?clamp((-r.top+vh*.12)/(r.height-vh)):clamp((vh*.72-r.top)/(r.height*.95));lock.style.setProperty('--p',p.toFixed(3));lock.classList.toggle('done',p>.74);};

$('.pause').addEventListener('click',e=>{paused=!paused;const b=e.currentTarget;b.setAttribute('aria-pressed',paused);root.classList.toggle('paused',paused);});
const relayout=()=>{fit();size();scroll();if(calm||paused)globe(0);};
addEventListener('scroll',scroll,{passive:true});addEventListener('resize',relayout);
relayout();document.fonts?.ready.then(relayout);addEventListener('load',relayout);
if(!calm){let last=performance.now();const tick=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;if(live()){if(globeOn())globe(dt);if(tangle.classList.contains('in')&&tangleOn())drawRuns(dt);}requestAnimationFrame(tick);};requestAnimationFrame(tick);}
})();
