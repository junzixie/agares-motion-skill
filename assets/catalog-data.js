window.WARM_ORANGE_CATALOG = {
  "schemaVersion": 2,
  "name": "Agares Skill 组件动效库",
  "version": "2.1.0",
  "description": "纯正高视觉密度动效组件库 Skill（20 款大片级动效组件，支持在线预览、改字换数、6 套皮肤、scenes.json 批量连播、竖屏安全区与 AI Agent 调用）",
  "skins": [
    { "id": "obsidian-dark", "name": "深色玻璃（暖橙）", "swatch": "#FF8A3D" },
    { "id": "apple-light", "name": "极简白", "swatch": "#2563EB" },
    { "id": "acid-kinetic", "name": "酸性青柠", "swatch": "#D4FF2E" },
    { "id": "gold-keynote", "name": "黑金发布会", "swatch": "#F5B83D" },
    { "id": "warm-paper", "name": "暖纸编辑部", "swatch": "#C8402F" },
    { "id": "tech-hud", "name": "极客深空", "swatch": "#38BDF8" }
  ],
  "components": [
    {
      "id": "01",
      "type": "hero-wall",
      "group": "缩略图墙与开场爆发",
      "title": "斜向缩略图墙 + 巨字爆发 + 悬浮增长曲线",
      "desc": "多层视差斜向卡片墙滚动，前景巨型数字冲刺，右侧弹出白色数据折线卡",
      "defaultSkin": "obsidian-dark",
      "heroFrame": 2.1,
      "defaultData": {
        "type": "hero-wall",
        "duration": 4.2,
        "badge": "近 30 天实测战绩",
        "bigNumber": 104,
        "bigUnit": "条视频",
        "metricLine": "涨粉 +52,665",
        "sub": "AI 全自动批量出片 · 真实数据趋势",
        "chartTitle": "账号增长曲线（30 日）",
        "kpi1": "194 万",
        "kpi2": "5.2 万",
        "kpi3": "3.5 条",
        "subtitle": "一个月全自动出片一百多条 涨粉五万二",
        "subtitleHighlight": "五万二"
      }
    },
    {
      "id": "02",
      "type": "chapter-slam",
      "group": "章节落版与转场",
      "title": "黑栏推进 + 巨型章节号落下 + 白页标题揭示",
      "desc": "高对比暗亮分割推进，大号章节数字砸落，适合中视频分节与核心观点破题",
      "defaultSkin": "obsidian-dark",
      "heroFrame": 2.0,
      "defaultData": {
        "type": "chapter-slam",
        "duration": 3.4,
        "chapterNo": "01",
        "partLabel": "PART 01 · 核心拆解",
        "title": "账号起号核心引擎",
        "desc": "先定视觉风格与爆款骨架，再批量自动出片",
        "tags": ["零代码上手", "60fps 动效", "实测可用"],
        "subtitle": "第一部分 先把视觉骨架和爆款节奏定死",
        "subtitleHighlight": "视觉骨架"
      }
    },
    {
      "id": "03",
      "type": "grid-matrix",
      "group": "缩略图墙与开场爆发",
      "title": "3×3 工具矩阵卡片墙 + 焦点放大高亮",
      "desc": "9 张渐变圆角卡片逐一铺开，自动压暗配角并放大高亮核心主推项",
      "defaultSkin": "apple-light",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "grid-matrix",
        "duration": 4.0,
        "heading": "本周 AI 圈最炸的 9 个神级工具",
        "cards": [
          "DeepSeek V4", "豆包 Seed 2.0", "WorkBuddy",
          "Kimi 长文本", "Remotion 剪辑", "Agares 动效 Skill",
          "即梦 CLI", "Cursor Agent", "Claude Code"
        ],
        "focusIndex": 5,
        "subtitle": "九个热门工具里 真正零门槛的就这一个",
        "subtitleHighlight": "零门槛"
      }
    },
    {
      "id": "04",
      "type": "kinetic-counter",
      "group": "滚数与数据图表",
      "title": "蓝白斜体巨型数字冲刺 + 荧光黄签砸落",
      "desc": "速度线渐变舞台 + 斜体巨字弹性滚动 + 倾斜荧光黄信息条补入",
      "defaultSkin": "tech-hud",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "kinetic-counter",
        "duration": 3.8,
        "eyebrow": "单条视频制作效率突破",
        "prefix": "",
        "target": 1000,
        "unit": "%",
        "caption": "0 代码 · 打开网页改字直接出片",
        "subtitle": "效率直接拉高十倍 打开网页改字就能出片",
        "subtitleHighlight": "十倍"
      }
    },
    {
      "id": "05",
      "type": "cost-formula",
      "group": "滚数与数据图表",
      "title": "极客白板成本算账 + 红线划旧 + 紫标底价",
      "desc": "清爽方格纸底 + 旧成本红线划掉 + 公式拆解胶囊 + 高饱和结果签",
      "defaultSkin": "apple-light",
      "heroFrame": 2.0,
      "defaultData": {
        "type": "cost-formula",
        "duration": 4.0,
        "topPill": "实测成本算账 · 公开透明",
        "oldCost": "传统外包剪辑一条：¥300 ~ ¥800",
        "heroPrice": "¥0.41",
        "formula": "文案 ¥0  +  配音 ¥0.15  +  定制插画 ¥0.26",
        "punch": "整期做下来不到 1 块钱",
        "subtitle": "算完总账 整条视频成本还不到一块钱",
        "subtitleHighlight": "不到一块钱"
      }
    },
    {
      "id": "06",
      "type": "duel-split",
      "group": "对比与决策",
      "title": "对角斜切双色舞台 + VS 徽章红绿对决",
      "desc": "全屏斜切分屏，左侧红暗翻车痛点 vs 右侧翠绿高亮推荐方案，反差极强",
      "defaultSkin": "obsidian-dark",
      "heroFrame": 2.0,
      "defaultData": {
        "type": "duel-split",
        "duration": 4.0,
        "leftTitle": "普通问法裸写动画",
        "leftItems": ["廉价霓虹外发光", "文字溢出遮字幕", "每次都要重新调"],
        "rightTitle": "动效 Skill 组件库",
        "rightItems": ["物理弹簧丝滑曲线", "安全区自动避让", "60fps 浏览器直出"],
        "subtitle": "别让大模型裸写动画 直接调用现成组件库",
        "subtitleHighlight": "组件库"
      }
    },
    {
      "id": "07",
      "type": "terminal-hud",
      "group": "实操与代码演示",
      "title": "极客终端逐行实跑 + 绿色 PASS 印章",
      "desc": "macOS 风格暗夜终端窗口 + 命令行逐行打字输出 + 右下角绿灯验收章落下",
      "defaultSkin": "tech-hud",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "terminal-hud",
        "duration": 4.2,
        "winTitle": "agares-motion-skill — zsh",
        "lines": [
          "$ skill run motion-studio --component 01 --skin obsidian",
          "▸ 正在加载 60fps 物理弹簧缓动引擎...",
          "▸ 检查抖音安全区避让 & 字幕防遮挡 ... OK",
          "▸ 渲染 1080p 动效序列帧 (120/120 frames) ... 0.8s",
          "✓ 导出完成: out/hero_hook.mp4 (零报错)"
        ],
        "stamp": "PASS 100%",
        "subtitle": "一行命令跑完渲染和质检 零报错直接出片",
        "subtitleHighlight": "零报错"
      }
    },
    {
      "id": "08",
      "type": "stamp-checklist",
      "group": "对比与决策",
      "title": "流程卡逐项打勾 + 红色印章弹性砸落",
      "desc": "4 张立体步骤卡依次滑入并实时绘制绿勾，结尾大号红章旋转盖印",
      "defaultSkin": "warm-paper",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "stamp-checklist",
        "duration": 4.2,
        "heading": "一条高赞视频的 4 步自动化验收",
        "items": [
          { "title": "前 3 秒强反差大字钩子", "desc": "直接抛结果，拒绝“大家好”" },
          { "title": "高密度视觉卡片轮换", "desc": "每 4 秒切换一种组件防疲劳" },
          { "title": "手机端安全区自动避让", "desc": "避开点赞栏与底部文案遮挡" },
          { "title": "一键导出无水印高清成片", "desc": "浏览器本地合成，零服务器费" }
        ],
        "seal": "全绿通过",
        "subtitle": "四步验收全绿通过 这条视频才算真正过关",
        "subtitleHighlight": "全绿通过"
      }
    },
    {
      "id": "09",
      "type": "bar-race",
      "group": "滚数与数据图表",
      "title": "立体渐变柱状图冲顶 + 冠军光柱标注",
      "desc": "带参考网格的纵向阶梯柱状图，弹性冲顶并自动为最优项加挂冠军徽标",
      "defaultSkin": "gold-keynote",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "bar-race",
        "duration": 4.0,
        "heading": "不同做片方案实测效率对比",
        "bars": [
          { "label": "手搓 AE / 剪映", "value": 28, "unit": "分", "highlight": false },
          { "label": "纯 AI 裸写网页", "value": 52, "unit": "分", "highlight": false },
          { "label": "普通模板套壳", "value": 68, "unit": "分", "highlight": false },
          { "label": "Agares 动效 Skill", "value": 96, "unit": "分", "highlight": true }
        ],
        "subtitle": "四套方案横向实测 组件库直接跑出九十六分",
        "subtitleHighlight": "九十六分"
      }
    },
    {
      "id": "10",
      "type": "hero-triptych",
      "group": "缩略图墙与开场爆发",
      "title": "3D 透视三联屏展示 + 主视觉焦点居中",
      "desc": "三张带立体倾斜与窗口栏的玻璃屏依次弹出，中屏高亮放大，开场大片感拉满",
      "defaultSkin": "obsidian-dark",
      "heroFrame": 2.0,
      "defaultData": {
        "type": "hero-triptych",
        "duration": 4.0,
        "eyebrow": "AGARES · 3D SHOWCASE",
        "heading": "一套 Skill 直接跑出三种大片形态",
        "panels": [
          { "tag": "竖屏拉新", "title": "45 秒快节奏爆款", "stat": "完播 +62%", "color": "#38BDF8" },
          { "tag": "主力教学", "title": "暗夜玻璃实操剧场", "stat": "转粉率 3.8×", "color": "#FF8A3D" },
          { "tag": "数据横评", "title": "高密图表对比卡", "stat": "收藏率 66%", "color": "#A855F7" }
        ],
        "subtitle": "同一套组件库 横屏竖屏和测评都能直接出片",
        "subtitleHighlight": "直接出片"
      }
    },
    {
      "id": "11",
      "type": "node-flow",
      "group": "实操与代码演示",
      "title": "暗切亮 4 节点架构流 + 动态箭头串联",
      "desc": "浅色工程点阵底制造视觉反差，4 节点依次滑入并用橙色动态箭头打通全链路",
      "defaultSkin": "apple-light",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "node-flow",
        "duration": 4.0,
        "eyebrow": "WORKFLOW PIPELINE",
        "heading": "Skill 全自动出片 4 节点架构",
        "nodes": [
          { "step": "01", "title": "输入选题", "desc": "一句话或口播稿" },
          { "step": "02", "title": "AI 选组件", "desc": "自动读 catalog.json" },
          { "step": "03", "title": "实时渲染", "desc": "60fps 动效+安全区" },
          { "step": "04", "title": "一键交付", "desc": "高清成片+封面" }
        ],
        "subtitle": "四个节点全自动串联 给选题就能跑出成片",
        "subtitleHighlight": "全自动串联"
      }
    },
    {
      "id": "12",
      "type": "chat-duel",
      "group": "对比与决策",
      "title": "双屏真聊天框对比（普通问法 vs 套 Skill）",
      "desc": "左右并排真实对话气泡，左侧红标翻车反问，右侧绿标直接吐出能用成品",
      "defaultSkin": "obsidian-dark",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "chat-duel",
        "duration": 4.2,
        "heading": "同一个 AI，套不套 Skill 差距有多大",
        "leftTitle": "✕ 普通直接提问",
        "leftUser": "帮我写个周末带娃计划",
        "leftReply": "好的！请问：\n1. 您在哪个城市？\n2. 预算大概多少？\n3. 孩子几岁了？\n（通篇空洞模板）",
        "leftBadge": "✕ 废话连篇",
        "rightTitle": "✓ 挂载 Skill 提问",
        "rightUser": "套用【出行 Skill】杭州 5 岁娃 500 元",
        "rightReply": "08:30 动物园（门票 ¥40）\n12:00 附近简餐（¥110）\n13:30 午休 1.5 小时\n15:30 植物园草坪放电\n总花费 ¥340 · 免开车",
        "rightBadge": "✓ 复制就能用",
        "subtitle": "两边是同一个 AI 差距就在有没有挂上 Skill",
        "subtitleHighlight": "同一个 AI"
      }
    },
    {
      "id": "13",
      "type": "ring-gauge",
      "group": "滚数与数据图表",
      "title": "环形仪表盘评分爆表 + 三维进度条体检",
      "desc": "巨型发光圆环弹性扫至目标分，右侧同步展开 3 项细分指标条，评测必备",
      "defaultSkin": "obsidian-dark",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "ring-gauge",
        "duration": 4.0,
        "score": 96,
        "unitLabel": "综合实战评分",
        "heading": "实测核心指标体检",
        "metrics": [
          { "label": "零代码上手速度", "val": 98 },
          { "label": "画面高级感与安全区", "val": 95 },
          { "label": "本地导出稳定性", "val": 94 }
        ],
        "subtitle": "三项硬核指标拉满 综合实测直接跑出九十六分",
        "subtitleHighlight": "九十六分"
      }
    },
    {
      "id": "14",
      "type": "layer-stack",
      "group": "章节落版与转场",
      "title": "3D 等轴测四层结构堆叠 + L3 金签聚焦",
      "desc": "四层斜向立体架构板逐层浮起，拉出金色引线精准解剖核心层逻辑",
      "defaultSkin": "gold-keynote",
      "heroFrame": 2.3,
      "defaultData": {
        "type": "layer-stack",
        "duration": 4.2,
        "heading": "拆穿一个好 Skill 的四层结构",
        "focusCode": "L3",
        "focusTitle": "决定成片上限的关键一层",
        "focusDesc": "把所有踩坑规则和排版红线锁死在这一层，换谁来跑都稳。",
        "layers": [
          { "code": "L4", "name": "自动化成片渲染层" },
          { "code": "L3", "name": "核心 Skill 规则与分镜层" },
          { "code": "L2", "name": "参考样例与素材资产层" },
          { "code": "L1", "name": "底层大模型与运行环境" }
        ],
        "subtitle": "真正值钱的是第三层 把踩坑规矩锁死在规则里",
        "subtitleHighlight": "第三层"
      }
    },
    {
      "id": "15",
      "type": "hud-callout",
      "group": "实操与代码演示",
      "title": "全屏界面推镜 + 青色 HUD 指示线标注",
      "desc": "模拟深色编辑器真界面动态推镜，青色细框锁定关键行并拉出 HUD 悬浮说明",
      "defaultSkin": "tech-hud",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "hud-callout",
        "duration": 4.0,
        "fileName": "SKILL.md — Agares Motion Studio",
        "hudTag": "HUD · 关键实操点",
        "calloutText": "只需改这一行，全片皮肤自动同步",
        "subtitle": "手把手推镜聚焦核心行 改这一处就能换全片风格",
        "subtitleHighlight": "核心行"
      }
    },
    {
      "id": "16",
      "type": "evidence-highlight",
      "group": "实操与代码演示",
      "title": "网页/公告证据荧光笔划重点 + 信源印章",
      "desc": "模拟浏览器官方文档页，荧光笔逐行扫光划出核心句，AI 日报与实测举证必备",
      "defaultSkin": "apple-light",
      "heroFrame": 2.3,
      "defaultData": {
        "type": "evidence-highlight",
        "duration": 4.2,
        "source": "github.com/junzixie/agares-motion-skill",
        "docTitle": "官方发布日志 · v2.1 核心更新说明",
        "lines": [
          "新增 5 款高频刚需动效组件（全库共 20 款）",
          "支持一键粘贴 scenes.json 批量连播与整片导出",
          "内置 9:16 竖屏安全区红线，避开抖音小红书遮挡"
        ],
        "highlightIndex": 1,
        "stamp": "一手实测",
        "subtitle": "引用官方原话配荧光笔划重点 观众一眼就信",
        "subtitleHighlight": "荧光笔划重点"
      }
    },
    {
      "id": "17",
      "type": "color-wipe",
      "group": "章节落版与转场",
      "title": "高饱和色卡斜扫转场 + 巨字重拍",
      "desc": "0.8 秒高饱和色块斜向横扫切幕 + 弹性巨字砸屏，专治中段视觉疲劳",
      "defaultSkin": "acid-kinetic",
      "heroFrame": 1.4,
      "defaultData": {
        "type": "color-wipe",
        "duration": 2.8,
        "kicker": "NEXT · 核心转折",
        "headline": "别再手搓动画了",
        "sub": "高饱和色卡快切 · 瞬间把注意力拉回屏幕",
        "tag": "0.8s 视觉重拍",
        "subtitle": "每讲完十秒插一帧高饱和色卡 完播率立刻拉满",
        "subtitleHighlight": "高饱和色卡"
      }
    },
    {
      "id": "18",
      "type": "quote-impact",
      "group": "对比与决策",
      "title": "大字金句弹性暴击 + 关键词反白高亮",
      "desc": "超大装饰引号背板 + 逐段弹性砸出观点 + 荧光色块反白重点词，输出核心暴论神器",
      "defaultSkin": "warm-paper",
      "heroFrame": 2.0,
      "defaultData": {
        "type": "quote-impact",
        "duration": 3.8,
        "eyebrow": "KEY INSIGHT · 核心观点",
        "line1": "问题从来不在 AI 笨",
        "line2": "而在你没给它一套",
        "highlightWord": "锁死坐标的组件库",
        "author": "— 10号暖橙极客 · 实测复盘",
        "subtitle": "问题从来不在模型笨 而在没给它一套锁死坐标的组件库",
        "subtitleHighlight": "锁死坐标"
      }
    },
    {
      "id": "19",
      "type": "timeline-roadmap",
      "group": "滚数与数据图表",
      "title": "4 阶段时间轴 / 演进路线图",
      "desc": "动态进度连线串联 4 个关键里程碑，横屏横向展开、竖屏纵向推进，终点高亮聚焦",
      "defaultSkin": "tech-hud",
      "heroFrame": 2.6,
      "defaultData": {
        "type": "timeline-roadmap",
        "duration": 4.4,
        "eyebrow": "ROADMAP · 演进路线",
        "heading": "4 步跑通开源组件库涨粉闭环",
        "steps": [
          { "time": "DAY 1", "title": "15 款组件上线", "desc": "在线展厅零门槛破冰" },
          { "time": "DAY 3", "title": "JSON 批量连播", "desc": "打通 AI 整片工作流" },
          { "time": "DAY 7", "title": "扩充至 20 款", "desc": "补齐证据与金句镜头" },
          { "time": "DAY 14", "title": "开源持续迭代", "desc": "Star 与铁粉滚雪球" }
        ],
        "subtitle": "按这四个阶段迭代 一套组件库能连更一个月",
        "subtitleHighlight": "四个阶段"
      }
    },
    {
      "id": "20",
      "type": "cta-outro",
      "group": "章节落版与转场",
      "title": "结尾资料领取 / 行动引导卡",
      "desc": "发光关键词气泡 + 动态指示箭头 + 开源地址与资料清单，清爽收尾不硬广",
      "defaultSkin": "obsidian-dark",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "cta-outro",
        "duration": 3.8,
        "badge": "开源免费 · 直接抄作业",
        "title": "20 款动效组件库已全部整理好",
        "keywordLabel": "评论区置顶 / 回复关键词",
        "keyword": "动效库",
        "repoUrl": "github.com/junzixie/agares-motion-skill",
        "perks": [
          "20 款高密度可视化动效组件（16:9 / 9:16）",
          "支持粘贴 scenes.json 批量连播与导出 WebM",
          "内置抖音 / 小红书竖屏安全区防遮挡红线"
        ],
        "subtitle": "在线地址和离线包都整理好了 评论区直接自取",
        "subtitleHighlight": "直接自取"
      }
    }
  ]
};
