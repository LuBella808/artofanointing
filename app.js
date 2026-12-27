{const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],K='lra-bag',esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),m=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0});
let bag=[];try{bag=JSON.parse(localStorage.getItem(K))||[]}catch{}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(bag))}catch{}draw()};
const draw=()=>{$('#n').textContent=bag.reduce((a,b)=>a+b.q,0);const t=bag.reduce((a,b)=>a+b.p*b.q,0);
$('#bag').innerHTML=bag.length?bag.map((b,i)=>`<div class="row"><img src="${esc(b.i)}" alt=""><div>${esc(b.t)}<br>${esc(b.o)}${b.club?'Renews monthly until canceled':''}<br><button class="x" data-less="${i}">Remove one</button></div><span>${b.q>1?b.q+' × ':''}${m(b.p)}</span></div>`).join('')+`<div class="sum"><span>Subtotal</span><span>${m(t)}</span></div><p>Shipping and tax come next.</p><button class="go" id="pay">Try the test checkout</button>`:'<p>Your cart is empty.</p>'};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.id==='open'){draw();$('dialog').showModal()}if(b.id==='shut')$('dialog').close();
if(b.dataset.less){const x=bag[b.dataset.less];x.q--||0;bag=bag.filter(y=>y.q>0);save()}
if(b.id==='pay'){const pf=bag.some(x=>x.f),or=bag.some(x=>x.k==='original'),cl=bag.some(x=>x.club);bag=[];save();$('#bag').innerHTML='<h3>Test order placed</h3><p>No card was charged. On the live site:</p><ul><li>Stripe takes the payment and emails a receipt.</li>'+(pf?'<li>The print goes to Printful to make and ship.</li>':'')+(or?'<li>You get an email to pack the painting, and it is marked sold.</li>':'')+(cl?'<li>Stripe renews the Art Club each month and you get the mailing list.</li>':'')+'</ul>'}
if(b.classList.contains('pause')){b.classList.toggle('off');b.setAttribute('aria-label',b.classList.contains('off')?'Play slides':'Pause slides')}});
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close()});
const f=$('#buy');if(f){const v=()=>JSON.parse((f.querySelector('input:checked')||f.querySelector('input')).dataset.v);f.addEventListener('change',()=>$('.price').textContent=m(v().p)+(f.dataset.k==='club'?' a month':''));
f.addEventListener('submit',e=>{e.preventDefault();const x=v(),id=f.dataset.h+'|'+x.t,h=bag.find(y=>y.id===id);if(h){if(f.dataset.k!=='original'&&f.dataset.k!=='club')h.q++}else bag.push({id,t:f.dataset.t,o:x.t,p:x.p,q:1,i:f.dataset.i,k:f.dataset.k,club:f.dataset.k==='club',f:!!f.dataset.f,sku:x.sku});save();$('dialog').showModal()})}
$$('form.demo').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();f.reset();f.nextElementSibling.textContent='The form works. This is a test, so nothing was sent or saved.'}));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
$$('.slides').forEach(s=>{const a=$$('.slide',s),d=$$('.dots button:not(.pause)',s),p=$('.pause',s);if(a.length<2)return;let i=0;const go=n=>{i=n%a.length;a.forEach((x,j)=>{x.classList.toggle('on',j===i);x.inert=j!==i});d.forEach((x,j)=>x.setAttribute('aria-current',j===i))};d.forEach((x,j)=>x.onclick=()=>go(j));if(still)p.classList.add('off');go(0);setInterval(()=>{if(!p.classList.contains('off')&&!s.matches(':hover,:focus-within'))go(i+1)},6000)});
draw()}

{const h=document.querySelector('header');if(document.body.classList.contains('over')){const size=()=>document.body.style.setProperty('--hh',h.offsetHeight+'px'),f=()=>h.classList.toggle('solid',scrollY>90);size();f();addEventListener('resize',size);addEventListener('load',size);addEventListener('scroll',f,{passive:true})}}

document.querySelectorAll('form.note').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const[n,m,b]=[...f.querySelectorAll('input,textarea')].map(x=>x.value);location.href='mailto:lucinda@hellolucinda.com?subject='+encodeURIComponent('A note to the studio from '+n)+'&body='+encodeURIComponent(b+'\n\n'+n+'\n'+m);f.nextElementSibling.textContent='Your email app should open with your note ready to send.'}));
