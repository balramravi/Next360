/* The guest's payment runs once, from the guest through Next360 to the provider. It runs again when the visitor switches the app back on. */
(()=>{const s=document.querySelector('.iso'),r=document.querySelector('#route'),d=document.querySelector('.dot0');
if(!s||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const L=r.getTotalLength();let id=0;
s.addEventListener('pay',()=>{cancelAnimationFrame(id);let t=-.4,last=performance.now();
 const f=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;if(!document.documentElement.classList.contains('paused'))t+=dt/2.2;const k=Math.min(1,Math.max(0,t)),p=r.getPointAtLength(L*k*k*(3-2*k));d.setAttribute('cx',p.x);d.setAttribute('cy',p.y);d.style.opacity=t>0&&t<1?1:0;if(t<1)id=requestAnimationFrame(f);};id=requestAnimationFrame(f);});})();
