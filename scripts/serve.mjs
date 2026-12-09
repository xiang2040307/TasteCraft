import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join,resolve } from 'node:path';
import { TasteCraft } from '../engine/service.mjs';
import { InputError } from '../engine/discovery.mjs';
const root=new URL('../',import.meta.url);
const routes=new Map([
  ['/workspace/',['workspace/index.html','text/html']],['/workspace/index.html',['workspace/index.html','text/html']],
  ['/workspace/style.css',['workspace/style.css','text/css']],['/workspace/app.mjs',['workspace/app.mjs','text/javascript']],
  ['/workspace/demos.mjs',['workspace/demos.mjs','text/javascript']],['/engine/core.mjs',['engine/core.mjs','text/javascript']],
  ['/README.md',['README.md','text/plain']],['/LICENSE-PENDING.md',['LICENSE-PENDING.md','text/plain']],
  ...['bruno.png','brittany.png','henry.jpg','trust.png'].map(n=>['/workspace/media/'+n,['workspace/media/'+n,n.endsWith('.jpg')?'image/jpeg':'image/png']])
]);
async function body(request){
  if(!request.headers['content-type']?.startsWith('application/json'))throw new InputError('Content-Type must be application/json',415);
  let size=0;const chunks=[];for await(const chunk of request){size+=chunk.length;if(size>12_100_000)throw new InputError('Request too large',413);chunks.push(chunk);}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new InputError('Invalid JSON');}
}
export function createPreviewServer({directory=fileURLToPath(new URL('../.tastecraft/',import.meta.url))}={}){
  const service=new TasteCraft(directory);
  return createServer(async(request,response)=>{
    const send=(status,content,type='application/json',extra={})=>{const bytes=Buffer.isBuffer(content)?content:Buffer.from(type==='application/json'?JSON.stringify(content):content);response.writeHead(status,{'Content-Type':type+(type.startsWith('image/')||type.startsWith('video/')?'':'; charset=utf-8'),'Content-Length':bytes.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',...extra});response.end(request.method==='HEAD'?undefined:bytes);};
    try{
      const host=request.headers.host||'';
      if(!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host))throw new InputError('Local host required',403);
      const url=new URL(request.url,'http://'+host);let path;try{path=decodeURIComponent(url.pathname);}catch{throw new InputError('Bad request');}
      const read=['GET','HEAD'].includes(request.method);
      if(!read){
        if(request.method!=='POST'||!path.startsWith('/api/')){response.writeHead(405,{Allow:'GET, HEAD, POST'}).end();return;}
        if(request.headers.origin&&request.headers.origin!=='http://'+host)throw new InputError('Cross-origin request denied',403);
        if(request.headers['sec-fetch-site']==='cross-site')throw new InputError('Cross-site request denied',403);
        const data=await body(request);
        if(path==='/api/action')return send(200,await service.action(data.revision,data.action));
        if(path==='/api/upload')return send(200,await service.upload(data.revision,data.file));
        if(path==='/api/prototype'){await service.prototype(data.revision);return send(200,{url:'/api/prototype',review:(await service.store.project()).prototype.review});}
        throw new InputError('Not found',404);
      }
      if(path==='/'||path==='/workspace'){response.writeHead(302,{Location:'/workspace/'}).end();return;}
      if(path==='/favicon.ico'){response.writeHead(204).end();return;}
      if(path==='/api/state'){
        const snap=await service.snapshot();if(snap.state.prototype){const {html,...metadata}=snap.state.prototype;snap.state.prototype=metadata;}return send(200,snap);
      }
      if(path==='/api/next')return send(200,await service.next({layer:url.searchParams.get('layer')||undefined,more:url.searchParams.get('more')==='true'}));
      if(path==='/api/tasks')return send(200,await service.tasks());
      if(path==='/api/catalog'){const snap=await service.snapshot();return send(200,snap.resources);}
      if(path==='/api/brief'){const snap=await service.snapshot();return send(200,snap.brief,'application/json',{'Content-Disposition':'attachment; filename="tastecraft-brief.json"'});}
      if(path==='/api/prototype'||path==='/api/export'){
        const s=await service.store.project();if(!s.prototype||s.prototype.revision!==s.revision)throw new InputError('请先生成当前创意板的原型。',404);
        return send(200,s.prototype.html,'text/html',path==='/api/export'?{'Content-Disposition':'attachment; filename="tastecraft-prototype.html"'}:{'Content-Security-Policy':"sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-src about:; img-src data:; connect-src 'none'"});
      }
      if(path==='/api/demo'){
        const id=url.searchParams.get('id');if(!['magic-particles','magic-orbiting-circles','magic-blur-fade'].includes(id))throw new InputError('演示尚未审核。',404);
        return send(200,await service.demo(id,Object.fromEntries(url.searchParams)),'text/html',{'Content-Security-Policy':"sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'"});
      }
      if(/^\/api\/media\/[a-f0-9-]{36}\.(png|jpg|webp|mp4|webm)$/.test(path)){
        const name=path.split('/').at(-1),ext=name.split('.').at(-1);return send(200,await readFile(join(directory,'uploads',name)),{png:'image/png',jpg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',webm:'video/webm'}[ext]);
      }
      const entry=routes.get(path);if(!entry)throw new InputError('Not found',404);
      return send(200,await readFile(new URL(entry[0],root)),entry[1],entry[1]==='text/html'?{'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; frame-src 'self'; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"}:{});
    }catch(error){send(error.status||(error.code==='ENOENT'?404:500),{error:error.status?error.message:error.code==='ENOENT'?'文件不存在':'服务发生错误，请检查本地日志。'});if(!error.status&&error.code!=='ENOENT')console.error(error);}
  });
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
  const i=process.argv.indexOf('--port'),port=Number(i>=0?process.argv[i+1]:process.env.PORT||4173);
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Choose a valid port');
  const si=process.argv.indexOf('--state-dir');
  const server=createPreviewServer(si>=0?{directory:resolve(process.argv[si+1])}:{});server.on('error',e=>{console.error(e.message);process.exitCode=1;});
  server.listen(port,'127.0.0.1',()=>console.log('TasteCraft V0.3: http://127.0.0.1:'+port+'/workspace/'));
}
