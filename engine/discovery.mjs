import { interpret, compose } from './core.mjs';

export const dimensions = {
  overall:'整体方向', color:'配色', font:'字体', layout:'布局', hero:'首屏',
  background:'背景', motion:'动效', navigation:'导航', material:'材质', interaction:'交互'
};
export const layers = [
  {id:'direction',name:'完整网站与艺术方向',kind:'website'},
  {id:'layout',name:'布局与内容组织',kind:'website'},
  {id:'hero',name:'首屏与视觉焦点',kind:'website'},
  {id:'details',name:'配色、字体与材质',kind:'website'},
  {id:'background',name:'背景与动态效果',kind:'component'},
  {id:'interaction',name:'转场、滚动与鼠标交互',kind:'component'},
  {id:'features',name:'创意功能',kind:'feature'},
  {id:'extras',name:'音效与隐藏彩蛋',kind:'feature'}
];
export class InputError extends Error { constructor(message, status=400){super(message);this.status=status;} }
const copy = value => structuredClone(value);
export function createProject(request='我想做一个高级、有艺术氛围、有趣的个人网站，但是我不知道自己想要什么。') {
  return {schemaVersion:'0.3',id:crypto.randomUUID(),revision:0,request,createdAt:new Date().toISOString(),
    selections:{},components:[],features:[],favorites:[],rejected:[],feedback:[],rounds:[],
    layer:'direction',history:[],references:[],tasks:[],hostRecommendations:[],prototype:null};
}
function record(state,action) {
  const previous=copy(state); delete previous.history; previous.prototype=null;
  state.history=[...(state.history||[]),previous].slice(-50);
  state.feedback.push({...action,at:new Date().toISOString(),context:{request:state.request,layer:state.layer}});
}
function resourceById(resources,id) {
  const r=resources.find(row=>row.id===id);
  if(!r)throw new InputError('找不到该资源，请刷新候选。');
  return r;
}
export function applyAction(previous,action,resources) {
  if(!action||typeof action.type!=='string')throw new InputError('缺少操作类型。');
  const s=copy(previous);
  if(action.type==='undo'){
    const old=s.history.pop();
    if(!old)return s;
    const completed=s.tasks.filter(t=>t.status==='completed');
    const restoredTasks=[...(old.tasks||[]).filter(t=>!completed.some(c=>c.id===t.id)),...completed];
    return {...old,importedResources:s.importedResources||[],tasks:restoredTasks,
      hostRecommendations:[],history:s.history,revision:s.revision+1,prototype:null};
  }
  record(s,action);
  if(action.type==='request'){
    if(typeof action.request!=='string'||!action.request.trim()||action.request.length>2000)throw new InputError('请填写不超过 2000 字的需求。');
    s.request=action.request.trim(); s.rounds=[]; s.layer='direction';
  } else if(action.type==='select'){
    const r=resourceById(resources,action.resourceId);
    const d=action.dimension||'overall';
    if(!dimensions[d]||r.kind!=='website')throw new InputError('请选择网站的设计维度。');
    if(s.selections[d]?.locked)throw new InputError('这一项已锁定，请先解锁再替换。',409);
    s.selections[d]={resourceId:r.id,dimension:d,locked:false,note:String(action.note||'').slice(0,1000),at:new Date().toISOString()};
    s.rejected=s.rejected.filter(id=>id!==r.id);
  } else if(action.type==='lock'){
    if(!s.selections[action.dimension])throw new InputError('请先选择这个维度。');
    s.selections[action.dimension].locked=Boolean(action.locked);
  } else if(action.type==='remove'){
    if(s.selections[action.dimension]?.locked)throw new InputError('请先解锁再移除。',409);
    delete s.selections[action.dimension];
  } else if(action.type==='favorite'){
    const r=resourceById(resources,action.resourceId);
    s.favorites=s.favorites.includes(r.id)?s.favorites.filter(id=>id!==r.id):[...s.favorites,r.id];
  } else if(action.type==='reject'){
    const r=resourceById(resources,action.resourceId);
    if(Object.values(s.selections).some(x=>x.resourceId===r.id&&x.locked))throw new InputError('该参考含有已锁定内容，请先解锁。',409);
    s.rejected=[...new Set([...s.rejected,r.id])];
    for(const [d,v] of Object.entries(s.selections))if(v.resourceId===r.id)delete s.selections[d];
  } else if(action.type==='component'){
    const r=resourceById(resources,action.resourceId);
    if(r.kind!=='component'||r.rights.code!=='reusable')throw new InputError('此资源尚未通过源码复用审核。');
    s.components=s.components.includes(r.id)?s.components.filter(id=>id!==r.id):[...s.components,r.id];
  } else if(action.type==='feature'){
    const r=resourceById(resources,action.resourceId);
    if(r.kind!=='feature')throw new InputError('无效的创意功能。');
    s.features=s.features.includes(r.id)?s.features.filter(id=>id!==r.id):[...s.features,r.id];
  } else if(action.type==='round'||action.type==='skip'){
    if(!layers.some(x=>x.id===action.layer))throw new InputError('未知探索层级。');
    s.layer=action.layer;
    if(action.ids!==undefined&&!Array.isArray(action.ids))throw new InputError('候选 ID 必须是数组。');
    s.rounds.push({layer:action.layer,ids:(action.ids||[]).filter(id=>resources.some(r=>r.id===id)),skipped:action.type==='skip',at:new Date().toISOString()});
  } else if(action.type==='reference'){
    if(!action.reference||!['url','image','video'].includes(action.reference.type))throw new InputError('无效的参考作品。');
    s.references.push({...action.reference,id:crypto.randomUUID(),analysisStatus:'pending-host',at:new Date().toISOString()});
    enqueueSearch(s,'analyze-reference');
  } else if(action.type==='search'){
    enqueueSearch(s,'discover');
  } else throw new InputError('不支持的操作。');
  if(['request','select','reject','remove','lock','feature','component'].includes(action.type))s.hostRecommendations=[];
  s.revision++;s.prototype=null;
  return s;
}
export function searchQueries(s,resources=[],layer=s.layer){
  const selected=Object.values(s.selections).map(x=>resources.find(r=>r.id===x.resourceId)?.name).filter(Boolean);
  const partial=Object.entries(s.selections).filter(([d])=>d!=='overall').map(([d,v])=>dimensions[d]+':'+(resources.find(r=>r.id===v.resourceId)?.name||v.resourceId));
  const recent=s.feedback.filter(x=>x.note).slice(-3).map(x=>x.note);
  const kind=layers.find(x=>x.id===layer)?.kind||'website';
  const goal=[s.request,...recent,...partial].join(' ');
  return {
    goal, layer, selected, excluded:s.rejected,
    queries:kind==='website'?
      [goal+' creative portfolio real website',goal+' site:awwwards.com/sites',goal+' site:siteinspire.com/websites']:
      [goal+' '+(kind==='component'?'interactive component source license':'creative interaction website case study'),goal+' site:github.com'],
    preserve:Object.entries(s.selections).filter(([,v])=>v.locked).map(([d,v])=>({dimension:d,resourceId:v.resourceId}))
  };
}
function enqueueSearch(s,type){
  if(!s.tasks.some(t=>t.status==='pending'&&t.type===type)){
    s.tasks.push({id:crypto.randomUUID(),type,status:'pending',requestedAt:new Date().toISOString(),contextRevision:s.revision+1});
  }
}
const synonyms=[
  ['个人','personal','portfolio'],['艺术','art','editorial','gallery'],['有趣','playful','game','interactive'],
  ['高级','refined','minimal','editorial'],['星空','space','cosmic','particles'],['温暖','warm','cozy'],
  ['安静','quiet','minimal'],['动画','motion','animation'],['音乐','audio','sound']
];
function words(query){
  const values=new Set(query.toLowerCase().split(/[\s,，。;；]+/).filter(Boolean));
  for(const group of synonyms)if(group.some(w=>query.toLowerCase().includes(w)))group.forEach(w=>values.add(w));
  return [...values];
}
export function recommendResources(s,resources,{layer=s.layer,more=false,count=4}={}){
  const kind=layers.find(x=>x.id===layer)?.kind||'website';
  const seen=new Set(more?s.rounds.filter(r=>r.layer===layer).flatMap(r=>r.ids):[]);
  const preferred=Object.values(s.selections).map(x=>resources.find(r=>r.id===x.resourceId)).filter(Boolean);
  const tokens=words([s.request,...s.feedback.filter(x=>x.note).slice(-3).map(x=>x.note)].join(' '));
  const blocked=new Set(s.rejected);
  const hostIDs=new Set(s.hostRecommendations.filter(r=>r.layer===layer&&r.contextRevision<=s.revision).flatMap(r=>r.ids));
  let rows=resources.filter(r=>r.kind===kind&&!blocked.has(r.id)&&!seen.has(r.id)&&r.verification.status!=='unavailable');
  rows=rows.map(r=>{
    const hay=[r.name,r.summary,...r.tags,...(r.scenes||[])].join(' ').toLowerCase();
    const matches=tokens.filter(w=>hay.includes(w));
    const affinity=preferred.reduce((n,p)=>n+r.tags.filter(t=>p.tags.includes(t)).length,0);
    const sourceScore=r.preview?.local?50:r.localDemo?25:0;
    const score=matches.length*3+Math.min(affinity,6)+sourceScore+(hostIDs.has(r.id)?80:0);
    return {...r,score,relevance:matches.length+Math.min(affinity,6),reason:hostIDs.has(r.id)?'Codex 本轮已核验推荐':matches.length?'与你的需求及已选方向相关':'用于比较另一种设计方向',origin:hostIDs.has(r.id)?'host-reviewed':'local-curated'};
  }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
  const picked=[];const styles=new Set();
  while(rows.length&&picked.length<Math.max(3,Math.min(6,count))){
    let index=rows.findIndex(r=>!styles.has(r.family));
    if(index<0)index=0;
    const [r]=rows.splice(index,1);picked.push(r);styles.add(r.family);
  }
  return {items:picked,needsSearch:picked.length<3||picked.every(x=>x.relevance===0&&x.origin!=='host-reviewed'),source:picked.some(x=>x.origin==='host-reviewed')?'host-and-local':'local-curated',queries:searchQueries(s,resources,layer)};
}
export const defaults={color:['#f2efe7','#222222','#7b6347'],font:'serif',layout:'editorial',hero:'typographic',
  background:'plain',motion:'subtle',navigation:'top',material:'paper',interaction:'simple'};
export function compileDirection(s,resources){
  const overall=resources.find(r=>r.id===s.selections.overall?.resourceId);
  const design={...copy(defaults),...(overall?.design||{})};
  const traces=[];
  for(const [dimension,selection] of Object.entries(s.selections)){
    const r=resources.find(x=>x.id===selection.resourceId);
    if(!r)continue;
    if(dimension!=='overall'&&r.design?.[dimension]!==undefined)design[dimension]=copy(r.design[dimension]);
    traces.push({dimension,resourceId:r.id,name:r.name,url:r.url,locked:selection.locked,
      evidence:r.designEvidence||'设计转译建议；不是对原站源码的测量',applied:dimension==='overall'?Boolean(r.design):r.design?.[dimension]!==undefined});
  }
  const componentRows=resources.filter(r=>s.components.includes(r.id));
  const issues=compose(s.components,componentRows.map(r=>({...r,category:r.category==='motion'?'动效':r.category,conflicts:r.conflicts||[],cost:r.cost||0,focal:Boolean(r.focal)})),{motion:design.motion},5);
  if(componentRows.some(r=>!r.localDemo))issues.push('部分组件只有原站演示入口，当前原型尚未集成。');
  if(s.features.length>2)issues.push('创意功能超过两项，建议保留主体验，避免分散注意力。');
  if(design.motion==='none'&&s.components.some(id=>id.includes('orbit')||id.includes('particles')))issues.push('静态动效偏好与所选持续动画冲突。');
  const unresolved=traces.filter(x=>!x.applied);
  if(unresolved.length)issues.push('有局部选择尚无可验证的实现映射：'+unresolved.map(x=>dimensions[x.dimension]).join('、'));
  return {schemaVersion:'0.3',request:s.request,projectId:s.id,revision:s.revision,design,traces,
    components:componentRows.map(r=>({id:r.id,name:r.name,url:r.source,license:r.rights.license,integrated:Boolean(r.localDemo)})),
    features:s.features.map(id=>resources.find(r=>r.id===id)).filter(Boolean).map(r=>({id:r.id,name:r.name,implementation:r.implementation})),
    issues,languageHints:interpret(s.request).avoid,
    originality:'仅转译布局、配色关系与交互思想，不复制第三方品牌、文案或图片。',
    verification:{type:'deterministic-selection-check',visualReview:'pending',browserE2E:'pending'}};
}
