// Starts Stripe checkout for the cart. Prices come from data.json here, never from the browser.
const{stripe,soldNow}=require('../stripe.js'),P=require('../data.json').products,SHIP=require('../shipping.json'),crypto=require('crypto');
const pic=(u,base)=>base+'/img/'+crypto.createHash('sha1').update(u+'|700').digest('hex').slice(0,14)+(/\.png/i.test(u)?'.png':'.jpg');
// Which Shopify shipping group an item belonged to. Paintings, the Art Club and the 40x30 rose canvas ship free.
const group=(p,v)=>!p.printful?'free':p.kind==='gift'?(/15 oz/.test(v.t)?'mug15':'mug11'):/canvas/i.test(p.t)?(/36/.test(v.t)?'canvasLarge':'canvas'):'poster';
// Lucinda Rae Art look for the Stripe page. It only affects this shop, never the main Stripe account settings.
const LOGO='https://cdn.shopify.com/s/files/1/0868/1203/3309/files/lucinda-rae-logo2.png';
const look=base=>({'branding_settings[display_name]':'Lucinda Rae Art','branding_settings[logo][type]':'url','branding_settings[logo][url]':base+'/img/'+crypto.createHash('sha1').update(LOGO+'|600').digest('hex').slice(0,14)+'.png','branding_settings[background_color]':'#f6f3f0','branding_settings[button_color]':'#024c4d','branding_settings[font_family]':'lora','branding_settings[border_style]':'rounded'});
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.redirect(303,'/');
let from='/';try{const u=new URL(req.headers.referer||'');if(u.host===(req.headers['x-forwarded-host']||req.headers.host)&&!u.pathname.startsWith('/api'))from=u.pathname}catch{}
const back=w=>res.redirect(303,from+'?checkout='+w);
try{let bag=[];try{bag=JSON.parse(req.body?.bag||'[]')}catch{}
const want=new Map();if(Array.isArray(bag))for(const r of bag.slice(0,30)){if(!Array.isArray(r))continue;const p=P.find(x=>x.h===r[0]),v=p&&p.v.find(x=>x.t===r[1]),q=Math.floor(+r[2]);if(!v||!(q>0))continue;const id=p.h+'|'+v.t,one=p.kind==='original'||p.kind==='club';want.set(id,{p,v,q:one?1:Math.min(10,(want.get(id)?.q||0)+q)})}
let items=[...want.values()];if(!items.length)return back('empty');
// The Art Club renews monthly, so Stripe needs it in a checkout of its own.
const club=items.some(x=>x.p.kind==='club');if(club&&items.length>1)return back('club');
const originals=items.filter(x=>x.p.kind==='original');
if(originals.some(x=>!(x.v.q>0)))return back('sold');
if(originals.length){const s=await soldNow();if(originals.some(x=>s.has(x.p.h)))return back('sold')}
const kinds=[...new Set(items.map(x=>x.p.kind))];const groups=[...new Set(items.map(x=>group(x.p,x.v)))];if(groups.some(g=>typeof SHIP[g]!=='number'))throw Error('shipping not set for '+groups.join(', '));
const base='https://'+(req.headers['x-forwarded-host']||req.headers.host);
const b={mode:club?'subscription':'payment','shipping_address_collection[allowed_countries][0]':'US',success_url:base+'/thanks?k='+kinds.join('-'),cancel_url:base+from+'?checkout=back'};
items.forEach(({p,v,q},i)=>{const k=`line_items[${i}]`;b[k+'[quantity]']=String(q);b[k+'[price_data][currency]']='usd';b[k+'[price_data][unit_amount]']=String(Math.round(v.p*100));if(club)b[k+'[price_data][recurring][interval]']='month';b[k+'[price_data][product_data][name]']=p.t+(v.t?' ('+v.t+')':'');b[k+'[price_data][product_data][images][0]']=pic(p.img[0].u,base);b[k+'[price_data][product_data][metadata][handle]']=p.h;if(p.printful)b[k+'[price_data][product_data][metadata][printful_sku]']=v.sku});
if(club){b['subscription_data[metadata][show]']='art-club';b['custom_text[submit][message]']='Renews at $15 each month until you cancel.'}
else{const cost=groups.reduce((a,g)=>a+SHIP[g],0);b.customer_creation='always';b['shipping_options[0][shipping_rate_data][type]']='fixed_amount';b['shipping_options[0][shipping_rate_data][display_name]']=cost?'US shipping':'US shipping included';b['shipping_options[0][shipping_rate_data][fixed_amount][amount]']=String(Math.round(cost*100));b['shipping_options[0][shipping_rate_data][fixed_amount][currency]']='usd';
// The code box shows only when the cart holds nothing but prints, so a print gift can never come off a painting.
if(items.every(x=>x.p.kind==='print'))b.allow_promotion_codes='true';
b['payment_intent_data[metadata][show]']='art';b['payment_intent_data[description]']='Thank you for collecting from Lucinda Rae Art! Questions? lucinda@hellolucinda.com';
if(originals.length){b['payment_intent_data[metadata][originals]']=originals.map(x=>x.p.h).join(',');b.expires_at=String(Math.floor(Date.now()/1e3)+1860)}}
b['metadata[show]']=club?'art-club':'art';items.map(x=>x.p.h+'|'+x.v.t+'|'+x.q).forEach((x,i)=>{if(i<30)b['metadata[item_'+(i+1)+']']=x.slice(0,490)});
let s;try{s=await stripe('checkout/sessions',{...b,...look(base)})}catch(e){console.error('checkout look',e.message);s=await stripe('checkout/sessions',b)}res.redirect(303,s.url)}catch(e){console.error('checkout',e.message);back('wait')}};
