# 快速上手提示词模板（小白零代码直接复制）

> 不管你用的是 **Antigravity / Codex / Claude Code**，还是网页版 **豆包 / DeepSeek / ChatGPT**，直接复制下面任意一段提示词即可生成可导入 `studio.html` 的标准 `scenes.json`；开启 **「🏁 透明底：开」** 还能直接导出带 Alpha 透明通道的 `*_alpha.webm` 拖进剪映叠加实拍原片！

---

## 模板 1：一句话复制给 Codex / Claude Code / Antigravity（推荐）

```text
请安装并使用 GitHub 上的 Skill：junzixie/agares-motion-skill
读取它的 SKILL.md 和 catalog.json，按 A/B/C/D 四机位规则，帮我把下面选题/口播稿配成 5 幕 scenes.json：
- 画幅：9:16（如需横屏改 16:9）
- 世界观：从 dark-cinema / warm-editorial / swiss-white / cyber-terminal 选 1 套统一全片
- 必须包含至少 1 个 D 机位（0.8~2.0s）短插镜，相邻两幕禁止同 type，去掉字幕标点用空格断句。

【我的选题/口播稿】：
（在这里写你的选题或口播稿）
```

---

## 模板 2：给网页版 AI（豆包 / DeepSeek / ChatGPT）自动配 5 幕大片

```text
你现在是短视频动效分镜导演。请从 Agares Motion Skill 的 36 款组件中，为下面口播稿挑选 5 个不重复的组件，输出标准 JSON（可直接粘贴进 studio.html 的「导入 scenes.json」）。

按 A/B/C/D 四机位挑选：
- A 机位（情绪/观点）：hero-wall / chapter-slam / kinetic-counter / hero-triptych / perspective-triptych-pro / tag-cloud-question / quote-impact / cta-outro
- B 机位（实操/证据）：terminal-hud / hud-callout / evidence-highlight / red-box-magnifier / error-crash-popup / audit-stamp-card / receipt-verdict
- C 机位（架构/对比）：grid-matrix / cost-formula / duel-split / stamp-checklist / bar-race / node-flow / chat-duel / ring-gauge / layer-stack / timeline-roadmap / pixel-quest-bar / flow-sankey / rank-race-bars / vs-clash-cards / price-curve-tiers
- D 机位（0.8-2s 特写插镜）：color-wipe / revenue-wheels / breaking-ticker-banner / skill-badge-pipeline / kpi-flash-badge / verdict-strike-slam

要求：
1. 顶层结构：{"title":"...","aspectRatio":"9:16","skin":"dark-cinema","transparentBg":false,"fps":30,"scenes":[...]}
2. 世界观从 dark-cinema / warm-editorial / swiss-white / cyber-terminal 选 1 个。
3. 相邻两幕不能同 type；D 机位镜头 duration 设为 1.6~2.0；每幕给出 subtitle（无标点空格断句）和 subtitleHighlight（2~5字）。
4. 只输出纯 JSON，不要任何解释文字。

【我的口播稿】：
（在这里粘贴你的口播稿）
```

---

## 模板 3：透明通道（Alpha）叠加剪映专用短插镜包（3 幕）

```text
请用 Agares Motion Skill 生成 3 幕专门叠在口播原片上方的「透明通道插镜」scenes.json：
- 顶层设置 "transparentBg": true，画幅 "9:16"，世界观 "cyber-terminal"（或 "dark-cinema"）
- 第 1 幕：kpi-flash-badge（1.6s，突出核心提效倍数或数据）
- 第 2 幕：breaking-ticker-banner（1.8s，突出突发提醒或关键转折）
- 第 3 幕：verdict-strike-slam（2.0s，划掉常见误区并砸出反杀结论）
只输出合法纯 JSON，导入 studio.html 后可直接导出 *_alpha.webm 拖进剪映画中画。

【主题关键词】：
（在这里写你的视频主题）
```
