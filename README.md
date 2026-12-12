# Agares Motion Studio（`agares-motion-skill` v5.4）

> 简体中文 | **[English Documentation](README_EN.md)** · **[零代码提示词模板 QUICK_PROMPTS.md](QUICK_PROMPTS.md)** · **[Agent Skill 规范 SKILL.md](SKILL.md)**

**打开浏览器 10 秒就想点 Star 的开源爆款动效工作台 —— 48 款高密度动效展厅 + 网页免安装版 Screen Studio + 一条 `#s=` 链接复刻多幕模板 + 剪映 100% 零黑底导出 + 离线 H.264 MP4。**

把 **48 款高密度 Canvas2D 动效（全面整合原短视频动效 Skill 精选镜头）** + **🎬 网页版 Screen Studio（录屏拖入/一键录屏 + 点击追踪 2.2× 弹簧放大镜 + Whoosh 拟音）** + **🎤 离散整数帧防抖逐词 Karaoke 字幕烧录** + **🔗 零后端 `#s=...` 模板分享链接 & 本地 SVG 二维码** + **📦 剪映 100% 零黑底导出（32 位透明 PNG 序列 ZIP + 纯绿幕 `#00FF00` MP4）** + **🎙️ 纯离线干声 WAV/MP3 自动语音切幕** + **🩺 口播去 AI 味体检与改稿对比分享卡** 全塞进纯静态网页里，零安装、零服务器、零 API 费！

- **🎬 在线 48 款组件展厅（官网国内高速直连，逐个预览动效）**：https://agares.online/motion-studio/
- **🌐 GitHub Pages 48 款组件展厅**：https://junzixie.github.io/agares-motion-skill/
- **⚡ 在线 Studio v5.4 工作台（录屏放大镜 / 剪映零黑底 / 离线 MP4）**：https://junzixie.github.io/agares-motion-skill/studio.html
- **🩺 口播去 AI 味体检 → 改稿对比分享卡 PNG → 带逐词字幕直通 Studio**：https://junzixie.github.io/agares-motion-skill/checker.html
- **📦 机器可读组件目录**：https://junzixie.github.io/agares-motion-skill/catalog.json
- **✨ 姊妹开源项目（前端去 AI 味 + 20 项实机体检）**：[junzixie/ui-craft](https://github.com/junzixie/ui-craft)

<p align="center">
  <a href="https://junzixie.github.io/agares-motion-skill/studio.html?id=24"><img src="./docs/studio-v51-magnifier.png" width="100%" alt="Agares Motion Studio 实拍产品截图与 2.2x 像素级光学放大镜"></a>
</p>

<p align="center">
  <a href="https://junzixie.github.io/agares-motion-skill/studio.html"><img src="./docs/studio-v5-overview.png" width="100%" alt="Agares Motion Studio 可视化多幕比例时间轴、电影级 WebAudio 拟音与离线 MP4 导出工作台"></a>
</p>

<p align="center">
  <a href="https://junzixie.github.io/agares-motion-skill/"><img src="./docs/gallery-overview.png" width="100%" alt="Agares Motion Studio 36 款动效组件展厅与 4 套视觉世界观筛选"></a>
</p>

---

## 核心卖点（v5.3 爆款头牌升级）

| 能力 | 一句话看懂 | 传统痛点 vs 现在 |
|---|---|---|
| **🎬 网页免安装版 Screen Studio（v5.3 王牌）** | 直接拖入 15–60 秒 `.mp4/.webm` 录屏（或点 **「🔴 浏览器一键录屏」**），在画布任意位置点一下打入焦点关键帧，自动渲染 **弹簧平滑推镜 + 2.2× 圆形/圆角放大镜 + 点击光波涟漪 + WebAudio Whoosh 拟音**，离线直出 H.264 MP4 | Screen Studio 仅限 macOS 且收费 $29/月 → 现在 Windows / Mac 打开浏览器 **¥0 零安装直出** |
| **🔗 零后端「一条链接复刻模板」+ 本地二维码（v5.3 王牌）** | 原生 `CompressionStream('deflate-raw')` 把多幕 `scenes.json` 压进 `#s=...` 链接，内置纯 JS ISO 标准 SVG 二维码（零外链不泄密）；对方打开链接自动载入整套多幕，改字换色 10 秒出片 | 以前分享模板要发 JSON 文件再教导入 → 现在发一条链接或一张二维码，**扫码/点开直接复刻** |
| **📦 剪映 100% 零黑底双保险导出（v5.3 王牌）** | 一键导出 **「32 位透明 PNG 序列 ZIP」**（纯前端 PKZIP + CRC32，附 `README_剪映导入说明.txt`）或 **「纯绿幕 `#00FF00` MP4」**（保留电影拟音与配音，剪映色度抠像 1 秒去底），并保留 Alpha 透明 WebM | 彻底终结国内剪映手机/电脑版拖透明 WebM 容易变黑底的顽疾 |
| **🎤 离散整数帧防抖逐词 Karaoke 字幕（v5.3 新增）** | SRT 字幕、`checker.html` 送入的口播句或干声分镜自动拆分到整数帧（`Math.floor(t * fps)`），纯色高亮 + 微缩放弹跳烧录进 MP4，杜绝排版重排抖动 | 省去剪映逐字手动调关键帧的繁琐，成片自带爆款动态逐词高亮 |
| **🎙️ 干声 WAV/MP3 离线语音切幕配镜** | 拖入一段口播干声，浏览器纯本地计算 RMS 能量包络识别气口停顿，按 **A → B/C → D → A** 四机位从 36 款组件中**相邻零重复**自动配镜并锁死声画同步 | 以前手动听声打点花 1 小时 → 现在拖进音频点一下，**3 秒切完还能手动拆分/合并幕** |
| **⚡ 5 套热门题材一键预设 + 品牌换色 + 双星联动** | 内置 5 套爆款整片预设、自定义品牌色、36 款组件每卡「⚡ 10 秒套用」；联动 `checker.html`（`02-humanizer-shortform-copy`）一键生成 **改稿对比分享卡 PNG** 并带逐词字幕直通 Studio | 先去 AI 味晒成绩单，再一键配镜直出带声 MP4，零成本闭环 |

---

## 一、4 套视觉世界观 + 自定义品牌主题色

| 世界观 ID | 名称 | 视觉特征 | 适用场景 |
|---|---|---|---|
| `dark-cinema` | 暗夜影院 | 深黑底 + 黑金 `#F5B83D` / 冰蓝 `#38BDF8` | 深度科技拆解、发布会级开场、高客单测评 |
| `warm-editorial` | 暖纸编辑部 | 暖纸米底 `#F4EDE1` + 朱红 `#C8402F` + 炭墨 | 观点暴论、账单/核验单、杂志感知识口播 |
| `swiss-white` | 瑞士白画廊 | 纯白 `#FFFFFF` + 1px 细线 + 荧光黄 `#E9FF26` | 公告举证、白板算账、极简现代工具横评 |
| `cyber-terminal` | 极客终端 | 深炭底 `#0A0E14` + 荧光青 `#00F0FF` + 绿标 | 代码实操、终端验收、报错排雷、极客教程 |

> 任意世界观上均可使用右侧 **「品牌主题色」** 取色器或 6 款预设色板一键覆盖高亮主色，同时向后兼容 6 套经典皮肤（`obsidian-dark`、`apple-light`、`acid-kinetic`、`gold-keynote`、`warm-paper`、`tech-hud`）。

---

## 二、四机位选镜体系（A / B / C / D）

| 机位 | 定位 | 典型时长 | 推荐使用方式 |
|---|---|---|---|
| **A 机位**（11 款） | 情绪 / 观点 | 3.4s – 4.2s | 开场钩子、章节破题、金句暴论、真人画中画、双屏推镜、拍立得展示 |
| **B 机位**（12 款） | 实操 / 证据 | 3.6s – 4.2s | 终端实跑、放大镜、代码 Diff、AI 搜索、聊天流、手绘红圈、光标演示 |
| **C 机位**（16 款） | 架构 / 对比 | 4.0s – 4.4s | VS 硬刚对决、桑基流向图、排名赛跑、Agent 执行树、像素闯关、路线图 |
| **D 机位**（9 款） | 特写插镜 | 0.8s – 2.0s | 开启「透明底（Alpha）」导出，直接拖进剪映叠加在口播/录屏上方 |

---

## 三、完整 48 款动效组件导览（`#01`～`#48`）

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

## 四、30 秒上手指南（小白网页版 + AI Agent 版）

### 方式 1：零安装网页 10 秒出片
1. 打开 `studio.html`，点击顶部 **「⚡ 一键预设」** 立刻看多幕拟音效果，或把本地录屏 `.mp4/.webm` 拖进画布（也可点 **「🔴 浏览器一键录屏」**），在画布任意位置点一下即可打点 **2.2× 弹簧放大镜**；
2. 也可从 `checker.html` 完成口播去 AI 味体检并生成 **改稿对比分享卡 PNG**，点 **「🚀 带字幕直通 Studio 配镜」** 自动开启 **逐词 Karaoke 动态字幕**，或拖入干声 WAV/MP3 一键自动语音切幕；
3. 需要分享给团队/粉丝复刻时，点顶部 **「🔗 分享模板链接」** 一键复制 `#s=...` 链接或下载本地纯矢量 SVG 二维码；
4. 点击右下角 **「导出 MP4 (含拟音)」**；如要叠加进剪映/PR/AE 且 100% 避免黑底，直接选 **「导出透明 PNG 序列 ZIP」** 或 **「导出绿幕 MP4 (剪映去底)」**！

### 方式 2：一句话调用 AI 生成 `scenes.json`
复制下面提示词给 **Codex / Claude Code / Antigravity**（网页版 **豆包 / DeepSeek / ChatGPT** 完整提示词见 [QUICK_PROMPTS.md](QUICK_PROMPTS.md)）：

```text
请安装并使用 GitHub 上的 junzixie/agares-motion-skill，读取它的 SKILL.md 和 catalog.json，把下面这段口播稿配成一套 5 幕 scenes.json（选一套统一的世界观，相邻不重复，含 1 个 D 机位透明插镜）：【这里粘贴你的口播稿】
```

---

## 五、本地开发与自动化自检

项目零构建、零 `npm install`，克隆后直接双击 `studio.html` 或用静态服务器打开即可运行；提供两套零依赖 Node.js 门禁脚本验证组件完整性、离线语音切点算法、预设合规性与 DOM XSS 防护：

```bash
node scripts/verify_catalog.mjs
node scripts/test_studio_unit.mjs
```

---

## 六、开源协议与致谢（License & Attribution）

- 本项目主体基于 **MIT License** 开源（`Copyright (c) 2026 junzixie`，见 [LICENSE](LICENSE)）。
- 浏览器离线 MP4 编码模块 `assets/mediabunny.js` 使用未修改的 **Mediabunny 1.66.4**（MPL-2.0，许可原文见 [assets/MEDIABUNNY-LICENSE.txt](assets/MEDIABUNNY-LICENSE.txt)）。
- 部分场景构图灵感借鉴自开源项目 OrenCut Studio 并以纯 Canvas2D 引擎独立重构实现，依据 MIT 协议保留原作者署名（`Copyright (c) 2026 FredTalk`，完整声明见 [NOTICE](NOTICE)）。
