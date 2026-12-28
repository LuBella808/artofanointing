// What can be bought right now, and how fast it ships. Lucinda changes this on her private stock page.
// ready = on the shelf. fresh = made after it is ordered. soon = not for sale at the moment.
// A count is optional. It goes down by itself, using completed Stripe orders since the day it was set.
const blob=require('@vercel/blob'),crypto=require('crypto'),P=require('./data.json').products.filter(p=>p.kind==='goods');
const ROSE=h=>h.startsWith('anointed-rose'),SET={'the-anointing-trinity':['blessing','nectar','temple']},START=1798416000;
const DEFAULT=Object.fromEntries(P.map(p=>[p.h,{s:/salt-soak/.test(p.h)?'soon':'ready',n:ROSE(p.h)?5:p.h==='blessing'?7:null,since:START}]));
const FILE='stock/state.json',opt=()=>require('./buyers.js').opt();
const read=async p=>{const r=await blob.get(p,{...opt(),useCache:false});return r?.stream?JSON.parse(await new Response(r.stream).text()):null};
const saved=async()=>({...DEFAULT,...Object.fromEntries(Object.entries(await read(FILE)||{}).filter(([h])=>DEFAULT[h]))});
const sales=async since=>{const all=[];let after='';for(let i=0;i<10;i++){const j=await require('./buyers.js').stripe('checkout/sessions?limit=100&status=complete&created[gte]='+since+(after?'&starting_after='+after:''));all.push(...j.data);if(!j.has_more)break;after=j.data.at(-1).id}return all};
const items=s=>Object.keys(s.metadata||{}).filter(k=>/^items_\d+$/.test(k)).sort((a,b)=>a.slice(6)-b.slice(6)).map(k=>s.metadata[k]).join('').split(',').map(x=>x.split(':')).filter(x=>x[1]);
// Turns saved choices plus sales into what a shopper sees.
const work=(state,orders)=>{const out={};for(const[h,x]of Object.entries(state)){let sold=0;if(x.n!=null)for(const o of orders)if(o.created>=x.since)for(const[k,q]of items(o))if(k===h||(SET[k]||[]).includes(h))sold+=+q;
const left=x.n==null?null:Math.max(0,x.n-sold);out[h]={s:x.s==='ready'&&left===0?(ROSE(h)?'soon':'fresh'):x.s,n:x.n,left,sold,picked:x.s}}
for(const[h,parts]of Object.entries(SET))if(out[h]?.s!=='soon')for(const p of parts){if(out[p].s==='soon'){out[h].s='soon';break}if(out[p].s==='fresh')out[h].s='fresh'}return out};
let memo;const current=async fresh=>{if(!fresh&&memo&&memo.t>Date.now())return memo.v;const state=await saved().catch(e=>{console.error('stock file',e.message);return DEFAULT}),counted=Object.values(state).filter(x=>x.n!=null);
const orders=counted.length?await sales(Math.min(...counted.map(x=>x.since))).catch(e=>{console.error('stock sales',e.message);return[]}):[];const v=work(state,orders);memo={v,t:Date.now()+6e4};return v};
// Can this many be sold, and does any part have to be made first?
const check=(now,h,q)=>{const x=now[h];if(!x||x.s==='soon')return{ok:false};if(ROSE(h))return{ok:x.left==null||q<=x.left,fresh:false};const parts=SET[h]||[h];return{ok:q<=6,fresh:x.s==='fresh'||parts.some(p=>now[p].left!=null&&q>now[p].left)}};
const hash=k=>crypto.createHash('sha256').update(k).digest('hex'),OWNER='admin/owner.json';
const owner=async k=>/^[\w-]{32}$/.test(k||'')&&(await read(OWNER).catch(()=>null))?.hash===hash(k);
const setup=async()=>{if(process.env.VERCEL_ENV!=='preview'||await read(OWNER).catch(()=>null))return null;const k=crypto.randomBytes(24).toString('base64url');await blob.put(OWNER,JSON.stringify({hash:hash(k)}),{...opt(),contentType:'application/json',addRandomSuffix:false,allowOverwrite:false});return k};
const save=async rows=>{const old=await saved(),now=Math.floor(Date.now()/1000),next={};for(const h of Object.keys(DEFAULT)){const r=rows?.[h],o=old[h];if(!r){next[h]=o;continue}if(!['ready','fresh','soon'].includes(r.s))throw Error('bad choice');const n=r.n===''||r.n==null?null:Math.floor(+r.n);if(n!=null&&!(n>=0&&n<=999))throw Error('bad number');next[h]=r.keep?{...o,s:r.s}:{s:r.s,n,since:now}}
await blob.put(FILE,JSON.stringify(next),{...opt(),contentType:'application/json',addRandomSuffix:false,allowOverwrite:true});memo=null};
module.exports={DEFAULT,ROSE,current,check,owner,setup,save,work};
