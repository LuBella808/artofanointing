// Starts Stripe checkout for the whole bag. Prices and stock come from data.json here, never from the browser.
const{stripe}=require('../buyers.js'),P=require('../data.json').products;
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.redirect(303,'/collections/all');
let from='/collections/all';try{const u=new URL(req.headers.referer||'');if(u.host===(req.headers['x-forwarded-host']||req.headers.host)&&!u.pathname.startsWith('/api'))from=u.pathname}catch{}
try{let bag=[];try{bag=JSON.parse(req.body?.bag||'[]')}catch{}
const want=new Map();if(Array.isArray(bag))for(const r of bag.slice(0,30)){const p=Array.isArray(r)&&P.find(x=>x.h===r[0]),q=Math.floor(+r?.[1]);const v=p?.vars&&p.vars.find(x=>x.sku===r[2]);if(p&&q>0&&(!p.vars||v)){const id=p.h+(v?'~'+v.sku:'');want.set(id,{p,v,q:(want.get(id)?.q||0)+q})}}
if(!want.size)return res.redirect(303,from);
const base='https://'+(req.headers['x-forwarded-host']||req.headers.host),b={mode:'payment',allow_promotion_codes:'true',customer_creation:'always'};let i=0,goods=false,course=false;const list=[];
for(let{p,v,q}of want.values()){if(p.kind==='goods'){goods=true;if(q>p.q)return res.redirect(303,from+'?checkout=stock-'+p.h)}else if(p.kind==='tee'){goods=true;q=Math.min(q,10)}else q=1;if(p.kind==='course')course=true;
const k='line_items['+i+++']';b[k+'[quantity]']=String(q);b[k+'[price_data][currency]']='usd';b[k+'[price_data][unit_amount]']=String(Math.round((v?v.p:p.p)*100));b[k+'[price_data][product_data][name]']=p.kind==='course'?'The Anointed Self-Care Method':p.t+(v&&(v.c||v.s)?' ('+[v.c,v.s].filter(Boolean).join(', ')+')':'');b[k+'[price_data][product_data][metadata][handle]']=p.h;if(v)b[k+'[price_data][product_data][metadata][printful_sku]']=v.sku;list.push(p.h+(v?'~'+v.sku:'')+':'+q)}
if(goods){b['shipping_address_collection[allowed_countries][0]']='US';b['shipping_options[0][shipping_rate_data][type]']='fixed_amount';b['shipping_options[0][shipping_rate_data][display_name]']='Shipping included';b['shipping_options[0][shipping_rate_data][fixed_amount][amount]']='0';b['shipping_options[0][shipping_rate_data][fixed_amount][currency]']='usd'}
const show=course?'course':'shop';b['metadata[show]']=show;b['payment_intent_data[metadata][show]']=show;const items=list.join(',');for(let n=0;n*490<items.length;n++)b['metadata[items_'+(n+1)+']']=items.slice(n*490,n*490+490);
b.success_url=base+(course?'/api/welcome?session_id={CHECKOUT_SESSION_ID}':'/thanks');b.cancel_url=base+from+'?checkout=back';
res.redirect(303,(await stripe('checkout/sessions',b)).url)}catch(e){console.error('checkout',e.message);res.redirect(303,from+'?checkout=wait')}};
