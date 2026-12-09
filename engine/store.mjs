import { mkdir, readFile, writeFile, rename, open, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { createProject, applyAction, InputError } from './discovery.mjs';
export class ProjectStore {
  constructor(directory){this.directory=directory;}
  async read(name,fallback){try{return JSON.parse(await readFile(join(this.directory,name),'utf8'));}catch(e){if(e.code==='ENOENT')return typeof fallback==='function'?fallback():fallback;throw e;}}
  async write(name,value){
    await mkdir(this.directory,{recursive:true});
    const target=join(this.directory,name),tmp=target+'.'+crypto.randomUUID()+'.tmp';
    await writeFile(tmp,JSON.stringify(value,null,2),'utf8');await rename(tmp,target);
    return value;
  }
  async locked(operation){
    await mkdir(this.directory,{recursive:true});
    const path=join(this.directory,'project.lock');let handle;
    for(let attempt=0;attempt<80;attempt++){
      try{handle=await open(path,'wx');break;}catch(e){if(e.code!=='EEXIST')throw e;await new Promise(r=>setTimeout(r,25));}
    }
    if(!handle)throw new InputError('项目正被其他进程写入，请稍后重试；异常退出遗留锁需人工核对。',409);
    try{await handle.writeFile(JSON.stringify({pid:process.pid,at:new Date().toISOString()}));return await operation();}
    finally{await handle.close();await unlink(path);}
  }
  async project(){
    const existing=await this.read('project.json',null);if(existing)return existing;
    return this.locked(async()=>await this.read('project.json',null)||this.write('project.json',createProject()));
  }
  async mutate(expected,operation){
    return this.locked(async()=>{
      const current=await this.read('project.json',()=>createProject());
      if(expected!==undefined&&expected!==current.revision)throw new InputError('项目已更新，请刷新后再操作。',409);
      const next=await operation(current);
      return this.write('project.json',next);
    });
  }
  async action(expected,action,resources){return this.mutate(expected,s=>applyAction(s,action,resources));}
  async capabilities(){
    const value=await this.read('host.json',null);
    const active=value&&Date.parse(value.expiresAt)>Date.now();
    return {mode:active?'host-handoff':'local-only',search:Boolean(active&&value.search),vision:Boolean(active&&value.vision),
      browser:Boolean(active&&value.browser),provider:active?value.provider:null,expiresAt:active?value.expiresAt:null,
      automatic:false,reason:active?'由 Codex 读取待办并调用已确认工具；网页不会自动启动 AI。':'当前没有有效宿主连接记录；只使用本地已审核资源。'};
  }
}
