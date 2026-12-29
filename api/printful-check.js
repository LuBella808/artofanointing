// A health check: can the site reach Printful, and does every saved design still offer the sizes we sell? It never creates an order and shows no private details.
const P=require('../data.json').products,F=require('../printful.json');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','public, s-maxage=300');const t=process.env.PRINTFUL_TOKEN;if(!t)return res.json({ok:false,why:'no token'});
const get=async p=>{const r=await fetch('https://api.printful.com/'+p,{headers:{Authorization:'Bearer '+t,'X-PF-Store-Id':F.store}});return{s:r.status,j:await r.json().catch(()=>({}))}};
const o=await get('orders?limit=1'),out=[];for(const p of P.filter(x=>x.printful)){const r=await get('product-templates/'+F.designs[p.h]),have=r.j.result?.available_variant_ids||[];const no=p.v.filter(v=>!have.includes(+v.sku.split('_').pop())).map(v=>v.t);out.push({page:p.h,found:r.s,missing:no})}
res.json({ok:o.s===200&&out.every(x=>x.found===200&&!x.missing.length),orders:o.s,designs:out})};
