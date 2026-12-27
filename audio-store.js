// Private audio storage. Works whichever way Vercel names the storage settings.
const env=(end,re)=>process.env[end]||process.env[Object.keys(process.env).find(k=>re.test(k))];
exports.auth=()=>{const token=env('BLOB_READ_WRITE_TOKEN',/_READ_WRITE_TOKEN$/),storeId=env('BLOB_STORE_ID',/BLOB_STORE_ID$|_STORE_ID$/);return token?{token}:storeId?{storeId}:null};
exports.SHOWS=['course','anointed'];
exports.COUNT={course:22,anointed:7};
exports.file=(show,n)=>show+'/'+String(n).padStart(2,'0')+'.mp3';
