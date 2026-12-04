# 快速上手提示词模板（零代码直接复制）

> 不管你用的是 **豆包 / DeepSeek / ChatGPT** 还是 **Claude Code / Codex / Cursor**，直接复制下面任意一段提示词，把【你的口播稿】替换进去，拿到 AI 输出的 `scenes.json` 后，打开 `studio.html` → 点击 **「导入 scenes.json」** 粘贴即可自动多幕连播并导出无水印 WebM！

---

## 模板 1：整段口播稿自动配 5 幕大片动效（最常用）

```text
你现在是短视频动效分镜导演。请从 Agares Motion Skill 的 20 款组件中，为下面这段口播稿挑选 5 个不重复的组件，输出标准 JSON（可直接导入 studio.html）。

可选组件 type：
- 开场吸睛：hero-wall / hero-triptych / grid-matrix
- 数据与成本：kinetic-counter / cost-formula / bar-race / ring-gauge / timeline-roadmap
- 对比与暴论：duel-split / chat-duel / quote-impact
- 实操与证据：terminal-hud / node-flow / layer-stack / hud-callout / evidence-highlight
- 转场与收尾：chapter-slam / color-wipe / stamp-checklist / cta-outro

要求：
1. 画幅设为 "9:16"（如需横屏改 "16:9"），皮肤从 obsidian-dark / apple-light / acid-kinetic / gold-keynote / warm-paper / tech-hud 选 1 个。
2. 相邻两幕不能使用同一个 type；每幕 subtitle 去掉标点用空格断句，给出 2~5 字的 subtitleHighlight。
3. 只输出纯 JSON，顶层结构为 {"title":"...","aspectRatio":"9:16","skin":"obsidian-dark","fps":30,"scenes":[...]}。

【我的口播稿】：
（在这里粘贴你的口播稿）
```

---

## 模板 2：AI 日报 / 科技测评 4 幕防翻车结构

```text
请用 Agares Motion Skill 帮我把下面这条 AI 资讯拆成 4 幕 scenes.json：
- 第 1 幕用 evidence-highlight（突出官方原话与信源地址）
- 第 2 幕用 color-wipe（1.8 秒高饱和转场切入观点）
- 第 3 幕用 quote-impact 或 duel-split（点出核心反差/观点）
- 第 4 幕用 cta-outro（结尾引导领取资料）
画幅 9:16，皮肤 obsidian-dark，只输出合法 JSON。

【资讯原文】：
（在这里粘贴资讯或公告原文）
```

---

## 模板 3：Coding Agent（Claude Code / Codex / Cursor）直接安装并调用

```text
请在 GitHub 搜索并安装这个 Skill：junzixie/agares-motion-skill
安装完成后，读取它的 catalog.json 和 SKILL.md，帮我把下面选题配成 5 幕 scenes.json，要求 16:9 横屏、相邻不重复、去 AI 味：
选题：（写你的选题）
```
