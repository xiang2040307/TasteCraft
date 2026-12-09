# TasteCraft V0.3

先看见真实作品，再发现喜欢什么，最后组合成自己的原创网页。

这是以 Codex 为宿主的设计发现流程和本地视觉工作台。网页展示真实案例、记录选择；Codex 通过 CLI 读取同一项目，调用当前宿主实际具备的搜索或视觉工具，再发布带证据的结果。网页没有内置模型，也不会模拟 AI 对话。

## 运行

Node.js 22 及以上。在本项目目录执行：

```powershell
npm ci
npm run build
npm run dev
```

打开 http://127.0.0.1:4173/workspace/ 。已有依赖和构建时可双击 `start-preview.cmd`。端口占用可运行 `npm run dev -- --port 4174`。V0.3 工作台依赖本地服务，不再把单文件工作台冒充能与 Codex 联动的应用；生成的个人网页可下载为独立 HTML。

## 可运行流程

1. 输入“我想做一个高级、有艺术氛围、有趣的个人网站，但是我不知道自己想要什么。”
2. 比较四个具体真实作品和作者发布的授权预览，访问原站体验。
3. 选择整体或配色、排版、布局、动效等局部；写反馈；在创意板锁定满意的部分。
4. 查看下一组、跳过层级，或保存搜索任务给 Codex 实际检索。
5. 选择人生星图、互动手账或隐藏信件等原创功能；试用三个隔离的 Magic UI 真实组件。
6. 生成可交互原型；检查来源映射、选择保留和功能结构，导出 HTML 与设计简报。

复杂 3D 网站在此阶段只是设计思想参考。生成器采用可追溯的原创布局与交互模块，**不是任意网站复刻器，也不是自主完成正式开发的模型**。

## 与 Codex 接续

项目根目录的 `SKILL.md` 是可调用的项目指引；`.agents/skills/tastecraft/SKILL.md` 提供仓库内发现入口。未自动安装到用户全局技能目录。

```powershell
npm run tc -- status
npm run tc -- tasks
npm run tc -- next direction
npm run tc -- capabilities path/to/actual-capabilities.json
npm run tc -- publish path/to/reviewed-results.json
npm run tc -- prototype
npm run tc -- export artifacts/local
```

宿主必须先确认搜索/视觉/浏览器能力，再登记证据。能力记录一小时后过期。不能联网时只使用本地库。搜索与分析任务保存在 `.tastecraft/project.json`，页面每 6 秒同步。实际搜索结果通过带任务 ID、版本号、来源与工具证据的文件导入。协议示例见 `docs/host-protocol.md`。

`.tastecraft/` 是单个本机项目，包含反馈、上传文件和生成结果，已忽略提交；可用 CLI `--state-dir` 隔离不同项目。文件写入采用原子替换、跨进程锁与版本校验。服务器只监听 127.0.0.1；不抓取用户提供的 URL，不把外部代码直接放进主应用。

## 资源与验证范围

| 类型 | 当前数量与审核程度 |
| --- | --- |
| 具体网站 | 30 条真实来源记录；4 条完成授权预览与图片观察；其余 26 条尚缺浏览器视觉审核 |
| 具体组件 | 30 条源码路径与项目许可证记录；3 条本地代码检查、打包并集成隔离演示 |
| 创意功能 | 3 个原创可交互模块，分别关联真实参考作品 |
| 预览 | 4 张作者仓库发布图，不是本次实时网页截图 |

完整记录在 `catalog/resources.mjs` 和构建产物 `artifacts/resource-manifest.json`、`artifacts/resource-list.csv`。没有将资源平台首页算作案例，也没有用生成图填充缺失预览。资源许可范围和平台研究见 `docs/resources-review.md`。

运行 `npm test` 检查原有规则、新发现流程、并发、HTTP 全链路、DOM 交互及隔离边界。DOM 模拟不能替代浏览器渲染、Canvas、真实滚动、移动端与键盘验收；具体结果见 `docs/V0.3-acceptance.md`。

## 结构与保留代码

| 路径 | 用途 |
| --- | --- |
| engine/core.mjs | 保留 V0.2 语言解释、冲突规则及原有测试 |
| engine/discovery.mjs | 项目动作、分层推荐、选择与原创转译 |
| engine/store.mjs / service.mjs | 文件状态、任务与宿主证据导入 |
| engine/prototype.mjs | 原创网页生成与来源/结构检查 |
| catalog/ | 真实案例与具体组件目录 |
| workspace/ | 视觉发现工作台；legacy 保存 V0.2 界面供迁移对照 |
| vendor/ | 3 个固定版本 MIT 组件与预览授权声明 |
| scripts/ | 本地服务、构建和宿主 CLI |
| tests/ | 单元、HTTP、DOM 集成验证 |

仓库自身开源许可证尚待项目所有者确定，见 `LICENSE-PENDING.md`；第三方许可单独保留，不能自动延伸到 TasteCraft 原创代码或所有外部资产。
