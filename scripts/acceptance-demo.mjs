// Replay the actual research archived on Dec 8. This command does NOT search the internet.
// Choices below are an explicit test scenario, not a user's recorded preferences.
import {TasteCraft} from '../engine/service.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const directory=resolve('.work/acceptance-project-'+Date.now()),tc=new TasteCraft(directory);
let state=await tc.store.project();
const actions=[
  {type:'select',resourceId:'henry',dimension:'overall',note:'验收用预设选择，不冒充用户反馈'},
  {type:'select',resourceId:'brittany',dimension:'color',note:'验收用：保留深蓝与薄荷色'},
  {type:'lock',dimension:'color',locked:true},{type:'select',resourceId:'trust',dimension:'font'},
  {type:'reject',resourceId:'bruno',note:'验收用：本轮希望内容为主，避免复杂驾驶'},
  {type:'feature',resourceId:'feature-life-map'},{type:'feature',resourceId:'feature-notebook'},
  {type:'component',resourceId:'magic-blur-fade'},{type:'search'}
];
for(const action of actions)state=await tc.action(state.revision,action);
const found=JSON.parse(await readFile(new URL('../artifacts/research/mxb-2026-12-08.json',import.meta.url),'utf8'));
state=await tc.publish({contextRevision:state.revision,taskId:state.tasks.find(t=>t.type==='discover').id,
  layer:'direction',resources:[found.resource],recommendedIds:[found.resource.id],
  reason:'回放 2026-12-08 实际检索归档，验证导入协议；本命令没有重新联网',evidence:found.evidence});
await tc.prototype(state.revision);state=await tc.store.project();
await mkdir('artifacts/local',{recursive:true});
await writeFile('artifacts/local/prototype.html',state.prototype.html);
await writeFile('artifacts/local/brief.json',JSON.stringify(state.prototype.brief,null,2));
await writeFile('artifacts/local/review.json',JSON.stringify(state.prototype.review,null,2));
await writeFile('artifacts/live-discovery-result.json',JSON.stringify({scenario:'Acceptance test choices; not actual user selections',
  runAt:new Date().toISOString(),mode:'replay of actual research archive; no new network search',
  newResourceId:found.resource.id,newResourceURL:found.resource.url,imported:true,
  lockedColorPreserved:state.selections.color.resourceId==='brittany'&&state.selections.color.locked,
  nextRecommendation:(await tc.next()).items[0].id,prototypeReview:state.prototype.review,evidence:found.evidence},null,2));
console.log(JSON.stringify({directory,prototype:'artifacts/local/prototype.html',review:state.prototype.review.passed,mode:'archived evidence replay'}));
