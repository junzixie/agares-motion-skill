window.WARM_ORANGE_CATALOG = {
  "schemaVersion": 3,
  "name": "Agares Skill 组件动效库",
  "version": "5.4.0",
  "description": "高视觉密度 Canvas2D 动效组件库与 Agent Skill（48 款组件、4 套视觉世界观、A/B/C/D 四机位选镜、Alpha 透明通道 WebM 导出、scenes.json 批量连播与 9:16 安全区红线）",
  "cameraSlots": [
    {
      "id": "A",
      "name": "A 机位 · 情绪/观点",
      "desc": "开场钩子、章节破题、金句暴论、结尾引导"
    },
    {
      "id": "B",
      "name": "B 机位 · 实操/证据",
      "desc": "终端实跑、红框放大镜、公告举证、报错/核验单"
    },
    {
      "id": "C",
      "name": "C 机位 · 架构/对比",
      "desc": "流程流向、VS 硬刚对决、排名赛跑、进度与图表"
    },
    {
      "id": "D",
      "name": "D 机位 · 0.8-2s特写插镜",
      "desc": "高频快切数字轮、快讯横条、角标与反杀结论"
    }
  ],
  "themes": [
    {
      "id": "dark-cinema",
      "name": "暗夜影院",
      "tagline": "黑金 / 冰蓝影院质感",
      "swatch": "#F5B83D",
      "swatch2": "#38BDF8",
      "isLight": false
    },
    {
      "id": "warm-editorial",
      "name": "暖纸编辑部",
      "tagline": "暖纸底色 / 编辑部朱红",
      "swatch": "#C8402F",
      "swatch2": "#F4EDE1",
      "isLight": true
    },
    {
      "id": "swiss-white",
      "name": "瑞士白画廊",
      "tagline": "纯白 + 1px 细线 + 荧光黄",
      "swatch": "#E9FF26",
      "swatch2": "#0B0F19",
      "isLight": true
    },
    {
      "id": "cyber-terminal",
      "name": "极客终端",
      "tagline": "深炭底色 + 荧光青代码感",
      "swatch": "#00F0FF",
      "swatch2": "#22C55E",
      "isLight": false
    }
  ],
  "skins": [
    {
      "id": "dark-cinema",
      "name": "暗夜影院（黑金/冰蓝）",
      "swatch": "#F5B83D",
      "swatch2": "#38BDF8",
      "worldview": true
    },
    {
      "id": "warm-editorial",
      "name": "暖纸编辑部",
      "swatch": "#C8402F",
      "swatch2": "#F4EDE1",
      "worldview": true
    },
    {
      "id": "swiss-white",
      "name": "瑞士白画廊",
      "swatch": "#E9FF26",
      "swatch2": "#0B0F19",
      "worldview": true
    },
    {
      "id": "cyber-terminal",
      "name": "极客终端",
      "swatch": "#00F0FF",
      "swatch2": "#22C55E",
      "worldview": true
    },
    {
      "id": "obsidian-dark",
      "name": "深色玻璃（暖橙）",
      "swatch": "#FF8A3D",
      "worldview": false
    },
    {
      "id": "apple-light",
      "name": "极简白",
      "swatch": "#2563EB",
      "worldview": false
    },
    {
      "id": "acid-kinetic",
      "name": "酸性青柠",
      "swatch": "#D4FF2E",
      "worldview": false
    },
    {
      "id": "gold-keynote",
      "name": "黑金发布会",
      "swatch": "#F5B83D",
      "worldview": false
    },
    {
      "id": "warm-paper",
      "name": "暖纸经典",
      "swatch": "#C8402F",
      "worldview": false
    },
    {
      "id": "tech-hud",
      "name": "极客深空",
      "swatch": "#38BDF8",
      "worldview": false
    }
  ],
  "components": [
    {
      "id": "01",
      "type": "hero-wall",
      "name": "斜向卡片墙爆发",
      "group": "缩略图墙与开场爆发",
      "title": "斜向缩略图墙 + 巨字爆发 + 悬浮增长曲线",
      "desc": "多层视差斜向卡片墙滚动，前景巨型数字冲刺，右侧弹出白色数据折线卡",
      "cameraSlot": "A",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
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
      "name": "黑栏巨号章节揭示",
      "group": "章节落版与转场",
      "title": "黑栏推进 + 巨型章节号落下 + 白页标题揭示",
      "desc": "高对比暗亮分割推进，大号章节数字砸落，适合中视频分节与核心观点破题",
      "cameraSlot": "A",
      "recommendedThemes": [
        "dark-cinema",
        "swiss-white",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2,
      "defaultData": {
        "type": "chapter-slam",
        "duration": 3.4,
        "chapterNo": "01",
        "partLabel": "PART 01 · 核心拆解",
        "title": "账号起号核心引擎",
        "desc": "先定视觉风格与爆款骨架，再批量自动出片",
        "tags": [
          "零代码上手",
          "60fps 动效",
          "实测可用"
        ],
        "subtitle": "第一部分 先把视觉骨架和爆款节奏定死",
        "subtitleHighlight": "视觉骨架"
      }
    },
    {
      "id": "03",
      "type": "grid-matrix",
      "name": "3×3 工具矩阵聚焦",
      "group": "缩略图墙与开场爆发",
      "title": "3×3 工具矩阵卡片墙 + 焦点放大高亮",
      "desc": "9 张渐变圆角卡片逐一铺开，自动压暗配角并放大高亮核心主推项",
      "cameraSlot": "C",
      "recommendedThemes": [
        "swiss-white",
        "dark-cinema",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "grid-matrix",
        "duration": 4,
        "heading": "本周 AI 圈最炸的 9 个神级工具",
        "cards": [
          "DeepSeek V4",
          "豆包 Seed 2.0",
          "WorkBuddy",
          "Kimi 长文本",
          "Remotion 剪辑",
          "Agares 动效 Skill",
          "即梦 CLI",
          "Cursor Agent",
          "Claude Code"
        ],
        "focusIndex": 5,
        "subtitle": "九个热门工具里 真正零门槛的就这一个",
        "subtitleHighlight": "零门槛"
      }
    },
    {
      "id": "04",
      "type": "kinetic-counter",
      "name": "斜体巨字数字冲刺",
      "group": "滚数与数据图表",
      "title": "蓝白斜体巨型数字冲刺 + 荧光黄签砸落",
      "desc": "速度线渐变舞台 + 斜体巨字弹性滚动 + 倾斜荧光黄信息条补入",
      "cameraSlot": "A",
      "recommendedThemes": [
        "cyber-terminal",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "cyber-terminal",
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
      "name": "极客白板成本算账",
      "group": "滚数与数据图表",
      "title": "极客白板成本算账 + 红线划旧 + 紫标底价",
      "desc": "清爽方格纸底 + 旧成本红线划掉 + 公式拆解胶囊 + 高饱和结果签",
      "cameraSlot": "C",
      "recommendedThemes": [
        "swiss-white",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 2,
      "defaultData": {
        "type": "cost-formula",
        "duration": 4,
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
      "name": "对角斜切红绿对决",
      "group": "对比与决策",
      "title": "对角斜切双色舞台 + VS 徽章红绿对决",
      "desc": "全屏斜切分屏，左侧红暗翻车痛点 vs 右侧翠绿高亮推荐方案，反差极强",
      "cameraSlot": "C",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2,
      "defaultData": {
        "type": "duel-split",
        "duration": 4,
        "leftTitle": "普通问法裸写动画",
        "leftItems": [
          "廉价霓虹外发光",
          "文字溢出遮字幕",
          "每次都要重新调"
        ],
        "rightTitle": "动效 Skill 组件库",
        "rightItems": [
          "物理弹簧丝滑曲线",
          "安全区自动避让",
          "60fps 浏览器直出"
        ],
        "subtitle": "别让大模型裸写动画 直接调用现成组件库",
        "subtitleHighlight": "组件库"
      }
    },
    {
      "id": "07",
      "type": "terminal-hud",
      "name": "极客终端实跑验收",
      "group": "实操与代码演示",
      "title": "极客终端逐行实跑 + 绿色 PASS 印章",
      "desc": "macOS 风格暗夜终端窗口 + 命令行逐行打字输出 + 右下角绿灯验收章落下",
      "cameraSlot": "B",
      "recommendedThemes": [
        "cyber-terminal",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "cyber-terminal",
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
      "name": "流程打勾红章核验",
      "group": "对比与决策",
      "title": "流程卡逐项打勾 + 红色印章弹性砸落",
      "desc": "4 张立体步骤卡依次滑入并实时绘制绿勾，结尾大号红章旋转盖印",
      "cameraSlot": "C",
      "recommendedThemes": [
        "warm-editorial",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "warm-editorial",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "stamp-checklist",
        "duration": 4.2,
        "heading": "一条高赞视频的 4 步自动化验收",
        "items": [
          {
            "title": "前 3 秒强反差大字钩子",
            "desc": "直接抛结果，拒绝“大家好”"
          },
          {
            "title": "高密度视觉卡片轮换",
            "desc": "每 4 秒切换一种组件防疲劳"
          },
          {
            "title": "手机端安全区自动避让",
            "desc": "避开点赞栏与底部文案遮挡"
          },
          {
            "title": "一键导出无水印高清成片",
            "desc": "浏览器本地合成，零服务器费"
          }
        ],
        "seal": "全绿通过",
        "subtitle": "四步验收全绿通过 这条视频才算真正过关",
        "subtitleHighlight": "全绿通过"
      }
    },
    {
      "id": "09",
      "type": "bar-race",
      "name": "立体柱状图冠军冲顶",
      "group": "滚数与数据图表",
      "title": "立体渐变柱状图冲顶 + 冠军光柱标注",
      "desc": "带参考网格的纵向阶梯柱状图，弹性冲顶并自动为最优项加挂冠军徽标",
      "cameraSlot": "C",
      "recommendedThemes": [
        "dark-cinema",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "bar-race",
        "duration": 4,
        "heading": "不同做片方案实测效率对比",
        "bars": [
          {
            "label": "手搓 AE / 剪映",
            "value": 28,
            "unit": "分",
            "highlight": false
          },
          {
            "label": "纯 AI 裸写网页",
            "value": 52,
            "unit": "分",
            "highlight": false
          },
          {
            "label": "普通模板套壳",
            "value": 68,
            "unit": "分",
            "highlight": false
          },
          {
            "label": "Agares 动效 Skill",
            "value": 96,
            "unit": "分",
            "highlight": true
          }
        ],
        "subtitle": "四套方案横向实测 组件库直接跑出九十六分",
        "subtitleHighlight": "九十六分"
      }
    },
    {
      "id": "10",
      "type": "hero-triptych",
      "name": "三联屏主视觉展示",
      "group": "缩略图墙与开场爆发",
      "title": "3D 透视三联屏展示 + 主视觉焦点居中",
      "desc": "三张带立体倾斜与窗口栏的玻璃屏依次弹出，中屏高亮放大，开场大片感拉满",
      "cameraSlot": "A",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2,
      "defaultData": {
        "type": "hero-triptych",
        "duration": 4,
        "eyebrow": "AGARES · 3D SHOWCASE",
        "heading": "一套 Skill 直接跑出三种大片形态",
        "panels": [
          {
            "tag": "竖屏拉新",
            "title": "45 秒快节奏爆款",
            "stat": "完播 +62%",
            "color": "#38BDF8"
          },
          {
            "tag": "主力教学",
            "title": "暗夜玻璃实操剧场",
            "stat": "转粉率 3.8×",
            "color": "#FF8A3D"
          },
          {
            "tag": "数据横评",
            "title": "高密图表对比卡",
            "stat": "收藏率 66%",
            "color": "#A855F7"
          }
        ],
        "subtitle": "同一套组件库 横屏竖屏和测评都能直接出片",
        "subtitleHighlight": "直接出片"
      }
    },
    {
      "id": "11",
      "type": "node-flow",
      "name": "四节点架构动态流",
      "group": "实操与代码演示",
      "title": "暗切亮 4 节点架构流 + 动态箭头串联",
      "desc": "浅色工程点阵底制造视觉反差，4 节点依次滑入并用橙色动态箭头打通全链路",
      "cameraSlot": "C",
      "recommendedThemes": [
        "swiss-white",
        "warm-editorial",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "node-flow",
        "duration": 4,
        "eyebrow": "WORKFLOW PIPELINE",
        "heading": "Skill 全自动出片 4 节点架构",
        "nodes": [
          {
            "step": "01",
            "title": "输入选题",
            "desc": "一句话或口播稿"
          },
          {
            "step": "02",
            "title": "AI 选组件",
            "desc": "自动读 catalog.json"
          },
          {
            "step": "03",
            "title": "实时渲染",
            "desc": "60fps 动效+安全区"
          },
          {
            "step": "04",
            "title": "一键交付",
            "desc": "高清成片+封面"
          }
        ],
        "subtitle": "四个节点全自动串联 给选题就能跑出成片",
        "subtitleHighlight": "全自动串联"
      }
    },
    {
      "id": "12",
      "type": "chat-duel",
      "name": "双屏真聊天框对比",
      "group": "对比与决策",
      "title": "双屏真聊天框对比（普通问法 vs 套 Skill）",
      "desc": "左右并排真实对话气泡，左侧红标翻车反问，右侧绿标直接吐出能用成品",
      "cameraSlot": "C",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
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
      "name": "环形评分仪表盘",
      "group": "滚数与数据图表",
      "title": "环形仪表盘评分爆表 + 三维进度条体检",
      "desc": "巨型发光圆环弹性扫至目标分，右侧同步展开 3 项细分指标条，评测必备",
      "cameraSlot": "C",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "ring-gauge",
        "duration": 4,
        "score": 96,
        "unitLabel": "综合实战评分",
        "heading": "实测核心指标体检",
        "metrics": [
          {
            "label": "零代码上手速度",
            "val": 98
          },
          {
            "label": "画面高级感与安全区",
            "val": 95
          },
          {
            "label": "本地导出稳定性",
            "val": 94
          }
        ],
        "subtitle": "三项硬核指标拉满 综合实测直接跑出九十六分",
        "subtitleHighlight": "九十六分"
      }
    },
    {
      "id": "14",
      "type": "layer-stack",
      "name": "等轴测四层架构解剖",
      "group": "章节落版与转场",
      "title": "3D 等轴测四层结构堆叠 + L3 金签聚焦",
      "desc": "四层斜向立体架构板逐层浮起，拉出金色引线精准解剖核心层逻辑",
      "cameraSlot": "C",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.3,
      "defaultData": {
        "type": "layer-stack",
        "duration": 4.2,
        "heading": "拆穿一个好 Skill 的四层结构",
        "focusCode": "L3",
        "focusTitle": "决定成片上限的关键一层",
        "focusDesc": "把所有踩坑规则和排版红线锁死在这一层，换谁来跑都稳。",
        "layers": [
          {
            "code": "L4",
            "name": "自动化成片渲染层"
          },
          {
            "code": "L3",
            "name": "核心 Skill 规则与分镜层"
          },
          {
            "code": "L2",
            "name": "参考样例与素材资产层"
          },
          {
            "code": "L1",
            "name": "底层大模型与运行环境"
          }
        ],
        "subtitle": "真正值钱的是第三层 把踩坑规矩锁死在规则里",
        "subtitleHighlight": "第三层"
      }
    },
    {
      "id": "15",
      "type": "hud-callout",
      "name": "全屏界面 HUD 推镜",
      "group": "实操与代码演示",
      "title": "全屏界面推镜 + 青色 HUD 指示线标注",
      "desc": "模拟深色编辑器真界面动态推镜，青色细框锁定关键行并拉出 HUD 悬浮说明",
      "cameraSlot": "B",
      "recommendedThemes": [
        "cyber-terminal",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "cyber-terminal",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "hud-callout",
        "duration": 4,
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
      "name": "公告证据荧光划重点",
      "group": "实操与代码演示",
      "title": "网页/公告证据荧光笔划重点 + 信源印章",
      "desc": "模拟浏览器官方文档页，荧光笔逐行扫光划出核心句，AI 日报与实测举证必备",
      "cameraSlot": "B",
      "recommendedThemes": [
        "swiss-white",
        "warm-editorial",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 2.3,
      "defaultData": {
        "type": "evidence-highlight",
        "duration": 4.2,
        "source": "github.com/junzixie/agares-motion-skill",
        "docTitle": "官方发布日志 · v3.0 核心更新说明",
        "lines": [
          "全库扩充至 36 款高密度 Canvas2D 动效组件",
          "支持 4 套视觉世界观一键切换与 Alpha 透明通道导出",
          "内置 A/B/C/D 四机位选镜与 9:16 竖屏安全区红线"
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
      "name": "高饱和色卡快切转场",
      "group": "章节落版与转场",
      "title": "高饱和色卡斜扫转场 + 巨字重拍",
      "desc": "0.8 秒高饱和色块斜向横扫切幕 + 弹性巨字砸屏，专治中段视觉疲劳",
      "cameraSlot": "D",
      "recommendedThemes": [
        "swiss-white",
        "cyber-terminal",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 1,
      "defaultData": {
        "type": "color-wipe",
        "duration": 1.8,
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
      "name": "大字金句弹性暴击",
      "group": "对比与决策",
      "title": "大字金句弹性暴击 + 关键词反白高亮",
      "desc": "超大装饰引号背板 + 逐段弹性砸出观点 + 荧光色块反白重点词，输出核心暴论神器",
      "cameraSlot": "A",
      "recommendedThemes": [
        "warm-editorial",
        "swiss-white",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "warm-editorial",
      "heroFrame": 2,
      "defaultData": {
        "type": "quote-impact",
        "duration": 3.8,
        "eyebrow": "KEY INSIGHT · 核心观点",
        "line1": "问题从来不在 AI 笨",
        "line2": "而在你没给它一套",
        "highlightWord": "锁死坐标的组件库",
        "author": "— Agares极客 · 实测复盘",
        "subtitle": "问题从来不在模型笨 而在没给它一套锁死坐标的组件库",
        "subtitleHighlight": "锁死坐标"
      }
    },
    {
      "id": "19",
      "type": "timeline-roadmap",
      "name": "四阶段演进路线图",
      "group": "滚数与数据图表",
      "title": "4 阶段时间轴 / 演进路线图",
      "desc": "动态进度连线串联 4 个关键里程碑，横屏横向展开、竖屏纵向推进，终点高亮聚焦",
      "cameraSlot": "C",
      "recommendedThemes": [
        "cyber-terminal",
        "swiss-white",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "cyber-terminal",
      "heroFrame": 2.6,
      "defaultData": {
        "type": "timeline-roadmap",
        "duration": 4.4,
        "eyebrow": "ROADMAP · 演进路线",
        "heading": "4 步跑通开源组件库涨粉闭环",
        "steps": [
          {
            "time": "DAY 1",
            "title": "15 款组件上线",
            "desc": "在线展厅零门槛破冰"
          },
          {
            "time": "DAY 3",
            "title": "JSON 批量连播",
            "desc": "打通 AI 整片工作流"
          },
          {
            "time": "DAY 7",
            "title": "扩充至 20 款",
            "desc": "补齐证据与金句镜头"
          },
          {
            "time": "DAY 14",
            "title": "开源持续迭代",
            "desc": "Star 与铁粉滚雪球"
          }
        ],
        "subtitle": "按这四个阶段迭代 一套组件库能连更一个月",
        "subtitleHighlight": "四个阶段"
      }
    },
    {
      "id": "20",
      "type": "cta-outro",
      "name": "结尾资料领取引导",
      "group": "章节落版与转场",
      "title": "结尾资料领取 / 行动引导卡",
      "desc": "发光关键词气泡 + 动态指示箭头 + 开源地址与资料清单，清爽收尾不硬广",
      "cameraSlot": "A",
      "recommendedThemes": [
        "dark-cinema",
        "warm-editorial",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "cta-outro",
        "duration": 3.8,
        "badge": "开源免费 · 直接抄作业",
        "title": "36 款动效组件库已全部整理好",
        "keywordLabel": "评论区置顶 / 回复关键词",
        "keyword": "动效库",
        "repoUrl": "github.com/junzixie/agares-motion-skill",
        "perks": [
          "36 款高密度可视化动效组件（4 大世界观一键换肤）",
          "支持透明背景 Alpha WebM 导出，直接拖进剪映叠加",
          "支持粘贴 scenes.json 批量连播与 9:16 安全区避让"
        ],
        "subtitle": "在线地址和离线包都整理好了 评论区直接自取",
        "subtitleHighlight": "直接自取"
      }
    },
    {
      "id": "21",
      "type": "pixel-quest-bar",
      "name": "像素闯关进度条",
      "group": "滚数与数据图表",
      "title": "8-bit 像素闯关进度条 + 角色冲刺 + XP 通关徽章",
      "desc": "复古像素风闯关轨道与节点旗帜，角色跳跃冲刺解锁阶段 XP，极客/游戏化叙事神器",
      "cameraSlot": "C",
      "recommendedThemes": [
        "cyber-terminal",
        "dark-cinema",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "cyber-terminal",
      "heroFrame": 2.3,
      "defaultData": {
        "type": "pixel-quest-bar",
        "duration": 4,
        "eyebrow": "QUEST TRACKER · 实战通关路径",
        "heading": "4 关打通 AI 自动化出片工作流",
        "stages": [
          {
            "label": "选题定调",
            "xp": "+120 XP"
          },
          {
            "label": "组件匹配",
            "xp": "+260 XP"
          },
          {
            "label": "透明叠帧",
            "xp": "+380 XP"
          },
          {
            "label": "成片发布",
            "xp": "+500 XP"
          }
        ],
        "activeStage": 3,
        "totalXp": "1,260 XP",
        "clearBadge": "STAGE CLEAR",
        "subtitle": "四关像素进度跑满 整条自动化流水线直接通关",
        "subtitleHighlight": "直接通关"
      }
    },
    {
      "id": "22",
      "type": "flow-sankey",
      "name": "资金/数据流向连线",
      "group": "滚数与数据图表",
      "title": "资金 / 数据流向丝带连线 + 动态光点分流标注",
      "desc": "经典桑基流向图，左侧总池经中央调度枢纽分流向三大终点，粒子光点沿贝塞尔轨迹流动",
      "cameraSlot": "C",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "flow-sankey",
        "duration": 4.2,
        "eyebrow": "CAPITAL & DATA FLOW",
        "heading": "一条爆款视频的成本与流量分流账",
        "sourceLabel": "单期总投入",
        "sourceValue": "¥1.00",
        "hubLabel": "Agares 引擎",
        "targets": [
          {
            "label": "动效组件本地渲染",
            "value": "¥0.00",
            "pct": 68
          },
          {
            "label": "AI 配音与字幕对齐",
            "value": "¥0.35",
            "pct": 22
          },
          {
            "label": "定制封面与素材图",
            "value": "¥0.65",
            "pct": 10
          }
        ],
        "subtitle": "动效渲染零服务器费 大头成本全省在本地画布里",
        "subtitleHighlight": "零服务器费"
      }
    },
    {
      "id": "23",
      "type": "rank-race-bars",
      "name": "排名赛跑条",
      "group": "滚数与数据图表",
      "title": "横向排行榜赛跑冲刺 + 榜首皇冠增幅高亮",
      "desc": "5 条横向赛道同步加速冲刺，实时跳动分值与同比增幅徽标，榜首自动亮起冠军金冠",
      "cameraSlot": "C",
      "recommendedThemes": [
        "dark-cinema",
        "swiss-white",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "rank-race-bars",
        "duration": 4.2,
        "eyebrow": "BENCHMARK · 实测横评榜",
        "heading": "5 种短视频动效方案成片效率排行榜",
        "entries": [
          {
            "name": "Agares Motion Skill",
            "score": 96,
            "delta": "+340%",
            "unit": "分"
          },
          {
            "name": "Remotion 代码工程",
            "score": 78,
            "delta": "+110%",
            "unit": "分"
          },
          {
            "name": "AE 专业手搓特效",
            "score": 62,
            "delta": "+45%",
            "unit": "分"
          },
          {
            "name": "在线模板套壳工具",
            "score": 49,
            "delta": "+18%",
            "unit": "分"
          },
          {
            "name": "纯文字大模型裸写",
            "score": 24,
            "delta": "-30%",
            "unit": "分"
          }
        ],
        "subtitle": "五套方案同台赛跑 动效组件库直接拉出断层第一",
        "subtitleHighlight": "断层第一"
      }
    },
    {
      "id": "24",
      "type": "red-box-magnifier",
      "name": "红框局部聚焦放大镜",
      "group": "实操与代码演示",
      "title": "红框局部聚焦 + 2.2× 圆形放大镜实操特写",
      "desc": "代码/网页界面全局略暗退后，红框锁定关键配置行，右下角弹出 2.2× 光学放大镜与引线说明",
      "cameraSlot": "B",
      "recommendedThemes": [
        "swiss-white",
        "cyber-terminal",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "red-box-magnifier",
        "duration": 4,
        "docTitle": "engine.js — Alpha 透明导出关键参数",
        "sourceUrl": "agares-motion-skill / assets / engine.js",
        "snippetLines": [
          "const stream = canvas.captureStream(30);",
          "transparentBg: true, // 开启 Alpha 透明通道直出",
          "const mime = \"video/webm;codecs=vp9\";",
          "saveAs(`${name}_alpha.webm`); // 拖进剪映免抠像"
        ],
        "focusLineIndex": 1,
        "lensTag": "2.2× 局部锁定",
        "lensNote": "透明背景直出 · 拖进剪映直接叠原片",
        "subtitle": "红框放大镜直接锁死这一行 导出透明通道免抠像",
        "subtitleHighlight": "透明通道"
      }
    },
    {
      "id": "25",
      "type": "vs-clash-cards",
      "name": "双方案硬刚 VS 对决卡",
      "group": "对比与决策",
      "title": "双方案硬刚 VS 对决卡 + 撞击能量环裁决",
      "desc": "左右双卡强倾斜冲撞中央立体 VS 徽章，底部红绿裁决条一锤定音，强对比评测主战组件",
      "cameraSlot": "C",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.1,
      "defaultData": {
        "type": "vs-clash-cards",
        "duration": 4,
        "heading": "视频叠动效，两种工作流正面硬刚",
        "leftBadge": "旧方案 · 绿幕抠像",
        "leftTitle": "录屏再加绿幕去背",
        "leftPoints": [
          "边缘绿边发虚锯齿",
          "暗部阴影直接丢光",
          "每条都要手动调容差"
        ],
        "leftVerdict": "✕ 耗时翻倍画质打折",
        "rightBadge": "新方案 · Alpha 直出",
        "rightTitle": "透明 WebM 原生叠加",
        "rightPoints": [
          "原生 32 位 Alpha 通道",
          "阴影与抗锯齿完整保留",
          "拖进剪映轨道即用"
        ],
        "rightVerdict": "✓ 零抠像一步到位",
        "subtitle": "别再折腾绿幕抠像了 原生透明通道拖进剪映直接叠",
        "subtitleHighlight": "原生透明通道"
      }
    },
    {
      "id": "26",
      "type": "error-crash-popup",
      "name": "报错翻车弹窗",
      "group": "实操与代码演示",
      "title": "多层系统报错翻车弹窗级联 + 红警震动揭露",
      "desc": "后台叠层弹窗逐一弹出报警，前景高危错误卡微震抖动，高亮错误码与一线排雷方案",
      "cameraSlot": "B",
      "recommendedThemes": [
        "cyber-terminal",
        "dark-cinema",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "cyber-terminal",
      "heroFrame": 2.1,
      "defaultData": {
        "type": "error-crash-popup",
        "duration": 3.6,
        "errorCode": "ERR_CANVAS_OVERFLOW_9X16",
        "popupTitle": "典型翻车现场 · 字幕与图标撞车",
        "errorDetail": "未开启 9:16 安全区避让，底部卡片被抖音文案区遮挡 42%",
        "stackLines": [
          "[WARN] bottom_safe_margin = 0px (expected >= 330px)",
          "[FAIL] right_hud_collision at x=945..1080",
          "[TIP ] 打开 Studio「安全区红线」或切入透明叠加模式"
        ],
        "fixHint": "一键开启 9:16 安全区自动避让",
        "actionLabel": "立即修复",
        "subtitle": "九成新手都会踩这个坑 画面做完才发现被点赞栏挡死",
        "subtitleHighlight": "被点赞栏挡死"
      }
    },
    {
      "id": "27",
      "type": "audit-stamp-card",
      "name": "步骤逐项打勾红章落版",
      "group": "对比与决策",
      "title": "步骤逐项打勾核验单 + 双环朱红印章落版",
      "desc": "高质感核验表单逐行绘制墨迹绿勾，末尾双环朱红印章高空砸落并带微冲击波",
      "cameraSlot": "B",
      "recommendedThemes": [
        "warm-editorial",
        "swiss-white",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "warm-editorial",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "audit-stamp-card",
        "duration": 4,
        "docNo": "AUDIT #2026-036",
        "heading": "发布前 4 项动效质检清单",
        "checks": [
          {
            "label": "01 · 四套世界观全库换肤一致",
            "note": "色彩对比度 >= 7:1"
          },
          {
            "label": "02 · Alpha 透明通道无底色残留",
            "note": "支持剪映直接叠加"
          },
          {
            "label": "03 · 9:16 抖音/小红书安全区避让",
            "note": "顶部/右侧/底部零遮挡"
          },
          {
            "label": "04 · 36 款组件与 Skill 目录对齐",
            "note": "AI 读取 JSON 零报错"
          }
        ],
        "sealText": "核验通过",
        "footerNote": "Agares Motion Skill · 质检报告单",
        "subtitle": "四项核验全部打勾盖章 这套开源工程才能放心发出去",
        "subtitleHighlight": "打勾盖章"
      }
    },
    {
      "id": "28",
      "type": "perspective-triptych-pro",
      "name": "3D 透视三联屏 Pro",
      "group": "缩略图墙与开场爆发",
      "title": "3D 透视三联屏 Pro + 景深光柱 + 底部反光",
      "desc": "真透视梯形畸变左右侧屏配合正中主屏突进，带窗口状态栏与地板微倒影，透明度友好",
      "cameraSlot": "A",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "perspective-triptych-pro",
        "duration": 4,
        "eyebrow": "FOUR CAMERA SLOTS · 3D STAGE",
        "heading": "一套动效库撑起整条视频四种机位",
        "screens": [
          {
            "badge": "A 情绪钩子",
            "title": "开场拉爆完播",
            "metric": "+68% 停留",
            "desc": "巨字 / 三联屏 / 金句"
          },
          {
            "badge": "B/C 核心主体",
            "title": "实操证据与对比",
            "metric": "36 款组件",
            "desc": "放大镜 / 赛跑 / 桑基流"
          },
          {
            "badge": "D 透明插镜",
            "title": "0.8s 叠片神器",
            "metric": "Alpha 直出",
            "desc": "滚轮 / 快讯 / 角标"
          }
        ],
        "subtitle": "开场情绪 中段实操 和短平快插镜 一套库全包圆",
        "subtitleHighlight": "一套库全包圆"
      }
    },
    {
      "id": "29",
      "type": "receipt-verdict",
      "name": "账单小票滚入结论",
      "group": "实操与代码演示",
      "title": "锯齿账单小票打印滚入左移 + 右侧巨字结论砸落",
      "desc": "锯齿边缘热敏小票逐行打印明细后向左避让，右侧弹出巨型底价结论卡并加盖标签",
      "cameraSlot": "B",
      "recommendedThemes": [
        "warm-editorial",
        "swiss-white",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "warm-editorial",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "receipt-verdict",
        "duration": 4.2,
        "storeName": "AI 团队月度制作账单",
        "items": [
          {
            "name": "外包 AE 动效 (4 条)",
            "price": "¥2,400"
          },
          {
            "name": "模板会员订阅费",
            "price": "¥299"
          },
          {
            "name": "云渲染算力包",
            "price": "¥480"
          },
          {
            "name": "返工修改沟通成本",
            "price": "¥800"
          }
        ],
        "totalLabel": "过去每月账单",
        "totalValue": "¥3,979",
        "verdictTitle": "¥0",
        "verdictSub": "换用 Agares 本地开源动效库，浏览器直出零订阅费",
        "verdictTag": "MIT 开源 · 永久免费",
        "subtitle": "以前每个月账单近四千 现在浏览器本地跑分文不花",
        "subtitleHighlight": "分文不花"
      }
    },
    {
      "id": "30",
      "type": "price-curve-tiers",
      "name": "折线走势四档点亮",
      "group": "滚数与数据图表",
      "title": "左侧阶梯折线逐段绘制 + 右侧四档方案点亮",
      "desc": "左侧趋势曲线带发光节点逐段攀升，右侧四张价格/档位卡依次激活并高亮最优档位",
      "cameraSlot": "C",
      "recommendedThemes": [
        "swiss-white",
        "dark-cinema",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "price-curve-tiers",
        "duration": 4.2,
        "eyebrow": "TIER BREAKDOWN · 阶梯投入回报",
        "heading": "4 套视觉世界观对应的内容产出收益",
        "tiers": [
          {
            "label": "Tier 1 · 纯文字口播",
            "price": "1.0×",
            "note": "基础信息传达"
          },
          {
            "label": "Tier 2 · 静态贴图配图",
            "price": "1.8×",
            "note": "初步缓解疲劳"
          },
          {
            "label": "Tier 3 · 单一动效模板",
            "price": "2.9×",
            "note": "易撞款审美疲劳"
          },
          {
            "label": "Tier 4 · 四机位动态混剪",
            "price": "4.6×",
            "note": "A/B/C/D 节奏拉满"
          }
        ],
        "highlightTier": 3,
        "subtitle": "四机位搭配透明插镜 内容信息密度直接拉高四倍多",
        "subtitleHighlight": "四倍多"
      }
    },
    {
      "id": "31",
      "type": "revenue-wheels",
      "name": "独立数字滚轮落版",
      "group": "滚数与数据图表",
      "title": "机械里程表独立数字滚轮 + 单位胶囊落版",
      "desc": "1.8-2.0 秒高节奏数字轮每位独立垂直滚动锁止，适合收益、涨粉、节省金额特写插镜",
      "cameraSlot": "D",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 1.4,
      "defaultData": {
        "type": "revenue-wheels",
        "duration": 2,
        "eyebrow": "REVENUE MILESTONE",
        "targetNumber": 12800,
        "prefix": "¥",
        "unit": "元/月",
        "caption": "省下的外包动效预算",
        "subtitle": "每个月直接省下一万两千八百块外包费",
        "subtitleHighlight": "一万两千八百块"
      }
    },
    {
      "id": "32",
      "type": "breaking-ticker-banner",
      "name": "红底快讯横条插镜",
      "group": "章节落版与转场",
      "title": "红底新闻快讯横条贴边揭示 + 呼吸灯状态点",
      "desc": "1.8 秒短平快突发资讯/实测转折横幅插镜，适合在实拍或录屏原片上方透明叠加提醒",
      "cameraSlot": "D",
      "recommendedThemes": [
        "swiss-white",
        "warm-editorial",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 1,
      "defaultData": {
        "type": "breaking-ticker-banner",
        "duration": 1.8,
        "liveTag": "BREAKING · 实测快讯",
        "headline": "Alpha 透明通道 WebM 导出正式上线",
        "subTicker": "支持 4 套视觉世界观 · 36 款组件 · 直接拖入剪映叠加实拍",
        "subtitle": "注意看这条快讯 透明通道现在能直接拖进剪映叠原片",
        "subtitleHighlight": "直接拖进剪映"
      }
    },
    {
      "id": "33",
      "type": "tag-cloud-question",
      "name": "标签矩阵散开问号",
      "group": "缩略图墙与开场爆发",
      "title": "痛点标签云径向散开 + 中央巨型悬念问号揭示",
      "desc": "8 枚关键词胶囊向外散开让出舞台中央，巨型立体问号旋转弹出引出全片核心破题提问",
      "cameraSlot": "A",
      "recommendedThemes": [
        "warm-editorial",
        "swiss-white",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "warm-editorial",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "tag-cloud-question",
        "duration": 3.8,
        "tags": [
          "不会 AE",
          "绿幕发虚",
          "字太丑",
          "没节奏",
          "被挡字幕",
          "效率太低",
          "风格乱",
          "改稿累"
        ],
        "questionTitle": "为什么别人的 AI 视频看着像苹果发布会？",
        "questionSub": "秘诀不在剪辑软件贵 而在底层的四机位动效体系",
        "subtitle": "为什么别人的视频看着像发布会 秘密就在这套动效体系",
        "subtitleHighlight": "动效体系"
      }
    },
    {
      "id": "34",
      "type": "skill-badge-pipeline",
      "name": "黑金 Skill 六工序名牌",
      "group": "章节落版与转场",
      "title": "黑金斜体 Skill 名牌 + 六枚工序胶囊依次点亮",
      "desc": "2.0 秒高质感产品名牌扫光揭示，下方 6 枚微胶囊按节拍依次亮起展示核心能力矩阵",
      "cameraSlot": "D",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 1.5,
      "defaultData": {
        "type": "skill-badge-pipeline",
        "duration": 2,
        "brandName": "AGARES MOTION SKILL v3.0",
        "skillTitle": "Agares 动效流水线",
        "steps": [
          "01 读口播",
          "02 选机位",
          "03 配世界观",
          "04 套安全区",
          "05 透明渲染",
          "06 导出成片"
        ],
        "subtitle": "六个步骤全封装进这一个名牌里 调用即出片",
        "subtitleHighlight": "调用即出片"
      }
    },
    {
      "id": "35",
      "type": "kpi-flash-badge",
      "name": "核爆数据角标插镜",
      "group": "滚数与数据图表",
      "title": "1.6s 高速数据浮层角标插镜（透明叠片专精）",
      "desc": "紧凑高对比悬浮角标卡，专为开启 Alpha 透明通道后直接叠加在录屏或口播人像一侧设计",
      "cameraSlot": "D",
      "recommendedThemes": [
        "cyber-terminal",
        "dark-cinema",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "cyber-terminal",
      "heroFrame": 1,
      "defaultData": {
        "type": "kpi-flash-badge",
        "duration": 1.6,
        "kicker": "LIVE METRIC · 实测提速",
        "valueText": "12.5×",
        "label": "单期视频动效制作效率",
        "deltaTag": "▲ 耗时从 4 小时压到 19 分钟",
        "subtitle": "效率直接飙到十二点五倍 十九分钟搞定全套动效",
        "subtitleHighlight": "十二点五倍"
      }
    },
    {
      "id": "36",
      "type": "verdict-strike-slam",
      "name": "错判划掉反杀结论",
      "group": "对比与决策",
      "title": "旧观点闪现 → 红线斜划否定 → 高饱和反杀结论砸屏",
      "desc": "2.0 秒强反转插镜：先亮出常见误区再被粗红斜线瞬间划废，紧接着弹出高饱和反杀真结论",
      "cameraSlot": "D",
      "recommendedThemes": [
        "warm-editorial",
        "swiss-white",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "warm-editorial",
      "heroFrame": 1.4,
      "defaultData": {
        "type": "verdict-strike-slam",
        "duration": 2,
        "mythLabel": "常见误区",
        "mythText": "“做高级动效必须学 AE 写表达式”",
        "truthBadge": "实测反杀结论",
        "truthText": "改好字直接导出透明 WebM 叠剪映就够了",
        "subtitle": "别再迷信学 AE 了 改好字导出透明条叠剪映就够了",
        "subtitleHighlight": "叠剪映就够了"
      }
    },
    {
      "id": "37",
      "type": "presenter-pip",
      "name": "安全区真人画中画角标",
      "group": "实操与代码演示",
      "title": "安全区真人画中画角标 + 实时声波环 + 要点要点卡",
      "desc": "融合原 03 套件安全区画中画模板：左侧大字口播要点逐项点亮，右侧安全区悬浮声波主讲角标与动态音频柱",
      "cameraSlot": "A",
      "recommendedThemes": [
        "dark-cinema",
        "warm-editorial",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.2,
      "defaultData": {
        "type": "presenter-pip",
        "duration": 4,
        "speakerName": "Agares 实测",
        "roleBadge": "AI 实战口播 · 画中画",
        "headline": "为什么普通提示词做不出电影感？",
        "points": [
          "开场 3 秒必抛反常识数据或强反差结论",
          "每 3.5 秒切换一次机位与视觉锚点防划走",
          "安全区避让抖音右侧点赞栏与底部文案区"
        ],
        "avatarLabel": "AG",
        "subtitle": "安全区画中画配要点卡 真人口播和干货重点一眼看清",
        "subtitleHighlight": "安全区画中画"
      }
    },
    {
      "id": "38",
      "type": "kinetic-caption-pop",
      "name": "爆款逐词高亮弹跳字幕卡",
      "group": "章节落版与转场",
      "title": "爆款逐词高亮弹跳字幕卡 + 荧光底色逐拍推进",
      "desc": "融合原 03/05 竖屏节奏字幕模板：核心词组逐拍弹入，重音关键词自动扫过荧光高亮块，专治前 3 秒无记忆点",
      "cameraSlot": "D",
      "recommendedThemes": [
        "swiss-white",
        "dark-cinema",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 1.4,
      "defaultData": {
        "type": "kinetic-caption-pop",
        "duration": 2,
        "kicker": "PUNCHLINE · 核心金句",
        "words": [
          "不要",
          "再手敲",
          "剪映",
          "关键帧",
          "直接",
          "一键",
          "出大片"
        ],
        "highlightWord": "关键帧",
        "footnote": "每 0.22s 踩点弹跳高亮 · 透明底直接叠原片",
        "subtitle": "别再傻傻手敲关键帧 直接用高亮节奏字卡一键出大片",
        "subtitleHighlight": "一键出大片"
      }
    },
    {
      "id": "39",
      "type": "code-diff-morph",
      "name": "玻璃代码块红删绿增 Diff",
      "group": "实操与代码演示",
      "title": "玻璃 Mac 代码窗口 + 红删绿增 Diff 平滑形变对比",
      "desc": "融合原 04/06 科技短视频代码形变镜头：红底旧实现划掉收缩，绿底新方案逐行扫光浮现，技术升级一眼秒懂",
      "cameraSlot": "B",
      "recommendedThemes": [
        "cyber-terminal",
        "dark-cinema",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "cyber-terminal",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "code-diff-morph",
        "duration": 4.2,
        "fileName": "motion-pipeline.ts",
        "badge": "DIFF · 提速 12×",
        "oldLines": [
          "- setInterval(draw, 33) // 掉帧糊屏",
          "- manualKeyframes.push(x, y) // 手调2小时",
          "- exportFormat: 'gif' // 体积暴涨失真"
        ],
        "newLines": [
          "+ renderAt(frame / 60) // 60fps 确定性锁帧",
          "+ applyMotionSkill('#39', skin) // 10秒套用",
          "+ exportMP4({ codec: 'avc1', alpha: true })"
        ],
        "summaryPill": "3 行声明式配置替代 2 小时手工关键帧",
        "subtitle": "旧写法手敲两小时还掉帧 换成三行代码直接六十帧出片",
        "subtitleHighlight": "三行代码"
      }
    },
    {
      "id": "40",
      "type": "search-prompt-send",
      "name": "AI 搜索打字发送与流式回答",
      "group": "实操与代码演示",
      "title": "AI 搜索框打字输入 + 光标点击发送 + 流式答案卡片涌出",
      "desc": "融合原 04/06 软件实操检索动画：模拟真实打字输入提示词、鼠标飞入按压发送键、下方实时流出结构化结论",
      "cameraSlot": "B",
      "recommendedThemes": [
        "swiss-white",
        "dark-cinema",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 2.6,
      "defaultData": {
        "type": "search-prompt-send",
        "duration": 4.2,
        "engineBadge": "AI PROMPT · 实操演示",
        "promptText": "帮我给这段口播配齐 48 款动效里的四机位镜头并导 MP4",
        "sendLabel": "发送 ↵",
        "answers": [
          "01 自动切分口播气口与黄金 3 秒开场钩子",
          "02 锁定一套世界观并分配 A/B/C/D 零重复机位",
          "03 浏览器离线混入拟音直出 1080p H.264 成片"
        ],
        "subtitle": "一句话发给 AI 自动选好机位配齐拟音直接导 MP4",
        "subtitleHighlight": "一句话"
      }
    },
    {
      "id": "41",
      "type": "agent-steps-live",
      "name": "AI Agent 自主执行步骤树",
      "group": "实操与代码演示",
      "title": "AI Agent 多步工具调用树 + 实时耗时与绿标验收",
      "desc": "融合原 04/06 Agent 自动化流程动效：竖向光轨串联 4 步工具调用，从运行态依次翻绿亮出毫秒级耗时",
      "cameraSlot": "C",
      "recommendedThemes": [
        "dark-cinema",
        "cyber-terminal",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 2.5,
      "defaultData": {
        "type": "agent-steps-live",
        "duration": 4.2,
        "agentTitle": "AGARES AGENT · 自主编排执行流",
        "statusTag": "4 / 4 全部通过",
        "steps": [
          {
            "tool": "read_script",
            "desc": "拆解口播文案并识别 5 处情绪重拍",
            "ms": "120ms"
          },
          {
            "tool": "match_motion",
            "desc": "从 48 款动效库匹配零重复四机位",
            "ms": "240ms"
          },
          {
            "tool": "mix_webaudio",
            "desc": "程序化合成 Whoosh + Snap 电影拟音",
            "ms": "310ms"
          },
          {
            "tool": "export_mp4",
            "desc": "浏览器硬件加速直出 60fps H.264",
            "ms": "1.8s"
          }
        ],
        "subtitle": "四步工具调用全自动跑通 每一环耗时和状态一目了然",
        "subtitleHighlight": "全自动跑通"
      }
    },
    {
      "id": "42",
      "type": "laptop-phone-showcase",
      "name": "笔记本+手机双屏联动推镜",
      "group": "缩略图墙与开场爆发",
      "title": "MacBook + iPhone 跨端双设备联动推镜（支持拖入截图）",
      "desc": "融合原 06 纯白软件宣传双端展示镜头：桌面端 16:9 与手机端 9:16 双机模弹簧推入，拖入产品截图即可自动贴屏",
      "cameraSlot": "A",
      "recommendedThemes": [
        "swiss-white",
        "dark-cinema",
        "warm-editorial"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 2.3,
      "defaultData": {
        "type": "laptop-phone-showcase",
        "duration": 4.2,
        "eyebrow": "CROSS-DEVICE SHOWCASE · 横竖双端",
        "title": "一套工程 · 电脑横屏与手机竖屏同步出片",
        "desktopTag": "16:9 横屏 · B站 / YouTube",
        "mobileTag": "9:16 竖屏 · 抖音 / 视频号",
        "pills": [
          "支持拖入真机截图",
          "内置安全区参考线",
          "60fps 弹簧推镜"
        ],
        "subtitle": "一套工程同时拿下电脑横屏和手机竖屏 拖截图就能贴屏",
        "subtitleHighlight": "横竖双端"
      }
    },
    {
      "id": "43",
      "type": "imessage-thread",
      "name": "手机聊天气泡流与正在输入",
      "group": "对比与决策",
      "title": "手机真实对话气泡流 + 正在输入三点动画 + 反转过稿",
      "desc": "融合原 05 竖屏聊天对话模板：顶部联系人状态栏 + 三点跳动输入态切换成真气泡 + 底部结果横幅弹出",
      "cameraSlot": "B",
      "recommendedThemes": [
        "warm-editorial",
        "swiss-white",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "warm-editorial",
      "heroFrame": 2.7,
      "defaultData": {
        "type": "imessage-thread",
        "duration": 4.2,
        "contactName": "剪辑总监 · 老陈",
        "statusText": "对方正在输入…",
        "msg1": "客户临时要 5 条带数据动效的科技短视频，今晚能出吗？",
        "msg2": "不用加班，我把口播塞进 Agares 动效库 10 分钟出片",
        "msg3": "刚看完了！这动效质感完全不像套模板，客户直接秒过稿！",
        "reactionBadge": "✓ 一次过稿 · 整晚省下 6 小时加班",
        "subtitle": "临时加急五条动效视频 十分钟出片客户直接一次过稿",
        "subtitleHighlight": "一次过稿"
      }
    },
    {
      "id": "44",
      "type": "ink-sketch-callout",
      "name": "手绘红圈与荧光笔划重点",
      "group": "实操与代码演示",
      "title": "编辑部手绘红圈 + 荧光笔划重点 + 曲线箭头便签贴纸",
      "desc": "融合原 04/06 报纸批注动效：荧光笔顺滑扫过关键句、手绘红圈动态画圈锁定重点、手写曲线箭头配便签贴纸",
      "cameraSlot": "B",
      "recommendedThemes": [
        "warm-editorial",
        "swiss-white",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "warm-editorial",
      "heroFrame": 2.4,
      "defaultData": {
        "type": "ink-sketch-callout",
        "duration": 4,
        "docTitle": "2026 短视频制作效率实测 · 第 04 页",
        "bodyLine1": "传统外包一条动效周期 2–3 天，改两句文案再等半天；",
        "keyPhrase": "纯浏览器离线 10 秒套用出片",
        "bodyLine2": "零安装、零水印，48 款组件全部支持透明底直接叠剪映。",
        "stickerText": "实测省时 92%",
        "arrowNote": "核心重点!",
        "subtitle": "手绘红圈加荧光笔划出关键证据 观众一眼就能抓到核心重点",
        "subtitleHighlight": "手绘红圈"
      }
    },
    {
      "id": "45",
      "type": "polaroid-fan-stack",
      "name": "拍立得卡片扇形翻涌展示",
      "group": "缩略图墙与开场爆发",
      "title": "三联拍立得照片扇形展开 + 焦距浮起与战绩戳记",
      "desc": "融合原 05 拍立得/横滑卡轨动效：3 张高质感拍立得卡片从中央扇形展开并逐张点亮，中间主卡景深前移高亮",
      "cameraSlot": "A",
      "recommendedThemes": [
        "warm-editorial",
        "dark-cinema",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "warm-editorial",
      "heroFrame": 2.3,
      "defaultData": {
        "type": "polaroid-fan-stack",
        "duration": 4,
        "eyebrow": "STORY REEL · 爆款拆解",
        "heading": "一条百万播放视频背后的 3 个高光切片",
        "cards": [
          {
            "tag": "01 · 开场钩子",
            "title": "前 3 秒巨字强反差",
            "date": "00:00 — 00:03",
            "metric": "完播 +38%"
          },
          {
            "tag": "02 · 实拍实证",
            "title": "界面放大镜甩真证据",
            "date": "00:12 — 00:20",
            "metric": "收藏 ×2.4"
          },
          {
            "tag": "03 · 反转收口",
            "title": "划掉旧误区砸出底价",
            "date": "00:35 — 00:42",
            "metric": "转化 +61%"
          }
        ],
        "subtitle": "三张拍立得扇形摊开 一条爆款视频的三个高光切片全看懂",
        "subtitleHighlight": "三个高光切片"
      }
    },
    {
      "id": "46",
      "type": "social-follow-card",
      "name": "博主卡片光标点击关注爆发",
      "group": "章节落版与转场",
      "title": "博主动态卡片 + 模拟光标自动点击关注 + 点赞暴涨",
      "desc": "融合原 05 X/社媒关注卡动效：2.0 秒高密度结尾/穿插镜头，光标精准点中关注按钮瞬间翻色并触发赞藏飙升",
      "cameraSlot": "D",
      "recommendedThemes": [
        "dark-cinema",
        "swiss-white",
        "cyber-terminal"
      ],
      "supportsTransparent": true,
      "defaultSkin": "dark-cinema",
      "heroFrame": 1.5,
      "defaultData": {
        "type": "social-follow-card",
        "duration": 2,
        "authorName": "Agares 实战笔记",
        "handle": "@junzixie · MIT 开源",
        "postText": "把 48 款高密度短视频动效全开源了，不用装软件打开网页直接导 MP4！",
        "followBefore": "+ 关注",
        "followAfter": "✓ 已关注",
        "likesCount": 12840,
        "bookmarksCount": 4620,
        "subtitle": "觉得这套动效库实用 点个关注收藏下期继续发实战干货",
        "subtitleHighlight": "点个关注"
      }
    },
    {
      "id": "47",
      "type": "slot-machine-metric",
      "name": "老虎机三列指标高速定格",
      "group": "滚数与数据图表",
      "title": "三列机械老虎机滚动槽 + 依次急停锁死核心战绩",
      "desc": "融合原 04/05 老虎机滚轮与数据宫格模板：3 组独立机械滚筒高速翻滚并按左→中→右依次弹跳锁死，节奏感拉满",
      "cameraSlot": "D",
      "recommendedThemes": [
        "cyber-terminal",
        "dark-cinema",
        "swiss-white"
      ],
      "supportsTransparent": true,
      "defaultSkin": "cyber-terminal",
      "heroFrame": 1.5,
      "defaultData": {
        "type": "slot-machine-metric",
        "duration": 2,
        "eyebrow": "PERFORMANCE SLOT · 三项核心战绩",
        "slots": [
          {
            "label": "动效组件",
            "value": "48 款",
            "sub": "MIT 免费开源"
          },
          {
            "label": "导出帧率",
            "value": "60 FPS",
            "sub": "离线硬件加速"
          },
          {
            "label": "单条成本",
            "value": "¥0.00",
            "sub": "浏览器零安装"
          }
        ],
        "subtitle": "四十八款组件六十帧直出 单条成本直接干到零元",
        "subtitleHighlight": "四十八款"
      }
    },
    {
      "id": "48",
      "type": "cursor-click-tour",
      "name": "模拟光标点击与快捷键提示",
      "group": "实操与代码演示",
      "title": "软件操作台自动光标演示 + 机械快捷键键帽 HUD（支持截图）",
      "desc": "融合原 06 软件宣传自动光标与按键动效：光滑贝塞尔光标自动移动点击按钮、3D 键帽弹压演示快捷键、底部弹出完成提示",
      "cameraSlot": "B",
      "recommendedThemes": [
        "swiss-white",
        "cyber-terminal",
        "dark-cinema"
      ],
      "supportsTransparent": true,
      "defaultSkin": "swiss-white",
      "heroFrame": 2.5,
      "defaultData": {
        "type": "cursor-click-tour",
        "duration": 4.2,
        "windowTitle": "Agares Motion Studio — 一键出片工作台",
        "shortcutKey1": "Ctrl",
        "shortcutKey2": "K",
        "shortcutDesc": "唤起 48 款动效速搜",
        "clickLabel": "导出 60fps H.264 MP4",
        "toastText": "✓ 已完成 1080p 60fps 离线导出 · 耗时 1.8s",
        "subtitle": "按下快捷键选好动效鼠标点一下 一点八秒离线导出高清成片",
        "subtitleHighlight": "一点八秒"
      }
    }
  ]
};
