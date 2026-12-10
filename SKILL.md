---
name: agares-motion-skill
description: >-
  Agares Motion Studio (v5.1.1) — 口播去 AI 味体检 + 36 high-density Canvas2D
  motion-graphics components across 4 visual worldviews, real screenshot 2.2x
  optical magnifier, zero-royalty WebAudio cinema Foley SFX mixed into offline
  H.264 MP4, proportional multi-scene timeline with full Ctrl+Z undo, Alpha
  transparent WebM/PNG export for Jianying/CapCut overlay, and scenes.json batch import.
---

# Agares Motion Studio（`agares-motion-skill` v5.1.1）

纯静态零依赖 Canvas2D 动效工作台与 AI 分镜 Skill，打通 **口播去 AI 味体检（`checker.html`）→ 36 款高密度组件（`#01`～`#36`）与 4 套世界观 → 离线 H.264 MP4（含配音 MP3/WAV 混音与 SRT 自动切幕）+ Alpha 透明底 WebM 双格式直出**。

---

## 一、4 套视觉世界观（选片前先锁死一套，全片保持一致）

| `skin` ID | 名称 | 核心配色与质感 | 适合内容 |
|---|---|---|---|
| `dark-cinema` | 暗夜影院 | `#07090F` 黑底 + `#F5B83D` 黑金 / `#38BDF8` 冰蓝 | 深度科技拆解、发布会级开场、硬核数据对比 |
| `warm-editorial` | 暖纸编辑部 | `#F4EDE1` 暖纸底 + `#C8402F` 朱红 + `#1A1714` 炭墨 | 观点暴论、账单/核验单、深度口播专栏 |
| `swiss-white` | 瑞士白画廊 | `#FFFFFF` 纯白 + 1px 细线 + `#E9FF26` 荧光黄 | 公告原文举证、白板算账、极简现代工具测评 |
| `cyber-terminal` | 极客终端 | `#0A0E14` 深炭底 + `#00F0FF` 荧光青 + `#22C55E` 绿标 | 代码实操、终端命令验收、报错翻车排雷 |

---

## 二、A / B / C / D 四机位选镜规则（AI 自动配片必守）

当用户只给一段口播稿或一个选题时，AI 应先读取 `catalog.json`，锁定 1 套世界观，再按 **「A 开场钩子 → B/C 证据与架构推进 → D 特写插镜节奏重拍 → A/B 收口」** 的节奏挑选 **4～6 个不重复组件** 组成 `scenes.json`：

- **A 机位（情绪 / 观点，3.4–4.2s）**：负责拉高停留与情绪爆发
  - `#01 hero-wall`（斜向卡片墙爆发）
  - `#02 chapter-slam`（黑栏巨号章节揭示）
  - `#04 kinetic-counter`（斜体巨字数字冲刺）
  - `#10 hero-triptych`（三联屏主视觉展示）
  - `#18 quote-impact`（大字金句弹性暴击）
  - `#20 cta-outro`（结尾资料领取引导）
  - `#28 perspective-triptych-pro`（3D 透视三联屏 Pro）
  - `#33 tag-cloud-question`（标签矩阵散开问号）
- **B 机位（实操 / 证据，3.6–4.2s）**：负责一手证据、工具界面与踩坑举证
  - `#07 terminal-hud`（极客终端实跑验收）
  - `#15 hud-callout`（全屏界面 HUD 推镜）
  - `#16 evidence-highlight`（公告证据荧光划重点）
  - `#24 red-box-magnifier`（红框局部聚焦放大镜）
  - `#26 error-crash-popup`（报错翻车弹窗）
  - `#27 audit-stamp-card`（步骤逐项打勾红章落版）
  - `#29 receipt-verdict`（账单小票滚入结论）
- **C 机位（架构 / 对比，4.0–4.4s）**：负责原理拆解、资金流向与方案对决
  - `#03 grid-matrix`（3×3 工具矩阵聚焦）
  - `#05 cost-formula`（极客白板成本算账）
  - `#06 duel-split`（对角斜切红绿对决）
  - `#08 stamp-checklist`（流程打勾红章核验）
  - `#09 bar-race`（立体柱状图冠军冲顶）
  - `#11 node-flow`（四节点架构动态流）
  - `#12 chat-duel`（双屏真聊天框对比）
  - `#13 ring-gauge`（环形评分仪表盘）
  - `#14 layer-stack`（等轴测四层架构解剖）
  - `#19 timeline-roadmap`（四阶段演进路线图）
  - `#21 pixel-quest-bar`（像素闯关进度条）
  - `#22 flow-sankey`（资金/数据流向连线）
  - `#23 rank-race-bars`（排名赛跑条）
  - `#25 vs-clash-cards`（双方案硬刚 VS 对决卡）
  - `#30 price-curve-tiers`（折线走势四档点亮）
- **D 机位（0.8–2.0s 特写插镜，透明叠加专精）**：负责打破视觉疲劳，适合直接开启 `transparentBg: true` 导出 Alpha WebM 叠加在实拍/录屏原片上方
  - `#17 color-wipe`（高饱和色卡快切转场，1.8s）
  - `#31 revenue-wheels`（独立数字滚轮落版，2.0s）
  - `#32 breaking-ticker-banner`（红底快讯横条插镜，1.8s）
  - `#34 skill-badge-pipeline`（黑金 Skill 六工序名牌，2.0s）
  - `#35 kpi-flash-badge`（核爆数据角标插镜，1.6s）
  - `#36 verdict-strike-slam`（错判划掉反杀结论，2.0s）

### 硬性编排约束
1. 相邻两幕禁止使用同一 `type`；优先实现 **A → B/C → D → C/B → A** 的机位交替。
2. D 机位镜头 `duration` 控制在 `0.8`～`2.0` 秒之间；如需叠在剪映实拍/录屏上方，顶层 JSON 设置 `"transparentBg": true`。
3. 每幕 `subtitle` 去掉标点用空格断句，长度 12～24 字，并给出 `subtitleHighlight`（2～5 字高亮关键词）；严禁“大家好 / 赋能 / 综上所述”等 AI 味套话。
4. 若未提供真实数据，必须明确标注示意或使用可验证的口径。

---

## 三、页面与编程接口（`catalog.json` & `window.warmOrangeStudio`）

- `index.html`：支持按 **A/B/C/D 机位**、**4 套视觉世界观**、分类与关键词实时筛选并预览 60fps 动效。
- `studio.html`：支持 `?id=25&ar=16:9&skin=dark-cinema&transparent=1`，提供棋盘格 **Alpha 透明通道预览与 WebM/PNG 导出**、**9:16 安全区红线**、**导入 scenes.json 多幕连播**。
- `catalog.json`：每款组件均包含统一字段：`id`、`type`、`name`、`cameraSlot`、`recommendedThemes`、`supportsTransparent`、`defaultSkin`、`heroFrame`、`defaultData`。

```js
window.warmOrangeStudio.selectComponent('25');
window.warmOrangeStudio.setSkin('dark-cinema');
window.warmOrangeStudio.setTransparentBg(true);
window.warmOrangeStudio.setSafeZone(true);
window.warmOrangeStudio.importScenesJson(scenesJsonObj);
await window.warmOrangeStudio.exportMP4('agares_reel');
await window.warmOrangeStudio.exportWebM('agares_reel');
```
