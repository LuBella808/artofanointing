// Buyer access. Each buyer gets one long random key, kept in private storage as access/<key>.json.
// To switch someone off, set "off": true in her file (or refund her in Stripe).
const crypto=require('crypto'),blob=require('@vercel/blob'),{auth}=require('./audio-store.js');
const opt=()=>{const a=auth();if(!a)throw Error('storage not connected');return{...a,access:'private'}};
const stripe=async(path,body,version)=>{const key=process.env.STRIPE_SECRET_KEY;if(!key)throw Error('Stripe key missing');
// A live key only works on the live site, so a test site can never charge a real card.
if(process.env.VERCEL_ENV!=='production'&&!/^(sk|rk)_test_/.test(key))throw Error('test site needs a Stripe test key');
const r=await fetch('https://api.stripe.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...(version?{'Stripe-Version':version}:{}),...(body?{'Content-Type':'application/x-www-form-urlencoded'}:{})},body:body?new URLSearchParams(body):undefined}),j=await r.json();if(!r.ok)throw Error('Stripe: '+(j.error?.message||r.status).replace(/sk_\w+/g,'[key]'));return j};
const read=async p=>{const r=await blob.get(p,{...opt(),useCache:false});return r?.stream?JSON.parse(await new Response(r.stream).text()):null};
const write=(p,o,over)=>blob.put(p,JSON.stringify(o),{...opt(),contentType:'application/json',addRandomSuffix:false,allowOverwrite:over});
const ROSE=['devotion','intuition','grace','restoration'],roses=v=>ROSE.filter(r=>String(v||'').split(',').includes(r));
// What an order opens: the course, any of the four Rose audios, or both.
const paid=s=>(s.metadata?.show==='course'||roses(s.metadata?.rose).length>0)&&s.status==='complete'&&(s.payment_status==='paid'||s.payment_status==='no_payment_required');
// Called after checkout. The same purchase always returns the same key.
const grant=async id=>{if(!/^cs_(test|live)_\w{10,250}$/.test(id))return null;const s=await stripe('checkout/sessions/'+id);if(!paid(s))return null;const sp='orders/'+id+'.json';let o=await read(sp).catch(()=>null);
if(!o){o={key:crypto.randomBytes(24).toString('base64url')};try{await write(sp,o,false)}catch(e){o=await read(sp);if(!o)throw e}}
const ap='access/'+o.key+'.json',show=s.metadata.show==='course'?'course':'rose';if(!await read(ap).catch(()=>null))await write(ap,{show,rose:roses(s.metadata.rose),session:id,email:s.customer_details?.email||'',name:s.customer_details?.name||'',since:new Date().toISOString(),off:false},true);return{key:o.key,course:show==='course'}};
// The link printed on her Stripe receipt. It is made before she pays and only opens once Stripe says the order is paid.
const claimId=()=>crypto.randomBytes(24).toString('base64url');
const saveClaim=(t,session)=>write('claims/'+t+'.json',{session},false);
const claim=async t=>{if(!/^[\w-]{32}$/.test(t||''))return null;const c=await read('claims/'+t+'.json');return c?grant(c.session):null};
const seen=new Map();
// Returns null, or what this key opens: {course:true or false, rose:[names]}.
const opens=async key=>{if(!/^[\w-]{32}$/.test(key||''))return null;const c=seen.get(key);if(c&&c.t>Date.now())return c.ok;const a=await read('access/'+key+'.json');let ok=!!a&&!a.off;
if(ok&&a.session)try{const s=await stripe('checkout/sessions/'+a.session+'?expand[]=payment_intent.latest_charge');if(s.payment_intent?.latest_charge?.refunded)ok=false}catch(e){console.error('refund check skipped:',e.message)}
const has=ok?{course:a.show==='course',rose:roses((a.rose||[]).join(','))}:null;if(seen.size>500)seen.clear();seen.set(key,{ok:has,t:Date.now()+3e5});return has};
const allowed=async key=>!!(await opens(key))?.course;
module.exports={stripe,grant,claimId,saveClaim,claim,allowed,opens,ROSE,opt};
