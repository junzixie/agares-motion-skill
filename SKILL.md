---
name: agares-motion-skill
description: >-
  Pure high-density motion-graphics component library Skill (20 cinematic
  OrenCut-level Canvas components across 6 skins, live browser preview,
  form-based text/number editing, scenes.json batch import, 9:16 safe-zone guide,
  WebM/PNG export, and machine-readable catalog.json).
---

# Agares Skill 组件动效库（`agares-motion-skill`）

纯粹的高视觉密度动效组件库 Skill，包含 20 款大片级动效组件（`#01`～`#20`）：
- `#01` 斜向缩略图墙 + 巨字爆发 + 悬浮增长曲线（`hero-wall`）
- `#02` 黑栏推进 + 巨型章节号落下 + 白页标题揭示（`chapter-slam`）
- `#03` 3×3 工具矩阵卡片墙 + 焦点放大高亮（`grid-matrix`）
- `#04` 蓝白斜体巨型数字冲刺 + 荧光黄签砸落（`kinetic-counter`）
- `#05` 极客白板成本算账 + 红线划旧 + 紫标底价（`cost-formula`）
- `#06` 对角斜切双色舞台 + VS 徽章红绿对决（`duel-split`）
- `#07` 极客终端逐行实跑 + 绿色 PASS 印章（`terminal-hud`）
- `#08` 流程卡逐项打勾 + 红色印章弹性砸落（`stamp-checklist`）
- `#09` 立体渐变柱状图冲顶 + 冠军光柱标注（`bar-race`）
- `#10` 3D 透视三联屏展示 + 主视觉焦点居中（`hero-triptych`）
- `#11` 暗切亮 4 节点架构流 + 动态箭头串联（`node-flow`）
- `#12` 双屏真聊天框对比（普通问法 vs 套 Skill）（`chat-duel`）
- `#13` 环形仪表盘评分爆表 + 三维进度条体检（`ring-gauge`）
- `#14` 3D 等轴测四层结构堆叠 + L3 金签聚焦（`layer-stack`）
- `#15` 全屏界面推镜 + 青色 HUD 指示线标注（`hud-callout`）
- `#16` 网页/公告证据荧光笔划重点 + 信源印章（`evidence-highlight`）
- `#17` 高饱和色卡斜扫转场 + 巨字重拍（`color-wipe`）
- `#18` 大字金句弹性暴击 + 关键词反白高亮（`quote-impact`）
- `#19` 4 阶段时间轴 / 演进路线图（`timeline-roadmap`）
- `#20` 结尾资料领取 / 行动引导卡（`cta-outro`）

## 页面结构
- `index.html`：三列可视化缩略图展厅（点击画面直接播放 60fps 动效，点右下角跳 Studio）
- `studio.html`：三栏在线编辑器（`?id=01&ar=16:9&skin=obsidian-dark`，表单实时改字改数 + 粘贴 `scenes.json` 批量连播 + `9:16` 安全区红线开关 + 导出 WebM / PNG）
- `catalog.json`：机器可读组件清单
- `QUICK_PROMPTS.md`：给零代码新手直接复制到豆包 / DeepSeek / Claude 的提示词模板

## AI 自动挑组件选镜规则（让 AI 自动配整条视频）

当用户只给一段口播稿或一个选题、未指定组件编号时，AI 应读取 `catalog.json` 并按以下规则自动挑选 **4～6 个不重复组件** 组成 `scenes.json`：

| 口播段落意图 | 优先选用组件 |
|---|---|
| 开场战绩/爆款数据/强结果吸睛 | `#01`（`hero-wall`）或 `#10`（`hero-triptych`） |
| 章节切换 / 抛出大主题破题 | `#02`（`chapter-slam`） |
| 盘点多个工具/模型/方案选 1 个主推 | `#03`（`grid-matrix`） |
| 强调单一核心数字翻倍/暴涨 | `#04`（`kinetic-counter`） |
| 算钱/成本对比/省钱省时算账 | `#05`（`cost-formula`） |
| 两种做法优劣对决 / 痛点反差 | `#06`（`duel-split`）或 `#12`（`chat-duel`） |
| 演示命令运行/脚本实跑/全绿验收 | `#07`（`terminal-hud`） |
| 拆解工作流步骤 / 系统分层原理 | `#11`（`node-flow`）或 `#14`（`layer-stack`） |
| 聚焦某一行关键配置/实操标注 | `#15`（`hud-callout`） |
| 引用官网公告/原文举证划重点 | `#16`（`evidence-highlight`） |
| 打破视觉疲劳的 1~2 秒高饱和快切转场 | `#17`（`color-wipe`） |
| 抛出核心暴论 / 高亮金句观点 | `#18`（`quote-impact`） |
| 展示时间演进 / 版本迭代 / 阶段路线图 | `#19`（`timeline-roadmap`） |
| 多维度打分 / 方案横向实测排名 | `#09`（`bar-race`）或 `#13`（`ring-gauge`） |
| 结尾清单汇总 / 资料领取引导收口 | `#08`（`stamp-checklist`）或 `#20`（`cta-outro`） |

**硬性约束**：相邻两幕禁止使用同一组件类型；每幕口播控制在 20～45 字自然口语，严禁“大家好 / 赋能 / 综上所述”等 AI 味套话；未提供真实数据时须注明示意。

## 给 AI Agent 的调用方式
1. 读取根目录 `catalog.json` 获取 `components`（`id`: `"01"`～`"20"`）与对应 `defaultData` 字段结构；
2. 输出匹配该组件 `type` 的标准 `scenes.json`（用户可在 `studio.html` 点「导入 scenes.json」直接连播并导出整片），或在浏览器中通过 `window.warmOrangeStudio` 接口操作：

```js
window.warmOrangeStudio.selectComponent('16');
window.warmOrangeStudio.setSafeZone(true);
window.warmOrangeStudio.importScenesJson(scenesJsonObj);
await window.warmOrangeStudio.exportWebM('agares_reel');
```
