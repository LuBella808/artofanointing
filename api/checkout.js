// Starts the Stripe checkout for the course. The price is set here, never by the browser.
const{stripe}=require('../buyers.js');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.redirect(303,'/pages/course#join');
try{const base='https://'+(req.headers['x-forwarded-host']||req.headers.host);
const s=await stripe('checkout/sessions',{mode:'payment','line_items[0][quantity]':'1','line_items[0][price_data][currency]':'usd','line_items[0][price_data][unit_amount]':'9900','line_items[0][price_data][product_data][name]':'The Anointed Self-Care Method','line_items[0][price_data][product_data][description]':'Private audio course: 5 modules, 22 sessions, lifetime access','metadata[show]':'course','payment_intent_data[metadata][show]':'course','payment_intent_data[description]':'The Anointed Self-Care Method',allow_promotion_codes:'true',customer_creation:'always',success_url:base+'/api/welcome?session_id={CHECKOUT_SESSION_ID}',cancel_url:base+'/pages/course#join'});
res.redirect(303,s.url)}catch(e){console.error('checkout',e.message);res.redirect(303,'/pages/course?checkout=wait#join')}};
