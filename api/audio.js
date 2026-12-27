// Hands out a short-lived private link to one recording. The course needs a buyer's key.
const{issueSignedToken,presignUrl}=require('@vercel/blob'),{auth,COUNT,file}=require('../audio-store.js'),{allowed}=require('../buyers.js');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','private, no-store');
const m=String(req.query.f||'').match(/^([a-z]+)-(\d+)\.mp3$/),show=m?m[1]:String(req.query.s||''),n=+(m?m[2]:req.query.n);if(!Object.hasOwn(COUNT,show)||!Number.isInteger(n)||n<1||n>COUNT[show])return res.status(404).send('Not found');
try{if(show==='course'&&!await allowed(String(req.query.k||'')))return res.status(403).send('This recording is for course members.');
const a=auth();if(!a)throw Error('storage not connected');const pathname=file(show,n),validUntil=Date.now()+4*36e5,operation=req.method==='HEAD'?'head':'get';
const t=await issueSignedToken({...a,pathname,operations:[operation],validUntil});const{presignedUrl}=await presignUrl(t,{operation,access:'private',pathname,validUntil});
res.setHeader('Location',presignedUrl);res.status(302).end()}catch(e){console.error('audio',show,n,e.message);res.status(503).send('Try again in a moment')}};
