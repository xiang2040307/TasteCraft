import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TasteCraft } from '../engine/service.mjs';
const args=process.argv.slice(2),command=args.shift()||'status';
const i=args.indexOf('--state-dir'),directory=i>=0?resolve(args.splice(i,2)[1]):fileURLToPath(new URL('../.tastecraft/',import.meta.url));
const tc=new TasteCraft(directory);
const readJSON=async path=>JSON.parse(await readFile(resolve(path),'utf8'));
const log=value=>console.log(JSON.stringify(value,null,2));
try{
  if(command==='status')log(await tc.snapshot());
  else if(command==='next')log(await tc.next({layer:args[0],more:args.includes('--more')}));
  else if(command==='tasks')log(await tc.tasks());
  else if(command==='action'){const data=await readJSON(args[0]);log(await tc.action(data.revision,data.action));}
  else if(command==='publish')log(await tc.publish(await readJSON(args[0])));
  else if(command==='capabilities'){
    const input=await readJSON(args[0]);
    if(!input.provider||!Array.isArray(input.evidence)||!input.evidence.length)throw new Error('Record actual capability probe evidence.');
    const checked=Date.parse(input.checkedAt);if(!Number.isFinite(checked)||Math.abs(Date.now()-checked)>3600_000)throw new Error('Capability evidence must be from this session (within one hour).');
    log(await tc.store.write('host.json',{provider:input.provider,search:input.search===true,vision:input.vision===true,browser:input.browser===true,evidence:input.evidence,checkedAt:input.checkedAt,expiresAt:new Date(checked+3600_000).toISOString()}));
  }else if(command==='prototype'){const s=await tc.store.project();await tc.prototype(s.revision);log((await tc.store.project()).prototype.review);}
  else if(command==='export'){
    const s=await tc.store.project();if(!s.prototype||s.prototype.revision!==s.revision)throw new Error('Generate the current prototype first.');
    const destination=resolve(args[0]||'artifacts/local');await mkdir(destination,{recursive:true});
    await writeFile(join(destination,'prototype.html'),s.prototype.html);await writeFile(join(destination,'brief.json'),JSON.stringify(s.prototype.brief,null,2));await writeFile(join(destination,'review.json'),JSON.stringify(s.prototype.review,null,2));log({destination,revision:s.revision});
  }else if(command==='catalog')log((await tc.snapshot()).resources);
  else throw new Error('Commands: status, next [layer] [--more], tasks, action file.json, capabilities file.json, publish file.json, prototype, export [dir], catalog. Optional --state-dir.');
}catch(e){console.error(JSON.stringify({error:e.message,status:e.status||1}));process.exitCode=1;}
