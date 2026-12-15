import {cp,rm,readFile,readdir,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
await rm('dist',{recursive:true,force:true});
await cp('site','dist',{recursive:true});
const files=new Set((await readdir('dist',{recursive:true})).map(f=>f.replaceAll('\\','/')));
for(const f of files){
 const path='dist/'+f;
 if((await stat(path)).size>25*1024**2)throw Error('Pages size limit: '+f);
 if(!f.endsWith('.html'))continue;
 const html=await readFile(path,'utf8');
 for(const [,ref] of html.matchAll(/(?:^|\s)(?:src|href|poster)="([^"]+)"/gi)){
  if(/^(?:data:|mailto:|tel:|https?:|#|\/\/)/i.test(ref))continue;
  const key=decodeURIComponent(new URL(ref,'https://site.invalid/'+f).pathname.slice(1));
  if(!files.has(key)&&!files.has(key+'index.html'))throw Error(f+' -> '+key);
 }
}
console.log('Pages build validated.');
