{
const $=i=>document.getElementById(i),all=(q,d=document)=>[...d.querySelectorAll(q)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const press=(els,on)=>els.forEach((e,i)=>e.setAttribute('aria-pressed',i===on));
/* nav */
const menu=$('menu'),burger=$('burger'),shut=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)};
burger.onclick=()=>shut(!menu.classList.contains('open'));menu.onclick=()=>shut(false);addEventListener('keydown',e=>e.key==='Escape'&&shut(false));
all('[data-role]').forEach(a=>a.addEventListener('click',()=>all('[name=role]').forEach(r=>r.checked=r.value===a.dataset.role)));

/* the evening */
const stops=[['4 pm','Checks in at the hotel.','hotel',146,400],['5:30 pm','Opens the resort app by the pool.','app',1246,372],['7 pm','Stops at a kiosk.','kiosk',352,400],['8:30 pm','Out on the floor.','floor',740,400],['10 pm','Watches the game in the sportsbook.','sportsbook',695,235],['Midnight','Settles up at the cage.','cage',1062,400]];
const sky=[['#ffd9ae','#ffb482'],['#ffc79a','#ff9f7a'],['#f59a8c','#ffb98c'],['#8b5fae','#f28f8a'],['#33276b','#8d5aa0'],['#10183f','#3d3278']],hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),mixc=(a,b,t)=>hex(a).map((v,i)=>Math.round(lerp(v,hex(b)[i],t)));
const lum=v=>{const f=v.map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const hero=$('top'),hour=$('hour'),keys=Object.keys(ROOMS);
$('spots').innerHTML=keys.map(k=>`<button type="button" class="hit" data-k="${k}"><span>${k[0].toUpperCase()+k.slice(1)}</span></button>`).join('');
$('stars').innerHTML=Array.from({length:46},(_,i)=>`<i style="left:${i*37.7%100}%;top:${i*i*7.3%62}%;scale:${.5+i%4*.3}"></i>`).join('');
let v=0,goal=0,active=-1,auto=!calm,busy=0,hold=2.5,seen=true;
function draw(){const i=Math.min(4,Math.floor(v)),f=v-i,a=mixc(sky[i][0],sky[i+1][0],f),b=mixc(sky[i][1],sky[i+1][1],f),L=lum(a),white=1.05/(L+.05)>(L+.05)/(lum(hex('#0f1f3d'))+.05);
 hero.style.background=`linear-gradient(rgb(${a}),rgb(${b}) 78%)`;hero.classList.toggle('dark',white);
 const s=$('sun');ph=innerWidth<=860;s.style.left=(v<3.3?lerp(92,82,v/3.3):lerp(96,92,(v-3.3)/1.7))+'%';s.style.top=(v<3.3?lerp(ph?56:30,84,v/3.3):lerp(70,ph?56:26,(v-3.3)/1.7))+'%';s.classList.toggle('moon',v>3.3);$('stars').style.opacity=clamp((v-2.8)/1.6);
 const n=Math.round(v);if(n!==active){active=n;$('now').children[0].textContent=stops[n][0];$('now').children[1].textContent=stops[n][1];hour.setAttribute('aria-valuetext',stops[n].slice(0,2).join(', '));all('.hit').forEach(h=>h.classList.toggle('on',h.dataset.k===stops[n][2]))}
 SCENES?.evening(v,stops[active][2])}
const stop=()=>auto=false;hour.oninput=()=>{stop();v=goal=+hour.value;draw()};hour.onchange=()=>{goal=Math.round(v)};
all('.hit').forEach(h=>{const go=()=>{stop();goal=stops.findIndex(s=>s[2]===h.dataset.k);if(calm){v=goal;hour.value=v;draw()}};h.onclick=go});
const hio=new IntersectionObserver(e=>seen=e[0].isIntersecting);hio.observe(hero);
let last=0;(function run(t){requestAnimationFrame(run);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!seen)return;if(auto&&v===goal&&(hold-=dt)<0){if(goal<5){goal++;hold=2.4}else auto=false}
 if(v!==goal&&document.activeElement!==hour||v!==goal&&!hour.matches(':active')){const d=goal-v,s=dt*Math.max(.55,Math.abs(d)*.9);v=Math.abs(d)<=s?goal:v+Math.sign(d)*s;hour.value=v;draw()}})(0);
draw();

/* doors */
const D=['ACH','Cage cash','ATMs','Markers and credit','Cashless wallet','Kiosks','Sportsbook','Hotel and POS'];
$('doors').innerHTML=D.map((d,i)=>`<button type="button" class="door d${i%4}" aria-expanded="false"><span class="frame"><span class="in"><em>“Have<br>we met?”</em></span><span class="leafd"></span></span><b>${d}</b></button>`).join('');
$('doors').onclick=e=>{const b=e.target.closest('.door');if(b)b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true')};
all('.door').slice(1,2).forEach(b=>b.setAttribute('aria-expanded','true'));SCENES?.doors(all('.door'));

/* sliders that spring back */
const said=['Set by your vendor.','That one is set by your vendor too.','Your vendor put it back.'];let tries=0;
all('input',$('desk')).forEach(el=>{const home=+el.value;let id=0;const back=()=>{const from=+el.value,s=performance.now(),me=++id;if(from===home)return;$('nope').textContent=said[++tries%3];if(calm){el.value=home;return}(function f(t){if(me!==id)return;const x=clamp((t-s)/650),k=1-Math.pow(1-x,3)*Math.cos(x*9);el.value=lerp(from,home,k);if(x<1)requestAnimationFrame(f);else el.value=home})(s)};el.addEventListener('pointerdown',()=>id++);el.addEventListener('change',()=>setTimeout(back,calm?0:120))});

/* layer */
$('above').innerHTML=['Patrons','Properties','Every channel','Operator teams'].map(t=>`<b>${t}</b>`).join('');
$('below').innerHTML=['CMS','Payment providers','KYC / AML','Loyalty','PMS / POS','Data and AI'].map(t=>`<button type="button" aria-pressed="false">${t}</button>`).join('');
const sys=all('button',$('below')),layer=SCENES?.layer(all('b',$('above')),sys);sys.forEach((b,i)=>b.onclick=()=>{press(sys,i);layer?.send(i)});press(sys,0);

/* steps and rooms */
const names=['cage','floor','kiosk','app','sportsbook','hotel'],on=[1,1,1,1,0,0],flow=$('flow'),steps=all('button',$('steps'));let step=2;
$('rooms').innerHTML=names.map(n=>`<button type="button"><canvas aria-hidden="true"></canvas><b>${n[0].toUpperCase()+n.slice(1)}</b><i></i></button>`).join('');
const rooms=all('button',$('rooms'));SCENES?.rooms(rooms.map(b=>b.firstChild),names);
function show(){flow.dataset.step=step;press(steps,step);const n=on.filter(Boolean).length;rooms.forEach((b,i)=>{b.setAttribute('aria-pressed',!!on[i]);b.classList.toggle('lit',step===2&&!!on[i]);b.classList.toggle('ready',step===1&&!!on[i]);b.lastChild.textContent=on[i]?(step===2?'Live':step===1?'Allowed':'Waiting'):'Off'});$('plugNote').textContent='Connected once';$('flowNote').textContent=step===0?'One connection, made once. No channel has changed yet.':step===1?`Choose the rooms where this provider may run. ${n} allowed.`:`One connection, live in ${n} of 6 channels. Select a room to switch it.`}
steps.forEach((b,i)=>b.onclick=()=>{step=i;show()});rooms.forEach((b,i)=>b.onclick=()=>{on[i]=on[i]?0:1;if(step===0)step=1;show()});show();

/* the gate */
const cases=[['Within limits',['None','None','Within limits']],['Over the daily limit',['None','None','Over the daily limit'],'This would go past the daily limit.'],['In a cool-off',['None','Active','Within limits'],'A cool-off is active.'],['Self-excluded',['Active','None','Within limits'],'The patron is self-excluded.']];
$('cases').innerHTML=cases.map(k=>`<button type="button">${k[0]}</button>`).join('');const chips=all('button',$('cases')),gate=$('gate');SCENES?.gate(gate);let gid=0;
async function pass(i,fast){const id=++gid,k=cases[i],no=k[2],w=ms=>new Promise(r=>setTimeout(r,calm||fast?0:ms));press(chips,i);gate.dataset.run=id;$('verdict').textContent='Checking';$('provNote').textContent='';const rows=['Self-exclusion','Cool-off','Limits'];$('checks').innerHTML=rows.map((r,j)=>`<div><dt>${r}</dt><dd>${fast?k[1][j]:'…'}</dd></div>`).join('');
 gate.className='gate near';await w(900);const dd=all('dd',$('checks'));for(let j=0;j<3;j++){if(id!==gid)return;dd[j].textContent=k[1][j];await w(330)}if(id!==gid)return;
 if(no){gate.className='gate near no';$('verdict').textContent='The door stays closed. '+no;$('provNote').textContent='Not contacted'}else{gate.className='gate near open';await w(450);if(id!==gid)return;gate.className='gate through open';$('verdict').textContent='Check passed.';$('provNote').textContent='Executes the transaction'}}
chips.forEach((b,i)=>b.onclick=()=>pass(i));pass(0,true);

/* operator tiles */
const mix=()=>{const a=+$('mix').value;[['mixA',a],['mixB',100-a]].forEach(([i,n])=>{$(i).style.flexGrow=n;$(i).lastChild.textContent=n+'%'})};$('mix').oninput=mix;mix();
$('pick').innerHTML=['Partner A','Partner B','Partner C'].map(n=>`<button type="button"><b>${n}</b><span></span></button>`).join('');const picks=all('button',$('pick')),choose=i=>{press(picks,i);picks.forEach((b,j)=>b.lastChild.textContent=i===j?'First choice':'Still connected')};picks.forEach((b,i)=>b.onclick=()=>choose(i));choose(0);
$('doSwap').onclick=e=>{const o=$('swap').classList.toggle('sw');e.target.textContent=o?'Swap it back':'Swap the provider'};
const data=[['North',[458,6]],['Lakeside',[327,3]],['Desert',[208,4]]],met=all('button',$('metric')),rowsDraw=m=>{press(met,m);const x=Math.max(...data.map(d=>d[1][m]));$('rows').innerHTML=data.map(d=>`<div class="prow"><span>${d[0]}</span><div><i style="width:${d[1][m]/x*100}%"></i></div><b>${d[1][m]}</b></div>`).join('')};met.forEach((b,i)=>b.onclick=()=>rowsDraw(i));rowsDraw(0);

/* supplier floor */
SCENES?.site($('site'));
$('crane').onclick=e=>{const up=$('site').classList.toggle('up');e.target.textContent=up?'Set the new floor down':'Lift the new floor off';e.target.setAttribute('aria-pressed',!up)};
/* closing skyline */
SCENES?.skyline($('skyline'));

/* demo form: connect the marked line to your inbox or CRM */
const form=$('demoForm'),say={fname:v=>v?'':'Enter your name.',email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?'':'Enter a work email, like name@company.com.',company:v=>v?'':'Enter your company.'};
const check=i=>{const f=$(i),m=say[i](f.value.trim());$('e-'+i).textContent=m;f.setAttribute('aria-invalid',!!m);f.setAttribute('aria-describedby','e-'+i);return!m};
Object.keys(say).forEach(i=>$(i).addEventListener('input',()=>$('e-'+i).textContent&&check(i)));
form.onsubmit=e=>{e.preventDefault();const bad=Object.keys(say).filter(i=>!check(i));if(bad.length)return $(bad[0]).focus();
 /* TODO before launch: send new FormData(form) here, and on failure show "Your request didn't go through. Please try again." */
 $('thanks').textContent=`Thanks, ${$('fname').value.trim()}.`;form.hidden=true;$('done').hidden=false;$('done').focus();form.reset()};
$('again').onclick=()=>{$('done').hidden=true;form.hidden=false;$('fname').focus()};
}
