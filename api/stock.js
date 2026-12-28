// Shoppers get what is available. The private stock page (with its key) can also read counts and save changes.
const S=require('../stock.js');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','private, no-store');try{
if(req.query.setup){const k=await S.setup();return res.status(k?200:404).json(k?{key:k}:{})}
const k=String(req.headers['x-stock-key']||'');
if(k){if(!await S.owner(k))return res.status(403).json({error:'This private link is not active.'});if(req.method==='POST'){try{await S.save(req.body)}catch(e){return res.status(400).json({error:e.message})}}return res.json(await S.current(true))}
if(req.method!=='GET')return res.status(405).end();
res.setHeader('Cache-Control','public, max-age=0, s-maxage=60');const now=await S.current();res.json(Object.fromEntries(Object.entries(now).map(([h,x])=>[h,{s:x.s,...(S.ROSE(h)&&x.left!=null&&x.left<=3?{left:x.left}:{})}])))}catch(e){console.error('stock',e.message);res.status(503).json({error:'Try again in a moment'})}};
