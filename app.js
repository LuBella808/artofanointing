{const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],K='lra-bag',esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),m=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0});
const LIVE=document.documentElement.dataset.live==='1';let note='US shipping is shown at checkout.',bag=[];try{bag=JSON.parse(localStorage.getItem(K))||[]}catch{}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(bag))}catch{}draw()};
const draw=()=>{$('#n').textContent=bag.reduce((a,b)=>a+b.q,0);const t=bag.reduce((a,b)=>a+b.p*b.q,0);
$('#bag').innerHTML=bag.length?bag.map((b,i)=>`<div class="row"><img src="${esc(b.i)}" alt=""><div>${esc(b.t)}<br>${esc(b.o)}${b.club?'Renews monthly until canceled':''}<br><button class="x" data-less="${i}">Remove one</button></div><span>${b.q>1?b.q+' × ':''}${m(b.p)}</span></div>`).join('')+`<div class="sum"><span>Subtotal</span><span>${m(t)}</span></div><p>${esc(note)}</p><button class="go" id="pay">${LIVE?'Check out':'Try the test checkout'}</button>`:'<p>Your cart is empty.</p>'};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.id==='open'){draw();$('dialog').showModal()}if(b.id==='shut')$('dialog').close();
if(b.dataset.less){const x=bag[b.dataset.less];x.q--||0;bag=bag.filter(y=>y.q>0);save()}
if(b.id==='pay'&&LIVE){const f=document.createElement('form');f.method='POST';f.action='/api/checkout';const i=document.createElement('input');i.type='hidden';i.name='bag';i.value=JSON.stringify(bag.map(x=>[x.id.split('|')[0],x.o,x.q]));f.append(i);document.body.append(f);b.disabled=true;b.textContent='Opening checkout…';f.submit()}
else if(b.id==='pay'){const pf=bag.some(x=>x.f),or=bag.some(x=>x.k==='original'),cl=bag.some(x=>x.club);bag=[];save();$('#bag').innerHTML='<h3>Test order placed</h3><p>No card was charged. On the live site:</p><ul><li>Stripe takes the payment and emails a receipt.</li>'+(pf?'<li>The print goes to Printful to make and ship.</li>':'')+(or?'<li>You get an email to pack the painting, and it is marked sold.</li>':'')+(cl?'<li>Stripe renews the Art Club each month and you get the mailing list.</li>':'')+'</ul>'}
if(b.classList.contains('pause')){b.classList.toggle('off');b.setAttribute('aria-label',b.classList.contains('off')?'Play slides':'Pause slides')}});
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close()});
const f=$('#buy');if(f){const v=()=>JSON.parse((f.querySelector('input:checked')||f.querySelector('input')).dataset.v);f.addEventListener('change',()=>$('.price').textContent=m(v().p)+(f.dataset.k==='club'?' a month':''));
f.addEventListener('submit',e=>{e.preventDefault();const x=v(),id=f.dataset.h+'|'+x.t,h=bag.find(y=>y.id===id);if(h){if(f.dataset.k!=='original'&&f.dataset.k!=='club')h.q++}else bag.push({id,t:f.dataset.t,o:x.t,p:x.p,q:1,i:f.dataset.i,k:f.dataset.k,club:f.dataset.k==='club',f:!!f.dataset.f,sku:x.sku});save();$('dialog').showModal()})}
$$('form.demo').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();f.reset();f.nextElementSibling.textContent='The form works. This is a test, so nothing was sent or saved.'}));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
$$('.slides').forEach(s=>{const a=$$('.slide',s),d=$$('.dots button:not(.pause)',s),p=$('.pause',s);if(a.length<2)return;let i=0;const go=n=>{i=n%a.length;a.forEach((x,j)=>{x.classList.toggle('on',j===i);x.inert=j!==i});d.forEach((x,j)=>x.setAttribute('aria-current',j===i))};d.forEach((x,j)=>x.onclick=()=>go(j));if(still)p.classList.add('off');let tm;const im=a[0].querySelector('img');a[0].classList.remove('on');im.style.transition='none';void im.offsetWidth;im.style.transition='';go(0);const next=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(!p.classList.contains('off')&&!document.hidden)go(i+1);next()},6500)};next();d.forEach(x=>x.addEventListener('click',next));
/* click anywhere on the picture for the next slide; swipe left or right on a phone */
let sx=null,sy=0,sw=0;const step=k=>{go((i+k+a.length)%a.length);next()};
s.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;sw=0},{passive:true});
s.addEventListener('touchend',e=>{if(sx===null)return;const x=e.changedTouches[0].clientX-sx,y=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4){sw=Date.now();step(x<0?1:-1)}},{passive:true});
s.addEventListener('click',e=>{if(e.target.closest('a,.dots button')||Date.now()-sw<500||String(getSelection()))return;step(1)})});
draw();
{const w=new URLSearchParams(location.search).get('checkout'),t={sold:'That original has just found its home. Please remove it from your cart to continue.',club:'The Art Club renews monthly, so it needs its own checkout. Please buy it separately.',wait:'Checkout is taking a rest. Please try again in a few minutes. You have not been charged.'}[w];if(t){note=t;draw();$('dialog').showModal()}if(w)history.replaceState(null,'',location.pathname);
if(location.pathname==='/thanks'){bag=[];save()}
if(LIVE&&document.querySelector('#buy[data-k=original],a.p'))fetch('/api/sold').then(r=>r.json()).then(({sold})=>sold.forEach(h=>{const f=$('#buy');if(f&&f.dataset.h===h){$('.price').textContent='Sold';const b=f.querySelector('.buy');b.disabled=true;b.textContent='Sold'}$$('a.p[href="/products/'+h+'"]').forEach(a=>{a.querySelector('.pr').textContent='Sold';if(!a.querySelector('.sold'))a.querySelector('.pic').insertAdjacentHTML('afterbegin','<span class="sold">Sold</span>')})})).catch(()=>{})}}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

{const h=document.querySelector('header');if(document.body.classList.contains('over')){const size=()=>document.body.style.setProperty('--hh',h.offsetHeight+'px'),f=()=>h.classList.toggle('solid',scrollY>90);size();f();addEventListener('resize',size);addEventListener('load',size);addEventListener('scroll',f,{passive:true})}}

document.querySelectorAll('form.note').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const[n,m,b]=[...f.querySelectorAll('input,textarea')].map(x=>x.value);location.href='mailto:lucinda@hellolucinda.com?subject='+encodeURIComponent('A note to the studio from '+n)+'&body='+encodeURIComponent(b+'\n\n'+n+'\n'+m);f.nextElementSibling.textContent='Your email app should open with your note ready to send.'}));

/* community popup: 30 seconds into a visit, or halfway down a page after 12 seconds. Rests 30 days after a no, stays away after a yes. */
{const p=document.getElementById('pop'),k=document.querySelector('.quote .kf');if(p&&k){const home=k.parentNode,ls=(a,b)=>{try{return b===undefined?localStorage.getItem(a):localStorage.setItem(a,b)}catch{}},now=Date.now(),force=/[?&]popup/.test(location.search);
let t0=now;try{t0=+sessionStorage.getItem('lra-t')||now;sessionStorage.setItem('lra-t',t0)}catch{}
const label=s=>{k.dataset.label=s;k.querySelectorAll('.kartra_optin_submit_btn_text,.kf-back button').forEach(b=>b.textContent=s)};
const rest=d=>ls('lra-pop',Date.now()+d*864e5);let done=false;
const show=()=>{if(done||document.querySelector('dialog[open]')||document.hidden||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;done=true;label('Join Now');p.querySelector('.slot').append(k);p.showModal();requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('in')))};
const hide=()=>{p.classList.remove('in');setTimeout(()=>p.close(),350)};
p.addEventListener('close',()=>{p.classList.remove('in');label('Subscribe');home.append(k);if(!(+ls('lra-pop')>Date.now()+90*864e5))rest(30)});
p.addEventListener('cancel',e=>{e.preventDefault();hide()});
p.addEventListener('click',e=>{if(e.target===p||e.target.closest('.px,.no'))hide()});
document.addEventListener('submit',e=>{if(e.target.closest('.kf'))rest(3650)},true);
if(force)setTimeout(show,2500);else if(!(+ls('lra-pop')>now)){const tick=setInterval(()=>{if(done)return clearInterval(tick);const s=(Date.now()-t0)/1e3,h=document.documentElement;if(s>30||(s>12&&scrollY>(h.scrollHeight-innerHeight)*.5))show()},1000)}}}

/* thank-you page: copy the gift code */
{const c=document.getElementById('copy');if(c)c.onclick=async()=>{const t=document.getElementById('code');try{await navigator.clipboard.writeText(t.textContent);c.textContent='Copied'}catch{getSelection().selectAllChildren(t);c.textContent='Selected'}setTimeout(()=>c.textContent='Copy',2500)}}
