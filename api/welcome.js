// Stripe sends the buyer here after she pays. We confirm it with Stripe, then open her private page.
const{grant,claim}=require('../buyers.js');
const to=k=>'/listen/'+(k.course?'anointed-self-care-method':'anointed-rose');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');const id=String(req.query.session_id||'');
try{if(req.query.t){const k=await claim(String(req.query.t));return res.redirect(303,k?to(k)+'?k='+k.key:'/pages/contact')}
const k=await grant(id);if(k)return res.redirect(303,to(k)+'?new=1'+(req.query.ship?'&ship=1':'')+'&k='+k.key);res.redirect(303,'/pages/course#join')}catch(e){console.error('welcome',e.message);if(/No such/i.test(e.message))return res.redirect(303,'/pages/course#join');res.status(503).setHeader('Content-Type','text/html; charset=utf-8');res.send('<!DOCTYPE html><meta name="viewport" content="width=device-width"><title>One moment</title><body style="font:18px/1.6 Georgia,serif;max-width:34em;margin:15vh auto;padding:0 20px"><h1>One moment</h1><p>Your private page is still opening. Please refresh this page in a few seconds. You will not be charged again.</p>')}};
