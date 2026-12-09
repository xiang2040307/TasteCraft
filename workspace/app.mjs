const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=value=>{try{const u=new URL(value,location.origin);return ['http:','https:'].includes(u.protocol)?u.href:'#';}catch{return '#';}};
export async function mount({doc=document,fetcher=fetch,poll=true}={}){
  const $=id=>doc.getElementById(id);let snapshot,round,busy=false,timer,toastTimer,detailResource;
  const setBusy=value=>{busy=value;doc.body.setAttribute('aria-busy',String(value));};
  async function api(path,data){const response=await fetcher(path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:undefined);const result=await response.json();if(!response.ok)throw new Error(result.error||'请求失败');return result;}
  const toast=message=>{$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,5000);};
  const lookup=id=>snapshot.resources.find(r=>r.id===id);
  const link=(url,label)=>'<a href="'+esc(safeURL(url))+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
  const btn=(label,action,id='',extra='')=>'<button data-action="'+action+'" data-id="'+esc(id)+'" '+extra+'>'+label+'</button>';
  const selected=(id,dimension)=>snapshot.state.selections[dimension]?.resourceId===id;
  async function action(value){await api('/api/action',{revision:snapshot.state.revision,action:value});await refresh();}
  function card(r){
    const image=r.preview?.local||r.preview?.url;
    return '<article class="reference-card" data-resource="'+esc(r.id)+'"><button class="preview" data-action="detail" data-id="'+esc(r.id)+'" aria-label="查看 '+esc(r.name)+' 的详情">'+(image?'<img src="'+esc(safeURL(image))+'" alt="'+esc(r.name)+' 作者发布的作品预览" loading="lazy"><span class="preview-label">真实作品 · 作者发布预览</span>':'<div class="no-preview"><strong>'+esc(r.name)+'</strong><span>尚无获准预览图<br>通过原站查看实际作品 ↗</span></div>')+'</button><div class="card-body"><div class="card-top"><div><span class="card-source">'+esc(r.author)+'</span><h3>'+esc(r.name)+'</h3></div>'+btn(snapshot.state.favorites.includes(r.id)?'★':'☆','favorite',r.id,'class="bookmark" aria-label="收藏 '+esc(r.name)+'" aria-pressed="'+snapshot.state.favorites.includes(r.id)+'"')+'</div><p>'+esc(r.summary)+'</p><div class="card-actions">'+(r.kind==='website'?btn('喜欢整体','select',r.id,'data-dimension="overall" aria-pressed="'+selected(r.id,'overall')+'"')+btn('只喜欢局部','detail',r.id):btn(r.localDemo?'运行演示':'查看出处','detail',r.id))+btn('不适合','reject',r.id)+'</div><div class="card-links">'+link(r.url,'访问原站')+'<span>'+esc(r.origin==='host-reviewed'?'宿主核验推荐':'本地精选')+'</span></div></div></article>';
  }
  function renderRound(){
    const layer=snapshot.layers.find(l=>l.id===snapshot.state.layer);
    $('round-title').textContent=layer?.id==='direction'?'四种不同的相遇方式':layer?.name||'继续寻找灵感';
    $('round-meta').textContent=round.items.length+' 个候选 · 可跳过';
    $('layers').innerHTML=snapshot.layers.map(l=>btn(esc(l.name),'layer',l.id,'aria-current="'+(l.id===snapshot.state.layer)+'"')).join('');
    $('gallery').innerHTML=round.items.map(card).join('')||'<div class="empty-board">这一层的精选资源已经看完。可换一个层级，或把新的探索任务交给 Codex。</div>';
    $('round-explanation').textContent=round.needsSearch?'本地匹配不足，可请 Codex 实际检索后补充；不会自动编造结果。':'先看作品，不急着定义风格。整体或局部都可以保留。';
  }
  function renderBoard(){
    const s=snapshot.state;let count=0;
    $('board-items').innerHTML=Object.entries(s.selections).map(([d,v])=>{
      const r=lookup(v.resourceId);if(!r)return '';count++;
      return '<div class="board-entry '+(v.locked?'locked':'')+'"><div class="item-head">'+(r.preview?.local?'<img src="'+esc(r.preview.local)+'" alt="">':'')+'<div><small>'+esc(snapshot.dimensions[d])+(v.locked?' · 已锁定':'')+'</small><strong>'+esc(r.name)+'</strong></div></div>'+(v.note?'<p class="small">'+esc(v.note)+'</p>':'')+'<div class="item-actions">'+btn(v.locked?'解锁':'锁定','lock',r.id,'class="text-button" data-dimension="'+d+'"')+btn('替换','replace',r.id,'class="text-button" data-dimension="'+d+'"')+btn('移除','remove',r.id,'class="text-button" data-dimension="'+d+'"')+'</div></div>';
    }).join('')+[...s.features,...s.components].map(id=>{const r=lookup(id);if(!r)return '';count++;return '<div class="board-entry"><small>'+ (r.kind==='feature'?'创意功能':'动态组件')+'</small><strong>'+esc(r.name)+'</strong>'+btn('移除',r.kind,id,'class="text-button"')+'</div>';}).join('')||'<div class="empty-board">你的创意板还留着空白。<br>从左侧选一件喜欢的作品，<br>或只留下它的配色。</div>';
    $('board-count').textContent=count;
    const palette=snapshot.brief.design.color;
    $('direction').innerHTML=count?'<div class="swatches">'+(Array.isArray(palette)?palette:[]).filter(c=>/^#[a-f0-9]{6}$/i.test(c)).map(c=>'<span style="background:'+c+'" title="'+c+'"></span>').join('')+'</div><p class="direction-text">'+(s.selections.overall?'以「'+esc(lookup(s.selections.overall.resourceId)?.name)+'」为方向，':'先从已选局部建立方向，')+'保留 '+Object.keys(s.selections).length+' 项选择。'+(Object.values(s.selections).some(v=>v.locked)?'锁定元素将在下一轮保留。':'满意的部分可以随时锁定。')+'</p>':'';
    $('conflicts').innerHTML=snapshot.brief.issues.map(x=>'<p>'+esc(x)+'</p>').join('');
    $('generate').disabled=!Object.keys(s.selections).length;
    $('undo').disabled=!s.history.length;
    $('favorites').innerHTML=s.favorites.map(id=>lookup(id)).filter(Boolean).map(r=>link(r.url,r.name)).join('')||'<p>还没有收藏。</p>';
  }
  function renderExtras(){
    const s=snapshot.state;
    const rows=snapshot.creativeRecommendations.items.filter(r=>r.relevance>0||r.origin==='host-reviewed');
    $('features').innerHTML=rows.map((r,i)=>'<article class="feature-card '+(s.features.includes(r.id)?'selected':'')+'"><div class="feature-icon">'+['✦','▤','✧'][i%3]+'</div><div><h3>'+esc(r.name)+'</h3><p>'+esc(r.summary)+'</p><p class="small">'+esc(r.implementation)+'</p><div>'+r.references.map(id=>lookup(id)).filter(Boolean).map(ref=>link(ref.url,ref.name)).join('')+'</div>'+btn(s.features.includes(r.id)?'已加入 · 移除':'加入创意板', 'feature',r.id,'aria-pressed="'+s.features.includes(r.id)+'"')+'</div></article>').join('');
    if(!rows.length)$('features').innerHTML='<p class="muted">现有创意功能与当前目标匹配不足，请交给 Codex 结合真实案例继续推荐。</p>';
    $('components').innerHTML=snapshot.resources.filter(r=>r.localDemo).map(r=>'<article class="component-card"><h3>'+esc(r.name)+'</h3><p>'+esc(r.summary)+'</p><small>'+esc(r.rights.license)+' · 隔离演示</small><div>'+btn('运行 / 调整','detail',r.id)+btn(s.components.includes(r.id)?'已加入 · 移除':'加入创意板','component',r.id,'aria-pressed="'+s.components.includes(r.id)+'"')+'</div></article>').join('');
    $('references').innerHTML=s.references.map(r=>'<article class="uploaded"><strong>'+esc(r.name)+'</strong>'+(r.type==='image'?'<img src="'+esc(r.url)+'" alt="用户上传的参考作品">':r.type==='video'?'<video src="'+esc(r.url)+'" controls preload="metadata"></video>':link(r.url,'访问参考'))+(r.analysis?['observed','inferred','verified'].map((key,i)=>'<p><b>'+['实际观察','技术推测','已验证方法'][i]+'</b><br>'+r.analysis[key].map(esc).join('<br>')+'</p>').join(''):'<p>已保存 · 等待宿主分析；尚未提取配色、布局或运动特征。</p>')+'</article>').join('');
  }
  function renderStatus(){
    const s=snapshot.state,c=snapshot.capabilities,pending=s.tasks.filter(t=>t.status==='pending');
    $('capability').textContent=c.search?'Codex 联网能力已登记 · 通过任务文件接续':'本地精选模式 · 未连接自动搜索';
    $('capability').title=c.reason;
    $('search-status').textContent=pending.some(t=>t.type==='discover')?'搜索任务已保存。请在 Codex 中继续 TasteCraft；完成真实检索后，推荐会同步到这里。':'';
    $('tasks').innerHTML='<p>项目版本 '+s.revision+' · '+esc(c.reason)+'</p>'+pending.map(t=>'<p>'+esc(t.type==='discover'?'资源发现':'参考作品分析')+' · 待宿主处理<br><code>'+esc(t.id)+'</code></p>').join('')+(pending.length?'':'<p>当前没有待处理任务。</p>')+'<p class="small">本地接续命令：npm run tc -- tasks</p>';
    const websites=snapshot.resources.filter(r=>r.kind==='website'),components=snapshot.resources.filter(r=>r.kind==='component');
    $('catalog-stats').textContent=websites.length+' 个网站来源记录 / '+websites.filter(r=>r.preview?.local).length+' 个授权预览 / '+components.length+' 个具体组件 / '+components.filter(r=>r.localDemo).length+' 个本地动态演示。来源核验不等于视觉验收。';
    const p=s.prototype;
    $('prototype-links').innerHTML=p?'<a href="/api/prototype" target="_blank" rel="noopener">打开当前原型 ↗</a><br><a href="/api/export" download>下载独立 HTML ↗</a>':'';
    $('prototype-section').hidden=!p;
    if(p){const src='/api/prototype?revision='+s.revision;if($('prototype-frame').getAttribute('src')!==src)$('prototype-frame').setAttribute('src',src);$('review').innerHTML='<p><strong>'+(p.review.passed?'选择与结构检查通过':'仍有选择尚未实现')+'</strong> · '+esc(p.review.scope)+'</p>'+p.review.checks.map(c=>'<span>'+ (c.passed?'✓':'待实现')+' '+esc(c.name)+'</span>').join(' · ');}
    else $('prototype-frame').removeAttribute('src');
  }
  async function refresh(options={}){
    const focused=doc.activeElement?.id;
    snapshot=await api('/api/state');round=await api('/api/next'+(options.more?'?more=true':''));
    if(focused!=='request')$('request').value=snapshot.state.request;
    renderRound();renderBoard();renderExtras();renderStatus();
  }
  function showDetail(id){
    const r=lookup(id);if(!r)return;detailResource=r;
    const image=r.preview?.local||r.preview?.url;
    $('detail-content').innerHTML='<div class="detail-body"><p class="eyebrow">'+esc(r.kind==='website'?'REAL REFERENCE':'LIVE COMPONENT')+'</p><h2>'+esc(r.name)+'</h2><p>'+esc(r.summary)+'</p>'+(image?'<img class="detail-image" src="'+esc(safeURL(image))+'" alt="'+esc(r.name)+' 的作者预览"><p class="small">'+esc(r.preview.notice||r.preview.permission)+'</p>':'')+(r.localDemo?'<iframe id="demo-frame" title="'+esc(r.name)+' 实时动态演示" sandbox="allow-scripts" src="/api/demo?id='+r.id+'"></iframe><div class="demo-controls"><label>点缀颜色 <input id="demo-color" type="color" value="#bcb2ff"></label><label>'+(r.id==='magic-particles'?'粒子数量':'运动时长')+' <input id="demo-value" type="range" min="'+(r.id==='magic-particles'?10:r.id==='magic-blur-fade'?.2:5)+'" max="'+(r.id==='magic-particles'?120:r.id==='magic-blur-fade'?3:40)+'" step="'+(r.id==='magic-blur-fade'?.1:1)+'" value="'+(r.id==='magic-particles'?60:r.id==='magic-blur-fade'?.6:20)+'"></label><button data-action="adjust-demo">应用参数</button></div>':'')+'<p>'+link(r.url,'访问原网站 / 官方演示')+'　'+link(r.source,'查看实际来源')+'</p><p><b>作者</b> '+esc(r.author)+'<br><b>授权</b> '+esc(r.rights.license)+'<br>'+esc(r.rights.note||'')+'<br><span class="small">'+esc(r.rights.assets||'')+'</span></p><p class="small">最近核验：'+esc(r.verification.date)+' · '+esc(r.verification.method)+'</p>'+(r.tech?'<p><b>已知线索</b><br>'+r.tech.observed.map(esc).join('<br>')+'</p><p><b>实现推测</b><br>'+r.tech.inferred.map(esc).join('<br>')+'</p>':'')+(r.kind==='website'?'<label for="feedback-note">喜欢什么，或者希望改变什么？（可留空）</label><textarea id="feedback-note" maxlength="1000" rows="2" placeholder="例如：喜欢它的颜色，但想让动效更安静"></textarea><div class="dimension-picker">'+Object.entries(snapshot.dimensions).filter(([d])=>d==='overall'||r.design?.[d]!==undefined).map(([d,label])=>btn(esc(d==='overall'?'保留整体方向':'只保留'+label),'select',r.id,'data-dimension="'+d+'"')).join('')+'</div><p class="small">'+(r.design?'选择记录会保留真实来源 ID。原型采用原创转译，不复刻原作。':'此条只有来源核验，局部视觉尚未解析；选择整体后仍需宿主分析，不声称已还原。')+'</p>'+btn('不适合，继续寻找','reject',r.id):r.kind==='component'?btn(snapshot.state.components.includes(r.id)?'移出创意板':'加入创意板','component',r.id):btn('加入创意板','feature',r.id))+'</div>';
    if(!$('detail').open)$('detail').showModal();
  }
  async function handleClick(event){
    const b=event.target.closest('[data-action]');if(!b||busy)return;const type=b.dataset.action,id=b.dataset.id,dimension=b.dataset.dimension;
    if(type==='detail'){showDetail(id);return;}
    if(type==='adjust-demo'){const r=detailResource;const key=r.id==='magic-particles'?'quantity':'duration';$('demo-frame').src='/api/demo?id='+r.id+'&color='+encodeURIComponent($('demo-color').value)+'&'+key+'='+$('demo-value').value;return;}
    setBusy(true);
    try{
      if(type==='layer'){await action({type:'round',layer:id});}
      else if(type==='replace'){
        if(snapshot.state.selections[dimension]?.locked)throw new Error('这一项已锁定，请先解锁。');
        await action({type:'round',layer:['color','font','material'].includes(dimension)?'details':dimension==='layout'?'layout':dimension==='hero'?'hero':'direction'});$('discover').scrollIntoView({behavior:'smooth'});toast('选择另一作品的同一局部即可替换，其他选择会保留。');
      }else{
        await action({type,resourceId:id,dimension,...(type==='lock'?{locked:!snapshot.state.selections[dimension].locked}:{}),note:$('feedback-note')?.value||''});
        if(type==='select'||type==='reject'){$('detail').close();toast(type==='select'?'已保留到创意板，其他局部选择不会改变。':'已记录反馈，下一轮会排除这个作品。');}
      }
    }catch(e){toast(e.message);}finally{setBusy(false);}
  }
  doc.addEventListener('click',handleClick);
  $('close-detail').onclick=()=>$('detail').close();
  const run=fn=>async event=>{event?.preventDefault();if(busy)return;setBusy(true);try{await fn();}catch(e){toast(e.message);}finally{setBusy(false);}};
  $('request-form').onsubmit=run(async()=>{await action({type:'request',request:$('request').value});toast('已按新需求推荐，创意板中满意的部分继续保留。');});
  $('refresh').onclick=run(()=>refresh());
  $('undo').onclick=run(()=>action({type:'undo'}));
  $('more').onclick=run(async()=>{await action({type:'round',layer:snapshot.state.layer,ids:round.items.map(r=>r.id)});await refresh({more:true});});
  $('skip-layer').onclick=run(async()=>{const i=snapshot.layers.findIndex(l=>l.id===snapshot.state.layer);await action({type:'skip',layer:snapshot.layers[(i+1)%snapshot.layers.length].id});});
  $('search').onclick=run(async()=>{await action({type:'search'});toast('真实搜索任务已保存，等待 Codex 接续。');});
  $('reference-form').onsubmit=run(async()=>{await action({type:'reference',reference:{type:'url',url:$('reference-url').value}});$('reference-url').value='';toast('参考已保存，等待宿主分析。');});
  $('reference-file').onchange=run(async()=>{const file=$('reference-file').files[0];if(!file)return;if(file.size>8_000_000)throw new Error('文件不能超过 8 MB。');const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);});await api('/api/upload',{revision:snapshot.state.revision,file:{name:file.name,mime:file.type,data}});await refresh();toast('已保存文件；宿主分析前不推测视觉特征。');});
  $('generate').onclick=run(async()=>{await api('/api/prototype',{revision:snapshot.state.revision});await refresh();$('prototype-section').scrollIntoView({behavior:'smooth'});toast('原型已生成，可直接点击体验。');});
  await refresh();
  if(poll)timer=setInterval(async()=>{if(busy||$('detail').open||['request','reference-url'].includes(doc.activeElement?.id))return;try{const next=await api('/api/state');if(next.state.revision!==snapshot.state.revision||next.capabilities.mode!==snapshot.capabilities.mode)await refresh();}catch{}},6000);
  return {refresh,getState:()=>snapshot.state,destroy(){clearInterval(timer);clearTimeout(toastTimer);doc.removeEventListener('click',handleClick);}};
}
if(typeof document!=='undefined'&&!globalThis.TASTECRAFT_TEST)mount().catch(e=>{const box=document.getElementById('gallery');box.textContent='连接本地服务失败：'+e.message+'。请运行 npm run dev 后重新打开。';box.classList.add('error');});
