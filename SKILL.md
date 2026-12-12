---
name: agares-motion-skill
description: >-
  Agares Motion Studio (v5.4) — 48 Canvas2D motion components across 4 visual worldviews
  (expanded with presenter PIP, kinetic caption pop, code diff morph, AI search prompt
  send, agent steps, laptop+phone showcase, iMessage thread, ink sketch callout, polaroid
  fan stack, social follow card, slot-machine metric & cursor click tour) + Web Screen
  Studio click-zoom & 2.2x optical magnifier + discrete integer-frame Karaoke subtitle
  burn-in + zero-backend #s=... share link & SVG QR + Jianying 100% zero-black-bg export
  + offline WAV/MP3 voice-beat auto-cutting + spoken copy humanizer.
---

# Agares Motion Studio（`agares-motion-skill` v5.4）

纯静态零依赖 Canvas2D 动效工作台与 AI 分镜 Skill，打通 **口播去 AI 味体检与对比分享卡（`checker.html`）→ 网页版 Screen Studio 录屏弹簧放大镜 / 干声 WAV/MP3 离线切幕 / 5 套一键预设 → 48 款高密度组件（`#01`～`#48`）+ 离散整数帧逐词 Karaoke 字幕 → 零后端 `#s=` 模板分享链接 & 本地 SVG 二维码 → 离线 H.264 MP4 / 纯绿幕 `#00FF00` MP4 / 32 位透明 PNG 序列 ZIP 全链路直出**。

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
  - `#37 presenter-pip`（安全区真人画中画角标）
  - `#42 laptop-phone-showcase`（笔记本+手机双屏联动推镜）
  - `#45 polaroid-fan-stack`（拍立得卡片扇形翻涌展示）
- **B 机位（实操 / 证据，3.6–4.2s）**：负责一手证据、工具界面与踩坑举证
  - `#07 terminal-hud`（极客终端实跑验收）
  - `#15 hud-callout`（全屏界面 HUD 推镜）
  - `#16 evidence-highlight`（公告证据荧光划重点）
  - `#24 red-box-magnifier`（红框局部聚焦放大镜）
  - `#26 error-crash-popup`（报错翻车弹窗）
  - `#27 audit-stamp-card`（步骤逐项打勾红章落版）
  - `#29 receipt-verdict`（账单小票滚入结论）
  - `#39 code-diff-morph`（玻璃代码块红删绿增 Diff）
  - `#40 search-prompt-send`（AI 搜索打字发送与流式回答）
  - `#43 imessage-thread`（手机聊天气泡流与正在输入）
  - `#44 ink-sketch-callout`（手绘红圈与荧光笔划重点）
  - `#48 cursor-click-tour`（模拟光标点击与快捷键提示）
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
  - `#41 agent-steps-live`（AI Agent 自主执行步骤树）
- **D 机位（0.8–2.0s 特写插镜，透明叠加专精）**：负责打破视觉疲劳，适合直接开启 `transparentBg: true` 导出 Alpha WebM 叠加在实拍/录屏原片上方
  - `#17 color-wipe`（高饱和色卡快切转场，1.8s）
  - `#31 revenue-wheels`（独立数字滚轮落版，2.0s）
  - `#32 breaking-ticker-banner`（红底快讯横条插镜，1.8s）
  - `#34 skill-badge-pipeline`（黑金 Skill 六工序名牌，2.0s）
  - `#35 kpi-flash-badge`（核爆数据角标插镜，1.6s）
  - `#36 verdict-strike-slam`（错判划掉反杀结论，2.0s）
  - `#38 kinetic-caption-pop`（爆款逐词高亮弹跳字幕卡，2.0s）
  - `#46 social-follow-card`（博主卡片光标点击关注爆发，2.0s）
  - `#47 slot-machine-metric`（老虎机三列指标高速定格，2.0s）

### 硬性编排约束
1. 相邻两幕禁止使用同一 `type`；优先实现 **A → B/C → D → C/B → A** 的机位交替。
2. D 机位镜头 `duration` 控制在 `0.8`～`2.0` 秒之间；如需叠在剪映实拍/录屏上方，顶层 JSON 设置 `"transparentBg": true`。
3. 每幕 `subtitle` 去掉标点用空格断句，长度 12～24 字，并给出 `subtitleHighlight`（2～5 字高亮关键词）；严禁“大家好 / 赋能 / 综上所述”等 AI 味套话。
4. 若未提供真实数据，必须明确标注示意或使用可验证的口径。

---

## 三、页面与编程接口（`catalog.json` & `window.warmOrangeStudio`）

- `index.html`：支持按 **A/B/C/D 机位**、**4 套视觉世界观**、分类与关键词实时筛选并预览 60fps 动效，每张卡片带 **「⚡ 10 秒套用」** 快捷按钮直达 Studio。
- `studio.html`：支持 `?id=25&ar=16:9&skin=dark-cinema&transparent=1`、`?preset=ai-tool-demo` 以及 **`#s=...` 零后端压缩分享链接**，内置 **网页版 Screen Studio（`assets/screen-zoom.js`）**、**离散整数帧逐词 Karaoke 字幕烧录**、**一条链接复刻与本地纯 SVG 二维码（`assets/share-link.js`）**、**纯前端 PKZIP 透明 PNG 序列 ZIP（`assets/zip-store.js`）与 `#00FF00` 绿幕 MP4 导出**、**离线干声语音切幕（`assets/voice-beat.js`）**与 **5 套一键预设（`assets/presets.js`）**。
- `catalog.json`：每款组件均包含统一字段：`id`、`type`、`name`、`cameraSlot`、`recommendedThemes`、`supportsTransparent`、`defaultSkin`、`heroFrame`、`defaultData`。

```js
window.warmOrangeStudio.applyPreset('ai-tool-demo');
window.warmOrangeStudio.setBrandAccent('#FF8A3D');
window.warmOrangeStudio.setKaraokeMode('karaoke');
window.warmOrangeStudio.setGreenScreenBg(true);
const share = await window.warmOrangeStudio.generateShareLink();
await window.warmOrangeStudio.loadFromShareHash(share.hash);
await window.warmOrangeStudio.exportMP4('agares_reel');
await window.warmOrangeStudio.exportGreenScreenMP4('agares_reel');
await window.warmOrangeStudio.exportAlphaPngZip('agares_reel', { fps: 24 });
```
