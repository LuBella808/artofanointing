// Customer reviews. Each one waits in reviews/in/<id>.json until Lucinda approves it on her private page.
// reviews/public.json holds only the approved ones, and it is the only part shoppers can ever see.
const blob=require('@vercel/blob'),crypto=require('crypto'),{opt}=require('./buyers.js'),P=require('./data.json').products;
const PUB='reviews/public.json',IN='reviews/in/',PIC='reviews/pic/',MAX=300,ID=/^[a-f0-9]{16}$/;
const body=async p=>{const r=await blob.get(p,{...opt(),useCache:false});return r?.stream?Buffer.from(await new Response(r.stream).arrayBuffer()):null};
const json=async p=>{const b=await body(p);return b?JSON.parse(b.toString()):null};
const put=(p,b,type,over)=>blob.put(p,b,{...opt(),contentType:type,addRandomSuffix:false,allowOverwrite:over});
const list=async()=>(await blob.list({...opt(),prefix:IN,limit:1000})).blobs;
const shown=async()=>await json(PUB)||[];
const clean=(s,n)=>String(s??'').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').replace(/\n{3,}/g,'\n\n').trim().slice(0,n);
class Bad extends Error{}
const add=async(b,owner)=>{b=b&&typeof b==='object'?b:{};const p=P.find(x=>x.h===b.h);if(!p)throw new Bad('Please choose what you’re writing about.');
const n=clean(b.n,40).replace(/\n/g,' '),w=clean(b.w,1500),s=b.s==null||b.s===''?null:+b.s,m=clean(b.m,120);
if(!n)throw new Bad('Please add your first name.');if(!owner&&!(Number.isInteger(s)&&s>=1&&s<=5))throw new Bad('Please choose your stars.');if(s!=null&&!(Number.isInteger(s)&&s>=1&&s<=5))throw new Bad('Please choose 1 to 5 stars.');
if(w.length<10)throw new Bad('Please write a sentence or two.');if(b.ok!==true)throw new Bad(owner?'Please confirm she said yes.':'Please check the box so I can share your words.');
let pic=null;if(b.pic){pic=Buffer.from(String(b.pic).replace(/^data:image\/jpeg;base64,/,''),'base64');if(pic.length>2e6||pic[0]!==0xff||pic[1]!==0xd8||pic[2]!==0xff)throw new Bad('That photo didn’t work. Please try another one, or send your words without it.')}
if(!owner&&(await list()).length>=MAX)throw new Bad('Please email your words to anointedrituals@gmail.com instead.');
const id=crypto.randomBytes(8).toString('hex');if(pic)await put(PIC+id+'.jpg',pic,'image/jpeg',false);
await put(IN+id+'.json',JSON.stringify({id,h:p.h,n,s,w,m,quote:b.quote===true||!!owner,pic:!!pic,by:owner?'lucinda':'form',at:new Date().toISOString()}),'application/json',false);return id};
const all=async()=>{const pub=new Map((await shown()).map(r=>[r.id,r])),rows=(await Promise.all((await list()).map(b=>json(b.pathname).catch(()=>null)))).filter(Boolean);return rows.map(r=>({...r,t:P.find(p=>p.h===r.h)?.t||r.h,on:pub.has(r.id),fav:!!pub.get(r.id)?.fav})).sort((a,b)=>a.on-b.on||(b.at>a.at?1:-1))};
const act=async(id,what)=>{if(!ID.test(id||''))throw new Bad('Not found');let pub=await shown();const r=await json(IN+id+'.json');if(!r)throw new Bad('Not found');const x=pub.find(y=>y.id===id);
if(what==='show'){if(!x)pub.unshift({id,h:r.h,n:r.n,s:r.s,w:r.w,pic:r.pic,fav:false})}else if(what==='hide'||what==='delete')pub=pub.filter(y=>y.id!==id);else if(what==='fav'||what==='unfav'){if(!x)throw new Bad('Approve it first');x.fav=what==='fav'}else throw new Bad('Not found');
await put(PUB,JSON.stringify(pub),'application/json',true);if(what==='delete')await blob.del([IN+id+'.json',...(r.pic?[PIC+id+'.jpg']:[])],opt())};
const photo=async(id,owner)=>{if(!ID.test(id||''))return null;if(!owner&&!(await shown()).some(r=>r.id===id&&r.pic))return null;return body(PIC+id+'.jpg')};
module.exports={add,all,act,photo,shown,Bad};
