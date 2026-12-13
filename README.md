# Agares 动效组件库（`agares-motion-skill` v5.4）

> 简体中文 | **[English](README_EN.md)** · **[Agent Skill 规范 SKILL.md](SKILL.md)** · **[提示词模板 QUICK_PROMPTS.md](QUICK_PROMPTS.md)**

纯静态、零安装、零依赖的 **48 款高视觉密度 Canvas2D 动效组件库**与 AI Agent Skill：打开网页即可逐个点击画面原地预览播放，按分类与关键词秒搜。

- **在线预览 48 款动效组件库**：https://junzixie.github.io/agares-motion-skill/

<p align="center">
  <a href="https://junzixie.github.io/agares-motion-skill/"><img src="./docs/gallery-overview.png" width="100%" alt="Agares 48 款动效组件库在线展厅预览"></a>
</p>

---

## 一、4 套视觉世界观

| 世界观 ID | 名称 | 视觉特征 | 适用场景 |
|---|---|---|---|
| `dark-cinema` | 暗夜影院 | 深黑底 + 黑金 `#F5B83D` / 冰蓝 `#38BDF8` | 深度科技拆解、发布会级开场、高客单测评 |
| `warm-editorial` | 暖纸编辑部 | 暖纸米底 `#F4EDE1` + 朱红 `#C8402F` + 炭墨 | 观点暴论、账单/核验单、杂志感知识口播 |
| `swiss-white` | 瑞士白画廊 | 纯白 `#FFFFFF` + 1px 细线 + 荧光黄 `#E9FF26` | 公告举证、白板算账、极简现代工具横评 |
| `cyber-terminal` | 极客终端 | 深炭底 `#0A0E14` + 荧光青 `#00F0FF` + 绿标 | 代码实操、终端验收、报错排雷、极客教程 |

---

## 二、四机位选镜体系（A / B / C / D）

| 机位 | 定位 | 典型时长 | 推荐使用方式 |
|---|---|---|---|
| **A 机位**（11 款） | 情绪 / 观点 | 3.4s – 4.2s | 开场钩子、章节破题、金句暴论、真人画中画、双屏推镜、拍立得展示 |
| **B 机位**（12 款） | 实操 / 证据 | 3.6s – 4.2s | 终端实跑、放大镜、代码 Diff、AI 搜索、聊天流、手绘红圈、光标演示 |
| **C 机位**（16 款） | 架构 / 对比 | 4.0s – 4.4s | VS 硬刚对决、桑基流向图、排名赛跑、Agent 执行树、像素闯关、路线图 |
| **D 机位**（9 款） | 特写插镜 | 0.8s – 2.0s | 节奏重拍与透明叠加插镜，快速打破单调画面 |

---

## 三、完整 48 款动效组件目录（`#01`～`#48`）

| 编号 | `type` | 机位 | 组件名称 | 推荐世界观 |
|---|---|---|---|---|
| `#01` | `hero-wall` | A | 斜向卡片墙爆发 | `dark-cinema`, `cyber-terminal` |
| `#02` | `chapter-slam` | A | 黑栏巨号章节揭示 | `dark-cinema`, `swiss-white`, `warm-editorial` |
| `#03` | `grid-matrix` | C | 3×3 工具矩阵聚焦 | `swiss-white`, `dark-cinema`, `warm-editorial` |
| `#04` | `kinetic-counter` | A | 斜体巨字数字冲刺 | `cyber-terminal`, `dark-cinema` |
| `#05` | `cost-formula` | C | 极客白板成本算账 | `swiss-white`, `warm-editorial` |
| `#06` | `duel-split` | C | 对角斜切红绿对决 | `dark-cinema`, `cyber-terminal` |
| `#07` | `terminal-hud` | B | 极客终端实跑验收 | `cyber-terminal`, `dark-cinema` |
| `#08` | `stamp-checklist` | C | 流程打勾红章核验 | `warm-editorial`, `swiss-white` |
| `#09` | `bar-race` | C | 立体柱状图冠军冲顶 | `dark-cinema`, `swiss-white` |
| `#10` | `hero-triptych` | A | 三联屏主视觉展示 | `dark-cinema`, `cyber-terminal` |
| `#11` | `node-flow` | C | 四节点架构动态流 | `swiss-white`, `warm-editorial`, `cyber-terminal` |
| `#12` | `chat-duel` | C | 双屏真聊天框对比 | `dark-cinema`, `cyber-terminal`, `swiss-white` |
| `#13` | `ring-gauge` | C | 环形评分仪表盘 | `dark-cinema`, `cyber-terminal` |
| `#14` | `layer-stack` | C | 等轴测四层架构解剖 | `dark-cinema`, `cyber-terminal` |
| `#15` | `hud-callout` | B | 全屏界面 HUD 推镜 | `cyber-terminal`, `dark-cinema` |
| `#16` | `evidence-highlight` | B | 公告证据荧光划重点 | `swiss-white`, `warm-editorial`, `dark-cinema` |
| `#17` | `color-wipe` | D | 高饱和色卡快切转场 | `swiss-white`, `cyber-terminal`, `dark-cinema` |
| `#18` | `quote-impact` | A | 大字金句弹性暴击 | `warm-editorial`, `swiss-white`, `dark-cinema` |
| `#19` | `timeline-roadmap` | C | 四阶段演进路线图 | `cyber-terminal`, `swiss-white`, `warm-editorial` |
| `#20` | `cta-outro` | A | 结尾资料领取引导 | `dark-cinema`, `warm-editorial`, `swiss-white` |
| `#21` | `pixel-quest-bar` | C | 像素闯关进度条 | `cyber-terminal`, `dark-cinema`, `swiss-white` |
| `#22` | `flow-sankey` | C | 资金/数据流向连线 | `dark-cinema`, `cyber-terminal`, `swiss-white` |
| `#23` | `rank-race-bars` | C | 排名赛跑条 | `dark-cinema`, `swiss-white`, `cyber-terminal` |
| `#24` | `red-box-magnifier` | B | 红框局部聚焦放大镜 | `swiss-white`, `cyber-terminal`, `warm-editorial` |
| `#25` | `vs-clash-cards` | C | 双方案硬刚 VS 对决卡 | `dark-cinema`, `cyber-terminal`, `warm-editorial` |
| `#26` | `error-crash-popup` | B | 报错翻车弹窗 | `cyber-terminal`, `dark-cinema`, `warm-editorial` |
| `#27` | `audit-stamp-card` | B | 步骤逐项打勾红章落版 | `warm-editorial`, `swiss-white`, `dark-cinema` |
| `#28` | `perspective-triptych-pro` | A | 3D 透视三联屏 Pro | `dark-cinema`, `cyber-terminal`, `swiss-white` |
| `#29` | `receipt-verdict` | B | 账单小票滚入结论 | `warm-editorial`, `swiss-white`, `dark-cinema` |
| `#30` | `price-curve-tiers` | C | 折线走势四档点亮 | `swiss-white`, `dark-cinema`, `warm-editorial` |
| `#31` | `revenue-wheels` | D | 独立数字滚轮落版 | `dark-cinema`, `cyber-terminal`, `warm-editorial` |
| `#32` | `breaking-ticker-banner` | D | 红底快讯横条插镜 | `swiss-white`, `warm-editorial`, `dark-cinema` |
| `#33` | `tag-cloud-question` | A | 标签矩阵散开问号 | `warm-editorial`, `swiss-white`, `dark-cinema` |
| `#34` | `skill-badge-pipeline` | D | 黑金 Skill 六工序名牌 | `dark-cinema`, `cyber-terminal` |
| `#35` | `kpi-flash-badge` | D | 核爆数据角标插镜 | `cyber-terminal`, `dark-cinema`, `swiss-white` |
| `#36` | `verdict-strike-slam` | D | 错判划掉反杀结论 | `warm-editorial`, `swiss-white`, `dark-cinema` |
| `#37` | `presenter-pip` | A | 安全区真人画中画角标 | `dark-cinema`, `warm-editorial`, `swiss-white` |
| `#38` | `kinetic-caption-pop` | D | 爆款逐词高亮弹跳字幕卡 | `swiss-white`, `dark-cinema`, `cyber-terminal` |
| `#39` | `code-diff-morph` | B | 玻璃代码块红删绿增 Diff | `cyber-terminal`, `dark-cinema`, `swiss-white` |
| `#40` | `search-prompt-send` | B | AI 搜索打字发送与流式回答 | `swiss-white`, `dark-cinema`, `cyber-terminal` |
| `#41` | `agent-steps-live` | C | AI Agent 自主执行步骤树 | `dark-cinema`, `cyber-terminal`, `swiss-white` |
| `#42` | `laptop-phone-showcase` | A | 笔记本+手机双屏联动推镜 | `swiss-white`, `dark-cinema`, `warm-editorial` |
| `#43` | `imessage-thread` | B | 手机聊天气泡流与正在输入 | `warm-editorial`, `swiss-white`, `dark-cinema` |
| `#44` | `ink-sketch-callout` | B | 手绘红圈与荧光笔划重点 | `warm-editorial`, `swiss-white`, `dark-cinema` |
| `#45` | `polaroid-fan-stack` | A | 拍立得卡片扇形翻涌展示 | `warm-editorial`, `dark-cinema`, `swiss-white` |
| `#46` | `social-follow-card` | D | 博主卡片光标点击关注爆发 | `dark-cinema`, `swiss-white`, `cyber-terminal` |
| `#47` | `slot-machine-metric` | D | 老虎机三列指标高速定格 | `cyber-terminal`, `dark-cinema`, `swiss-white` |
| `#48` | `cursor-click-tour` | B | 模拟光标点击与快捷键提示 | `swiss-white`, `cyber-terminal`, `dark-cinema` |

---

## 四、给 AI Agent 直接调用（Skill 用法）

把下面一句话发给 **Codex / Claude Code / Antigravity / Cursor**（完整模板见 [QUICK_PROMPTS.md](QUICK_PROMPTS.md)）：

```text
请读取本项目根目录的 SKILL.md 和 catalog.json，把下面这段口播稿配成一套 5 幕 scenes.json（选一套统一的世界观，相邻不重复，含 1 个 D 机位插镜）：【这里粘贴你的口播稿】
```

---

## 五、本地运行与自动化自检

项目零构建、零 `npm install`，克隆后直接双击打开 `index.html` 即可在浏览器本地浏览全部 48 款组件；运行以下命令校验目录完整性与单测：

```bash
node scripts/verify_catalog.mjs
node scripts/test_studio_unit.mjs
```

---

## 六、开源协议与致谢（License & Attribution）

- 本项目主体基于 **MIT License** 开源（`Copyright (c) 2026 junzixie`，见 [LICENSE](LICENSE)）。
- 浏览器离线 MP4 编码模块 `assets/mediabunny.js` 使用未修改的 **Mediabunny 1.66.4**（MPL-2.0，许可原文见 [assets/MEDIABUNNY-LICENSE.txt](assets/MEDIABUNNY-LICENSE.txt)）。
- 部分场景构图灵感借鉴自开源项目 OrenCut Studio 并以纯 Canvas2D 引擎独立重构实现，依据 MIT 协议保留原作者署名（`Copyright (c) 2026 FredTalk`，完整声明见 [NOTICE](NOTICE)）。
