// Temporary, test site only: copies the four Rose audios from the old shop into private storage. Removed once they are in.
const blob=require('@vercel/blob'),{opt}=require('../buyers.js'),SIZE={devotion:21297429,intuition:25930153,grace:29716907,restoration:29271091};
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');if(process.env.VERCEL_ENV!=='preview')return res.status(404).end();
const{r,a,b}=req.query;try{if(/^[\w-]{32}$/.test(req.query.off||'')){await blob.put('access/'+req.query.off+'.json',JSON.stringify({show:'rose',rose:[],note:'rehearsal',off:true}),{...opt(),contentType:'application/json',addRandomSuffix:false,allowOverwrite:true});return res.json({off:true})}
if(!r){const l=await blob.list({...opt(),prefix:'rose/'});return res.json(l.blobs.map(x=>[x.pathname,x.size,x.size===SIZE[x.pathname.slice(5,-4)]]))}
if(!Object.hasOwn(SIZE,r)||!/^[0-9a-f]{16}$/.test(a)||!/^[0-9a-f]{16}$/.test(b))return res.status(400).json({error:'bad request'});
const x=await fetch('https://www.anointedrituals.com/a/downloads/-/'+a+'/'+b+'/download'),type=x.headers.get('content-type'),d=Buffer.from(await x.arrayBuffer());
if(!x.ok||d.length!==SIZE[r])return res.status(422).json({status:x.status,type,size:d.length,want:SIZE[r],page:/html/.test(type)?d.toString('utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,300):''});
const o=await blob.put('rose/'+r+'.mp3',d,{...opt(),contentType:'audio/mpeg',addRandomSuffix:false,allowOverwrite:true,multipart:true});res.json({saved:o.pathname,size:d.length})}catch(e){res.status(500).json({error:e.message})}};
