{
const $=i=>document.getElementById(i),all=(q,r=document)=>[...r.querySelectorAll(q)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* nav */
const nav=$('nav'),menu=$('menu'),burger=$('burger'),hero=$('top');
const paint=()=>nav.classList.toggle('solid',hero.getBoundingClientRect().bottom<(innerWidth<=860&&!document.documentElement.classList.contains('nogl')?innerHeight*.7:nav.offsetHeight+10)||(innerWidth>860&&document.querySelector(".paths").getBoundingClientRect().top<nav.offsetHeight+8)||menu.classList.contains('open'));
addEventListener('scroll',paint,{passive:true});
const shut=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);paint()};
burger.onclick=()=>shut(!menu.classList.contains('open'));menu.onclick=()=>shut(false);addEventListener('keydown',e=>e.key==='Escape'&&shut(false));paint();
all('[data-role]').forEach(a=>a.addEventListener('click',()=>{all('[name=role]').forEach(r=>r.checked=r.value===a.dataset.role)}));

/* switchboard */
const provs=[['Payments','Provider A',1],['Identity','Provider B',1],['Loyalty','Provider C',0],['Risk','Provider D',0]],chans=[['Cage',1],['Floor',1],['Kiosk',1],['App',1],['Sportsbook',0],['Hotel',0]];
const tog=(n,s,on)=>`<button type="button" class="tog" aria-pressed="${!!on}"><span>${n}${s?`<small>${s}</small>`:''}</span><i></i></button>`;
$('provs').innerHTML=provs.map(p=>tog(p[0],p[1],p[2])).join('');$('chans').innerHTML=chans.map(c=>tog(c[0],'',c[1])).join('');
const board=$('board'),wires=$('wires'),core=board.querySelector('.core');let live=[];
const isOn=b=>b.getAttribute('aria-pressed')==='true';
function wire(){const o=board.getBoundingClientRect(),c=core.getBoundingClientRect(),P=all('button',$('provs')),K=all('button',$('chans')),np=P.filter(isOn).length,nk=K.filter(isOn).length;
 const line=(x1,y1,x2,y2,on)=>`<path class="${on?'on':''}" d="M${x1} ${y1}C${(x1+x2)/2} ${y1} ${(x1+x2)/2} ${y2} ${x2} ${y2}"/>`,mid=c.top-o.top+c.height/2;
 wires.innerHTML=P.map((b,i)=>{const r=b.getBoundingClientRect();return line(r.right-o.left,r.top-o.top+r.height/2,c.left-o.left,mid+(i-1.5)*24,isOn(b))}).join('')+K.map((b,i)=>{const r=b.getBoundingClientRect();return line(c.right-o.left,mid+(i-2.5)*24,r.left-o.left,r.top-o.top+r.height/2,isOn(b)&&np)}).join('');
 const paths=all('path',wires);live=[paths.slice(0,4).filter(p=>p.classList.contains('on')),paths.slice(4).filter(p=>p.classList.contains('on'))];
 if(!calm)wires.insertAdjacentHTML('beforeend','<circle r="7" cx="-20"/><circle r="7" cx="-20"/>');
 const a=np*nk,b=nk?np:0;$('numA').textContent=a;$('numB').textContent=b;$('barA').style.width=a/24*100+'%';$('barB').style.width=b/24*100+'%';
 $('coreNote').textContent=np?`${np} connected once, live in ${nk} ${nk===1?'channel':'channels'}`:'Switch on a provider'}
board.addEventListener('click',e=>{const b=e.target.closest('.tog');if(b){b.setAttribute('aria-pressed',!isOn(b));wire()}});
const wro=new ResizeObserver(wire);wro.observe(board);document.fonts?.ready.then(wire);
let vis=false,pick=0;const vio=new IntersectionObserver(e=>vis=e[0].isIntersecting);vio.observe(board);
if(!calm){let t=0,l=0;(function run(n){requestAnimationFrame(run);if(!vis||!live[0].length||!live[1].length){l=n;return}t+=Math.min(50,n-l)/2600;l=n;if(t>=1){t=0;pick++}const d=all('circle',wires),A=live[0][pick%live[0].length],Z=live[1][pick%live[1].length],put=(c,p,f)=>{if(f<0||f>1)return c.setAttribute('cx',-20);const q=p.getPointAtLength(p.getTotalLength()*(f*f*(3-2*f)));c.setAttribute('cx',q.x);c.setAttribute('cy',q.y)};if(d.length){put(d[0],A,t/.42);put(d[1],Z,(t-.55)/.42)}})(0)}

/* responsible gaming check */
const used={Daily:[180,500],Weekly:[640,1500],Monthly:[1900,4000]},usd=n=>'$'+n.toLocaleString('en-US'),amt=$('amt'),dot=$('dot'),fill=$('fill');let token=0;
const why=()=>{const s=document.querySelector('[name=st]:checked').value,a=+amt.value;if(s==='cool')return'Cool-off is active';if(s==='self')return'Patron is self-excluded';for(const k in used)if(used[k][0]+a>used[k][1])return`Over the ${k.toLowerCase()} limit`;return''};
function sims(){const a=+amt.value;$('amtOut').textContent=usd(a);$('limits').innerHTML=Object.entries(used).map(([k,[u,m]])=>`<div class="lim"><div><b>${k} limit</b><span>${usd(u)} used, ${usd(a)} requested, of ${usd(m)}</span></div><div class="bar"><i style="width:${u/m*100}%"></i><i style="width:${Math.min(a,m-u)/m*100}%"></i></div></div>`).join('')}
const node=(i,c,t)=>{$('n'+i).className='node'+(i===1?' gate':'')+(c?' '+c:'');$('t'+i).textContent=t;if(i===1)$('n1').firstElementChild.textContent=c==='pass'?'Passed':''},at=p=>{dot.style.left=14.28+71.44*p+'%';fill.style.width=p*100+'%'};
const move=(a,b,ms,id)=>new Promise(r=>{if(calm){at(b);return r()}const s=performance.now();(function f(n){if(id!==token)return;const x=Math.min(1,(n-s)/ms);at(a+(b-a)*x*x*(3-2*x));x<1?requestAnimationFrame(f):r()})(s)});
async function send(fast){const id=++token,no=why(),ch=$('chan').value,st=document.querySelector('[name=st]:checked').value,a=+amt.value,ov=no.startsWith('Over');
 const rows=[['Request received',`${usd(a)} from ${ch}`],['Self-exclusion',st==='self'?'Active':'None'],['Cool-off',st==='cool'?'Active':'None'],['Limits',ov?no:'Within limits'],['Result',no?'Stopped. Nothing sent to a provider.':'Passed. Sent to a licensed provider.']],log=$('log'),show=n=>log.innerHTML=rows.slice(0,n).map(r=>`<li><span>${r[0]}</span><b>${r[1]}</b></li>`).join('');
 log.style.minHeight=log.offsetHeight+'px';node(0,'pass',`${usd(a)}, ${ch}`);node(1,'','');node(2,'','');
 if(!fast){at(0);show(1);await move(0,.5,900,id);if(id!==token)return;for(let i=2;i<5;i++){show(i);if(!calm)await new Promise(r=>setTimeout(r,320));if(id!==token)return}}
 node(1,no?'stop':'pass',no||'Nothing blocks this request');if(no)at(.5);else if(fast)at(1);else await move(.5,1,800,id);if(id!==token)return;
 node(2,no?'':'pass',no?'Not contacted':'Executes the transaction');show(5)}
$('simForm').onsubmit=e=>{e.preventDefault();send();if(innerWidth<=860)$('track').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})};
$('simForm').oninput=()=>{sims();send(true)};sims();send(true);

/* operator dashboard */
const props={'All properties':1,North:.46,Lakeside:.33,Desert:.21},shape=[22,30,41,52,60,58,63,71,80,96,110,118,104,88],skew={North:[1,1.1,1.1,1,.9,1,1,1,1,1,1,.9,1,1.1],Lakeside:[.7,.8,1,1.2,1.3,1.2,1.1,1,.9,.9,.9,1,.9,.8],Desert:[1.2,1,.8,.8,.8,.8,.9,1,1.1,1.1,1.1,1.2,1.1,1]};
let prop='All properties',prov={A:1,B:1,C:0},rule='split';const app=$('app');
$('props').innerHTML=Object.keys(props).map(p=>`<button type="button" aria-pressed="${p===prop}">${p}</button>`).join('');
$('bars').innerHTML=shape.map(()=>'<button type="button"><i></i></button>').join('');
$('plist').innerHTML=['A','B','C'].map(k=>`<li><span>Payment provider ${k}</span><b></b><button type="button" class="tog" data-k="${k}" aria-label="Payment provider ${k}"><i></i></button><div class="share"><i></i></div></li>`).join('');
const hour=i=>{const h=8+i;return(h>12?h-12:h)+(h<12?' am':' pm')};
function dash(){const v=shape.map((n,i)=>Math.round(n*props[prop]*(skew[prop]?.[i]??1))),m=Math.max(...v);
 all('button',$('props')).forEach(b=>b.setAttribute('aria-pressed',b.textContent===prop));$('tot').textContent=v.reduce((a,b)=>a+b).toLocaleString('en-US');
 all('button',$('bars')).forEach((b,i)=>{b.firstChild.style.height=v[i]/m*100+'%';b.setAttribute('aria-label',`${hour(i)}: ${v[i]} requests`)});
 const w={A:rule==='a'?80:rule==='b'?10:50,B:rule==='b'?80:rule==='a'?10:35,C:rule==='split'?15:10},t=['A','B','C'].reduce((s,k)=>s+(prov[k]?w[k]:0),0);let left=100;const on=['A','B','C'].filter(k=>prov[k]);
 all('li',$('plist')).forEach((li,i)=>{const k='ABC'[i];let p=0;if(prov[k]){p=k===on.at(-1)?left:Math.round(w[k]/t*100);left-=p}li.querySelector('b').textContent=prov[k]?p+'%':'Off';li.querySelector('.share i').style.width=p+'%';li.querySelector('.tog').setAttribute('aria-pressed',!!prov[k])});
 $('ruleNote').textContent=on.length===1?`Provider ${on[0]} is the only one on. It takes everything until you add another.`:`${on.length} providers share the work. You set the split.`;
 $('live').className=prov.C?'d':'';$('addC').textContent=prov.C?'Switch off Provider C':'Switch on Provider C'}
const focus=r=>{all('.tile',app).forEach(t=>t.classList.toggle('hi',t.dataset.r===r));all('button',$('points')).forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===r))};
$('points').onclick=e=>{const b=e.target.closest('button');if(b){focus(b.dataset.r);const t=app.querySelector(`[data-r=${b.dataset.r}]`);if(innerWidth<=1000)t.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}};
app.addEventListener('click',e=>{const t=e.target.closest('.tile');if(t)focus(t.dataset.r)});
$('props').onclick=e=>{if(e.target.matches('button')){prop=e.target.textContent;focus('view');dash()}};
$('plist').onclick=e=>{const b=e.target.closest('.tog');if(!b)return;const k=b.dataset.k;if(prov[k]&&Object.values(prov).filter(Boolean).length===1){$('ruleNote').textContent='Keep at least one provider on.';return}prov[k]=prov[k]?0:1;dash()};
$('rule').onchange=e=>{rule=e.target.value;if(rule!=='split')prov[rule.toUpperCase()]=1;dash()};
$('addC').onclick=()=>{if(prov.C&&!prov.A&&!prov.B)prov.A=1;prov.C=prov.C?0:1;dash()};
const tip=$('tip'),tipOn=e=>{const b=e.target.closest('button');if(!b)return;const r=b.getBoundingClientRect(),o=b.closest('.tile').getBoundingClientRect(),i=b.firstChild.getBoundingClientRect();tip.textContent=b.getAttribute('aria-label');tip.hidden=false;tip.style.left=Math.max(76,Math.min(o.width-76,r.left-o.left+r.width/2))+'px';tip.style.top=i.top-o.top+'px'};
$('bars').addEventListener('pointerover',tipOn);$('bars').addEventListener('focusin',tipOn);for(const x of['pointerleave','focusout'])$('bars').addEventListener(x,()=>tip.hidden=true);
dash();focus('view');

/* supplier layer */
$('lift').onchange=e=>$('stack').classList.toggle('on',e.target.checked);

/* demo form: connect the marked line to your inbox or CRM */
const form=$('demoForm'),say={fname:v=>v?'':'Enter your name.',email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?'':'Enter a work email, like name@company.com.',company:v=>v?'':'Enter your company.'};
const check=i=>{const f=$(i),m=say[i](f.value.trim());$('e-'+i).textContent=m;f.setAttribute('aria-invalid',!!m);f.setAttribute('aria-describedby','e-'+i);return!m};
Object.keys(say).forEach(i=>$(i).addEventListener('input',()=>$('e-'+i).textContent&&check(i)));
form.onsubmit=e=>{e.preventDefault();const bad=Object.keys(say).filter(i=>!check(i));if(bad.length)return $(bad[0]).focus();
 /* TODO before launch: send new FormData(form) here, and on failure show "Your request didn't go through. Please try again." */
 $('thanks').textContent=`Thanks, ${$('fname').value.trim()}.`;form.hidden=true;$('done').hidden=false;$('done').focus();form.reset()};
$('again').onclick=()=>{$('done').hidden=true;form.hidden=false;$('fname').focus()};
}
