{
const $=i=>document.getElementById(i),all=(q,r=document)=>[...r.querySelectorAll(q)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=()=>innerWidth<=860,beh=calm?'auto':'smooth';
const lerp=(a,b,t)=>a+(b-a)*t,sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};

/* nav */
const nav=$('nav'),menu=$('menu'),burger=$('burger'),hero=$('top');
const paint=()=>nav.classList.toggle('solid',scrollY>12||menu.classList.contains('open'));
const shut=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);paint()};
burger.onclick=()=>shut(!menu.classList.contains('open'));menu.onclick=()=>shut(false);addEventListener('keydown',e=>e.key==='Escape'&&shut(false));
all('[data-role]').forEach(a=>a.addEventListener('click',()=>all('[name=role]').forEach(r=>r.checked=r.value===a.dataset.role)));

/* opening: tabbed demo field */
const qm=$('qmail'),qt=all('.qtabs button'),qr=()=>qt.find(b=>b.getAttribute('aria-pressed')==='true').dataset.r;
qt.forEach(b=>b.onclick=()=>{qt.forEach(x=>x.setAttribute('aria-pressed',x===b));$('qline').textContent=b.dataset.r==='Operator'?'Connect every provider without the lock-in.':"Extend your system. Don't replace it."});
$('quick').onsubmit=e=>{e.preventDefault();all('[name=role]').forEach(r=>r.checked=r.value===qr());if(qm.value.trim())$('email').value=qm.value.trim();$('demo').scrollIntoView({behavior:beh});$('fname').focus({preventScroll:true})};

/* opening: a strip of moments, each with the product on top */
const mom=[['arrival','Arrival','In the app',[['Request','$100'],['Limits','Within limits'],['Sent to','Payment provider A']]],['lobby','Check-in','At the hotel desk',[['Request','Room deposit'],['Identity','Verified'],['Sent to','Payment provider B']],1],['atrium','Atrium','At the kiosk',[['Guest','Same view as check-in'],['Offer','Dinner tonight'],['Sent by','Loyalty provider D']],1],['terrace','Dinner','Hotel and POS',[['Request','Charge to room'],['Limits','Within limits'],['Sent to','Payment provider A']]]];
const box=$('moments'),reel=$('reel'),still=m=>`<div class="fr${m[4]?' p':''}" aria-hidden="true"><img src="assets/${m[0]}.jpg" alt=""></div>`;
reel.innerHTML=still(mom[3])+mom.map(m=>`<div class="fr${m[4]?' p':''}"><video muted loop playsinline preload="none" poster="assets/${m[0]}.jpg" src="assets/${m[0]}.mp4" aria-hidden="true" tabindex="-1"></video><div class="mc"><h3>${m[2]}</h3>${m[3].map(r=>`<p><span>${r[0]}</span><b>${r[1]}</b></p>`).join('')}<div class="note">Sample data</div></div></div>`).join('')+still(mom[0]);
$('chips').innerHTML=mom.map(m=>`<button type="button" class="go"><img src="assets/${m[0]}.jpg" alt="">${m[1]}</button>`).join('');
const frs=all('.fr',reel),mch=all('#chips button');let mi=0;

/* video: plays only on screen, one pause control, still image when motion is reduced */
let paused=calm;const vids=all('video[data-auto]'),seen=new Set,mv=frs.slice(1,5).map(f=>f.firstChild),go=v=>{if(paused||!seen.has(v)||(mv.includes(v)&&mv[mi]!==v))v.pause();else v.play()?.catch(()=>{})};
const held=()=>all('.moments,.gains').forEach(e=>e.classList.toggle('held',paused||e.dataset.off==='1'));
const vio=new IntersectionObserver(es=>es.forEach(e=>{e.isIntersecting?seen.add(e.target):seen.delete(e.target);go(e.target)}),{rootMargin:'120px'});[...vids,...mv].forEach(v=>{v.muted=true;vio.observe(v)});
const hio=new IntersectionObserver(es=>{es.forEach(e=>e.target.dataset.off=e.isIntersecting?'0':'1');held()},{threshold:.15});hio.observe(box);
const pz=document.querySelector('[data-pause]'),lab=()=>pz.textContent=paused?'Play video':'Pause video';lab();
pz.onclick=()=>{paused=!paused;lab();held();[...vids,...mv].forEach(go)};
function place(){const f=frs[mi+1];reel.style.transform=`translateX(${reel.parentNode.offsetWidth/2-f.offsetLeft-f.offsetWidth/2}px)`}
function moment(i){mi=i;frs.forEach((f,j)=>f.classList.toggle('on',j===i+1));mch.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));if(small()){const b=mch[i],p=b.parentNode;p.scrollTo({left:b.offsetLeft-p.offsetWidth/2+b.offsetWidth/2,behavior:beh})}place();mv.forEach(go)}
mch.forEach((b,i)=>{b.onclick=()=>moment(i);b.addEventListener('animationend',()=>moment((mi+1)%4))});
frs.forEach((f,j)=>f.addEventListener('click',()=>j!==mi+1&&moment((j+3)%4)));addEventListener('resize',place);reel.style.transition='none';moment(0);reel.offsetWidth;reel.style.transition='';

/* film */
const mvf=$('movie'),pl=$('player'),sk=$('seek'),pp=$('ppause'),run=()=>mvf.play()?.catch(()=>{});
$('play').onclick=()=>{$('play').hidden=true;$('pctl').hidden=false;pl.classList.add('live');run();pp.focus({preventScroll:true})};
pp.onclick=()=>mvf.paused?run():mvf.pause();mvf.onplay=()=>pp.textContent='Pause';mvf.onpause=()=>pp.textContent='Play';mvf.onclick=()=>pp.click();
mvf.ontimeupdate=()=>{sk.value=mvf.currentTime/(mvf.duration||32)*100;$('ptime').textContent='0:'+String(Math.floor(mvf.currentTime)).padStart(2,0)};
sk.oninput=()=>mvf.currentTime=sk.value/100*(mvf.duration||32);
mvf.onended=()=>{$('play').hidden=false;$('play').lastChild.textContent='Play it again';$('pctl').hidden=true;pl.classList.remove('live');mvf.currentTime=0};
new IntersectionObserver(e=>!e[0].isIntersecting&&mvf.pause()).observe(pl);

/* the guest: eight strips, two halves, one picture */
const names=['ACH','Cage cash','ATMs','Markers and credit','Cashless wallet','Kiosks','Sports&shy;book','Hotel and POS'],cut=$('cut'),whole=$('whole');
const off=[[0,6,1],[0,-4,.2],[0,9,.75],[0,-2,0],[0,5,.55],[0,-5,1],[0,4,.15],[0,-3,.8]];
cut.innerHTML=names.map((n,i)=>`<div class="strip" style="left:${i*12.5}%"><div class="im${i%4<3?' o':''}" style="--i:${i}"></div><em>${n}</em></div>`).join('')+
 '<div class="full"></div><div class="tag" style="left:-3%;width:46%">CMS vendor<span>Player data, loyalty, insights.</span></div><div class="tag" style="left:53%;width:46%">Payment stack vendor<span>Cashless, credit, funding.</span></div>'+
 `<div class="lay"><div class="up">${['Patrons','Properties','Every channel','Operator teams'].map(t=>`<span>${t}</span>`).join('')}</div><div class="bar"><img src="assets/logo-white.svg" alt=""><b>One layer</b></div><div class="down">${['CMS','Payment providers','KYC / AML','Loyalty','PMS / POS','Data and AI'].map((t,i)=>`<span style="--n:${i}">${t}</span>`).join('')}</div></div>`;
const strips=all('.strip',cut),beats=all('.beats article'),ticks=all('#ticks button');let was=-1;
beats.forEach(b=>{const p=b.querySelector('p');p.innerHTML=p.textContent.split(' ').map(w=>`<i>${w}</i>`).join(' ')});const words=beats.map(b=>all('i',b)),span=[[-.04,.2],[.34,.24],[.71,.2]];
function story(){const r=whole.getBoundingClientRect(),run=r.height-innerHeight;if(r.top>innerHeight||r.bottom<0)return;
 const p=Math.max(0,Math.min(1,-r.top/run)),a=sm((p-.24)/.16),b=sm((p-.6)/.18),k=p<.32?0:p<.69?1:2,w=cut.offsetWidth/100,sc=small()?.55:1,open=sm(p/.08+.55);
 strips.forEach((s,i)=>{const o=off[i],h=i<4?-1:1;
  const x=lerp(lerp((i-3.5)*1.5*sc*open,h*3*sc,a),0,b),y=lerp(lerp(o[1]*sc*open,h*2.4*sc,a),0,b);
  s.style.transform=`translate(${x*w}px,${y*w}px)`;s.style.setProperty('--t',lerp(lerp(o[2],i<4?.9:0,a),0,b));s.style.setProperty('--l',1-sm(a*2.4))});
 strips[3].firstChild.classList.toggle('o',b>.99);cut.classList.toggle('two',a>.85&&b<.12);cut.classList.toggle('one',b>.9);cut.classList.toggle('done',b>.995);
 words[k].forEach((w,i,a)=>w.classList.toggle('l',calm||i<(p-span[k][0])/span[k][1]*a.length));
 if(k!==was){was=k;whole.classList.toggle('joined',k===2);beats.forEach((e,i)=>e.classList.toggle('on',i===k));ticks.forEach((e,i)=>e.setAttribute('aria-current',i===k))}}
ticks.forEach((t,i)=>t.onclick=()=>{const r=whole.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-innerHeight)*[.17,.58,.94][i],behavior:beh})});
beats[0].classList.add('on');let q=0;const tick=()=>{q=0;paint();story()};addEventListener('scroll',()=>q||=requestAnimationFrame(tick),{passive:true});addEventListener('resize',tick);tick();

/* platform: one set of choices, one board that shows them */
const chans=['Cage','Floor','Kiosk','App','Sportsbook','Hotel'],prov=[['Payment provider A','Card and bank funding',1,[1,1,1,1,1,1]],['Payment provider B','Cash and check services',1,[1,1,1,0,1,0]],['Identity provider C','KYC / AML checks',1,[1,0,1,1,1,1]],['Loyalty provider D','Points and offers',0,[0,1,1,1,0,1]]];
const press=v=>`aria-pressed="${!!v}"`,num=(n,w)=>`${n} ${w}${n===1?'':'s'}`,stp=all('#steps button'),flow=$('flow'),wires=$('wires');
let st=0,pick=0,chan=3;
/* step 0: switch providers on. step 1: pick a provider, choose its channels. step 2: pick a channel, see what reaches it */
const live=(i,j)=>prov[i][2]&&prov[i][3][j],lit=i=>st===0?prov[i][2]:st===1?prov[i][2]&&i===pick:live(i,chan),litC=j=>st===0?prov.some((_,i)=>live(i,j)):st===1?live(pick,j):j===chan&&prov.some((_,i)=>live(i,j));
function deck(){const on=prov.filter(p=>p[2]),each=on.reduce((s,p)=>s+p[3].reduce((a,b)=>a+b),0);
 if(!prov[pick][2]&&on.length)pick=prov.indexOf(on[0]);
 stp.forEach((b,i)=>b.setAttribute('aria-pressed',i===st));all('#stage>img').forEach((e,i)=>e.classList.toggle('on',i===st));flow.dataset.step=st;
 $('provT').textContent=['Switch providers on','Pick a provider','What reaches the guest'][st];$('chanT').textContent=['Channels','Choose where it runs','Pick a channel'][st];
 $('provs').innerHTML=prov.map((p,i)=>{const t=`<span>${st===2?p[1]:p[0]}<small>${st===2?p[0]:p[1]}</small></span>`,c=`class="pr${lit(i)?' lit':''}"`;return st===2?`<div ${c}>${t}</div>`:`<button type="button" ${c} data-p="${i}" ${press(st?i===pick&&p[2]:p[2])} ${st&&!p[2]?'disabled':''}>${t}${st?'':'<i class="sw"></i>'}</button>`}).join('');
 $('chans').innerHTML=chans.map((c,j)=>{const cl=`class="ch${litC(j)?' lit':''}"`;return st===0?`<div ${cl}>${c}</div>`:`<button type="button" ${cl} data-c="${j}" ${press(st===1?live(pick,j):j===chan)} ${st===1&&!on.length?'disabled':''}>${c}${st===1?'<i></i>':''}</button>`}).join('');
 const got=on.filter(p=>p[3][chan]).map(p=>p[1].toLowerCase().replace('kyc / aml','KYC / AML')),where=['at the cage','on the floor','at a kiosk','in the app','in the sportsbook','at the hotel'][chan];
 $('said').textContent=!on.length?'No providers connected yet. Switch one on in the first step.':st===0?`${num(on.length,'provider')} connected, once each.`:st===1?`${prov[pick][0]} runs in ${prov[pick][3].reduce((a,b)=>a+b)} of 6 channels.`:got.length?`A guest ${where} gets ${got.length>1?got.slice(0,-1).join(', ')+' and '+got.at(-1):got[0]}.`:'Nothing is switched on here yet.';
 $('cOnce').textContent=num(on.length,'integration');$('cEach').textContent=num(each,'integration');$('tOnce').innerHTML='<u></u>'.repeat(on.length);$('tEach').innerHTML='<u></u>'.repeat(each);wire()}
function wire(){const f=flow.getBoundingClientRect(),h=flow.querySelector('.hub').getBoundingClientRect(),cy=h.top+h.height/2-f.top,L=h.left-f.left,R=h.right-f.left;let s='';
 const line=(x1,y1,x2,y2,o)=>{const m=(x1+x2)/2,d=`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;s+=`<path d="${d}" class="${o?'o':''}"/>`+(o?`<path d="${d}" class="run" pathLength="100"/>`:'')},mid=r=>r.top+r.height/2-f.top;
 const P=all('.pr',flow),C=all('.ch',flow);[0,1].forEach(z=>{P.forEach((e,i)=>{if(!!lit(i)==!!z){const r=e.getBoundingClientRect();line(r.right-f.left,mid(r),L,cy+(i-1.5)*9,z)}});C.forEach((e,j)=>{if(!!litC(j)==!!z){const r=e.getBoundingClientRect();line(R,cy+(j-2.5)*7,r.left-f.left,mid(r),z)}})});
 wires.innerHTML=s}
stp.forEach((b,i)=>b.onclick=()=>{st=i;deck()});
flow.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{p,c}=b.dataset;if(p){if(st)pick=+p;else prov[p][2]^=1}else if(st===1)prov[pick][3][c]^=1;else chan=+c;deck();flow.querySelector(p?`[data-p="${p}"]`:`[data-c="${c}"]`)?.focus({preventScroll:true})};
new ResizeObserver(wire).observe(flow);document.fonts?.ready.then(wire);deck();

/* control: menu and live panel */
const used={daily:[180,500],weekly:[640,1500]},usd=n=>'$'+n.toLocaleString('en-US'),amt=$('amt'),slip=$('slip');
const ex=[['Responsible gaming','Limits','Enforced before the transaction, on every channel. Move the request and watch it.','lobby'],[0,'Cool-offs','Enforced before the transaction, on every channel.','lobby'],[0,'Self-exclusion','Enforced before the transaction, on every channel.','lobby'],['Player 360','One player view','One unified player view that drives real-time funding and risk decisions.','guest'],['Governed AI','Advisory by default','Governed AI advises. It does not decide.','day','A person signs off on consequential calls.'],[0,'Audit trail','Every consequential call keeps a full audit trail.','day','A person signs off. The trail shows it.']];
let sec=0;$('exm').innerHTML=ex.map((x,i)=>(x[0]?`<h4>${x[0]}</h4>`:'')+`<button type="button" data-i="${i}">${x[1]}</button>`).join('');
const li=r=>`<ul>${r.map(x=>`<li><span>${x[0]}</span><b>${x[1]}</b></li>`).join('')}</ul>`;
function card(){const x=ex[sec],a=+amt.value;all('#exm button').forEach((b,i)=>b.setAttribute('aria-pressed',i===sec));$('exT').textContent=x[1]+'.';$('exD').textContent=x[2];all('#exs [data-s]').forEach(e=>e.classList.toggle('on',e.dataset.s===x[3]));
 $('amtOut').textContent=usd(a);$('ask').hidden=sec!==0;slip.hidden=sec>3;$('say').hidden=sec<4;$('say').textContent=x[4]||'';slip.className='slip'+(sec===3?' left':'');
 if(sec<3){const over=sec===0&&Object.keys(used).find(k=>used[k][0]+a>used[k][1]),why=sec===1?'Cool-off is active':sec===2?'Patron is self-excluded':over?`Over the ${over} limit`:'';slip.classList.add(why?'stop':'pass');
  $('res').innerHTML=`<h4>${why?'Stopped. '+why+'.':'Passed. Sent to a licensed provider.'}</h4>${li([...(sec?[['Request',usd(100)]]:[]),['Daily limit',`${usd(180)} used of ${usd(500)}`],['Self-exclusion',sec===2?'Active':'None'],['Cool-off',sec===1?'Active':'None']])}<p class="note">Sample data. ${why?'Nothing was sent to a provider.':'The provider executes the transaction.'}</p>`}
 else if(sec===3)$('res').innerHTML=`<h4>Alex M.</h4>${li([['Identity','Verified'],['Tonight','Hotel, dining, floor'],['Funding','Within limits'],['Last seen in','App']])}<p class="note">Sample data.</p>`}
$('exm').onclick=e=>{const b=e.target.closest('button');if(b){sec=+b.dataset.i;card()}};$('ask').oninput=card;$('ask').onsubmit=e=>e.preventDefault();card();

/* operators */
const props={'All properties':1,North:.46,Lakeside:.33,Desert:.21},shape=[22,30,41,52,60,58,63,71,80,96,110,118,104,88],skew={North:[1,1.1,1.1,1,.9,1,1,1,1,1,1,.9,1,1.1],Lakeside:[.7,.8,1,1.2,1.3,1.2,1.1,1,.9,.9,.9,1,.9,.8],Desert:[1.2,1,.8,.8,.8,.8,.9,1,1.1,1.1,1.1,1.2,1.1,1]};
const view=$('view'),gains=all('#gains button');let g=0,prop='All properties',share=60,road=2,part=[['Payments','Payment provider A','Payment provider C'],['Identity','Identity provider C','Identity provider E'],['Loyalty','Loyalty provider D','Loyalty provider F']].map(a=>[...a,0]);
const hour=i=>{const h=8+i;return(h>12?h-12:h)+(h<12?' am':' pm')};
function bars(){const v=shape.map((n,i)=>Math.round(n*props[prop]*(skew[prop]?.[i]??1))),m=Math.max(...v);$('tot').textContent=v.reduce((a,b)=>a+b).toLocaleString('en-US');all('.chips button',view).forEach(b=>b.setAttribute('aria-pressed',b.textContent===prop));all('#bars button').forEach((b,i)=>{b.firstChild.style.height=v[i]/m*100+'%';b.setAttribute('aria-label',`${hour(i)}: ${v[i]} requests`)})}
function splitUp(){const a=$('sa'),b=$('sb');a.style.flexGrow=share;b.style.flexGrow=100-share;a.firstChild.textContent=share+'%';b.firstChild.textContent=100-share+'%'}
function show(){gains.forEach((b,i)=>b.setAttribute('aria-pressed',i===g));
 if(g===0){view.innerHTML=`<div class="top"><div><span>Requests today, by hour</span><strong id="tot"></strong></div><div class="chips" role="group" aria-label="Property">${Object.keys(props).map(p=>`<button type="button">${p}</button>`).join('')}</div></div><div class="bars" id="bars">${shape.map(()=>'<button type="button"><i style="height:0"></i></button>').join('')}<div class="tip" id="tip" hidden></div></div><div class="axis"><span>8 am</span><span>12 pm</span><span>4 pm</span><span>9 pm</span></div>`;
  const tip=$('tip'),on=e=>{const b=e.target.closest('button');if(!b)return;tip.hidden=false;tip.textContent=b.getAttribute('aria-label');const w=$('bars').offsetWidth,h=tip.offsetWidth/2;tip.style.left=Math.max(h,Math.min(w-h,b.offsetLeft+b.offsetWidth/2))+'px';tip.style.top=b.firstChild.offsetTop-6+'px'};
  $('bars').onpointerover=on;$('bars').addEventListener('focusin',on);$('bars').onpointerleave=()=>tip.hidden=true;$('bars').addEventListener('focusout',()=>tip.hidden=true);
  view.querySelector('.chips').onclick=e=>{if(e.target.matches('button')){prop=e.target.textContent;bars()}};view.offsetHeight;bars()}
 if(g===1)view.innerHTML='<h4>Your partners</h4>'+part.map((p,i)=>`<div class="li"><span>${p[1+p[3]]}<small>${p[0]}</small></span><button type="button" class="btn line small" style="margin:0" data-i="${i}" aria-label="Swap ${p[1+p[3]]}">Swap</button></div>`).join('')+'<p class="note" id="swapNote" style="margin-top:16px">Swap any one of them. The others stay connected.</p>';
 if(g===2){view.innerHTML=`<h4>Who handles card funding</h4><div class="split"><div id="sa"><b></b>Provider A</div><div id="sb"><b></b>Provider B</div></div><label for="share" style="margin-top:18px;font-weight:500">Move the work between them</label><input type="range" id="share" min="10" max="90" step="5" value="${share}"><p class="note" style="margin-top:8px">You set the split, and you can change it any time.</p>`;splitUp();$('share').oninput=e=>{share=+e.target.value;splitUp()}}
 if(g===3)view.innerHTML=`<h4>Add Payment provider C</h4><ul class="road">${['Integrated with Next360 once','Rules set','Live in every channel you choose'].map((t,i)=>`<li class="${i<road?'d':''}"><i></i>${t}</li>`).join('')}</ul><button type="button" class="btn" id="roadGo">${road<3?'Switch on Provider C':'Switch it off'}</button>`}
const stopAuto=()=>gains.forEach(b=>b.classList.remove('go'));
gains.forEach((b,i)=>{b.classList.add('go');b.onclick=()=>{stopAuto();g=i;show();if(innerWidth<=1100&&view.getBoundingClientRect().top>innerHeight*.7)view.closest('.win').scrollIntoView({block:'center',behavior:beh})};b.addEventListener('animationend',()=>{g=(g+1)%4;show()})});
view.addEventListener('pointerdown',stopAuto);view.addEventListener('focusin',stopAuto);$('gains').dataset.off='1';hio.observe($('gains'));
view.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){const p=part[b.dataset.i],from=p[1+p[3]];p[3]^=1;show();$('swapNote').textContent=`${p[1+p[3]]} replaced ${from}. Nothing else changed.`;view.querySelector(`[data-i="${b.dataset.i}"]`).focus({preventScroll:true})}if(e.target.id==='roadGo'){road=road<3?3:2;show();$('roadGo').focus({preventScroll:true})}});
show();

/* suppliers */
const fl=document.querySelector('.floors');new IntersectionObserver((e,o)=>e[0].isIntersecting&&(fl.classList.add('in'),o.disconnect()),{threshold:.6}).observe(fl);

/* demo form: connect the marked line to your inbox or CRM */
const form=$('demoForm'),say={fname:v=>v?'':'Enter your name.',email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?'':'Enter a work email, like name@company.com.',company:v=>v?'':'Enter your company.'};
const check=i=>{const f=$(i),m=say[i](f.value.trim());$('e-'+i).textContent=m;f.setAttribute('aria-invalid',!!m);f.setAttribute('aria-describedby','e-'+i);return!m};
Object.keys(say).forEach(i=>$(i).addEventListener('input',()=>$('e-'+i).textContent&&check(i)));
form.onsubmit=e=>{e.preventDefault();const bad=Object.keys(say).filter(i=>!check(i));if(bad.length)return $(bad[0]).focus();
 /* TODO before launch: send new FormData(form) here, and on failure show "Your request didn't go through. Please try again." */
 $('thanks').textContent=`Thanks, ${$('fname').value.trim()}.`;form.hidden=true;$('done').hidden=false;$('done').focus();form.reset()};
$('again').onclick=()=>{$('done').hidden=true;form.hidden=false;$('fname').focus()};
}
