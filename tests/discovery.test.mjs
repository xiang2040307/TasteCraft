import test from 'node:test';
import assert from 'node:assert/strict';
import { createProject,applyAction,recommendResources,compileDirection,searchQueries } from '../engine/discovery.mjs';
import { resources,websites,components } from '../catalog/resources.mjs';
import { renderPrototype,verifyPrototype } from '../engine/prototype.mjs';
test('curation is specific, unique and honest about review depth',()=>{
  assert.equal(websites.length,30);assert.equal(components.length,30);
  assert.equal(new Set(resources.map(r=>r.id)).size,resources.length);
  assert.equal(new Set(websites.map(r=>r.url)).size,30);
  assert.equal(websites.filter(r=>r.preview.local).length,4);
  assert.equal(components.filter(r=>r.localDemo).length,3);
  for(const r of resources){assert.ok(r.url.startsWith('https://'));assert.ok(r.author&&r.rights.license&&r.verification.date);}
});
test('acceptance request starts with four distinct real visual cases',()=>{
  const result=recommendResources(createProject(),resources);
  assert.equal(result.items.length,4);assert.equal(new Set(result.items.map(r=>r.family)).size,4);
  assert.ok(result.items.every(r=>r.preview.local&&r.kind==='website'));
});
test('partial choices survive overall changes; locks, undo, rejection and queries work',()=>{
  let s=createProject();const act=a=>s=applyAction(s,a,resources);
  act({type:'select',resourceId:'brittany',dimension:'color',note:'喜欢配色，但不要强动效'});
  act({type:'lock',dimension:'color',locked:true});
  act({type:'select',resourceId:'henry',dimension:'overall'});
  assert.deepEqual(compileDirection(s,resources).design.color,['#0a192f','#ccd6f6','#64ffda']);
  assert.throws(()=>act({type:'select',resourceId:'bruno',dimension:'color'}),/锁定/);
  assert.throws(()=>act({type:'reject',resourceId:'brittany'}),/锁定/);
  act({type:'select',resourceId:'trust',dimension:'motion'});const before=s.revision;
  act({type:'undo'});assert.equal(s.revision,before+1);assert.equal(s.selections.motion,undefined);assert.ok(s.selections.color.locked);
  act({type:'reject',resourceId:'bruno'});assert.ok(!recommendResources(s,resources).items.some(r=>r.id==='bruno'));
  const q=searchQueries(s,resources);assert.ok(q.goal.includes('不要强动效'));assert.equal(q.preserve[0].resourceId,'brittany');
});
test('more excludes viewed references and host results can outrank cached candidates',()=>{
  let s=createProject();const initial=recommendResources(s,resources).items;
  s=applyAction(s,{type:'round',layer:'direction',ids:initial.map(r=>r.id)},resources);
  assert.ok(recommendResources(s,resources,{more:true}).items.every(r=>!initial.some(x=>x.id===r.id)));
  s.hostRecommendations=[{layer:'direction',contextRevision:0,ids:['paco']}];assert.equal(recommendResources(s,resources).items[0].id,'paco');
});
test('prototype applies selected tokens and detects tampering/unimplemented choices',()=>{
  let s=createProject();for(const action of [{type:'select',resourceId:'brittany',dimension:'color'},{type:'select',resourceId:'henry',dimension:'layout'},{type:'feature',resourceId:'feature-life-map'}])s=applyAction(s,action,resources);
  const result=renderPrototype(s,resources);assert.equal(verifyPrototype(s,resources,result.html).passed,true);assert.ok(result.html.includes('--bg:#0a192f'));assert.ok(result.html.includes('data-layout="gallery"'));
  assert.equal(verifyPrototype(s,resources,result.html.replace('"color":["#0a192f"','"color":["#ffffff"')).passed,false);
  s=applyAction(s,{type:'component',resourceId:'magic-globe'},resources);
  assert.equal(verifyPrototype(s,resources,renderPrototype(s,resources).html).passed,false);
});
test('input validation rejects malformed actions and unavailable resources',()=>{
  assert.throws(()=>applyAction(createProject(),{type:'round',layer:'direction',ids:'no'},resources),/数组/);
  assert.throws(()=>applyAction(createProject(),{type:'component',resourceId:'bruno'},resources),/审核/);
  assert.throws(()=>applyAction(createProject(),{type:'select',resourceId:'invented'},resources),/找不到/);
});
test('undo preserves discovered resources, and changed preferences invalidate old recommendations',()=>{
  let s=applyAction(createProject(),{type:'select',resourceId:'henry',dimension:'layout'},resources);
  s.importedResources=[{id:'newly-discovered',url:'https://example.org/'}];
  s.hostRecommendations=[{layer:'direction',contextRevision:s.revision,ids:['paco']}];
  s=applyAction(s,{type:'undo'},resources);
  assert.equal(s.importedResources[0].id,'newly-discovered');assert.equal(s.hostRecommendations.length,0);
  s.hostRecommendations=[{layer:'direction',contextRevision:s.revision,ids:['paco']}];
  s=applyAction(s,{type:'request',request:'仓库库存管理系统'},resources);
  assert.equal(s.hostRecommendations.length,0);
  assert.equal(recommendResources(s,resources).needsSearch,true);
  assert.ok(recommendResources(s,resources,{layer:'features'}).items.every(r=>r.relevance===0));
  s=applyAction(s,{type:'search'},resources);assert.equal(s.tasks.length,1);
  s=applyAction(s,{type:'undo'},resources);assert.equal(s.tasks.length,0);
});
