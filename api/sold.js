// Tells the pages which paintings have just sold, so they change to "Sold" by themselves.
const{soldNow}=require('../stripe.js');
module.exports=async(req,res)=>{try{const s=[...await soldNow()];res.setHeader('Cache-Control','public, s-maxage=60');res.json({sold:s})}catch(e){console.error('sold',e.message);res.setHeader('Cache-Control','no-store');res.json({sold:[]})}};
