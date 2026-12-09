import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { resources as curated } from '../catalog/resources.mjs';
import { ProjectStore } from './store.mjs';
import { recommendResources, searchQueries, compileDirection, dimensions, layers, InputError } from './discovery.mjs';
import { renderPrototype, renderDemo, verifyPrototype } from './prototype.mjs';
export const publicURL=value=>{try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}};
export class TasteCraft {
  constructor(directory){this.store=new ProjectStore(directory);}
  resources(state){return [...curated,...(state.importedResources||[])];}
  async snapshot(){const state=await this.store.project(),resources=this.resources(state);return {state,resources,capabilities:await this.store.capabilities(),dimensions,layers,brief:compileDirection(state,resources),creativeRecommendations:recommendResources(state,resources,{layer:'features'})};}
  async action(revision,action){
    if(!Number.isInteger(revision))throw new InputError('缺少项目版本，请刷新。');
    if(!action||typeof action.type!=='string')throw new InputError('缺少操作类型。');
    if(action.type==='reference'){
      const r=action.reference;
      if(r?.type==='url'&&!publicURL(r.url))throw new InputError('请输入 http 或 https 网站地址。');
      if(r?.type!=='url')throw new InputError('文件请通过上传入口提交。');
      action={type:'reference',reference:{type:'url',url:r.url,name:String(r.name||r.url).slice(0,200)}};
    }
    return this.store.mutate(revision,async s=>{
      const {applyAction}=await import('./discovery.mjs');return applyAction(s,action,this.resources(s));
    });
  }
  async next(options={}){const s=await this.store.project();return {...recommendResources(s,this.resources(s),options),revision:s.revision};}
  async tasks(){const s=await this.store.project();return {projectId:s.id,revision:s.revision,capabilities:await this.store.capabilities(),tasks:s.tasks.filter(t=>t.status==='pending'),context:searchQueries(s,this.resources(s)),references:s.references,selections:s.selections};}
  async bundle(){try{return await readFile(new URL('../workspace/generated/demos.js',import.meta.url),'utf8');}catch{throw new InputError('动态组件尚未构建，请先运行 npm run build:demos。',503);}}
  async demo(id,params){return renderDemo(id,await this.bundle(),params);}
  async prototype(revision){
    const bundle=await this.bundle();let output;
    await this.store.mutate(revision,s=>{
      if(!Object.keys(s.selections).length)throw new InputError('请先选择至少一个参考方向或局部元素。');
      output=renderPrototype(s,this.resources(s),bundle);
      s.prototype={revision:s.revision,generatedAt:new Date().toISOString(),html:output.html,brief:output.brief,review:verifyPrototype(s,this.resources(s),output.html)};
      return s;
    });return output;
  }
  async upload(revision,file){
    const allowed={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'};
    if(!allowed[file.mime]||typeof file.data!=='string'||file.data.length>12_000_000)throw new InputError('支持 PNG、JPG、WebP、MP4、WebM，文件上限 8 MB。');
    const bytes=Buffer.from(file.data,'base64');
    if(!bytes.length||bytes.length>8_000_000)throw new InputError('文件为空或超过 8 MB。');
    const valid=file.mime==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):
      file.mime==='image/jpeg'?bytes[0]===255&&bytes[1]===216:
      file.mime==='image/webp'?bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP':
      file.mime==='video/mp4'?bytes.toString('ascii',4,8)==='ftyp':bytes.subarray(0,4).equals(Buffer.from([26,69,223,163]));
    if(!valid)throw new InputError('文件内容与类型不符。');
    const name=crypto.randomUUID()+'.'+allowed[file.mime];
    return this.store.mutate(revision,async s=>{
      await mkdir(join(this.store.directory,'uploads'),{recursive:true});await writeFile(join(this.store.directory,'uploads',name),bytes);
      const {applyAction}=await import('./discovery.mjs');
      return applyAction(s,{type:'reference',reference:{type:file.mime.startsWith('image/')?'image':'video',name:String(file.name||name).slice(0,200),url:'/api/media/'+name,file:join(this.store.directory,'uploads',name),mime:file.mime}},this.resources(s));
    });
  }
  async publish(envelope){
    if(!Number.isInteger(envelope.contextRevision)||typeof envelope.taskId!=='string')throw new InputError('导入必须包含任务 ID 与 contextRevision。');
    if(!envelope.evidence?.tool||!Array.isArray(envelope.evidence.sources)||!envelope.evidence.sources.length||envelope.evidence.sources.some(s=>!publicURL(s.url)))throw new InputError('必须提供实际工具、检索条件与真实来源证据。');
    if(!envelope.evidence.query||!Number.isFinite(Date.parse(envelope.evidence.checkedAt)))throw new InputError('缺少检索条件或核验时间。');
    return this.store.mutate(envelope.contextRevision,s=>{
      const task=s.tasks.find(t=>t.id===envelope.taskId&&t.status==='pending');if(!task)throw new InputError('任务不存在或已处理。',409);
      const incoming=envelope.resources||[];
      if(!Array.isArray(incoming)||incoming.length>30)throw new InputError('单次最多导入 30 条资源。');
      const existing=this.resources(s),ids=new Set(existing.map(r=>r.id)),urls=new Set(existing.map(r=>r.url));
      for(const r of incoming){
        if(!/^[a-z0-9][a-z0-9-]{2,80}$/.test(r.id)||ids.has(r.id)||urls.has(r.url))throw new InputError('资源 ID 或网址重复。');
        if(!['website','component'].includes(r.kind)||!r.name||!r.author||!r.summary||!publicURL(r.url)||!publicURL(r.source)||!Array.isArray(r.tags)||!r.family)throw new InputError('资源的名称、作者、具体网址、来源、类型或标签不完整。');
        if(!r.rights?.license||!['inspiration-only','reusable','restricted','unverified'].includes(r.rights.code)||!r.verification?.date)throw new InputError('资源缺少授权状态或核验日期。');
        if(r.rights.code==='reusable'&&!publicURL(r.rights.licenseUrl))throw new InputError('可复用代码必须提供许可证来源。');
        if(r.preview?.local||r.localDemo)throw new InputError('在线导入只能登记来源，不允许加入未经代码审核的本地演示或图片。');
        if(r.preview?.url&&(!publicURL(r.preview.url)||!r.preview.permission))throw new InputError('远程预览须为 http(s) 且提供展示许可依据。');
        r.localDemo=false;r.verification.status='host-reviewed';ids.add(r.id);urls.add(r.url);
      }
      const recommended=envelope.recommendedIds||incoming.map(r=>r.id);
      if(!Array.isArray(recommended)||recommended.some(id=>!ids.has(id)))throw new InputError('推荐项引用了不存在的真实资源。');
      s.importedResources=[...(s.importedResources||[]),...incoming];
      const targetLayer=envelope.layer||s.layer;
      if(!layers.some(l=>l.id===targetLayer))throw new InputError('未知推荐层级。');
      s.hostRecommendations=s.hostRecommendations.filter(r=>r.layer!==targetLayer);
      s.hostRecommendations.push({layer:targetLayer,contextRevision:s.revision+1,ids:recommended,evidence:envelope.evidence,reason:String(envelope.reason||'宿主实际检索后推荐')});
      for(const analysis of envelope.analyses||[]){
        const reference=s.references.find(r=>r.id===analysis.referenceId);
        if(!reference)throw new InputError('分析引用了不存在的上传参考。');
        for(const key of ['observed','inferred','verified'])if(!Array.isArray(analysis[key])||analysis[key].some(x=>typeof x!=='string'))throw new InputError('分析必须区分 observed、inferred、verified 字符串数组。');
        reference.analysis={observed:analysis.observed,inferred:analysis.inferred,verified:analysis.verified,evidence:envelope.evidence};reference.analysisStatus='host-reviewed';
      }
      task.status='completed';task.completedAt=new Date().toISOString();task.evidence=envelope.evidence;s.revision++;s.prototype=null;return s;
    });
  }
}
