const{allowed}=require('../buyers.js');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','private, no-store');try{res.status(200).json({ok:await allowed(String(req.query.k||''))})}catch(e){console.error('access',e.message);res.status(503).json({ok:null})}};
