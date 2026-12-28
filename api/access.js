const{opens}=require('../buyers.js');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','private, no-store');try{const o=await opens(String(req.query.k||''));res.status(200).json({ok:!!o?.course,rose:o?.rose||[]})}catch(e){console.error('access',e.message);res.status(503).json({ok:null})}};
