// Shoppers read approved reviews and send new ones. Lucinda's private key opens the rest.
const R=require('../reviews.js'),{owner}=require('../stock.js');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','private, no-store');const k=String(req.headers['x-stock-key']||'');
try{const mine=!!k&&await owner(k);if(k&&!mine)return res.status(403).json({error:'This private link is not active.'});
if(req.method==='GET'){if(req.query.pic){const b=await R.photo(String(req.query.pic),mine);if(!b)return res.status(404).end();if(!mine)res.setHeader('Cache-Control','public, max-age=300, s-maxage=300');res.setHeader('Content-Type','image/jpeg');res.setHeader('X-Content-Type-Options','nosniff');return res.send(b)}
if(mine)return res.json(await R.all());res.setHeader('Cache-Control','public, max-age=0, s-maxage=60');return res.json(await R.shown())}
if(req.method!=='POST')return res.status(405).end();
const b=req.body||{};if(mine&&b.act){await R.act(String(b.id||''),b.act);return res.json(await R.all())}
if(b.site)return res.json({ok:true});await R.add(b,mine);return res.json(mine?await R.all():{ok:true})}catch(e){if(e instanceof R.Bad)return res.status(400).json({error:e.message});console.error('reviews',e.message);res.status(503).json({error:'Something went wrong. Please try again in a moment.'})}};
