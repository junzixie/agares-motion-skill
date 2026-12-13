# 快速上手提示词模板（Agent / 大模型通用）

> 把下面任意一段提示词复制发给你的 AI 编程助手或大模型，即可基于本仓库的 **48 款 Canvas2D 动效组件（`#01`～`#48`）** 生成标准合规的 `scenes.json` 分镜配置。

---

## 模板 1：给 Codex / Claude Code / Antigravity / Cursor（Agent 推荐）

```text
请读取本项目根目录的 SKILL.md 和 catalog.json，按 A/B/C/D 四机位规则，把下面选题/口播稿配成一套 5 幕 scenes.json：
- 画幅：16:9（竖屏请改成 9:16）
- 世界观：从 dark-cinema / warm-editorial / swiss-white / cyber-terminal 选 1 套统一全片
- 可选品牌主色：accentColor 填一个标准六位十六进制色值（如 "#FF8A3D"）
- 硬要求：必须包含至少 1 个 D 机位（1.6~2.0s）短插镜；相邻两幕禁止同 type；subtitle 去掉标点用空格断句并给出 2~5 字 subtitleHighlight。

【我的选题/口播稿】：
（在这里粘贴你的选题或口播稿）
```

---

## 模板 2：给网页版大模型（豆包 / DeepSeek / ChatGPT / Kimi）直接生成标准 `scenes.json`

```text
你现在是短视频动效分镜导演。请严格按下方 Schema，把我的口播稿配成 5 幕标准 JSON。

【唯一允许使用的 48 款组件 type（严禁自造 type）】
- A 机位（情绪开场/金句/收尾，3.4~4.2s，11 款）：
  hero-wall | chapter-slam | kinetic-counter | hero-triptych | quote-impact | cta-outro | perspective-triptych-pro | tag-cloud-question | presenter-pip | laptop-phone-showcase | polaroid-fan-stack
- B 机位（实操/放大镜/代码/聊天/报错，3.6~4.2s，12 款）：
  terminal-hud | hud-callout | evidence-highlight | red-box-magnifier | error-crash-popup | audit-stamp-card | receipt-verdict | code-diff-morph | search-prompt-send | imessage-thread | ink-sketch-callout | cursor-click-tour
- C 机位（架构/流向/VS对比/图表，4.0~4.4s，16 款）：
  grid-matrix | cost-formula | duel-split | stamp-checklist | bar-race | node-flow | chat-duel | ring-gauge | layer-stack | timeline-roadmap | pixel-quest-bar | flow-sankey | rank-race-bars | vs-clash-cards | price-curve-tiers | agent-steps-live
- D 机位（节奏插镜/透明叠片，0.8~2.0s，9 款）：
  color-wipe | revenue-wheels | breaking-ticker-banner | skill-badge-pipeline | kpi-flash-badge | verdict-strike-slam | kinetic-caption-pop | social-follow-card | slot-machine-metric

【硬性输出规范】
1. 顶层结构：
   {"title":"项目名","aspectRatio":"16:9","skin":"dark-cinema","accentColor":"#FF8A3D","transparentBg":false,"fps":30,"scenes":[...]}
2. skin 只能从 dark-cinema / warm-editorial / swiss-white / cyber-terminal 选 1 个；节奏按 A -> B/C -> D -> C/B -> A 编排，相邻两幕禁止同 type。
3. 每幕必须包含：type、duration（数字）、组件核心标题/列表字段、subtitle（12~24 字，去标点用空格断句）、subtitleHighlight（2~5 字关键词）。
4. 只输出纯 JSON 代码块，不要输出任何额外解释文字或注释。

【我的口播稿】：
（在这里粘贴你的口播稿）
```

---

## 模板 3：透明底（Alpha）3 幕节奏短插镜配置

```text
请为我的视频生成 3 幕透明背景短插镜 scenes.json：
- 顶层设置 "transparentBg": true，画幅 "9:16"，世界观 "cyber-terminal"（或 "dark-cinema"），fps: 30
- 第 1 幕：kpi-flash-badge（duration: 1.6，突出核心实测数据）
- 第 2 幕：breaking-ticker-banner（duration: 1.8，突出关键转折）
- 第 3 幕：verdict-strike-slam（duration: 2.0，划掉常见误区并给出反杀结论）
只输出合法纯 JSON，不要解释文字。

【我的核心数据与结论】：
（在这里写你的核心数字、误区和结论）
```
