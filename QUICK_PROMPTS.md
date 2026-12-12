# 快速上手提示词模板（豆包 / DeepSeek / ChatGPT / Claude / Codex 通用）

> 不会写代码也能 10 秒出片！直接复制下面任意一段提示词发给 AI，把生成的 JSON 粘贴进 `studio.html` 的 **「粘贴 scenes.json」**，立刻看到带电影拟音与逐词 Karaoke 字幕的多幕连播效果，一键导出 H.264 MP4、**纯绿幕 `#00FF00` MP4（剪映 1 秒色度去底）** 或 **32 位透明 PNG 序列 ZIP（100% 零黑底）**，还能点顶部 **「🔗 分享模板链接」** 生成一条 `#s=...` 链接与本地二维码发给朋友直接复刻！
>
> **小技巧 1（网页版 Screen Studio）**：把电脑录屏 `.mp4/.webm` 拖进 `studio.html` 画布（或点「🔴 浏览器一键录屏」），在画布任意位置点一下即可添加 2.2× 弹簧放大镜与点击涟漪，自带 Whoosh 拟音直出 MP4！
> **小技巧 2（干声自动卡点）**：如果你已经录好了口播干声（WAV/MP3/M4A），连提示词都不用写——直接把音频拖进 `studio.html` 画布，点 **「🎙️ 自动语音切幕配镜」** 即可 3 秒离线自动卡点配镜！

---

## 模板 1：一键复制给 Codex / Claude Code / Antigravity（Agent 推荐）

```text
请安装并使用 GitHub 上的 Skill：junzixie/agares-motion-skill
先读取它的 SKILL.md 和 catalog.json，按 A/B/C/D 四机位规则，把下面选题/口播稿配成一套 5 幕 scenes.json：
- 画幅：9:16（横屏教程请改成 16:9）
- 世界观：从 dark-cinema / warm-editorial / swiss-white / cyber-terminal 选 1 套统一全片
- 可选品牌主色：accentColor 填一个标准六位十六进制色值（如 "#FF8A3D"）
- 硬要求：必须包含至少 1 个 D 机位（1.6~2.0s）短插镜；相邻两幕禁止同 type；subtitle 去掉标点用空格断句并给出 2~5 字 subtitleHighlight。

【我的选题/口播稿】：
（在这里贴你的选题或口播稿）
```

---

## 模板 2：给网页版 AI（豆包 / DeepSeek / ChatGPT / Kimi）10 秒生成合规 `scenes.json`

```text
你现在是短视频动效分镜导演。请严格按下方 Schema，把我的口播稿配成 5 幕标准 JSON（我要直接粘贴进 Agares Motion Studio 的「粘贴 scenes.json」导出 MP4）。

【唯一允许使用的 36 款组件 type（严禁自造 type）】
- A 机位（情绪开场/金句/收尾，3.4~4.2s）：
  hero-wall | chapter-slam | kinetic-counter | hero-triptych | perspective-triptych-pro | tag-cloud-question | quote-impact | cta-outro
- B 机位（实操/放大镜/报错/账单，3.6~4.2s）：
  terminal-hud | hud-callout | evidence-highlight | red-box-magnifier | error-crash-popup | audit-stamp-card | receipt-verdict
- C 机位（架构/流向/VS对比/图表，4.0~4.4s）：
  grid-matrix | cost-formula | duel-split | stamp-checklist | bar-race | node-flow | chat-duel | ring-gauge | layer-stack | timeline-roadmap | pixel-quest-bar | flow-sankey | rank-race-bars | vs-clash-cards | price-curve-tiers
- D 机位（节奏插镜/透明叠片，1.6~2.0s）：
  color-wipe | revenue-wheels | breaking-ticker-banner | skill-badge-pipeline | kpi-flash-badge | verdict-strike-slam

【硬性输出规范】
1. 顶层结构：
   {"title":"项目名","aspectRatio":"9:16","skin":"dark-cinema","accentColor":"#FF8A3D","transparentBg":false,"fps":30,"scenes":[...]}
2. skin 只能从 dark-cinema / warm-editorial / swiss-white / cyber-terminal 选 1 个；节奏按 A -> B -> C -> D -> A 编排，相邻两幕禁止同 type。
3. 每幕必须包含：type、duration（数字）、组件核心标题/列表字段、subtitle（12~24 字，去标点用空格断句）、subtitleHighlight（2~5 字关键词）。
4. 只输出纯 JSON 代码块，不要输出任何额外解释文字或注释。

【我的口播稿】：
（在这里粘贴你的口播稿）
```

---

## 模板 3：双星联动（先去 AI 味体检，再出动效 JSON）

```text
请分两步帮我处理下面这段口播草稿：
第 1 步（去 AI 味口播改写）：
- 删掉“大家好/今天聊聊/然而/因此/赋能/重塑/综上所述/王炸”等 AI 套话；
- 开头前 3 秒直接抛反差数字或痛点，单句不超过 32 字，一句一行。

第 2 步（生成 Agares Motion Studio scenes.json）：
- 把改写后的口播稿按 A -> B -> C -> D -> A 节奏配成 5 幕标准 JSON；
- skin 从 dark-cinema / warm-editorial / swiss-white / cyber-terminal 选 1 套，相邻两幕禁止重复 type；
- 只使用以下合法 type：hero-wall / red-box-magnifier / vs-clash-cards / flow-sankey / receipt-verdict / cost-formula / error-crash-popup / terminal-hud / kpi-flash-badge / verdict-strike-slam / breaking-ticker-banner / quote-impact / cta-outro。

【我的原始草稿】：
（在这里粘贴你的草稿）
```

---

## 模板 4：透明通道（Alpha）叠加剪映专用 3 幕短插镜包

```text
请为我的实拍/录屏视频生成 3 幕「Alpha 透明通道叠加插镜」scenes.json：
- 顶层设置 "transparentBg": true，画幅 "9:16"，世界观 "cyber-terminal"（或 "dark-cinema"），fps: 30
- 第 1 幕：kpi-flash-badge（duration: 1.6，突出核心提效倍数或实测数据）
- 第 2 幕：breaking-ticker-banner（duration: 1.8，突出突发提醒或关键转折）
- 第 3 幕：verdict-strike-slam（duration: 2.0，划掉常见误区并砸出反杀结论）
只输出合法纯 JSON，不要解释文字。导入 studio.html 后点击「导出透明 WebM」即可直接拖进剪映画中画，免绿幕抠像。

【我的视频核心数据与结论】：
（在这里写你的核心数字、误区和结论）
```
