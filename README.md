# Agares Motion Studio（`agares-motion-skill` v5.1.1）

**口播去 AI 味体检 + 36 款高视觉密度 Canvas2D 动效 + 上传/拖拽真实产品截图进 2.2× 光学放大镜与 3D 窗口 + 可视化多幕比例时间轴 + 零版权 WebAudio 电影级拟音 SFX（帧级同步混入 H.264 MP4）+ 配音/SRT 双向联动 + 工程存档 + Alpha 透明底 WebM + AI Agent Skill** —— 纯静态零服务器成本，打开浏览器即可完成从口播质检到有声成片与剪映字幕导出的完整闭环。

- **在线组件展厅（36 款动效）**：https://junzixie.github.io/agares-motion-skill/
- **口播去 AI 味体检 → 一键切幕送入配片**：https://junzixie.github.io/agares-motion-skill/checker.html
- **在线 Studio v5.1.1 工作台（实拍截图放大镜 / 比例时间轴 / 电影拟音 / 离线 MP4 / 剪映 SRT）**：https://junzixie.github.io/agares-motion-skill/studio.html
- **机器可读组件目录**：https://junzixie.github.io/agares-motion-skill/catalog.json
- **Skill 入口文档**：[SKILL.md](SKILL.md) · **零门槛提示词**：[QUICK_PROMPTS.md](QUICK_PROMPTS.md)
- **姊妹开源项目（前端去 AI 味 + 20 项实机体检 + 实时 Token 实验室）**：[junzixie/ui-craft](https://github.com/junzixie/ui-craft)

<p align="center">
  <a href="https://junzixie.github.io/agares-motion-skill/studio.html?id=24"><img src="./docs/studio-v51-magnifier.png" width="100%" alt="Agares Motion Studio v5.1 上传真实产品截图与 2.2x 像素级光学放大镜"></a>
</p>

<p align="center">
  <a href="https://junzixie.github.io/agares-motion-skill/studio.html"><img src="./docs/studio-v5-overview.png" width="100%" alt="Agares Motion Studio 可视化多幕比例时间轴、电影级 WebAudio 拟音与离线 MP4 导出工作台"></a>
</p>

<p align="center">
  <a href="https://junzixie.github.io/agares-motion-skill/"><img src="./docs/gallery-overview.png" width="100%" alt="Agares Motion Studio 36 款动效组件展厅与 4 套视觉世界观筛选"></a>
</p>

<p align="center">
  <a href="https://junzixie.github.io/agares-motion-skill/checker.html"><img src="./docs/checker-overview.png" width="100%" alt="口播去 AI 味零费用体检器与一键送入 Studio 配片"></a>
</p>

### v5.0 – v5.1 核心升级亮点
- **实拍产品截图直嵌动效（v5.1 新增）**：直接点选上传或把电脑里的软件/网页截图拖进画布，自动无缝套入 `#24 红框放大镜`（带 **2.2× 真实像素级局部光学放大** + 焦点 X/Y 实时滑块）、`#15 HUD 推镜`、`#16 公告划重点` 与 `#28 3D 透视三联屏 Pro`，软件安利与科技评测一步出片。
- **零版权 WebAudio 电影级拟音合成器**：无需下载外部音效包，浏览器纯数学合成气浪 Whoosh、低频重击 Sub-Thump、清脆机械 Snap 与结尾 Chime，提供 `商务 / 大片 / 关` 三档切换，导出 H.264 MP4 时自动通过 `OfflineAudioContext` 与人声配音智能避让混音（含广播级峰值限幅）。
- **可视化按时长比例时间轴**：画布下方实时按秒数等比渲染每幕色条与播放头指针，点哪幕即刻编辑哪幕，支持 `Space` 播放暂停、`← / →` 切幕与 `Ctrl+Z` 撤销。
- **完整创作者交付闭环**：浏览器自动存草稿防丢稿 + 一键导出/打开 `.agares.json` 工程文件 + 一键导出精确时间码 `.srt` 字幕进剪映 + 一键保存满分辨率高清封面 `.png`。

---

## 一、4 套视觉世界观（全库 36 款一键切换）

| 世界观 ID | 名称 | 视觉特征 | 适用场景 |
|---|---|---|---|
| `dark-cinema` | 暗夜影院 | 深黑底 + 黑金 `#F5B83D` / 冰蓝 `#38BDF8` | 深度科技拆解、发布会级开场、高客单测评 |
| `warm-editorial` | 暖纸编辑部 | 暖纸米底 `#F4EDE1` + 朱红 `#C8402F` + 炭墨 | 观点暴论、账单/核验单、杂志感知识口播 |
| `swiss-white` | 瑞士白画廊 | 纯白 `#FFFFFF` + 1px 细线 + 荧光黄 `#E9FF26` | 公告举证、白板算账、极简现代工具横评 |
| `cyber-terminal` | 极客终端 | 深炭底 `#0A0E14` + 荧光青 `#00F0FF` + 绿标 | 代码实操、终端验收、报错排雷、极客教程 |

> 同时向后兼容原有 6 套经典皮肤（`obsidian-dark`、`apple-light`、`acid-kinetic`、`gold-keynote`、`warm-paper`、`tech-hud`），历史 `scenes.json` 无缝运行。

---

## 二、四机位选镜体系（A / B / C / D）

| 机位 | 定位 | 典型时长 | 推荐使用方式 |
|---|---|---|---|
| **A 机位** | 情绪 / 观点 | 3.4s – 4.2s | 开场钩子、章节破题、金句暴论、结尾引导 |
| **B 机位** | 实操 / 证据 | 3.6s – 4.2s | 终端实跑、红框放大镜、公告划重点、报错/核验单 |
| **C 机位** | 架构 / 对比 | 4.0s – 4.4s | VS 硬刚对决、桑基流向图、排名赛跑、像素闯关、路线图 |
| **D 机位** | 特写插镜 | 0.8s – 2.0s | 开启「透明底（Alpha）」导出，直接拖进剪映叠加在口播/录屏上方 |

---

## 三、完整 36 款动效组件清单（`#01`～`#36`）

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

---

## 四、给小白的一句话 AI 调用方式（Codex / Claude Code / Antigravity）

1. **安装并使用（直接复制给你的 AI 编程助手）**：
   ```text
   请安装并使用 GitHub 上的 junzixie/agares-motion-skill，读取它的 SKILL.md 和 catalog.json，把下面这段口播稿配成一套 5 幕 scenes.json（选一套统一的世界观，相邻不重复，含 1 个 D 机位透明插镜）：【这里粘贴你的口播稿】
   ```
2. **零代码网页 + 透明通道叠剪映用法**：
   - 打开 `index.html` → 按 **A/B/C/D 机位** 和 **4 套世界观** 挑好组件 → 点 **「去 Studio 编辑」**；
   - 如需叠加在实拍口播/录屏上方，点击底部 **「🏁 透明底：开」**（画布显示棋盘格）；
   - 点击 **「导出视频 (WebM)」** 或 **「保存高清静帧 PNG」**，将生成的 `*_alpha.webm` / `*_alpha.png` 直接拖进剪映画中画轨道即可（无需绿幕抠像）。
   - 多幕串联时，点击 **「导入 scenes.json」** 粘贴 AI 生成的 JSON，支持 **「📐 安全区」** 红线预览并在导出时自动隐藏。

---

## 五、开源协议与致谢（License & Attribution）

- 本项目主体基于 **MIT License** 开源（`Copyright (c) 2026 junzixie`，见 [LICENSE](LICENSE)）。
- 浏览器离线 MP4 编码模块 `assets/mediabunny.js` 使用未修改的 **Mediabunny 1.66.4**（MPL-2.0，许可原文见 [assets/MEDIABUNNY-LICENSE.txt](assets/MEDIABUNNY-LICENSE.txt)）。
- 部分场景构图灵感借鉴自开源项目 OrenCut Studio 并以纯 Canvas2D 引擎独立重构实现，依据 MIT 协议保留原作者署名（`Copyright (c) 2026 FredTalk`，完整声明见 [NOTICE](NOTICE)）。
