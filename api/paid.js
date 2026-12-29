// Stripe calls this after someone pays. We never trust the message itself: we ask Stripe for the order, then send any prints or mugs to Printful.
// If anything fails we answer 500, and Stripe tries again for up to three days. The same order can never be made twice.
const{stripe}=require('../stripe.js'),P=require('../data.json').products,F=require('../printful.json'),crypto=require('crypto');
const pf=async(path,body)=>{const t=process.env.PRINTFUL_TOKEN;if(!t)throw Error('Printful token missing');const r=await fetch('https://api.printful.com/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+t,'X-PF-Store-Id':F.store,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({}));if(r.status===404&&!body)return null;if(!r.ok)throw Error('Printful '+r.status+': '+(j.error?.message||j.result||''));return j.result};
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.status(405).end();
const id=String(req.body?.data?.object?.id||'');if(req.body?.type!=='checkout.session.completed'||!/^cs_(test|live)_\w{10,250}$/.test(id))return res.json({skipped:true});
let s;try{s=await stripe('checkout/sessions/'+id)}catch(e){console.error('paid',e.message);return res.status(/No such/i.test(e.message)?400:500).json({ok:false})}
try{if(s.metadata?.show!=='art'||s.status!=='complete'||s.payment_status==='unpaid')return res.json({skipped:true});
const items=[];for(let n=1;s.metadata['item_'+n];n++){const[h,t,q]=s.metadata['item_'+n].split('|'),p=P.find(x=>x.h===h),v=p?.v.find(x=>x.t===t);if(!p?.printful)continue;const d=F.designs[h],vid=+String(v?.sku||'').split('_').pop();if(!d||!vid)throw Error('no Printful design for '+h+' '+t);items.push({variant_id:vid,product_template_id:d,quantity:+q,retail_price:v.p.toFixed(2),name:p.t+(v.t?' ('+v.t+')':'')})}
if(!items.length)return res.json({ok:true,printful:0});
const ext='art'+crypto.createHash('sha1').update(id).digest('hex').slice(0,27);if(await pf('orders/@'+ext))return res.json({ok:true,already:true});
const d=s.collected_information?.shipping_details||s.shipping_details,a=d?.address;if(!a)throw Error('no address on order');
await pf('orders'+(F.autoSend?'?confirm=true':''),{external_id:ext,recipient:{name:d.name,address1:a.line1,address2:a.line2||'',city:a.city,state_code:a.state,country_code:a.country,zip:a.postal_code,email:s.customer_details?.email||'',phone:s.customer_details?.phone||''},items});
console.log('sent to Printful',items.length,'item(s)');res.json({ok:true,printful:items.length})}catch(e){console.error('paid',e.message);res.status(500).json({ok:false})}};
