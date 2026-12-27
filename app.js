{const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),m=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
let S={bag:[],off:false};try{S=JSON.parse(localStorage.getItem('anointed'))||S}catch{}
const save=()=>{try{localStorage.setItem('anointed',JSON.stringify(S))}catch{}draw()};
const pairs=()=>{const has=new Set(S.bag.map(b=>b.h)),P=window.PAIR||{},pick=[...new Set([...S.bag.flatMap(b=>P[b.h]||[]),...(P['*']||[])])].filter(h=>!has.has(h)&&(window.SHOP||{})[h]&&!(has.has('the-anointing-trinity')&&/^(temple|nectar|blessing)$/.test(h))).slice(0,2).map(h=>SHOP[h]);
return pick.length?`<div class="pairs"><h3>Pairs beautifully with</h3>${pick.map(p=>`<div class="pr"><a href="/products/${p.h}"><img src="${esc(p.i)}" alt=""></a><div><a href="/products/${p.h}">${esc(p.t)}</a><small>${esc(p.w)}</small></div><button data-add="${esc(JSON.stringify({h:p.h,t:p.t,p:p.p,k:p.k,max:p.max,i:p.i}))}" aria-label="Add ${esc(p.t)}, ${m(p.p)}">Add ${m(p.p)}</button></div>`).join('')}</div>`:''};
const draw=()=>{{const c=S.bag.reduce((a,b)=>a+b.q,0);$('#n').textContent=c;$('#n').hidden=!c;$('#open').setAttribute('aria-label','Open your bag, '+c+(c===1?' item':' items'))}const t=S.bag.reduce((a,b)=>a+b.p*b.q,0),c=S.off?Math.round(t*10)/100:0;
$('#bag').innerHTML=S.bag.length?S.bag.map((b,i)=>`<div class="row"><img src="${esc(b.i)}" alt=""><div>${esc(b.t)}${b.o?`<small class="opt">${esc(b.o)}</small>`:'<br>'}<button class="x" data-by="-1" data-i="${i}" aria-label="One fewer">−</button> ${b.q} <button class="x" data-by="1" data-i="${i}" aria-label="One more">+</button></div><span>${m(b.p*b.q)}</span></div>`).join('')+(S.off?`<div class="sum"><span>Welcome, 10% off</span><span>−${m(c)}</span></div>`:'')+`<div class="sum"><b>Subtotal</b><b>${m(t-c)}</b></div>${S.bag.some(b=>b.k==='goods'||b.k==='tee')?'<p>Shipping is included in the US.</p>':''}<form method="post" action="/api/checkout"><input type="hidden" name="bag" value="${esc(JSON.stringify(S.bag.map(b=>[b.h,b.q,b.v||''])))}"><button class="k go" style="width:100%">Check out</button></form><p id="baderr" role="alert" hidden></p>${pairs()}`:'<p>Your bag is empty.</p>'};
const put=x=>{const h=S.bag.find(y=>y.h===x.h&&(y.v||'')===(x.v||''));if(h)h.q=Math.min(h.q+1,h.max);else S.bag.push({...x,q:1});save();if(!$('dialog').open)$('dialog').showModal()};
const pk=$('#pick');if(pk){const D=JSON.parse(pk.dataset.p),val=k=>(pk.querySelector('input[name='+k+']:checked')||{}).value||'',has=k=>!!pk.querySelector('input[name='+k+']'),find=()=>D.vars.find(v=>v.c===val('c')&&v.s===val('s'));
const upd=ev=>{pk.querySelectorAll('input[name=s]').forEach(i=>{i.disabled=!D.vars.some(v=>v.c===val('c')&&v.s===i.value);if(i.disabled)i.checked=false});['c','s'].forEach(k=>{const n=pk.querySelector('[data-now='+k+']');if(n)n.textContent=val(k)||'choose one'});const v=find();if(v)$('#price').textContent=m(v.p);$('#pickmsg').textContent='';
if(!ev||ev.target.name==='c'){const f=D.vars.find(v=>v.c===val('c')),box=$('.pics'),im=f&&box.querySelector('[data-n="'+f.i+'"]');if(im&&box.firstElementChild!==im)box.prepend(im)}};pk.addEventListener('change',upd);upd();
pk.addEventListener('submit',ev=>{ev.preventDefault();const v=find();if(!v){$('#pickmsg').textContent='Please choose a size.';pk.querySelector('input[name=s]:not(:disabled)')?.focus();return}put({h:D.h,t:D.t,p:v.p,k:D.k,max:10,i:v.img,v:v.sku,o:[v.c,v.s].filter(Boolean).join(', ')})})}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.id==='open'){draw();$('dialog').showModal()}if(b.id==='shut')$('dialog').close();if(b.id==='seek')$('#find').showModal();if(b.id==='unseek')$('#find').close();
if(b.dataset.by){const x=S.bag[b.dataset.i];x.q=Math.min(x.q+ +b.dataset.by,x.max);S.bag=S.bag.filter(y=>y.q>0);save()}
if(b.dataset.add)put(JSON.parse(b.dataset.add))
});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
$('#q').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();let k=0;$$('#hits a').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(q);k+=!a.hidden});$('#none').hidden=k>0});
$$('form.demo').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();f.reset();const w=f.dataset.w;if(w){S.off=true;save()}f.nextElementSibling.textContent=(w?'Your 10% off is on. Open your bag to see it. ':'The form works. ')+'This is a test, so nothing was sent or saved.'}));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(still)$$('video[autoplay]').forEach(v=>{v.removeAttribute('autoplay');v.pause()});
// Card and course videos load only when they are close, at a smaller size on phones
if(!still){const io=new IntersectionObserver(a=>a.forEach(({target:v,isIntersecting:on})=>{if(on){if(!v.src)v.src=innerWidth<800?v.dataset.sd:v.dataset.hd;v.play().catch(()=>{})}else v.pause()}),{rootMargin:'200px'});$$('video[data-hd]').forEach(v=>io.observe(v))}
// Desktop: each photo condenses as the next card slides over it
const cards=$$('.cards .panel');if(cards.length&&!still){let q=0;const run=()=>{q=0;cards.forEach((c,i)=>{const n=cards[i+1];c.style.setProperty('--p',n&&innerWidth>=900?Math.max(0,Math.min(1,1-(n.getBoundingClientRect().top-84)/(c.offsetHeight+26))).toFixed(3):0)})};const ask=()=>{q=q||requestAnimationFrame(run)};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);run()}
draw();
if(location.pathname==='/thanks'){S.bag=[];save()}
const why=new URLSearchParams(location.search).get('checkout');if(why){$('dialog').showModal();const p=$('#baderr');if(p){p.hidden=false;p.textContent=why.startsWith('stock-')?'Someone else just picked up part of your order. Please lower the amount or remove it, then try again.':why==='back'?'':'Checkout is taking a moment. Please try again.';p.hidden=!p.textContent}history.replaceState(null,'',location.pathname)}}

