// Primary-source records checked on 2026-12-08. A source check is NOT a visual/runtime audit.
import threeEvidence from './three-evidence.json' with {type:'json'};
const date='2026-12-08';
const magicCommit='2ef6969696aa8ddea19dbaf9a77536285e318694';
const web=(id,name,url,author,summary,tags,extra={})=>({id,kind:'website',name,url,author,source:url,
  sources:[{label:'作品原站',url}],summary,tags:tags.split(' '),family:id,scenes:['个人网站','作品展示'],
  elements:[summary],tech:{observed:[],inferred:['按原站交互另行评估；未检测当前站点框架']},
  preview:{type:'external-only',local:null,notice:'尚无获准收录的预览图，请访问原站；不生成替代截图'},
  rights:{code:'inspiration-only',license:'未确认源码授权',assets:'未取得再分发许可',note:'只借鉴设计思想；不复制品牌、文案、图片或源码'},
  verification:{date,status:'source-checked',method:'读取原站；未完成浏览器视觉与交互验收'},...extra});
const approvedPreview=(local,repo,commit,path,license)=>({type:'author-published',local:'/workspace/media/'+local,
  source:`https://github.com/${repo}/blob/${commit}/${path}`,commit,license,notice:'作者仓库发布的预览图，不是本次实时网页截图'});
const observed='观察自作者发布的预览图；颜色为近似转译，布局与交互为原创实现建议，不声称复制原站。';
export const websites=[
  web('bruno','Bruno Simon · 可探索的作品世界','https://bruno-simon.com/','Bruno Simon','把个人作品放进可探索的游戏世界，探索中发现故事。','personal art playful game interactive warm',{
    family:'world',preview:approvedPreview('bruno.png','brunosimon/folio-2025','70764a94756cc4de564e493c8ba46c4b5fe03ed1','static/social/share-image.png','MIT'),
    sources:[{label:'作品原站',url:'https://bruno-simon.com/'},{label:'Awwwards 作品页',url:'https://www.awwwards.com/sites/brunos-portfolio'},{label:'MIT 源码',url:'https://github.com/brunosimon/folio-2025'}],
    rights:{code:'reusable',license:'MIT',assets:'本地预览来自 MIT 仓库；音乐另有 CC0 声明',note:'保留版权声明；复用具体模型/素材前再次核验'},
    tech:{observed:['作者说明：Three.js / TSL / WebGPU / Rapier'],inferred:['轻量原型以可点击星图表达探索思想，不实现原作 3D 驾驶']},
    design:{color:['#342143','#f9ead9','#ed9a65'],font:'sans',layout:'world',hero:'world',background:'mesh',motion:'strong',navigation:'floating',material:'flat',interaction:'playful'},designEvidence:observed,
    verification:{date,status:'preview-reviewed',method:'原站文字、仓库许可证、作者预览图人工视觉检查；实时交互未验收'}}),
  web('brittany','Brittany Chiang · V4 作品集','https://v4.brittanychiang.com/','Brittany Chiang','深海军蓝与薄荷绿，大字标题、编号导航和清楚的内容层级。','personal refined minimal portfolio',{
    family:'typography',preview:approvedPreview('brittany.png','bchiang7/v4','539cef0bf60cad438499a69d76dba2c27cc16c9a','src/images/demo.png','MIT'),
    source:'https://github.com/bchiang7/v4',rights:{code:'reusable',license:'MIT',assets:'仓库发布的 V4 预览图',note:'保留版权；README 请求署名并链接作者；本例明确为 V4 归档，不冒充现站'},
    tech:{observed:['README：Gatsby / Netlify；配色有明确色值'],inferred:['可用语义 HTML 与 CSS 转译排版关系']},
    design:{color:['#0a192f','#ccd6f6','#64ffda'],font:'sans',layout:'split',hero:'typographic',background:'plain',motion:'subtle',navigation:'top',material:'flat',interaction:'simple'},designEvidence:observed,
    verification:{date,status:'preview-reviewed',method:'V4 原站、MIT、README 色值、作者截图人工视觉检查'}}),
  web('henry','Henry Heffernan · Portfolio 2022','https://henryheffernan.com/','Henry Heffernan','复古电脑、书桌与植物组成的个人空间，电脑内承载作品。','personal art playful interactive cozy',{
    family:'room',preview:approvedPreview('henry.jpg','henryjeff/portfolio-website','c53c5a50183655eb83d70048403a5084f5d1214c','static/images/preview-new.jpg','MIT'),
    source:'https://github.com/henryjeff/portfolio-website',rights:{code:'reusable',license:'MIT',assets:'作者仓库预览图；其他资产逐项核验',note:'保留 MIT 版权声明；桌面系统是独立仓库'},
    tech:{observed:['README：3D 主站与 portfolio-inner-site 分离'],inferred:['房间导航需额外 3D 开发；当前转译为内容卡片与空间暗示']},
    design:{color:['#e7e5df','#30302e','#638d70'],font:'serif',layout:'gallery',hero:'room',background:'plain',motion:'subtle',navigation:'top',material:'paper',interaction:'playful'},designEvidence:observed,
    verification:{date,status:'preview-reviewed',method:'仓库 MIT、原站标题、作者预览图人工视觉检查；3D 尚未运行验收'}}),
  web('trust','The Evolution of Trust','https://ncase.me/trust/','Nicky Case','用可操作的小故事解释信任，手绘角色让严肃主题变得亲近。','art playful game interactive story',{
    family:'story',preview:approvedPreview('trust.png','ncase/trust','6ec45d73befdb922bd40654dd1c1c903a953562f','social/thumbnail.png','CC0'),
    source:'https://github.com/ncase/trust',rights:{code:'reusable',license:'CC0（项目代码）',assets:'音频含 CC BY-NC 与 CC Sampling+；字体另授权；未复用',note:'不能将整个项目的所有资产视为可商用；本地仅作者 CC0 插画预览'},
    tech:{observed:['README：PIXI / Howler / Tween.js'],inferred:['原创故事可用按钮与状态机实现']},
    design:{color:['#faf9f5','#303030','#ba5550'],font:'serif',layout:'editorial',hero:'story',background:'plain',motion:'none',navigation:'top',material:'paper',interaction:'playful'},designEvidence:observed,
    verification:{date,status:'preview-reviewed',method:'原站、CC0 与第三方资产例外、作者预览图检查'}}),
  web('dennis','Dennis Snellenberg','https://dennissnellenberg.com/','Dennis Snellenberg','以作品列表、设计服务与个人介绍组织自由职业者作品集。','personal portfolio refined'),
  web('lusion','Lusion','https://lusion.co/','Lusion','工作室以 3D 视觉叙事和项目案例展示创作能力。','art motion studio'),
  web('active-theory','Active Theory','https://activetheory.net/','Active Theory','创意工作室主页；动态页面需要浏览器进一步审核。','art studio motion'),
  web('rauno','Rauno','https://rauno.me/','Rauno Freiberg','交互设计与工程实验，文字链接串起项目与历史快照。','personal minimal interactive'),
  web('paco','Paco','https://paco.me/','Paco Coursey','简洁个人页面，连接界面作品、写作与开源项目。','personal minimal quiet'),
  web('craftz','Takuya Matsuyama','https://www.craftz.dog/','Takuya Matsuyama','个人介绍、作品和兴趣构成个人主页。','personal cozy portfolio',{
    source:'https://github.com/craftzdog/craftzdog-homepage',rights:{code:'restricted',license:'MIT 加 README 署名要求；模型另授权',assets:'体素狗 CC BY-NC-ND 4.0，作者明确不允许用于你的站点',note:'不得复制体素狗；本地未收录模型或其图片'},tech:{observed:['README：Next.js / Chakra UI / Three.js / Framer Motion'],inferred:[]}}),
  web('josh','Josh W. Comeau','https://www.joshwcomeau.com/','Josh W. Comeau','交互式技术文章，把解释与可操作示例结合。','personal interactive education'),
  web('jhey','Jhey','https://www.jhey.dev/','Jhey Tompkins','创意前端实验与个人作品入口。','personal playful experimental'),
  web('tamal','Tamal Sen','https://tamalsen.dev/','Tamal Sen','以专业领域、项目和经历建立工程师作品集。','personal portfolio'),
  web('sean','Seán Halpin','https://www.seanhalpin.xyz/','Seán Halpin','产品设计师作品集；当前仅核验页面身份。','personal portfolio'),
  web('emil','Emil Kowalski','https://emilkowal.ski/','Emil Kowalski','界面作品、开源交互组件与设计工程文章。','personal minimal interaction'),
  web('robb','Robb Böhnke','https://robb.is/','Robb Böhnke','通过工作、项目与时间线展示设计和开发经历。','personal timeline minimal'),
  web('lee','Lee Robinson','https://leerob.com/','Lee Robinson','精简介绍与写作入口组成的个人页面。','personal quiet minimal'),
  web('neal','Neal.fun','https://neal.fun/','Neal Agarwal','可玩的网页项目集合，让访客直接进入体验。','playful game interactive'),
  web('patatap','Patatap','https://patatap.com/','Jono Brandel / Lullatone','按键或触摸触发声音与图形；访问时注意闪烁效果。','playful audio interactive',{
    tech:{observed:['原站署名 Jono Brandel、Lullatone 与 Two.js'],inferred:['原创版本需用户主动开启声音并提供静音与减弱闪烁']}}),
  web('toyfight','ToyFight','https://toyfight.co/','ToyFight','工作室展示品牌项目，原站提供命令式隐藏交互。','playful studio interaction'),
  web('nicky','Nicky Case · 创作索引','https://ncase.me/','Nicky Case','个人创作目录，把可玩的解释、游戏与写作串在一起。','personal playful education'),
  web('linear','Linear','https://linear.app/','Linear（站点品牌；具体制作团队待核验）','以产品界面和使用场景组织产品叙事。','refined product layout',{scenes:['产品介绍']}),
  web('stripe','Stripe','https://stripe.com/','Stripe（站点品牌；具体制作团队待核验）','围绕产品能力、业务场景与开发者内容分层导航。','product layout',{scenes:['产品介绍']}),
  web('design-embraced','Design Embraced','https://designembraced.com/','Design Embraced','编号项目索引覆盖网页、品牌、字体与动效设计。','art editorial portfolio'),
  web('resn','Resn','https://resn.co.nz/','Resn','创意工作室主页；仅核验页面身份，交互待视觉审核。','art experimental studio'),
  web('immersive-garden','Immersive Garden','https://immersive-g.com/','Immersive Garden','用品牌数字体验与诗歌项目案例展示叙事能力。','art story studio'),
  web('locomotive','Locomotive','https://locomotive.ca/en','Locomotive','工作室服务、精选项目与项目详情入口。','studio portfolio'),
  web('monopo','monopo london','https://monopo.london/','monopo london','品牌、数字与传播作品分门别类，连接不同城市团队。','art studio gallery'),
  web('anton-irene','Anton & Irene','https://antonandirene.com/','Anton & Irene','工作室主页；文本可见字母式标题，视觉细节待审核。','art studio typography'),
  web('oimo','oimo.io','https://oimo.io/','oimo.io（作者署名）','水滴、猫布丁、毛球等交互模拟实验组成的作品集。','playful interactive simulation',{
    tech:{observed:['原站标注部分项目使用 WebAssembly / SIMD / GPGPU'],inferred:['个人站可采用一个轻量互动玩具，避免同时加载所有实验']}})
];
const magicRows=[
 ['particles','粒子背景','轻量点状氛围，鼠标移动时产生细微响应。','background','particles'],
 ['orbiting-circles','轨道环绕','让兴趣或项目围绕个人中心缓慢运行。','motion','orbit'],
 ['blur-fade','模糊淡入','内容进入视口时柔和显现，不抢走阅读焦点。','motion','reveal'],
 ['aurora-text','极光文字','渐变文字作为标题强调。','text','text'],
 ['border-beam','边框光束','沿容器边缘移动的光线，用于突出一个重要入口。','motion','border'],
 ['dock','停靠导航','紧凑的图标导航交互。','navigation','dock'],
 ['floating-3d-particles','立体漂浮粒子','有纵深感的漂浮装饰。','background','depth'],
 ['globe','地球','用球体表达地点或全球连接。','background','globe'],
 ['hero-video-dialog','视频弹层','从封面进入视频详情，适合展示作品过程。','interaction','video'],
 ['lens','放大镜','在图片局部查看细节。','interaction','lens'],
 ['marquee','循环展示带','连续展示作品或简短标记。','motion','marquee'],
 ['morphing-text','变形文字','轮换少量身份或关键词。','text','morph'],
 ['number-ticker','数字变化','让有意义的数据变化可被感知。','text','number'],
 ['ripple-button','涟漪按钮','点击反馈让操作更明确。','interaction','ripple-button'],
 ['ripple','涟漪背景','同心波纹形成柔和视觉焦点。','background','ripple'],
 ['scroll-progress','阅读进度','长文章中提示阅读位置。','navigation','progress'],
 ['sparkles-text','闪光文字','为一个短标题增加少量闪光。','text','sparkles']
];
const threeLabels={css2d_label:'3D 场景中的可读文字标签',css3d_orthographic:'正交视角的网页空间',css3d_periodictable:'周期表多布局切换',css3d_sprites:'DOM 精灵空间排列',misc_controls_arcball:'球面轨迹视角控制',misc_controls_drag:'拖拽物体',webgl_custom_attributes_points:'自定义属性粒子',webgl_geometry_extrude_shapes:'轮廓挤出几何',webgl_geometry_shapes:'二维形状到空间几何',webgl_interactive_cubes:'射线拾取交互方块',webgl_lines_colors:'彩色空间线条',webgl_points_sprites:'精灵点粒子',webgl_points_waves:'波浪点阵'};
export const components=[...magicRows.map(([slug,name,summary,category,family])=>({
  id:'magic-'+slug,kind:'component',name:'Magic UI · '+name,url:'https://magicui.design/docs/components/'+slug,
  author:'Magic UI contributors',source:`https://github.com/magicuidesign/magicui/blob/${magicCommit}/apps/www/registry/magicui/${slug}.tsx`,
  sources:[{label:'具体源码',url:`https://github.com/magicuidesign/magicui/blob/${magicCommit}/apps/www/registry/magicui/${slug}.tsx`}],
  summary,category,family,tags:['personal','interactive',category,family],scenes:['个人网站','产品展示'],elements:[name],
  tech:{observed:['React / TypeScript；具体依赖见源码'],inferred:[]},dependencies:['React',...(slug==='blur-fade'?['motion/react']:[])],
  rights:{code:'reusable',license:'MIT',licenseUrl:`https://github.com/magicuidesign/magicui/blob/${magicCommit}/LICENSE.md`,assets:'按组件检查，不包括第三方品牌与视频',note:'保留 MIT 版权声明'},
  localDemo:['particles','orbiting-circles','blur-fade'].includes(slug),preview:{type:'live-demo',local:null},
  verification:{date,status:['particles','orbiting-circles','blur-fade'].includes(slug)?'code-reviewed':'source-checked',method:'具体源码路径与项目 MIT 已确认；仅 3 个组件完成本地代码检查与打包；浏览器渲染待验收'},cost:1,
})),...threeEvidence.map(e=>{const slug=e.name.replace('.html','');return {
  id:'three-'+slug,kind:'component',name:'Three.js · '+threeLabels[slug],url:'https://threejs.org/examples/#'+slug,author:'Three.js contributors',source:e.url,
  sources:[{label:'具体源码',url:e.url}],summary:threeLabels[slug]+'；通过官方演示查看真实交互。',category:'interaction',family:slug,
  tags:['3d','interactive',slug.includes('points')?'particles':'space'],scenes:['交互作品','创意实验'],elements:[threeLabels[slug]],
  tech:{observed:['Three.js；具体导入与资产见源码'],inferred:['集成到个人站前需裁剪与移动端性能验证']},dependencies:['three'],
  rights:{code:'reusable',license:'MIT（代码）',licenseUrl:'https://github.com/mrdoob/three.js/blob/dev/LICENSE',assets:'演示中纹理、模型、字体另行核验；未复制',note:'不将项目 MIT 推广到所有外部资产'},
  localDemo:false,preview:{type:'external-demo',local:null},verification:{date,status:'source-checked',method:'GitHub 官方 examples 路径及项目 LICENSE 已确认；尚未本地运行',blobSha:e.sha},cost:3
};})];
export const features=[
 {id:'feature-life-map',name:'人生星图',summary:'让访客点击星点，读到与你有关的三个转折。适合用故事补充作品集，不需要填写一整份履历。',references:['bruno','henry'],implementation:'原创 DOM 星点与故事切换；不等于 3D 驾驶或房间。',family:'story',tags:['personal','playful','space','story']},
 {id:'feature-notebook',name:'互动手账',summary:'给网站留一页可以写下今天观察的地方。适合热爱记录、写作或旅行的个人网站。',references:['nicky','josh'],implementation:'原创文本编辑和本机浏览器保存；无云端同步。',family:'writing',tags:['personal','quiet','editorial','writing']},
 {id:'feature-secret',name:'好奇心徽章',summary:'给愿意探索的访客一封隐藏信件，让离开前的体验更有记忆点。',references:['toyfight','bruno'],implementation:'原创信件开关与徽章；不追踪用户，不需要账号。',family:'secret',tags:['personal','playful','game','interactive']}
].map(r=>({...r,kind:'feature',url:websites.find(w=>w.id===r.references[0]).url,source:websites.find(w=>w.id===r.references[0]).url,author:'TasteCraft 原创实现；参考体验见链接',scenes:['个人网站'],elements:[r.name],rights:{code:'original-demo',license:'TasteCraft 项目授权待确认',note:'不复制参考作品实现'},verification:{date,status:'original-demo',method:'原创功能，参考作品仅作体验依据'},preview:{type:'prototype',local:null}}));
export const resources=[...websites,...components,...features];
