# 宿主与工作台协议

本地服务不包含模型 API。宿主是真实 Codex 会话；CLI 和网页读写同一个 `.tastecraft/project.json`。联网能力只在宿主实际探测并登记后显示，记录一小时失效。页面不自行启动搜索进程。

## 命令

在仓库目录执行 `npm run tc -- tasks` 得到 projectId、revision、pending tasks、原始目标、动态 queries、保留项和上传文件路径。其他命令见根 README。测试或其他项目可附加 `--state-dir PATH`。

通过 JSON 文件提交用户选择（使用当前 revision）：

```json
{"revision":0,"action":{"type":"select","resourceId":"henry","dimension":"layout","note":"只喜欢它的空间组织"}}
```

其他动作：request、favorite、reject、lock、remove、undo、round、skip、feature、component、reference、search。每次动作成功后读取新 revision。锁定的维度必须先解锁才能替换或删除；生成原型不改变选择版本。并发写入使用文件锁与版本比较，冲突返回 409。

## 能力记录

将真实本轮探测结果写到文件，执行 `capabilities FILE`。示例字段如下（时间必须替换为实际执行时间，值必须据实填写）：

```json
{"provider":"Codex 当前宿主","checkedAt":"实际 ISO 时间","search":true,"vision":true,"browser":false,"evidence":["本轮成功调用的搜索工具及返回来源","本轮图片读取结果","浏览器失败原因"]}
```

能力登记不是自动连通模型。未登记、已过期或工具不可用时，工作台使用本地已审核目录，允许保存任务等待宿主继续。

## 发布真实推荐

先创建 discover 任务，再实际调用搜索与来源读取工具，最后执行 `publish FILE`。以下为**协议形状示例，不是搜索结果**：

```json
{
  "contextRevision": 8,
  "taskId": "从 tasks 返回的真实任务 ID",
  "layer": "direction",
  "reason": "为什么这些实际作品符合本轮反馈",
  "recommendedIds": ["已核验资源的真实 ID"],
  "resources": [],
  "evidence": {
    "tool": "实际使用的工具名",
    "query": "实际检索条件",
    "checkedAt": "实际 ISO 时间",
    "sources": [{"url":"https://实际来源地址","finding":"核验了什么"}]
  }
}
```

可以推荐已收录资源，但证据必须来自这次实际检索。新资源必须有唯一 id、kind（website/component）、name、author、summary、url（具体作品）、source、tags 数组、family、rights.code/rights.license 与 verification.date。可复用代码还需要 rights.licenseUrl。建议填写 scenes、elements、tech.observed/tech.inferred 和 sources。

每条来源的许可检查只覆盖实际读取到的范围；不能用“GitHub 公开”代替授权。不能拿资源平台首页代替具体作品。元数据只经来源检查时，不能称为视觉审核通过。

新资源的预览默认 external-only。若作者明确允许远程图片展示，preview.url 必须是 http(s)，preview.permission 记录依据。CLI 禁止导入本地执行代码、本地路径预览与 localDemo；本地集成必须另走代码审查和 allowlist 修改。前端不会执行导入记录中的脚本。

## 发布参考分析

处理 analyze-reference 任务时，evidence 同上，另提供：

```json
{"analyses":[{"referenceId":"已保存的参考 ID","observed":["实际看见的视觉事实"],"inferred":["尚未核验的实现推测"],"verified":["有源码/文档证明的实现方式"]}]}
```

三类数组必须明确分开。无法读取视频时不要假称逐帧分析。上传路径仅供本地宿主访问；UI 通过限定媒体路由预览。

## 并发与故障

状态写入使用临时文件原子 rename 和 `project.lock` 跨进程互斥。409 时读取最新状态后重新决策。进程异常退出可能留下锁文件：先核对文件中的 PID 对应进程已经结束，再由维护者移除该锁；不能为绕过正在运行的写入而强制删除。

退出 Codex 不会自动取消项目。下次调用先读取 status/tasks。不会将保存中的任务伪装成已完成的联网搜索。
