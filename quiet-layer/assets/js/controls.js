/* Working controls. All data is sample data and nothing leaves the page. */
(() => {
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)], calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fill=r=>r.style.setProperty('--fill',(r.value-r.min)/(r.max-r.min)*100+'%');
const flip=b=>{const v=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',v);return v;};

/* one request runs through sections 05, 06 and 07 */
const shared={what:'',stop:-1,why:''};let onDash=()=>{},recheck=()=>{};

$$('#chn option').forEach(o=>o.setAttribute('value',o.textContent));

/* 05 channels: one integration, however many channels are on */
const iso=$('.iso'), sws=$$('.sws .sw'), outs=$$('.iso .out');
const paint=()=>{const on=sws.map(b=>b.getAttribute('aria-checked')==='true'),n=on.filter(Boolean).length,s=n===1?'':'s';
 on.forEach((v,i)=>{$(`[data-ch="${i}"]`,iso).classList.toggle('off',!v);outs[i].classList.toggle('off',!v);});
 iso.classList.toggle('nopay',!on[3]);
 $('#tl').textContent=n?`1 integration. Live in ${n} channel${s}.`:'1 integration. No channels on yet.';
 $('#tr').textContent=n>1?`Connected one by one, that would be ${n} integrations.`:n?'Switch on more. It is still one integration.':'Switch one on. The integration is already done.';
 const c=$('#chn');[...c.options].forEach((o,i)=>{o.disabled=!on[i];o.textContent=o.value+(on[i]?'':' (off)');});if(n&&!on[c.selectedIndex])c.selectedIndex=on.indexOf(true);recheck();};
const toggle=i=>{iso.show();const v=flip(sws[i]);paint();if(i===3&&v)iso.dispatchEvent(new Event('pay'));};
sws.forEach((b,i)=>b.addEventListener('click',()=>toggle(i)));$$('.iso .ch').forEach(c=>c.addEventListener('click',()=>toggle(+c.dataset.ch)));

/* 06 the request stops at the first check it does not meet */
const money=v=>'$'+v.toLocaleString('en-US');
const rec=$('.rec'), rows=$$('li',rec), val=rows.map(r=>$('span',r)), res=$('.res'), amt=$('#amt'), chn=$('#chn');let ts=[], played=calm, started=calm, said="";
const run=()=>{ts.forEach(clearTimeout);ts=[];const a=+amt.value,g=$('[name=gs]:checked').value,none=chn.options[chn.selectedIndex].disabled,stop=none?0:a>500?2:g==='cool'?3:g==='self'?4:-1;
 $('#amt-o').textContent='$'+a.toLocaleString('en-US');fill(amt);$('.simc').classList.toggle('over',a>500);
 // 0 channel, then one entry for each row
 const text=['','Verified',a>500?'Over $500':'Within $500','None active','None active'];
 if(stop>2)text[stop]='Active';
 if(stop>=0)for(let i=stop+1;i<5;i++)text[i]='Not checked';
 const at=stop-1;
 rows.forEach((r,i)=>{r.classList.remove('clear','stop','skip');val[i].textContent=text[i+1];if(i===at)r.classList.add('stop');else if(stop>=0&&i>at)r.classList.add('skip');});
 shared.what=money(a);shared.stop=stop;shared.why=['No channel is switched on','','Stopped at the daily limit','Stopped by a cool-off','Stopped by self-exclusion'][stop];onDash();
 const done=()=>{res.classList.toggle('bad',stop>=0);const html=stop<0?`<b class="of">Responsible gaming check passed.</b> <span>${money(a)} goes to a licensed provider.</span>`:`<b class="of">Stopped before any funds move.</b> <span>${['No channel is switched on yet.','','This request is over the guest\u2019s daily limit.','The guest is in a cool-off.','The guest is self-excluded.'][stop]}</span>`;if(html!==said)res.innerHTML=said=html;rec.classList.remove('arm');};
 if(!started){done();rec.classList.add('arm');return;}
 if(played){rows.forEach(r=>r.classList.add('clear'));done();return;} // after the first run the answer is immediate
 played=true;rec.classList.add('arm');rows.forEach((r,i)=>ts.push(setTimeout(()=>r.classList.add('clear'),i*60)));ts.push(setTimeout(done,rows.length*60));};
run();recheck=run;if(!calm)rec.addEventListener('enter',()=>{started=true;run();});
amt.addEventListener('input',()=>{started=played=true;run();});
$$('#chn,[name=gs]').forEach(n=>n.addEventListener('change',()=>{started=played=true;run();}));$('.simc').addEventListener('submit',e=>e.preventDefault());

/* 07 dashboard: pick a property, set the mix, switch the new provider on */
const DAY=[[12,18,24,31,36,34,38,45,56,68,74,61,48],[8,13,19,26,33,31,30,36,44,52,57,49,37],[5,9,12,17,20,18,21,25,31,38,42,35,26]];
const bars=$$('.dash .bars i'), mix=$('#mix'), pv=$$('[data-pv]'), note=$('#pnote');let prop=0;
const draw=()=>{const d=prop?DAY[prop-1]:DAY[0].map((_,i)=>DAY[0][i]+DAY[1][i]+DAY[2][i]),m=Math.max(...d);bars.forEach((b,i)=>b.style.setProperty('--h',(d[i]/m*100).toFixed(1)));$('#tot').textContent=d.reduce((a,b)=>a+b).toLocaleString('en-US');
 const on=pv.map(b=>b.getAttribute('aria-checked')==='true'),w=[on[0]?+mix.value:0,on[1]?100-mix.value:0,0];if(on[0]!==on[1])w[on[0]?0:1]=100;
 if(on[2]){if(!on[0]&&!on[1])w[2]=100;else{w[2]=20;w[0]=Math.round(w[0]*.8);w[1]=on[1]?80-w[0]:0;}}
 w.forEach((v,i)=>{$('#sh'+i).textContent=v+'%';});const dash=$('.dash');dash.style.setProperty('--a',w[0]+'%');dash.style.setProperty('--b',w[0]+w[1]+'%');mix.disabled=!(on[0]&&on[1]);fill(mix);
 const best=['Provider A','Provider B','New provider'][w.indexOf(Math.max(...w))];$('#y-what').textContent=shared.what;$('#yours').classList.toggle('no',shared.stop>=0);$('#y-res').textContent=shared.stop<0?`Checked, sent to ${best}`:shared.why;$$('[data-step]').forEach(b=>{const v=+amt.value+ +b.dataset.step;b.disabled=v<+amt.min||v>+amt.max;});};
$$('[data-prop]').forEach(b=>b.addEventListener('click',()=>{prop=+b.dataset.prop;$$('[data-prop]').forEach(x=>x.setAttribute('aria-pressed',x===b));draw();}));
mix.addEventListener('input',draw);
pv.forEach((b,i)=>b.addEventListener('click',()=>{const last=b.getAttribute('aria-checked')==='true'&&pv.filter(x=>x.getAttribute('aria-checked')==='true').length===1;if(last){note.textContent='Keep at least one provider on.';return;}const v=flip(b);note.textContent=i===2?(v?'The new provider joined the mix. The others kept running.':'The new provider is off. The others kept running.'):v?'Back in the mix.':'Switched off. Requests go to the others.';draw();}));
$$('[data-step]').forEach(b=>b.addEventListener('click',()=>{amt.value=+amt.value+ +b.dataset.step;amt.dispatchEvent(new Event('input'));}));
onDash=draw;draw();

/* 08 the supplier's CMS with and without Next360 */
const stack=$('.stack'), say=$('.say');
$$('[data-with]').forEach(b=>b.addEventListener('click',()=>{const w=b.dataset.with==='1';$$('[data-with]').forEach(x=>x.setAttribute('aria-pressed',x===b));stack.classList.toggle('alone',!w);$('.sup').classList.toggle('off',!w);say.textContent=w?'Your CMS stays. It gains payments, intelligence and partner reach.':'Your CMS faces bundled ecosystems on its own.';}));
})();
