// Hands out a short-lived private link to one recording.
const{issueSignedToken,presignUrl}=require('@vercel/blob'),{auth,COUNT,file}=require('../audio-store.js');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','private, no-store');
// Closed on the live site until buyer links exist. Test sites sit behind Vercel's own login.
if(process.env.VERCEL_ENV==='production')return res.status(403).send('Not available');
const show=String(req.query.s||''),n=+req.query.n;if(!Object.hasOwn(COUNT,show)||!Number.isInteger(n)||n<1||n>COUNT[show])return res.status(404).send('Not found');
try{const a=auth();if(!a)throw Error('storage not connected');const pathname=file(show,n),validUntil=Date.now()+4*36e5;
const t=await issueSignedToken({...a,pathname,operations:['get'],validUntil});const{presignedUrl}=await presignUrl(t,{operation:'get',access:'private',pathname,validUntil});
res.setHeader('Location',presignedUrl);res.status(302).end()}catch(e){console.error('audio',show,n,e.message);res.status(503).send('Try again in a moment')}};
