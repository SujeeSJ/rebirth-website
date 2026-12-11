import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {createApi} from './store.js';

const root=resolve('dist');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
await stat(resolve(root,'index.html')).catch(()=>{throw new Error('Run npm run build before starting the application.');});
const api=createApi();
async function staticFile(req,res){
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
    const url=new URL(req.url,'http://localhost');
    const pathname=decodeURIComponent(url.pathname);
    const asset=pathname.startsWith('/assets/');
    const file=asset?resolve(root,'.'+pathname):resolve(root,'index.html');
    if(!file.startsWith(root+sep)){res.writeHead(404).end();return;}
    const info=await stat(file);
    if(!info.isFile()){res.writeHead(404).end();return;}
    res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream','Content-Length':info.size,'X-Content-Type-Options':'nosniff','Cache-Control':asset?'public, max-age=3600':'no-cache'});
    if(req.method==='HEAD'){res.end();return;}
    createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  }catch{res.writeHead(404).end();}
}
createServer((req,res)=>api(req,res,()=>staticFile(req,res))).listen(Number(process.env.PORT??3000),'0.0.0.0',()=>{
  console.log('Re Birth Creators listening on port '+(process.env.PORT??3000));
});
