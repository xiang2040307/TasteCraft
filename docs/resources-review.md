# 资源核验记录 · 2026-12-08

本次优先打通小而真实的完整流程。30 个网站与 30 个组件是已登记来源的数量，并非 60 个全部达到最终视觉、交互和资产复用验收的数量。只有明确标注的 4 个作者预览经过图像观察，3 个组件经过本地源码审查与构建。所有其他项目保持来源级核验状态。

## 四个实际预览

| 作品 | 图像来源与固定版本 | 授权与限制 |
| --- | --- | --- |
| Bruno Simon | brunosimon/folio-2025 `70764a94756cc4de564e493c8ba46c4b5fe03ed1`，static/social/share-image.png | MIT；作者发布的分享图，非本次实时截图；原站注明模型源码 MIT、音乐 CC0 |
| Brittany Chiang V4 | bchiang7/v4 `539cef0bf60cad438499a69d76dba2c27cc16c9a`，src/images/demo.png | MIT，README 请求署名与链接；预览对应 V4 归档而非现版网站 |
| Henry Heffernan Portfolio 2022 | henryjeff/portfolio-website `c53c5a50183655eb83d70048403a5084f5d1214c`，static/images/preview-new.jpg | MIT；主站与电脑内的桌面系统是不同仓库，未复制后者 |
| The Evolution of Trust | ncase/trust `6ec45d73befdb922bd40654dd1c1c903a953562f`，social/thumbnail.png | 作者图为 CC0；整个项目并非所有资产都可商用，音频有 CC BY-NC 与 CC Sampling+，字体另授权 |

版权与许可原文保存在 vendor/notices。每条资源的 source、preview.source、sources 与最近核验日期见资源清单。预览呈现真实第三方作品，生成的原创个人网站不包含这些第三方品牌、图片或文案。

## 组件集成

Magic UI 固定版本 `2ef6969696aa8ddea19dbaf9a77536285e318694` 的 Particles、OrbitingCircles、BlurFade 原始 TSX 已保存到 vendor/magicui，MIT 原文同时保存。检查了三段源代码的导入、事件、Canvas/动画逻辑和网络访问；未发现主动外网请求。构建器将 React、Motion 和必要工具函数打包，演示通过 sandbox 仅 allow-scripts 的 iframe 运行，未启用 allow-same-origin；演示 CSP 拒绝网络连接、表单与外部脚本。主应用不执行导入资源代码。

可调整粒子数量、颜色、时长，并暂停动效。Particles 有一处已标注的本地修复：上游 resizeCanvas 与 drawParticles 连续创建了两组粒子，已移除前者的重复创建。导出的动态演示内嵌 Magic UI 和所有打包运行依赖的许可原文。Three.js 示例只登记具体 example 文件路径、blob SHA 和 MIT 代码许可证；纹理、模型与字体不自动包含在代码许可中。其余 Magic UI 组件也未被标记为本地集成。全部具体入口见 CSV/JSON 清单。

## 调研平台与采用决定

| 平台 | 本次实际结果 | 使用方式 |
| --- | --- | --- |
| Awwwards | 已读取 Bruno 的具体作品页 https://www.awwwards.com/sites/brunos-portfolio | 作为发现与署名来源；不复制平台截图 |
| Siteinspire | 已读取 portfolio 分类并核实具体条目入口 | 作为下一轮具体作品发现渠道；未批量抓取截图 |
| Land-book | 搜索找到使用条款入口，直接读取不完整 | 未取得图片再分发依据，未下载图像 |
| Godly | 当前工具读取未成功 | 不伪造案例或声称已验证；保留为后续渠道 |
| Lapa Ninja | about 页面说明精选网站及截图版权归属 | 只利用具体作品链接；未再分发其截图 |
| Codrops | 官方 licensing 页面说明演示通常 MIT、另有例外；设计素材另有规则 | 不以平台总说明替代每个仓库许可证；本批未集成其代码 |
| GitHub | 已读取具体仓库、树、README 与许可证；能取回作者授权图 | 作为主要来源与可复用性证据，公开仓库本身不代表授权 |
| React Bits | LICENSE.md 为 MIT + Commons Clause，有出售/分发组件库的额外限制 | 未把其源码放入 TasteCraft 组件库，不能简单标为纯 MIT |
| Magic UI | 已核验 MIT 与具体文件，固定版本 | 首批三项隔离集成；17 项具体源码目录记录 |
| Motion Primitives | README 声称 MIT，但当次具体 LICENSE.md 读取 404 | 暂不集成，待补齐实际许可文件 |
| Aceternity UI | 当次工具未成功读取许可页 | 暂不集成，不从外观推断许可 |
| CodePen | 当次工具未成功读取许可页 | 暂不嵌入或复制具体 Pen，需逐条核验 |
| Three.js Examples | 读取官方 examples 目录和 LICENSE | 13 个具体示例来源与 blob SHA；未在主应用运行 |

Takuya Matsuyama 的体素狗模型明确采用 CC BY-NC-ND，作者说明不可用于自己的站点。因此仅登记主页参考，不下载或使用其狗模型、贴图和预览图。

## 本轮互联网按需发现实证

在首次目录之外，真实搜索并打开了 Max Böck 的个人站和 GitHub README。发现其个人内容组织与主题切换可作为低负担交互参考；作者允许署名复用部分代码，禁止整站换内容发布。本次将其标为 restricted，并不复制截图。记录位于 artifacts/research/mxb-2026-12-08.json，实测导入与锁定保留结果位于 artifacts/live-discovery-result.json。

这份归档是当次真实搜索证据，离线重放不代表重新联网。界面不把本地规则排名写成模型回答。后续每轮搜索应从用户目标和反馈生成新条件，再由实际宿主工具执行。

## 仍需补齐

- 26 个网站的授权预览、完整视觉评估与实时交互核验。
- 已登记但未集成组件的运行、可访问性、性能、外部资产检查。
- 30 个网站中的具体制作团队：部分只确认站点作者或品牌，不推测代理商。
- 浏览器运行截图；当前宿主浏览器工具因 CODEX_CLI_PATH 错误无法连接。
