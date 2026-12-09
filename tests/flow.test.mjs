import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp,readFile,mkdir,writeFile,rm } from 'node:fs/promises';
import { resolve,join,sep } from 'node:path';
import { createPreviewServer } from '../scripts/serve.mjs';
import { TasteCraft } from '../engine/service.mjs';
import { Window } from 'happy-dom';
const root=resolve('.work/tests');
async function setup(t){
  await mkdir(root,{recursive:true});const directory=await mkdtemp(join(root,'flow-'));
  const server=createPreviewServer({directory});server.listen(0,'127.0.0.1');await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port;
  const request=async(path,data)=>{const r=await fetch(base+path,data?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)}:{});return {status:r.status,body:await r.json()};};
  t.after(async()=>{await new Promise(r=>server.close(r));const target=resolve(directory);if(!target.startsWith(root+sep))throw new Error('Unsafe cleanup');await rm(target,{recursive:true,force:true});});
  return {directory,base,request,tc:new TasteCraft(directory)};
}
test('HTTP end-to-end: request → real previews → feedback → feature → component → board → prototype → review',async t=>{
  const {request,base,tc}=await setup(t);let s=(await request('/api/state')).body.state;const act=async action=>{const r=await request('/api/action',{revision:s.revision,action});assert.equal(r.status,200,JSON.stringify(r.body));s=r.body;};
  await act({type:'request',request:'我想做一个高级、有艺术氛围、有趣的个人网站，但是我不知道自己想要什么。'});
  const first=(await request('/api/next')).body;assert.equal(first.items.length,4);
  for(const item of first.items){const image=await fetch(base+item.preview.local);assert.equal(image.status,200);assert.ok((await image.arrayBuffer()).byteLength>10000);}
  await act({type:'select',resourceId:'henry',dimension:'overall'});
  await act({type:'select',resourceId:'brittany',dimension:'color',note:'保留深蓝配色，想要轻柔一点的动效'});
  await act({type:'lock',dimension:'color',locked:true});
  await act({type:'reject',resourceId:'bruno',note:'不想做复杂驾驶游戏'});
  const second=(await request('/api/next')).body;assert.ok(!second.items.some(r=>r.id==='bruno'));
  await act({type:'feature',resourceId:'feature-life-map'});await act({type:'component',resourceId:'magic-blur-fade'});
  await act({type:'search'});const task=(await tc.tasks()).tasks[0];
  assert.ok(task&&task.status==='pending');assert.equal((await request('/api/state')).body.capabilities.search,false);
  await tc.publish({contextRevision:s.revision,taskId:task.id,layer:'direction',recommendedIds:['rauno'],evidence:{tool:'test-fixture-only',query:'quiet portfolio design',sources:[{url:'https://rauno.me/'}],checkedAt:new Date().toISOString()}});
  s=(await request('/api/state')).body.state;assert.ok(s.selections.color.locked);assert.equal((await request('/api/next')).body.items[0].id,'rauno');
  const generated=await request('/api/prototype',{revision:s.revision});assert.equal(generated.status,200);assert.equal(generated.body.review.passed,true);
  const html=await(await fetch(base+'/api/prototype')).text();assert.ok(html.includes('data-story="0"'));assert.ok(html.includes('--bg:#0a192f'));assert.ok(html.includes('sandbox="allow-scripts"'));assert.ok(!html.includes('allow-same-origin'));
  const win=new Window({url:base});win.document.write(html);
  const scripts=[...win.document.querySelectorAll('script')].filter(x=>x.type!=='application/json');for(const script of scripts)if(script.textContent.includes("document.querySelectorAll('[data-project]')"))win.eval(script.textContent);
  win.document.querySelector('[data-story="1"]').click();assert.match(win.document.getElementById('story-note').textContent,/旅行/);
  win.document.querySelector('[data-project="0"]').click();assert.equal(win.document.getElementById('project-dialog').open,true);
  win.document.getElementById('close-dialog').click();assert.equal(win.document.getElementById('project-dialog').open,false);await win.happyDOM.close();
  await mkdir('artifacts',{recursive:true});await writeFile('artifacts/flow-result.json',JSON.stringify({runAt:new Date().toISOString(),type:'HTTP integration + DOM simulation (not browser E2E)',passed:true,steps:['natural request','4 real licensed preview files','partial selection and lock','feedback-driven exclusion','creative feature','MIT component','persistent board','interactive HTML and provenance checks'],prototypeReview:generated.body.review,browserE2E:'not run by this suite',screenshots:'not captured by this suite'},null,2));
});
test('shared state has stable identity, concurrent CAS and expired capabilities',async t=>{
  const {tc,directory}=await setup(t),other=new TasteCraft(directory);
  const a=await tc.store.project(),b=await other.store.project();assert.equal(a.id,b.id);
  const outcomes=await Promise.allSettled([tc.action(a.revision,{type:'favorite',resourceId:'henry'}),other.action(b.revision,{type:'favorite',resourceId:'bruno'})]);
  assert.equal(outcomes.filter(r=>r.status==='fulfilled').length,1);assert.equal(outcomes.filter(r=>r.status==='rejected')[0].reason.status,409);
  await tc.store.write('host.json',{search:true,vision:true,expiresAt:'2000-01-01T00:00:00Z'});assert.equal((await tc.store.capabilities()).search,false);
});
test('service rejects unsafe imports, stale publication, external mutations and forged uploads',async t=>{
  const {request,base,tc}=await setup(t);let s=(await request('/api/state')).body.state;
  assert.equal((await request('/api/action',{revision:s.revision,action:{type:'reference',reference:{type:'url',url:'javascript:alert(1)'}}})).status,400);
  assert.equal((await request('/api/upload',{revision:s.revision,file:{mime:'image/png',data:Buffer.from('<script>').toString('base64')}})).status,400);
  assert.equal((await fetch(base+'/api/action',{method:'POST',headers:{origin:'https://evil.invalid','content-type':'application/json'},body:JSON.stringify({revision:s.revision,action:{type:'undo'}})})).status,403);
  assert.equal((await fetch(base+'/api/demo?id=unreviewed')).status,404);
  s=(await request('/api/action',{revision:s.revision,action:{type:'search'}})).body;
  await assert.rejects(()=>tc.publish({contextRevision:s.revision,taskId:s.tasks[0].id,evidence:{}}),/证据/);
  const envelope={contextRevision:s.revision-1,taskId:s.tasks[0].id,evidence:{tool:'test',query:'x',checkedAt:new Date().toISOString(),sources:[{url:'https://rauno.me/'}]},recommendedIds:['rauno']};
  await assert.rejects(()=>tc.publish(envelope),/已更新/);
});
test('workbench DOM interaction drives the real server and persists across reload',async t=>{
  const {base,tc}=await setup(t),win=new Window({url:base+'/workspace/'});
  const html=await readFile('workspace/index.html','utf8');win.document.write(html);
  win.TASTECRAFT_TEST=true;win.fetch=(url,options)=>fetch(new URL(url,base),options);
  const source=await readFile('workspace/app.mjs','utf8');win.eval(source.replace('export async function mount','async function mount')+'\nglobalThis.testMount=mount;');
  const app=await win.testMount({poll:false});
  async function until(predicate){for(let i=0;i<100;i++){if(win.document.body.getAttribute('aria-busy')!=='true'&&await predicate())return;await new Promise(r=>setTimeout(r,15));}throw new Error('UI did not reach expected state: '+win.document.getElementById('toast').textContent);}
  assert.equal(win.document.querySelectorAll('.reference-card').length,4);
  win.document.querySelector('[data-resource="henry"] [data-action="detail"]').click();assert.equal(win.document.getElementById('detail').open,true);
  win.document.querySelector('#detail [data-action="select"][data-dimension="layout"]').click();
  await until(()=>app.getState().selections.layout?.resourceId==='henry'&&win.document.querySelector('#board-items [data-action="lock"]'));
  win.document.querySelector('#board-items [data-action="lock"]').click();await until(()=>app.getState().selections.layout?.locked);
  win.document.querySelector('#features [data-id="feature-life-map"]').click();await until(()=>app.getState().features.includes('feature-life-map'));
  win.document.getElementById('generate').click();await until(()=>app.getState().prototype);
  assert.equal(win.document.getElementById('prototype-section').hidden,false);
  assert.equal((await tc.store.project()).selections.layout.locked,true);await app.refresh();assert.equal(app.getState().selections.layout.locked,true);
  app.destroy();await win.happyDOM.close();
});
