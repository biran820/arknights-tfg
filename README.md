# 泰拉攻略站 · TERRA FIELD GUIDE

《明日方舟》玩家向资料站 **v0.7 分栏详情版**。与打法教学站不同，本站以**剧情梳理与角色介绍**为核心：

- 全站 107 条主线、支线与活动条目都已完成「**背景故事 · 剧情解析**」：世界观、事件脉络、主要人物依次展开；**剧透细节默认折叠隐藏**（标题栏右侧提供「展开剧透细节 / 收起剧透细节」按钮，含关键结局与人物真相），避免剧透内容在页面加载时直接显示；其中 11 条纯玩法归档活动改以「活动概述 / 玩法与奖励 / 补充说明」呈现（补充说明同样默认折叠）。
- **三端完整故事**：主线 17 章、支线 50 篇、活动 40 项全部建立「条目 → 完整故事」映射，其中 **95 个条目收录官方剧情脚本全文**（主线 17 章 296 节点 / 426 段 / 67,318 条；支线 49 篇 587 章 / 984 段 / 189,640 条；活动 29 项 205 章 / 254 段 / 59,811 条），统一使用同一套阅读页（`#/story/main/<epId>`、`#/story/story/<storyId>`、`#/story/<eventId>`）：同一 hero / 侧栏 / 目录 / 分章 / 对话旁白排版与阅读体验，主线 / 支线正文按需分块加载（`assets/js/data/fs/*.js`，66 个文件），带加载占位、失败占位与「重新加载」；无脚本条目共 12 个（活动 11 项玩法归档 / 轻量联动 + 支线 `grani`）给出「暂未收录」占位与说明。
- **干员立绘**：全部 441 位干员补齐头像与全身立绘映射（`portraits.js`：精英一立绘 **441 张** / 精英二立绘 407 张，全部为 960px 高清版本并带原始宽高比；v0.5.1 补齐蕾缪安独立精英一立绘 `Lemuen.png`；来源 arknights.wiki.gg）。档案页卡片按「**图像 1 : 文字 1**」布局，固定展示**精英一立绘的「胸口以上」特写**：v0.18 起全部 **441 位**干员统一由 `bust-focus.js` 的全量焦点表（每条 `[K, FX, FY]`）经 `views.js` 注入 `--bust-k / --bust-fx / --bust-fy`，等比缩放不拉伸——放大 K 倍（多为 2.65×，窄幅 / 远景立绘按卡片宽高比自动加大并封顶 4.0×）后把原图焦点 (FX, FY)（面部中线略偏下、胸口以上构图中心）精确对齐封面容器正中心；机械 / 载具单位整机居中；未命中数据的极端情况回退默认 2.65× 顶部居中；进入干员详情页固定展示**精英二全身立绘**，顶部按 **6.5 : 3.5** 分栏：左栏 65% 为立绘目标区（与内容区左栏同宽，桌面 770px），立绘在框内双向居中（`object-fit: contain`）并放大融入页面背景（主题光与薄雾、网格、斜纹、英文 / 汉字水印与多层暗角遮罩，底部渐隐），右栏 35% 为元信息与文字介绍（纵向居中，长名称 / 长英文 / 长简介自动换行不溢出）；v0.19 起左栏精英二立绘新增点击放大查看——立绘上覆盖透明热区按钮与「点击放大」提示，点击（或键盘聚焦后激活）以全屏浮层 `#art-lightbox` 展示完整立绘，支持关闭按钮 / 点击背景 / `Esc` 关闭，不改动原有分栏与交互；仅有单一立绘的 34 位干员（均无精英二立绘）两处共用同一张；**已取消精英一 / 精英二随机切换**；人物卡 / 关系卡等小头像固定使用精英一头像；图片加载失败时自动回退到汉字字形与主题背景，不出现破图。v0.6 定稿前的对照示例页 `sample-v0.6.html` 保留作历史参考（其中的 2.15× / 1120px 参数已被正式站取代）。
- **干员卡片纯色背景（v0.16）**：干员档案列表 441 张卡片的封面背景由 v0.8 母题 / 多层渐变改为**与对应干员配色一致的纯色底**——沿用 `card-bg.js` 中每位干员专属 5 色色板的主强调色 `c[2]`（内联 `--card-bg`），移除纹样、斜纹、旋转方框与光晕图层，保留立绘主体与上下轻量透明暗角遮罩；图片加载失败时仍以对应纯色底 + 白色汉字字形兜底，干员辨识度与深色档案界面风格保持协调。
- **干员职业图标（v0.17）**：干员档案列表卡片与干员详情页角色卡右侧的职业徽标改为《明日方舟》游戏内职业图标（`core.js` 中 `CLASS_ICONS` 的 8 个 24×24 单色填充矢量，经 `TFG.classIcon()` 内联输出），按 **先锋 → 近卫 → 重装 → 狙击 → 术师 → 医疗 → 辅助 → 特种** 与职业一一对应；保留原有胶囊徽标 28px 高度、14×14 图标尺寸、5px 间距与右侧对齐，图标以 `currentColor` 随文字着色，风格与深色界面统一。
- **首页标题与文案（v0.19）**：主视觉大标题改为「欢迎来到泰拉，这片大地已等候多时。」（原「泰拉很大，故事很长。」），其余分区标题统一改写为风格相近的叙事化句子——「推开五扇门，在泰拉的地图上相逢」（五入口）、「先听一段故事，再记住一个人的名字」（剧情解析）、「每一处战场，都另有一章自己的传说」（玩法分区）、「七年光阴，在泰拉大地上留下回声」（七年活动图谱）、「不知从何读起？让四篇故事为你引路。」（编辑推荐），保持原有语义与 h1 / h2 / h3 层级。
- **羁绊图标化 + 策略 / 首领名录交互图鉴（v0.26）**：在 v0.25 卫戍协议羁绊图鉴基础上——① 将每个羁绊 chip 右侧的「激活所需人数」文字替换为该羁绊对应的官方盟约图标（`assets/img/stronghold/bonds/<bondId>.png`，26 张，PRTS 盟约图标；面板内的「激活所需人数 N」徽标与其余羁绊信息保留）；② **完整删除「干员名录」章节**（标题与内容一并移除，参战干员信息已由羁绊面板「拥有该羁绊的干员」胶囊承载），hero facts 改为 活动记录 4 / 羁绊总数 26 / 首领名录 10 / 策略名录 61；③ **「策略名录」升级为交互图鉴**：61 项策略各配官方发起人头像图标（`assets/img/stronghold/strategies/<bandId>.png`），点击任意策略切换详情面板查看发起人、类型（泛用型 / 盟约型）、初始目标生命值、解锁条件与具体效果；④ **「首领名录」升级为交互图鉴**：10 名首领各配敌人头像（`assets/img/stronghold/bosses/<enemyId>.png`），点击查看首领图像、描述与分组特性（基础特性 / 隐秘核心）。图标由新增 `tools/fetch-stronghold-icons.py` 从 PRTS 抓取并落地，生成 `tools/source/stronghold-icons/manifest.json`；交互沿用 v0.25 的 chip 选中 / 面板切换模式（`app.js` 新增 `selectBoard()` 与 `select-strategy` / `select-boss` 分支），样式沿用 bond 图鉴的选中态与面板风格（`detail.css` 新增 v0.26 块），策略 / 首领文本纳入全站检索。
- **主题主视觉二次提亮与卫戍协议羁绊图鉴（v0.25）**：① 在 v0.24 基础上把 8 张主题主视觉再提亮一档——`tools/enhance-mode-art.py` 的 `lift` 由 0.108 / 0.104 / 0.104 / 0.094 / 0.088 / 0.074 / 0.074 / 0.018 提高到 0.156 / 0.148 / 0.146 / 0.134 / 0.118 / 0.106 / 0.098 / 0.025（仍从 `tools/source/mode-art/` 原图单次处理，不叠加压缩），8 张图平均亮度 78.3 / 75.7 / 92.7 / 119.8 / 95.1 / 186.0 / 121.7 / 122.5 → **88.1 / 83.5 / 99.4 / 123.7 / 103.4 / 186.4 / 126.0 / 127.6**（较 v0.24 再 +0.2%–12.5%），高光 ≥254 占比全部下降或持平，暗部高频残差较 v0.24 为 0.97–1.03×；卡片主题图区（`content.css`）遮罩收至横向 0.92 / 0.74 / 0.18 / 0.26、纵向 0.40 / 0 / 0.72、均匀叠层 0.12（hover `brightness 1.05`），详情页首（`chapter-art.css`）中部再放松（桌面纵 0.40 / 0.02 / 0.14 / 0.82、横 0.95 / 0.86 / 0.50 / 0.12 / 0.02），8 张卡片主题图区平均亮度升至 42.3–69.3、详情页 hero 39.6–67.4（1440px）；外框尺寸、图文比例、构图与交互不变。② **卫戍协议详情页羁绊图鉴**：以《卫戍协议·规程》当前版本 **V3_1_1（2026-12-02 更新，规程 序列Ⅰ）**为唯一口径（`activity.AUTOCHESS.act3autochess.V3_1_1`，不用已过期的全局 `autoChessData.bondInfoDict`，不混入旧赛季「卫戍协议：盟约」），26 项羁绊分为「阵营羁绊 · 核心盟约 10 项」与「特质羁绊 · 附加盟约 16 项」：每项由官方 `effectDesc` + `effectDescParamDataDict` + `effectBuffInfoDataDict` 解析出具体游戏内效果公式（如「炎」：攻击力 +(23+0.9×层数)%；在场 6 名不同的【炎】干员时，战斗开始后【炎】干员每次攻击造成攻击力 20% 的随机元素损伤，全场敌人元素损伤恢复速度 +(80+1.5×层数)%），并列出拥有该羁绊的干员（含阶数，来自 `chessIdList → charShopChessDatas → character_table`，去重后按阶排序；「绝技」无固定干员，给出规则说明）；每个羁绊为可点击的 `.bond-chip` 按钮，点击即切换（`app.js selectBond`）显示对应效果与干员面板（如点「炎」→ 10 名炎干员：夕、烛煌、老鲤、黍、仇白、余、风絮、诗怀雅、截云、拜松，以及炎的两条效果）；同时修正名录——「干员名录」改为规程参战干员 144 名（不含 12 个 DIY 位）、新增「策略名录」61 项、首领名录 10 名（16 个配置合并同名强化版本），羁绊文本纳入全站检索。
- **主题主视觉亮度调整（v0.24）**：对 8 张玩法主题主视觉（`assets/img/mode-art/<id>.jpg`，原图备份于 `tools/source/mode-art/`）做图片层调色——`tools/enhance-mode-art.py` 在亮度通道上施加暗部提亮曲线（峰值 Y≈0.25、纯黑与高光端点固定、黑场锚定、暗部最大放大 ≤2.2×）、大 / 中半径局部对比与轻锐化，再按亮度比例回写 RGB 以保持色相与饱和度；8 张图平均亮度 56.3 / 56.3 / 76.2 / 109.3 / 75.0 / 185.2 / 109.7 / 111.5 → 78.3 / 75.7 / 92.7 / 119.8 / 95.1 / 186.0 / 121.7 / 122.5（除本就很亮的促融共竞 +0.4% 外，其余 7 张提升 9.6%–39.1%，暗部 25 分位抬升 21%–65%），高光 ≥250 占比全部持平或略降（无新增过曝），暗部高频残差仅增至 1.03–1.49×（无明显噪点）；页面遮罩同步回调——玩法卡片主题图区中 / 右侧放开（横向 0.24 / 0.34、整体叠层 0.18、纵向 0.46 / 0.04 / 0.76，悬停 brightness 1.12 → 1.06），8 张卡片主题图区平均亮度 22.7–37.8 → 34.3–57.7（1440px）；玩法详情页首蒙版中部适度放松（横向 54% 处 0.70 → 0.58、80% 处 0.22 → 0.16，纵向 0.46 / 0.06 / 0.20 / 0.84），数据标签 / 数值补投影；hero 平均亮度 24.5–50.5 → 33.0–59.3（1440px）。外框尺寸、构图、颜色、文案与交互均未改动。（v0.25 在此基础上再次提亮，见上条）
- **玩法详情页首主题图与主题剧情概括（v0.23）**：① 玩法分区卡片的**主题图区整体加深**——在 v0.21 / v0.22 图层与比例之上重设五层背景（左暗幕 0.94 / 0.8 / 0.36 / 0.46、上下渐隐 0.58 / 0.12 / 0.82、整体暗色叠层 0.36 + 主题图 + 回退渐变），序号胶囊 / 主题胶囊底色加深、分类标文字投影加强，底边收口线 2px → 3px，悬停改为 `saturate(1.08) brightness(1.12) contrast(1.03)`，外框尺寸与图文比例不变；实测 8 张卡片主题图区平均亮度 35.5–79.4 → 22.7–37.8。② **8 个玩法详情页页首统一显示「最新主题」图像**：`detailMode()` 把 `m.latestTheme.art` 经 `textHero({ themeArt })` 注入，复用篇章立绘的 `.hero-chapter-art / .chapter-art-img / has-chapter-art` 图层与加载状态同步，桌面 / 平板 / 手机共用同一张主题图、同一取景焦点（`latestTheme.fx / fy`）与左暗右亮蒙版（窄屏加强上下压暗，不沿用立绘手机端 14% 上抬裁切），加载成功淡入并把 hero 文字切白，失败 `is-art-error` 隐藏图层退回玩法主题渐变，标题上方同步显示「最新主题 · 主题名」（保全派驻为「最近可确认 · 追溯安保派驻」）。③ **集成战略与生息演算的独立小剧情按主题分类概括**：新增 `tools/curated/mode-lore.json`（集成战略 7 个主题：沉沦者的黑流树海 / 岁的界园志异 / 萨卡兹的无终奇语 / 探索者的银凇止境 / 水月与深蓝之树 / 傀影与猩红孤钻 / 刻俄柏的灰蕈迷境；生息演算 3 个主题：重启锚点 / 沙洲遗闻 / 沙中之火），每个主题给出「剧情核心 / 关键事件 / 整体氛围 / 依据来源」，只取官方主题表与 PRTS 已写明的内容（《刻俄柏的灰蕈迷境》结局只有名称、《沙中之火》3 个结局未列名称等缺口均如实标注，不补写）；`build-data.mjs` 写入 `m.themeLore`，详情页新增「主题剧情概览」区块（`loreList()` → `.lore-themes / .lore-theme`），并纳入列表搜索与侧栏条目信息「剧情主题 N 个」。
- **玩法卡片图文比例（v0.22）**：玩法分区 8 张卡片的**外框尺寸与栅格边界不变**，主题图区由 132px 加高到 165.2px（761–1023px 断点 166.55px、≤640px 173px，按文字区节省的高度互补），占卡片高度比例由 40.9% / 33.4% 提升到 51.2%（桌面）/ 43.9%（手机）；文字区同步收紧：内边距 18/16px → 15/13px、间距 10px → 6px、标题 21px → 20px（行高 1.25）、简介行高 1.75 → 1.6、数据标签 9.5px → 9px（行高 1.4）、数据值行高 1.65 → 1.6、底栏 12px → 11.5px（行高 1.5），简介与数据值字号保持 13.5px / 14px 以保留可读性且不改变既有换行。
- **玩法卡片最新主题背景（v0.21）**：玩法分区 8 个玩法卡片（集成战略 / 卫戍协议 / 生息演算 / 危机合约 / 保全派驻 / 促融共竞 / 引航者试炼 / 矢量突破）的背景替换为各自**最新一期开放活动的主题主视觉**（`assets/img/mode-art/<id>.jpg`，8 张；底稿 `tools/curated/mode-themes.json` 经 `build-data.mjs` 写入 `modes.js` 的 `latestTheme`，每张卡片配专属取色板 `--mt-a / --mt-b / --mt-ink / --mt-alt`）；截至 2026-12-17 依次为「沉沦者的黑流树海」（2026-07-17）「卫戍协议·规程 序列Ⅰ」（2026-11-08）「重启锚点」（2026-05-15）「涤墨作战」（2026-06-26）「追溯安保派驻」（2026-12-16）「促融共竞 #2」（2025-10-21）「引航者试炼 #6」（2025-12-26）「矢量突破 #3 拟生态」（2026-09-29）；其中「保全派驻」最新一期（2026-12-16 开启的 #13「追溯安保派驻」）官方未发布独立主题主视觉，卡片标注「最近可确认」并采用该玩法通用头图配色，其余 7 个玩法标注「最新主题」；卡片右上角主题胶囊随卡片显示、可被检索命中，页面结构 / 布局 / 交互不变。
- **主题背景**：为主线 17 章、支线 50 篇、活动 40 项逐一配置专属配色与纹样母题（`TFG.ART_THEMES`，共 107 套互不相同的亮色 / 深底 / 文字色，参考各期活动 PV 与平面设计的配色与氛围），以纯 CSS 图层绘制斜切色块、警示斜纹、同心环、网点、大字与竖排索引字等母题（`hazard / rings / split / dots / chevron`），正文区保持高对比可读性，无外链背景图。
- **全局回到顶部（可收起 / 展开）**：全站所有页面共用右下角悬浮控件（`index.html` 的 `#to-top-dock`，样式在 `base.css` 的「回到顶部」一节，交互在 `app.js`），滚动超过 360px 后淡入显示；展开态为「上箭头回到顶部 + 下箭头收起」两段式 44px 深色玻璃控件，点击左侧平滑回到页面顶部，点击右侧收起为 44px 的展开手柄（图标旋转为向上箭头，滚动时仍保持可见、直接点击即可展开），收起状态记忆到 `localStorage`（`tfg.toTopCollapsed`）；手机端 `≤640px` 主按钮 46×46、收起 / 展开手柄 44×46（收起后 46×46），满足 ≥44px 触控区域，无悬停依赖；隐藏时 `visibility: hidden` 移出 Tab 顺序，移动端导航 / 检索浮层打开时自动隐藏；`prefers-reduced-motion` 下取消过渡并即时回顶；页脚底部为控件预留右侧留白，不遮挡版权文字。
- **整卡点击与支线代号**：干员档案、支线剧情、活动档案、玩法分区四类列表卡片均内置覆盖整卡的透明热区链接 `.card-hit`，点击卡片任意位置（立绘 / 标题 / 摘要 / 边角）都能进入对应详情页，收藏按钮与玩法「进入玩法」链接位于热区之上、原交互不受影响，支持中键 / Ctrl 新标签打开与原返回滚动恢复；支线卡片右上装饰代号（DS / TL 等）字号 86px → 46px、不透明度 0.84 → 0.30（无立绘占位态 0.88 → 0.34），视觉上明显弱化。
- **篇章立绘背景**：主线章节卡片、支线卡片、活动卡片，以及**主线 / 支线 / 活动详情页与完整故事页顶部**都以各篇章专属立绘作背景（映射表 `assets/js/data/chapter-art.js` → `window.ARK_CHAPTER_ART`，样式 `assets/css/chapter-art.css`）。**主线 17 章、支线 50 篇、活动 40 项已全部配齐**（`assets/img/chapter-art/<kind>-<id>.jpg`，统一 1054×730，共 107 张；其中「众生行记」`act42side` 沿用原图）；主线 17 章中含人物的 13 章（`ep01–ep03 / ep05–ep09 / ep11–ep15`）在主线卡片上按 `card` 配置展示**人物上半身**——桌面 / 平板固定高度靠右出血、左侧暗色渐变托字，≤540px 切回整幅 cover 聚焦上半身；无人物立绘的 4 章（`ep04 / ep10 / ep16 / ep17`）保持原整卡 cover 样式不变；详情页与完整故事页顶部立绘铺满 hero、标题与信息浮于其上，以左侧重压暗蒙版 + 浅色文字投影保证可读，桌面与移动端分别调校；支持裁切焦点 `focus`、取景放大 `zoom`、主色调 `tone` 与主线条目可选 `card` 取景，加载成功后淡入并激活蒙版，加载失败自动退回原主题渐变占位，不改变页面结构、文案与交互；`node tools/check-chapter-art.mjs` 校验缺失 / 重复 / 错引用。
- 干员页是**角色档案**：91 位干员收录生平经历、背景故事、性格设定、阵营关系与关键剧情出场（v0.20 起背景故事扩展为「身份与背景 / 关键经历 / 关系与立场」三段式剧情概括，单干员 361–672 字、平均 515 字）；其余 350 位以官方档案、语音与出场索引呈现。
- **剧情 ↔ 角色双向跳转**：活动/支线/主线页文末列出「相关干员」入口；干员页的每条剧情出场都链接回对应条目（例如《时间啊，向前！》↔ 塔露拉 / 冻河 / 奥尔佳）；完整故事页中命中干员的说话人同样可点击跳转。
- 玩法、关卡与奖励降级为折叠的「**辅助信息**」，仅作参考。

纯前端静态站点：一个 `index.html` + 分层的 CSS / JS 文件，无后端、无外部 CDN 与字体；双击 `index.html`（`file://`）或用任意静态服务器都能直接运行。运行时唯一的外部请求是 `arknights.wiki.gg` 上的干员头像 / 立绘图片（`referrerpolicy="no-referrer"`；列表立绘 `loading="lazy"`，详情页主视觉 `loading="eager" fetchpriority="high"`），失败时自动降级为字形，不影响任何文字与交互。

> 数据版本：官方游戏数据表（CN 服 2.8.01）+ 官方剧情脚本 + PRTS Wiki + arknights.wiki.gg 图像，抓取与生成日期 2026-12-15（立绘数据 v0.6 特写立绘版更新于 2026-12-16）。本站为玩家向项目，与鹰角网络无隶属关系；剧情解析与编辑点评仅代表整理者观点，具体数值、关卡机制与活动排期请以游戏内及官方公告为准。完整故事正文来自官方剧情脚本全文（按剧情顺序整理，保留对话与旁白、省略舞台指令与演出参数），无脚本的条目以占位提示说明。

---

## 一、运行方式

```bash
# 方式 A：直接打开
# 在文件管理器中双击 index.html，或在浏览器地址栏输入 file:///O:/明日方舟/index.html

# 方式 B：本地静态服务器（推荐，路由/hash 行为与线上一致）
cd O:/明日方舟
python -m http.server 4173 --bind 127.0.0.1
# 打开 http://127.0.0.1:4173/index.html
```

部署时把整个目录（`index.html` 与 `assets/`）原样上传到任意静态托管即可，无需服务端逻辑；`tools/` 只用于离线更新数据，不必上传。

---

## 二、数据覆盖（v0.6）

| 分类 | 条数 | 说明 |
| --- | --- | --- |
| 干员 | **441** | 全部可获得干员（排除预备干员、盟约辅助干员、剧情专属与未实装单位等 30 个不可获得角色）；1★ 12 / 2★ 5 / 3★ 17 / 4★ 62 / 5★ 203 / 6★ 142；8 大职业、74 个分支；18 位另附玩法向编辑点评 |
| 干员图像映射 | **441** | `window.ARK_PORTRAITS`：441 位干员均有头像（`e1` 精英一 / `e2` 精英二，407 位双头像互异、34 位单头像）与**全身立绘**——`a1` 精英一 / 默认立绘 **441 张**（960px 高清：222 张为 960px 缩略图、219 张因原图宽度不足 960px 直接取原图，档案卡片按 2.65× 取景展示胸口以上特写）、`a2` 精英二立绘 **407 张**（960px 缩略，干员详情页 860px 目标区固定展示），并记录宽高 `a1w/a1h/a2w/a2h`；单立绘干员 34 位（均无精英二立绘；441 位均有独立精英一立绘，含 v0.5.1 补齐的蕾缪安）；来源 arknights.wiki.gg（MediaWiki API，`File:<EN> icon.png` / `File:<EN> Elite 2 icon.png` / `File:<EN>.png` / `File:<EN> Elite 2.png`） |
| 角色档案（剧情向） | **25** | 编辑整理的 `lore`：生平经历、背景故事、性格设定、阵营关系、关键剧情出场（塔露拉、冻河、阿米娅、凯尔希、银灰、陈、赫拉格、凛冬、奥尔佳、焰影苇草、黍、重岳、令、年、夕、余、维什戴尔、塑心、逻各斯、乌尔比安、维娜·维多利亚、艾雅法拉、能天使、史尔特尔、玛恩纳） |
| 官方档案与语音 | **441** | 全量接入 `handbook_info_table` 档案文本（合计约 121.6 万字符）与 `charword_table` 中文语音文本（每人 12 条，合计约 29.2 万字符）；全部 441 位干员都有档案，`{@nickname}` 等占位符保留原文 |
| 剧情脚本 | **96 条 / 约 28.6 万句台词** | 官方剧情脚本缓存 1797 个文件（CN，`zh_CN/gamedata/story`）；自动解析出说话人 `cast` / `npcCast` 与脚本文件数、台词行数 |
| 剧情出场索引 | **269 位 / 887 条** | 由脚本说话人统计反向生成的干员 `appearances`，按日期倒序并带 `lines` / `files` / `major` |
| 深度剧情解析（条目） | **9** | 编辑撰写的 `lore`：7 篇支线（时间啊，向前！、巴别塔、孤星、叙拉古人、长夜临光、覆潮之下、愚人号）+ 2 章主线（EP07 苦难摇篮、EP08 怒号光明） |
| 主线 | **17** | EP01–EP17（含 EP15 离解复合、EP16 反常光谱、EP17 相变临界），4 个篇章，17 章均已接入脚本人物统计；全部 17 章带 `fullStory` 派生信息 |
| 支线 | **50** | 2019-05-30 → 2026-12-02 的 SideStory，含关卡代号、开放区间与关卡列表（48 篇有关卡数据，49 篇有脚本人物统计）；49 篇带 `fullStory`（`grani` 无脚本） |
| 活动 | **40** | 联动 14（含 6 个轻量合作联动）、微型故事集 20、特别行动 6；32 项含关卡列表，28 项有脚本人物统计；全部 40 项带 `fullStory` 派生信息 |
| 活动完整故事 | **40 项映射 / 29 项全文** | `window.ARK_FULL_STORIES`（约 4.4 MB）：205 章 / 254 段 / 59,811 条对话与旁白 / 约 135.7 万字；11 项无脚本活动（`act1dp`、`act1arkhub`、`act9switch` 等玩法归档与轻量联动）标记 `available:false`，页面给出占位提示 |
| 主线完整故事 | **17 项 / 17 章全文** | `assets/js/data/fs/main-*.js` 按需分块（17 个文件，约 4.9 MB）：296 个剧情节点 / 426 段 / 67,318 条对话与旁白 / 约 152.5 万字；同一关卡按「战斗前 / 战斗后 / 变体」分段（EP15 的 15-17 含 4 段），`st_` / `spst_` / `TR-` 节点按关卡表解锁关系插入正确位置 |
| 支线完整故事 | **50 项映射 / 49 篇全文** | `assets/js/data/fs/story-*.js` 按需分块（49 个文件，约 14.5 MB）：587 章 / 984 段 / 189,640 条对话与旁白；`grani`（骑兵与猎人，`actId=1stact`）无脚本目录，标记 `available:false` |
| 三端完整故事合计 | **107 项映射 / 95 项全文** | 合计 1,088 章（节点）/ 1,664 段 / 316,769 条台词与旁白；正文全部来自官方剧情脚本（CN 服），仅省略舞台指令与演出参数 |
| 条目主题背景 | **107 套** | `TFG.ART_THEMES`：主线 17 + 支线 50 + 活动 40，每套 `{ a 亮强调色, b 深底衬, ink 亮底文字色, motif? }`，亮色与深底组合互不相同；母题 `hazard / rings / split / dots / chevron` |
| 玩法分区 | **8** | 集成战略、卫戍协议、生息演算、危机合约、保全派驻、促融共竞、引航者试炼、矢量突破；共 52 条活动记录、183 项数据条目 |
| 全站检索索引 | **556** | 441 干员 + 17 主线 + 50 支线 + 40 活动 + 8 玩法（检索文本已纳入剧情解析、出场标题、关系人物与剧情人物） |

玩法分区内部数据（沿用 v0.2）：集成战略 7 主题 / 27 结局 / 21 条更新；卫戍协议 4 条赛季记录 + 羁绊 11 + 特质 16 + 首领 11 + 干员 61 + 提示 21；生息演算 5 条记录；危机合约 20 赛季；保全派驻 4 区域；促融共竞 5 条记录；引航者试炼 6 期；矢量突破 4 期。

---

## 三、目录结构

```
明日方舟/
├── index.html                  # 站点骨架：页头导航（00 首页…06 我的收藏）、主容器 #app、页脚、可收起回到顶部控件 #to-top-dock（#to-top / #to-top-toggle）、全站检索浮层、干员立绘放大浮层 #art-lightbox（v0.19）、#toast
├── sample-v0.6.html            # v0.6 定稿前的对照示例页（历史参考：2.15× 取景 / 1120px 立绘；正式站已按 2.65× / 860px 迁移，见第十五节）
├── README.md
├── assets/
│   ├── css/
│   │   ├── base.css            # 设计变量、重置、按钮/标签/徽章、页头页脚、可收起回到顶部控件、toast、收藏按钮
│   │   ├── content.css         # 首页/入口卡/玩法预览/时间线、列表页、玩法分区卡片；v0.21 玩法卡片主题背景（.mode-visual--theme / .mode-theme / .mode-theme-note）；v0.22 卡片图文比例（.mode-card--theme 的 --mv-h 与文字区收紧）；v0.23 主题图区整体加深（五层背景 / 胶囊底色 / 分类标投影 / 3px 收口线 / hover 提亮）；v0.24 主题图区亮度回调（中部 / 右侧遮罩放开、整体叠层 0.18、hover 1.06）；v0.25 二次提亮回调（横 0.92 / 0.74 / 0.18 / 0.26、纵 0.40 / 0 / 0.72、叠层 0.12、hover 1.05）
│   │   ├── detail.css          # 五类详情页、干员数据模块（属性/天赋/技能/模组）、关卡/记录/数据列表、收藏夹、检索浮层；v0.23 玩法「主题剧情概览」（.lore-themes / .lore-theme / .lore-row / .lore-events / .lore-theme-source 及 ≤640px 单列排版）；v0.25 卫戍协议羁绊图鉴（.bond-board / .bond-grid / .bond-chip / .bond-panel / .bond-effects / .bond-ops 及 ≤640px 适配）；v0.26 羁绊图标（.bond-chip-icon）+ 策略 / 首领名录交互图鉴（.strategy-* / .boss-*）
│   │   ├── lore.css            # v0.3：剧情解析栏目、人物/关系/出场卡、折叠辅助信息、官方档案与语音、首页深度解析入口
│   │   ├── fullstory.css       # v0.3.2：活动页「完整故事」入口卡、阅读页目录/分章/对话/旁白与占位卡
│   │   ├── portraits.css       # v0.7 档案卡片 1:1 + v0.18 全量面部焦点居中取景（441 位均注入 --bust-k/fx/fy，回退默认 2.65× 顶部居中）、详情顶部 6.5:3.5 分栏（立绘对齐左 65% 栏并双向居中）与背景融合、v0.19 详情立绘透明热区 .op-art-trigger + 全屏放大浮层 #art-lightbox、人物卡小头像与失败降级
│   │   ├── sample-v0.6.css     # v0.6 历史对照示例页专用样式（仅 sample-v0.6.html 引用，正式站未加载）
│   │   ├── artback.css         # v0.4：主题背景图层（光晕/网格/网点/同心环/斜纹/斜切/大字/竖排索引字/边角框）、母题变体、加载与失败占位
│   │   ├── card-bg.css         # v0.16：干员档案卡片纯色主题背景（--card-bg 取色板主强调色 c[2]，background-image: none、伪元素纹样 content: none，失败回退主题色）
│   │   ├── chapter-art.css     # 剧情篇章专属立绘背景：主线/支线/活动三类卡片整卡横幅（主线含人物卡片另按 card 取上半身）+ 详情页 / 完整故事页顶部立绘的层级、蒙版、浅色文字切换、失败兜底与响应式；v0.23 玩法详情页页首「最新主题」图像（.detail-hero--mode-theme，桌面 / 平板 / 手机蒙版与焦点取景）；v0.24 主题图遮罩回调（中部放松、数据标签 / 数值投影）；v0.25 主题图遮罩二次回调（中部再放松、窄屏加强上下压暗）
│   │   └── responsive.css      # 1120/1024/980/900/860/760/640/560/540/420 断点 + 减少动效（含回到顶部控件手机触控尺寸与页脚留白）
│   ├── img/chapter-art/        # 剧情篇章立绘本地资源（107 张 1054×730 JPEG，9.7 MB）：main-<id>.jpg ×17 / story-<id>.jpg ×50 / event-<id>.jpg ×40，命名 <kind>-<id>.jpg
│   ├── img/mode-art/           # v0.21：玩法卡片最新主题主视觉（8 张 JPEG，共约 0.7 MB；v0.24 起为第一次提亮版，v0.25 起为再提亮后的版本，原图存于 tools/source/mode-art/）：is.jpg 1200×384 / stronghold.jpg 800×390 / ra.jpg 800×390 / cc.jpg 1200×384 / sss.jpg 1200×384 / coop.jpg 1200×384 / bossrush.jpg 1200×384 / vecbreak.jpg 1200×384，命名 <玩法id>.jpg
│   ├── img/stronghold/         # v0.26：卫戍协议图标（由 tools/fetch-stronghold-icons.py 抓取 PRTS 并落地）：bonds/<bondId>.png（26 张盟约图标）、strategies/<bandId>.png（61 张策略发起人头像）、bosses/<enemyId>.png（10 张首领头像）
│   └── js/
│       ├── data/               # ← 由 tools/build-data.mjs 生成的产物（不要手改）
│       │   ├── operators.js    # window.ARK_OPERATORS  441 位干员（含 lore / appearances）
│       │   ├── portraits.js    # window.ARK_PORTRAITS  441 位干员的头像与精英一/精英二全身立绘及宽高（约 156 KB；精英一立绘 960px 高清）
│       │   ├── bust-focus.js   # v0.18（手工维护 / 离线标定，不在 build-data 生成范围）：window.ARK_BUST_FOCUS  全部 441 位干员的封面取景焦点 [K, FX, FY]
│       │   ├── card-bg.js      # window.ARK_CARD_BG 441 位干员专属 5 色色板（深底/中调/主强调/背光/点缀）；v0.16 起卡片纯色背景取 c[2] 主强调色
│       │   ├── archives.js     # window.ARK_ARCHIVES   441 位干员的官方档案与语音（约 4.6 MB）
│       │   ├── main.js         # window.ARK_MAIN       17 章主线（含 cast / lore / fullStory）
│       │   ├── stories.js      # window.ARK_STORIES    50 篇支线（含 cast / lore / fullStory）
│       │   ├── events.js       # window.ARK_EVENTS     40 项活动（含 cast / lore / fullStory）
│       │   ├── chapter-art.js  # 剧情篇章立绘映射（手工维护）：window.ARK_CHAPTER_ART，按 main / story / event + 条目 id 索引（main 17 / story 50 / event 40 全量）
│       │   ├── fullstories.js  # window.ARK_FULL_STORIES 40 项活动的完整故事全文（按活动 id 索引，约 4.4 MB）
│       │   ├── fs/             # v0.4：主线 17 + 支线 49 的完整故事分块（main-*.js / story-*.js），按需加载
│       │   └── modes.js        # window.ARK_MODES      8 个独立玩法（v0.21 起含 latestTheme：最新一期主题 title / kind / date / label / status / art / fx / fy / palette；v0.23 起 is / ra 另含 themeLore：主题剧情概括 title / lead / items[title / meta / kind / core / events[] / mood / source]；v0.25 起 stronghold 另含 bondBoard：规程 V3_1_1 羁绊图鉴（阵营 10 / 特质 16，含效果公式、激活条件、干员列表与版本说明）
│       ├── data.js             # 聚合为 window.ARK_DATA（含 meta / portraits / archives）
│       ├── core.js             # 命名空间 TFG：枚举、主题色、ART_THEMES 与 artTheme/artMotif、头像/立绘工具、8 个游戏职业图标（CLASS_ICONS / classIcon）、v0.19 expand 图标、state、收藏、hash 工具、检索索引
│       ├── views.js            # 首页 / 干员 / 主线 / 支线 / 活动 / 玩法分区 / 收藏视图（干员卡带精英一立绘；v0.21 玩法卡片主题背景 modeThemeVars / modeThemeLabel / mode-theme-note；v0.25 modeHay 纳入卫戍协议 bondBoard 文本供检索）
│       ├── views-detail.js     # 五类详情视图 + 三端完整故事阅读页 + 加载占位 + 404：干员详情 6.5:3.5 分栏（左 65% 精英二立绘 / 右 35% 文字 .detail-op-side）、v0.19 立绘热区按钮（.op-art-trigger / data-art-*）、剧情解析栏目、相关干员、角色档案、辅助信息折叠、主题背景图层；v0.23 textHero 支持 themeArt（玩法详情页最新主题图像）、loreList 渲染主题剧情概览；v0.25 bondGroup 渲染卫戍协议阵营 / 特质羁绊图鉴（.bond-chip 点击切换 .bond-panel）；v0.26 strategyGroup / bossGroup 渲染策略 / 首领名录交互图鉴（点击切换 .strategy-panel / .boss-panel）
│       └── app.js              # 路由、渲染、完整故事分块按需加载与重试、筛选/排序/搜索、收藏、首页轮播、移动导航、检索浮层、回到顶部控件显隐 / 收起展开与平滑滚动、v0.19 立绘放大浮层开关 / Esc / 背景关闭 / 焦点管理 / 破图宿主兼容；v0.25 selectBond 羁绊切换（data-action="select-bond"）
└── tools/
    ├── fetch-upstream.mjs      # 抓取上游：官方数据表 + PRTS Wiki + 官方剧情脚本 → tools/.cache/
    ├── fetch-portraits.mjs     # v0.5：抓取 arknights.wiki.gg 干员头像与精英一 / 精英二全身立绘映射（均 960px 高清，含宽高；不跟随文件重定向）→ tools/.cache/portraits.json（v0.5.1：version 3）
    ├── build-data.mjs          # 构建：tools/.cache/ + tools/curated/ → assets/js/data/*.js（含 fs/ 分块）；v0.25 卫戍协议按《卫戍协议·规程》当前版本（V3_1_1）解析 bondBoard（效果公式 + 干员列表）；v0.26 删除干员名录、新增 strategyBoard / bossBoard（策略效果 / 首领特性 + 图标路径）
    ├── check-chapter-art.mjs   # 校验 chapter-art.js 与 assets/img/chapter-art/：分组键、覆盖、命名规范、src 唯一、文件齐全、孤儿文件、主线 card 取景字段
    ├── enhance-mode-art.py     # v0.24–v0.25：玩法主题主视觉亮度调整（暗部提亮曲线 + 大/中半径局部对比 + 轻锐化 + 高光保护 + 黑场锚定 + 暗部倍率封顶）；v0.25 将 lift 提高 1.32–1.44× 做二次提亮，tools/source/mode-art/ → assets/img/mode-art/
    ├── fetch-stronghold-icons.py # v0.26：抓取 PRTS 卫戍协议图标（盟约图标 / 策略发起人头像 / 首领头像），落地 assets/img/stronghold/{bonds,strategies,bosses}/ 并生成 tools/source/stronghold-icons/manifest.json
    ├── source/stronghold-icons/ # v0.26：卫戍协议图标源（manifest.json + raw/ 原始下载），fetch-stronghold-icons.py 的输入与归类记录
    ├── source/mode-art/        # v0.24：8 张主题主视觉原始图（v0.21 定稿版，未调色），enhance-mode-art.py 的输入与回滚来源
    ├── curated/                # 编辑底稿（可手改）
    │   ├── operators.json      # 18 位干员的玩法向点评（核心优势 / 使用要点 / 培养建议 / 相性搭配）
    │   ├── lore.json           # v0.3.1：107 个剧情条目 + 91 位干员的剧情向底稿（items / operators）
    │   ├── mode-themes.json    # v0.21：8 个玩法最新一期主题底稿（title / kind / date / label / status / note / source / art / fx / fy / palette）
    │   ├── mode-lore.json      # v0.23：集成战略 7 个主题 + 生息演算 3 个主题的剧情概括底稿（core / events[] / mood / source，只摘官方主题表与 PRTS 已写明内容）
    │   └── batches/            # 分主题的补充批次草稿（main/stories-a~d/events-a~c/ops-a~c），由 merge-lore.cjs 合并
    │   ├── main.json           # 17 章主线的梗概 / 战术要点 / 剧透
    │   ├── stories.json        # 27 篇支线的编辑栏（其余由官方数据自动生成）
    │   └── events.json         # 编辑活动条目（其余由官方数据自动生成）
    └── .cache/                 # 上游原始数据缓存（character_table / skill_table / uniequip_table / activity_table /
                                #   roguelike_topic_table / stage_table / zone_table / enemy_handbook_table /
                                #   handbook_info_table / charword_table + prts-*.json + story-tree.json + story/ + portraits.json）
```

脚本加载顺序（见 `index.html` 底部）：`data/operators.js` → `data/portraits.js` → `data/archives.js` → `data/main.js` → `data/stories.js` → `data/events.js` → `data/fullstories.js` → `data/modes.js` → `data.js` → `core.js` → `views.js` → `views-detail.js` → `app.js`；`data/fs/*.js` 不随首屏加载，进入主线 / 支线完整故事页时由 `app.js` 动态插入 `<script>` 按需载入（并缓存于 `window.ARK_FS_CHUNKS`）。

---

## 四、数据来源与更新流程

### 1. 上游数据源

| 来源 | 内容 | 获取方式 |
| --- | --- | --- |
| Kengxxiao/ArknightsGameData（CN 服） | `character_table`（干员属性/特性/天赋/技能/模组列表）、`skill_table`、`uniequip_table`、`activity_table`、`roguelike_topic_table`、`stage_table`、`zone_table`、`enemy_handbook_table`、`handbook_info_table`（干员官方档案 6.0 MB）、`charword_table`（语音 11.5 MB） | 经 jsDelivr 拉取 `zh_CN/gamedata/excel/*.json`；整仓超过 50 MB，脚本按路径自动回退 `gh-proxy.com` / `ghfast.top` 镜像 |
| 官方剧情脚本 | `zh_CN/gamedata/story/activities/<act>/level_*.txt`（111 个活动目录）与 `obt/main/level_*.txt`（主线） | GitHub API 列出目录树（缓存为 `story-tree.json`），多线程下载并缓存到 `tools/.cache/story/`；脚本格式为 `[name="说话人"]台词`，旁白为纯文本行，`[charslot(...)]` 等标签行自动过滤 |
| PRTS Wiki API | 干员基础信息（画师、CV、种族、生日、身高、获得方式、实装日期、所属组织/团队）、危机合约赛季、玩法页面概述 | MediaWiki API（需带浏览器 UA），抓取后解析 wikitext |
| arknights.wiki.gg API | 干员头像（精英一 `File:<EN> icon.png`、精英二 `File:<EN> Elite 2 icon.png`）与全身立绘（精英一 / 默认 `File:<EN>.png` 取 960px 高清缩略图，原图不足 960px 时返回原图；精英二 `File:<EN> Elite 2.png` 取 960px 缩略图），并记录宽高 | MediaWiki API `prop=imageinfo&iiprop=url|size`：每批 12 位干员先查 3 个图标 / 精英二立绘文件名（`iiurlwidth=960`，36 标题），再查 12 个精英一立绘文件名（`iiurlwidth=960`，12 标题），均低于 50 标题上限；**不传 `redirects=1`**——`File:Lemuen.png` 在 wiki 上同时存有干员精英一立绘并带有指向 `File:Lemuen NPC.png` 的重定向，跟随重定向会拿到 NPC 立绘并因标题不匹配而丢失（v0.5 曾因此漏掉蕾缪安精英一立绘，v0.5.1 修复）；结果写入 `tools/.cache/portraits.json`（v0.5.1 起 `version:3`，含 `a1w/a1h/a2w/a2h`）；名称差异由 `EN_ALIAS` 校正（约 28 个，如 `Тоска→Toska`、`Thermal-EX→THRM-EX`、`Kal'tsit·Esperanta→Kal'tsit Esperanta`） |
| 官方公告 / PRTS 版本页 | 主线条目、联动对象校对 | 人工核对后写入 `tools/curated/` |

### 2. 更新步骤（可重复执行）

```bash
# ① 抓取上游（已存在的游戏数据表默认跳过；--force 强制重下；--ref=<commit> 固定上游版本）
node tools/fetch-upstream.mjs                 # 全部（数据表 + PRTS + 剧情脚本）
node tools/fetch-upstream.mjs --only=data     # 仅官方数据表（新版本更新时用）
node tools/fetch-upstream.mjs --only=story    # 仅官方剧情脚本（增量，跳过已缓存文件）
node tools/fetch-upstream.mjs --only=prts     # 仅 PRTS 干员基础信息
node tools/fetch-upstream.mjs --only=cc       # 仅 PRTS 危机合约赛季
node tools/fetch-upstream.mjs --only=modes    # 仅 PRTS 玩法页面

# ② 抓取干员头像 / 立绘映射（已存在 portraits.json 时跳过；--force 重建）
node tools/fetch-portraits.mjs

# ③ 重新生成站点数据（写入 assets/js/data/*.js 与 fs/*.js，带生成头注释）
node tools/build-data.mjs --only=operators    # 只重建干员、archives 与 portraits（依赖剧情脚本，会顺带解析）
node tools/build-data.mjs --only=content      # 只重建主线/支线/活动/玩法（含三端完整故事与 fs/ 分块）
node tools/build-data.mjs                     # 全部重建（推荐）
```

`build-data.mjs` 的自动处理逻辑：

- **干员**：合并 `character_table` / `skill_table` / `uniequip_table` / `prts-ops.json` / `curated/operators.json` / `curated/lore.json`；过滤 `isNotObtainable`；技能描述取最终等级（levels[9]）并渲染 `{key:fmt}`；天赋取最高阶段并附潜能提升；模组区分证章与分支模组；旧版 18 位干员保留原 `id`（如 `silverash`、`myrtle`），其余以 charId 后缀为 `id`。
- **官方档案与语音（`buildArchives`）**：`handbookDict[charId].storyTextAudio` 按 `patchIdList` 命中 `charId` 过滤并去重写入 `archive[{t,x}]`；`charWords` 仅取 `voiceId` 以 `CN` 开头的语音，按 12 个固定标题（干员报到 / 任命助理 / 交谈1–3 / 信赖提升后交谈1–3 / 晋升后交谈1–2 / 闲置 / 观看作战记录）排序输出 `voice[{t,x}]`；生成 `archives.js`（441 键）。
- **活动分类**：`SIDESTORY` 归支线；`MINISTORY` / `BRANCHLINE` / 特殊类型归活动；独立玩法由 `modeOfAct()` 判定后进入玩法分区（纯签到/登录/兑换码类 168 条不归档）。
- **关卡**：按 `stageId` 前缀匹配活动/支线，排除 `-ST-`（剧情）与 `-TR-`（教学）关，每项最多 24 关。
- **剧情解析（`applyStoryLore`）**：主线条目匹配 `main/level_main_XX-*`、`level_st_XX-*` 与 `epXX`，活动/支线条目读取 `activities/<actId>/level_*.txt`；用 `/^\[name="([^"]+)"\](.*)$/gm` 统计每个说话人的台词行数与文件数（支持 `&`、`＆`、`、` 分隔的多说话人），经 `SPEAKER_ALIAS`（费奥多尔→冻河、晖洁/陈晖洁→陈）映射到干员，写入 `cast`（台词数降序、最多 30 个，`major` 规则：台词 ≥ 12 或（排名 < 4 且台词 ≥ 5））与 `npcCast`（≥ 6 行，最多 10 个），并记录 `scriptCount` / `scriptLines`；合并 `curated/lore.json` 生成条目的 `lore`；再由 `cast` 反向生成干员的 `appearances`（`lore.appearances` 标记的 `ref` 会置 `key:true` 并排在最前）。
- **玩法**：集成战略取 `roguelike_topic_table`；卫戍协议取 `activity_table.autoChessData`；危机合约取 PRTS 赛季分类；保全派驻区域解析自 PRTS 页面。
- **活动完整故事（`buildFullStories`，v0.3.2）**：按活动 `actId` 读取 `tools/.cache/story/activities/<actId>/level_*.txt`，解析 `[name="说话人"]台词`（兼容单引号 `name='…'`）为对话行、无标签行为旁白，剔除 `[charslot(...)]` 等舞台指令；同一关卡按 `_beg` / `_end` 拆为「战斗前 / 战斗后 / 剧情」段（段序 `beg → 无 → end`）。章节排序 `posOf()`：纯数字后缀按关卡序号；`entry` 排最前；`stNN` 依据 `stage_table.json` 的 `unlockCondition[0].stageId` 推算（主线前置 → 开场，数字关前置 → 排其后 `N+0.5`，TR/其他前置 → 递归微调，缺失时回退 `N+0.5`）；ST 文件名不含关卡号时回退为「第 01 幕 / 第 01 话」（mini 类活动用「话」）。结果写入 `events[].fullStory` 与 `fullstories.js`；无有效文本的活动输出 `available:false, reason:"no-script"`。
- **主线 / 支线完整故事（`buildMainFullStories` / `buildStoryFullStories`，v0.4）**：与活动共用 `parseStoryLines()`（对话 / 旁白 / 剔除舞台指令）、`segRank()`（`beg → 无 → end → end_variationNN`，标签「战斗前 / 战斗后 / 战斗后 · 变体 NN」）、`assembleSegments()` 与 `collectActFullStory()`。
  - 主线：读取 `tools/.cache/story/main/level_*.txt`，仅收录文件名匹配 `^(main_\d{2}-\d+|st_\d{2}-\d+|spst_\d{2}-\d+|main_tr\d+)$` 的脚本（跳过 `level_main_9_chapter_recap.txt`、`main_10/11/12_zone_enter.txt` 等纯演出文件）；`epOfBase()` 把 `main_00/main_01 → EP01`、`st_NN/spst_NN → NN`，`main_trNN` 按 `stage_table.json` 中 `TR-N` 的 `unlockCondition[0].stageId` 归章；`posOf()` 数字关 = `NN*1000+M`，ST / spst / TR 节点取解锁前置的 `pos + 0.2`（递归），无解锁记录时按关卡代码 `X-Y → X*1000+Y-0.5`；章节标题与代码取关卡表，`TR-` 节点 `kind=tutorial`，`st_/spst_` 与 `isStoryOnly` 为 `story`，其余 `stage`。
  - 支线：复用 `collectActFullStory(s.actId, "幕")`；`grani`（`actId=1stact`）无脚本目录，输出 `available:false, reason:"no-script"`。
  - 产物：事件全文仍在 `fullstories.js`（40 键，首屏）；主线 / 支线全文写入按需分块 `assets/js/data/fs/<kind>-<safeId>.js`（`kind` ∈ `main|story`，`safeId = id.replace(/[^a-zA-Z0-9_-]/g,"_")`），每个文件形如 `window.ARK_FS_CHUNKS = window.ARK_FS_CHUNKS || {}; window.ARK_FS_CHUNKS["main:ep01"] = { id, kind, ep?, actId, available, chapters[], counts }`；`writeFullStoryChunks()` 只清理同前缀的过期分块（避免误删另一类的文件）。各条目的 `fullStory` 派生字段（`{ key, kind, available, reason?, chapterCount, segmentCount, lineCount, charCount, speakerCount }`）在主线 / 支线 / 活动上统一存在。
- **干员图像映射（v0.5 / v0.5.1）**：`build-data.mjs` 读取 `tools/.cache/portraits.json`，按 `ARK_OPERATORS[].id` 输出 `portraits.js`（`window.ARK_PORTRAITS`），保留 `e1/e2` 头像与 `a1/a2/a1w/a1h/a2w/a2h` 全身立绘（a1 为 960px 高清，原图不足 960px 时为原图宽高）；无 `e1` 时回落到 `e2`；构建日志打印 `portraits: mapped=441/441 dualAvatar=407 art1=441 art2=407 singleArt=34`。

### 3. 编辑底稿 `tools/curated/`

- `lore.json`（v0.3 新增）：`{ items: { "<type>:<id>": {...} }, operators: { "<干员名>": {...} } }`
  - `items`：`subtitle`、`world[]`、`plot[{t,x}]`、`characters[{name, id?, role, note}]`、`spoilers[{t,x}]`、`themes[]`。出现即标记 `lore.curated = true`，详情页原样完整渲染（`characters` 中有 `id` 的渲染为可跳转的干员卡片，无 `id` 的渲染为“剧情人物”卡片）。当前 107 条（主线 17 / 支线 50 / 活动 40）全部覆盖：其中 96 条有官方脚本支撑，支线 `grani` 无脚本但据剧情整理；11 条纯玩法归档活动（如 `event:act1dp`、`event:act42d0`）`characters` 为空，页面自动改为“活动概述 / 玩法与奖励 / 补充说明”。
  - `operators`：`life[]`、`background[]`、`personality[]`、`relations[{name, id?, note}]`、`appearances[{ref:"story:act55side", note}]`（`ref` 为 `type:id`，会与脚本统计合并并置顶为核心登场）。当前 91 位。
  - 若某条目未出现在 `lore.json`，构建仍会给出自动 `lore`（`curated:false`）：`characters` 取 `cast` 前 8 位、`spoilers` 回退旧 `spoiler` 文本，页面显示整理中提示（现有 107 条均已覆盖，此分支仅作兜底）。
  - 摘要回填：若条目原 `summary` 是“官方活动记录，开放于…”的模板文本，构建时替换为编辑整理的剧情副题（去掉与标题重复的前缀）；纯玩法归档则取 `world[0]` 首句。
- `operators.json`：玩法向编辑点评（`strengths` / `usage` / `build` / `synergy`），详情页折叠为「辅助参考」。
- `main.json` / `stories.json` / `events.json`：梗概、辅助向要点、旧剧情焦点与编辑栏；未命中条目由官方数据自动生成。构建时 `cleanCur()` 会清除旧版遗留的示例字样。

---

## 五、路由与 URL 约定

采用 Hash 路由，列表页筛选条件同步到 hash query，可直接分享深链。

| 页面 | 路由 | 可用 query | 说明 |
| --- | --- | --- | --- |
| 首页 | `#/home` | — | 主视觉、终端轮播、五入口、深度剧情解析（9 条）、玩法预览、七年活动图谱、编辑推荐 |
| 干员档案 | `#/operators` | `q` `cls` `rarity`（`6`–`1`）`sort` | 例：`#/operators?cls=近卫&rarity=6`；`q` 同时检索剧情文本与人物关系 |
| 主线剧情 | `#/main` | `arc` | 例：`#/main?arc=新章` |
| 支线剧情 | `#/stories` | `q` `region` `diff` `sort` | 例：`#/stories?region=叙拉古` |
| 活动档案 | `#/events` | `q` `year`（2019–2026）`type`（`collab`/`mini`/`special`）`sort` | 例：`#/events?year=2026&type=collab` |
| 玩法分区 | `#/modes` | `q` `cat` | 例：`#/modes?cat=自走棋 · 联合模拟` |
| 我的收藏 | `#/bookmarks` | `type`（`all`/`operator`/`main`/`story`/`event`/`mode`） | 数据存于 `localStorage` |
| 详情页 | `#/detail/<type>/<id>` | — | `type` ∈ `operator` / `main` / `story` / `event` / `mode`；剧情页正文首块为 `#full-story-entry` 完整故事入口卡，其后为 `#lore` 锚点，文末有 `#related-operators` 锚点 |
| 活动完整故事 | `#/story/<eventId>` | — | 按活动 id 进入的独立阅读页（`eventId` 同 `ARK_EVENTS[].id`，如 `#/story/p3r`）；也支持显式写法 `#/story/event/<eventId>`；无脚本活动展示占位与说明；未知 id 渲染 404 |
| 主线完整故事（v0.4） | `#/story/main/<epId>` | — | 如 `#/story/main/ep01`、`#/story/main/ep08`；首次进入显示加载占位并按需载入分块，再渲染统一阅读页；未知 id 渲染 404 |
| 支线完整故事（v0.4） | `#/story/story/<storyId>` | — | 如 `#/story/story/act55side`；`grani` 显示「本篇暂未收录完整剧情」占位；未知 id 渲染 404 |
| 未知路由 / 不存在的 id | — | — | 渲染 404 视图 `.notfound` |

典型深链：`#/detail/story/act55side`（《时间啊，向前！》剧情解析）↔ `#/story/story/act55side`（完整故事）↔ `#/detail/operator/oxi`（塔露拉）↔ `#/detail/operator/tocka`（冻河）↔ `#/detail/operator/alga`（奥尔佳）；主线 `#/detail/main/ep01` ↔ `#/story/main/ep01`；活动 `#/detail/event/p3r`（月行水上）↔ `#/story/p3r`（完整故事）。

参数白名单校验在 `TFG.applyRouteFilters(route)`；`history.replaceState` 包裹 `try/catch`，`file://` 下同样可用。

---

## 六、已实现的功能

- **首页**：主视觉大标题「欢迎来到泰拉，这片大地已等候多时。」（v0.19；指标：07 年 / 441 位干员 / 107 篇剧情解析 · 91 位角色档案）；终端精选活动轮播；五入口（干员档案、主线剧情、支线剧情、活动档案、玩法分区）；「先听一段故事，再记住一个人的名字」剧情解析入口（从 107 篇中挑出 12 篇，显示副题、主要人物）；玩法预览；七年活动图谱；编辑推荐（时间啊，向前！/ 塔露拉 / 巴别塔 / 冻河）。v0.19 分区标题统一为叙事化句子：推开五扇门，在泰拉的地图上相逢（资料分区）/ 先听一段故事，再记住一个人的名字（剧情解析）/ 每一处战场，都另有一章自己的传说（玩法分区）/ 七年光阴，在泰拉大地上留下回声（活动图谱）/ 不知从何读起？让四篇故事为你引路。（编辑推荐）；大标题上限 84px 以容纳更长的新标题并保持 3 行。
- **干员档案（列表 + 详情）**：
  - 列表 441 张卡片按「**图像 1 : 文字 1**」布局（卡片固定高度、`grid-template-rows: 1fr 1fr`，桌面 500px、≤760px 为 480px；视口 1440→390 图像区 / 卡片总高均为 0.50）：图像区固定展示干员**精英一高清立绘**的「胸口以上」特写（`height: calc(2.65 * 100%)` 即 **2.65×** 等高放大、`left:50%` + `translate(-50%)` 横向精确居中、自画布顶部取景，`object-fit: contain` 等比不拉伸；因高度为 2.65×，可见段（顶部 1/2.65）的取景窗中点恰好落在图像区垂直中点，无左右 / 上下偏移；hover 轻微缩放），叠纯色干员主题底（v0.16：取 `ARK_CARD_BG[id].c[2]` 主强调色，`background-image: none`，无纹样 / 渐变）、FILE 编号、星级 / 职业与上下轻量透明暗角遮罩；文字区为名称、阵营 / 年份 / 剧情标记、三行摘要、标签与「查看档案」；卡片标注「剧情档案」（91 位）或「出场 N 处」（269 位中的其余干员）；按职业、稀有度筛选，搜索覆盖名称、英文名、分支、阵营、组织、种族、画师、CV、获得方式、标签，以及剧情文本、人物关系与出场标题。
  - 详情页 hero 改为**居中满幅立绘主视觉**：精英二全身立绘（960px）脱离左侧边框，放入宽 **860px** 的目标区（`.op-stage-art`，`width: min(860px, 86%)`，水平居中于 hero，最小高度 860px），图片在框内水平 + 垂直双向精确居中（`display:flex; align-items:center; justify-content:center`，图片 `width/height:100%; object-fit:contain; object-position:center`），底部约 16% 以渐变蒙版渐隐；主题光、网格、竖排斜纹、英文轮廓大字与汉字字形水印、覆盖在人物之上的主题色薄雾（`mix-blend-mode: screen`）、右侧压暗与顶部 / 底部暗角遮罩把它与页面背景融为一体；面包屑与文字介绍浮在上层（`z-index:3`），标题 / 导语对比度 ≥ 16:1；左下角保留 OPERATOR FILE 编号、星级、职业 / 分支与职业徽章；无立绘或加载失败时回退到主题渐变与汉字水印；v0.19 起立绘上覆盖透明热区按钮 `.op-art-trigger`（右上角「点击放大」胶囊提示，热区与立绘框等大，键盘可聚焦），点击或键盘激活后由 `#art-lightbox` 全屏浮层展示完整立绘（复用详情大图地址与当前干员主题色；单立绘干员标注「角色立绘」）；浮层支持右上角关闭按钮 / 点击背景 / `Esc` 关闭，打开时锁定页面滚动并把焦点移到关闭按钮、关闭后焦点回到立绘热区，路由切换自动收起；顺序：生平经历 → 背景故事 → 性格设定 → 阵营关系（可点击进入关联干员或显示“剧情人物”，带对方头像）→ 关键剧情出场（按脚本统计台词/文件数，核心登场置顶并带编辑说明；超过 8 条折叠其余）→ 官方档案（全部档案段落）→ 语音记录（12 条 CN 语音）→ 基础资料 → 基础属性、特性、天赋、技能、模组（保留为辅助数据）→ 折叠的「作战与培养建议」（原编辑点评）。
  - 其余 350 位干员：首块展示「档案履历」（官方基础档案节选）+「剧情出场」索引 + 完整官方档案与语音。
- **剧情详情（主线 / 支线 / 活动）**：
  - 正文第一块为 `#full-story-entry`「FULL STORY / 完整故事」入口卡（可进入独立阅读页时显示章 / 段 / 台词数与「查看完整故事 →」，无脚本时显示「完整故事 · 暂未收录」与 `NO SCRIPT`），hero 同设主按钮「查看完整故事 →」，侧栏有「完整故事」链接与条目信息行。
  - 其后是 `#lore`「背景故事 · 剧情解析」：标题、副题、印章装饰（顶部胶囊徽章行已移除，保持页面简洁）；内含 01 世界观（段落）、02 事件脉络（编号时间线）、03 主要人物（人物卡片，完整展示编辑列出的全部人物，非 NPC 带固定精英一头像）、04 剧透细节（v0.16 默认折叠隐藏，标题栏右侧「展开剧透细节 / 收起剧透细节」按钮经 `aria-expanded` / `aria-controls` 控制正文显隐，折叠时仅显示已折叠条数提示）；底部注明脚本来源与统计口径。纯玩法归档活动省略 03，并改用 01 活动概述 / 02 玩法与奖励 / 03 补充说明（同样默认折叠，按钮改称「展开补充说明 / 收起补充说明」）。
  - 其后才是「章节/剧情/活动速览」，再往后是默认折叠的「辅助信息 · 关卡与攻略/战术/奖励」；剧透细节折叠态不持久化，切换条目、重新进入或刷新页面后始终保持初始折叠。
  - 文末 `#related-operators`「相关干员」：干员卡片（前 12 位直接展示，其余折叠）+ 「剧情人物（非可操作干员）」卡片（前 8 位）；侧栏固定有“相关干员”“条目信息”“阅读提示”与同系列链接。
  - 列表卡片与详情页导语：若原摘要只是“官方活动记录，开放于…”的模板文本，构建时改用编辑整理的剧情副题（如《星星不愿入睡》→“梦、列车与不愿醒来的孩子。”）。
- **活动完整故事（v0.3.2）**：
  - 活动介绍页 `#/detail/event/<id>` 三处入口：hero 主按钮「查看完整故事 →」（位于收藏/浏览按钮之前，收藏按钮降为次级样式）、正文首块「FULL STORY / 完整故事」整卡链接（显示章 / 段 / 台词数）、侧栏「完整故事」链接与条目信息行；无脚本活动入口卡改为「完整故事 · 暂未收录」说明，hero 不显示主按钮，侧栏标注「暂无剧情数据」。
  - 阅读页 `#/story/<eventId>`：复用详情页 hero / 侧栏 / `dataNotice` 结构；正文为说明条 + 双列章节目录（编号、关代码、章名，点击平滑跳转并聚焦对应章节）+ 分章正文。每章标 序号 / 关代码 / 章名 / 条数；每段带「战斗前 / 战斗后」标签；对话为说话人—台词两列（≤640px 单列），旁白为左侧竖线文本。说话人命中干员时链接到 `#/detail/operator/<id>`，其余为纯文本。顶部「返回活动介绍」与面包屑可回活动页；`prefers-reduced-motion` 下取消平滑滚动。
  - 无脚本活动阅读页显示占位卡（`NO STORY SCRIPT / 暂无剧情数据` + 说明 + 「返回活动介绍」「浏览全部活动」按钮）。
- **三端完整故事 · 统一阅读页（v0.4）**：
  - 主线 17 章（17/17 全文）、支线 49 篇（50 篇中除 `grani`）、活动 29 项共用 `V.fullStory(kind, id)` 渲染：同一套 hero（面包屑、kicker、徽章、指标、收藏与「查看章节 / 支线 / 活动介绍」按钮）、说明条、双列章节目录（点击跳转并聚焦 `fs-ch-N`）、分章正文（序号 / 关代码 / 章名 / 段数 / 条数）、分段标签（战斗前 / 战斗后 / 战斗后 · 变体 NN）、说话人—台词两列与左侧竖线旁白、`dataNotice` 数据来源说明、侧栏（条目信息 / 相关档案 / 同篇章章节或同地区支线或同年活动 / 阅读提示）。
  - 主线 / 支线正文按需加载：路由命中后先渲染 `V.storyLoading()`（`LOADING FULL STORY / 正在载入完整故事` + 条目标题 + 进度条），`app.js` 动态插入 `assets/js/data/fs/<kind>-<safeId>.js`，加载完成后复用已解析文本重新渲染；分块已在本页缓存时直接渲染、不重复请求；加载失败渲染 `fs-empty--error`（`LOAD FAILED / 正文加载失败` + 「重新加载」按钮，点击重试）而不会白屏；无脚本条目渲染 `fs-empty`（`∅`、`NO STORY SCRIPT / 暂无剧情数据`、返回介绍页 / 浏览列表按钮）。
  - 主线 / 支线 / 活动详情页的入口卡与 hero 按钮以 `fullStory` 元数据为准，不依赖分块是否已加载；旧活动链接 `#/story/<eventId>` 与显式 `#/story/event/<eventId>` 兼容。
- **干员立绘与头像（v0.5，取消随机）**：
  - `TFG.artPick(id, tier)` 固定阶段取图：`tier="e1"` → `a1`（缺失回退 `a2`，再退 180px 头像），`tier="e2"` → `a2`（缺失回退 `a1`，再退 180px 头像）；返回 `{ tier, label("精英一"|"精英二"), src, w, h }`，单立绘干员两处返回同一张；`TFG.artImg(o, cls, tier, opts)` 输出带 `width/height` 原始宽高、`data-avatar-tier` / `data-art-tier`、`title="名字 · 精英一/二立绘"` 的 `<img class="avatar-img …">`，列表卡用 `loading="lazy"`，详情主视觉用 `{ eager: true }`（`loading="eager" fetchpriority="high"`）。
  - 档案列表卡片（`views.js opCard`）固定调用 `artImg(o, "op-photo", "e1")` → `.op-visual--art`；详情 hero（`views-detail.js detailOperator`）固定调用 `artImg(o, "op-art-photo", "e2", { eager: true })` → `.op-stage-art.op-art--photo`。
  - `TFG.avatarPick(id)` 固定返回精英一头像（`e1 || e2`），`TFG.avatarImg(o, cls)` 用于登场人物卡、关系卡、相关干员链接、同职业干员小头像；`TFG.portraitImg(o, cls)` / `portraitSrc(id)` 保留为 `artPick(id, "e2")` 的兼容封装。
  - 稳定兜底：`app.js` 捕获阶段监听图片 `load` / `error`，成功加 `is-loaded`，失败加 `is-broken` 并给父容器加 `avatar-broken`；`portraits.css` 隐藏失败图片（`display:none`）、卡片隐藏遮罩并恢复汉字字形与主题渐变、详情页提升 `.op-stage-glyph` / `.op-stage-ghost` 可见度，不会出现破图或空白占位；`prefers-reduced-motion` 下关闭立绘入场与 hover 位移动画。
  - **v0.5.1（2026-12-16）**：全部 441 位干员均有独立精英一立绘（`a1` 441 张），`lemuen` 补齐 `a1: https://arknights.wiki.gg/images/Lemuen.png`（781×1192）；`a1` 统一改为 960px 高清抓取（222 张 960px 缩略 + 219 张原图），列表卡片不再出现精英二立绘回退；`core.js` 取图逻辑不变，`artPick("lemuen", "e1")` 现命中 `a1`，`artPick("lemuen", "e2")` 仍为 `a2`。
  - **v0.6（2026-12-16，正式站迁移）**：档案卡片改为图像 : 文字 = **1 : 1**（`grid-template-rows: minmax(0,1fr) minmax(0,1fr)`，卡片高 500px、≤760px 为 480px），立绘 `height: calc(2.65 * 100%)`（**2.65×**）自顶部取景、`left:50%` + `translate(-50%)` 横向居中，取景窗口中点精确位于图像区正中心（2.65× 下可见段中点 × 2.65 = 0.5），`object-fit: contain; object-position: top center`；详情页 `.op-stage-art` 改为宽 `min(860px, 86%)` 的 **860px 目标区**（`top:0; bottom:0; left:50%; translateX(-50%)`），图片填满目标区并 `object-fit: contain; object-position: center` 双向居中，hero 最小高度 860px、`43% / 1fr` 两列、主题雾层 `::after` 与深色遮罩同步更新；≤860px 纵向流式（舞台 `min(70vh,540px)`、立绘 `min(92%,460px)` 居中；≤540px 舞台 `min(62vh,440px)`、立绘 `min(92%,420px)`）。
- **主题背景（v0.4）**：
  - 每个主线 / 支线 / 活动条目拥有专属配色 `{ a, b, ink }`（`--d-a` / `--d-b` / `--d-ink`）与母题（`TFG.artTheme` / `TFG.artMotif`，未命中时主线回退默认黄、支线回退地区色、活动回退类型色），参考各期活动 PV 与平面设计：如 EP01 警示黄、EP08 金铜、EP17 赤红、时间啊，向前！暖橙 × 深海蓝、巴别塔暗紫、P3R 联动水蓝 × 深蓝、Ave Mujica 紫罗兰等。
  - hero 内 `.hero-art` 纯 CSS 图层（`ha-glow` 光晕、`ha-grid` 网格、`ha-dots` 网点、`ha-rings` 同心环、`ha-hatch` 斜纹、`ha-slash` 斜切色块、`ha-type` 大字、`ha-rail` 竖排索引字、`ha-frame` 边角框）叠加母题变体（`hazard / rings / split / dots / chevron`），全部 `aria-hidden`、`pointer-events:none`，不拦截点击与文本选择。
  - 可读性：hero 左侧压暗渐变 + 斜纹保证标题 / 导语 / 指标对比度，正文区 `.art-page > .detail-body` 叠加低透明度主题光晕并保持深色底；阅读页的目录序号 / 关代码 / 分段标签 / 说话人 / 徽章随主题色变化；`≤900px` 收束装饰、`prefers-reduced-motion` 关闭光晕与加载动画。
- **玩法分区**：独立列表页 + 详情页，结构同 v0.2（玩法介绍、要点、提示、活动记录与专属数据列表），不参与剧情解析。
- **收藏夹**：卡片与详情均可收藏，支持 `operator/main/story/event/mode` 六类 tab 过滤。
- **全站检索**：556 条索引；热门搜索更新为 塔露拉 / 冻河 / 时间啊，向前！/ 巴别塔 / 不死的黑蛇 / 银灰 / 凯尔希 / 集成战略；干员可搜真银斩、下地紫野、费奥多尔、不死的黑蛇；剧情条目可搜剧情人物（米拉娜、安托沙）、世界观与剧透文本中的关键词（如“不死的黑蛇”命中《时间啊，向前！》）。
- **主题与响应式**：暗色档案风；干员/地区/活动/玩法主题色，另为塔露拉、冻河、奥尔佳、赫拉格、凯尔希、陈等补充角色主题，v0.4 起主线 / 支线 / 活动条目另有 107 套完整故事与详情页主题背景配色与母题；v0.6 干员档案卡片在 1120 / 860 / 540px 分别切为 3 / 2 / 1 列并保持 1 : 1 与 2.65× 胸口取景（高度 500px，≤760px 为 480px），详情页立绘目标区宽 860px 且在 hero 内水平、图片在目标区内水平 + 垂直双向居中；<860px 改为「面包屑 → 大幅立绘舞台（`min(70vh,540px)`，≤540px 为 `min(62vh,440px)`）→ 文字介绍」纵向排列，立绘宽 `min(92%,460px)`（≤540px `min(92%,420px)`）且不超出视口；≤980px 导航折叠为抽屉，`lore.css` 自带 1024/980/760/640 断点，`portraits.css` / `artback.css` 自带 900 / 640px 收束规则；除干员头像 / 立绘（arknights.wiki.gg，失败自动降级）外无任何外链图片，背景全部由 CSS 绘制，favicon 为 data URI SVG。
- **可访问性 / 容错**：skip link、`aria-current` / `aria-pressed` / `aria-expanded`、检索浮层焦点陷阱、`<details>` 原生折叠可键盘操作、加载 / 失败占位带 `role="status"` 与 `aria-live="polite"`、背景图层 `aria-hidden` + `pointer-events:none`、减少动效降级；`localStorage` 失败静默降级。

---

## 七、数据结构（供后续扩展）

生成产物位于 `assets/js/data/*.js`，每个文件都是 `window.ARK_XXX = ...`，**不要直接手改**，改上游或 `tools/curated/` 后重跑构建。剧情底稿分两层：`tools/curated/lore.json` 为合并后的正式底稿（107 条条目 + 91 位干员），`tools/curated/batches/*.js` 为分主题的补充批次草稿；改动批次后运行 `node tools/merge-lore.cjs` 合并（统一对象格式并自检），再运行 `node tools/build-data.mjs --only=all`。

### 1. 干员 `window.ARK_OPERATORS[]`

```js
{
  id: "oxi", charId: "char_4247_oxi", name: "塔露拉", en: "Talulah", glyph: "塔",
  rarity: 6, cls: "近卫", branch: "本源近卫", faction: "乌萨斯", org: "", team: "",
  race: "德拉克", birthday: "1月9日", height: "174cm", illustrator: "…",
  cv: { cn: "…", jp: "…", kr: "…", en: "…" },
  release: "2026-11-01", year: 2026, obtain: "…", position: "近战位",
  tags: ["输出", "生存"], summary: "…", quote: "…",
  stats: { hp: 2560, atk: 713, def: 397, res: 10, cost: 18, block: 2, interval: 1.3, respawn: 70, maxLv: 90, rank: "精英2" },
  trait: "…", talents: [{ name: "…", unlock: "精英2", desc: "…", pot: "…" }],
  skills: [{ name: "…", sp: "自动回复", trigger: "手动触发", cost: 90, init: 75, dur: 30, desc: "…", charges: 2 /* 可选 */ }],
  modules: [{ name: "…", code: "…", kind: "证章" }],
  // v0.3：脚本反向索引（269 位干员有；按 date 倒序，key 条目前置）
  appearances: [{ type: "story", id: "act55side", title: "时间啊，向前！", date: "2026-11-01", year: 2026, lines: 667, files: 17, major: true, key: true, note: "核心主角：…" }],
  // v0.3.1：91 位编辑整理过的角色有：
  lore: {
    life: ["…"], background: ["…"], personality: ["…"],
    relations: [{ name: "陈", id: "chen", note: "…" }, { name: "九", note: "…" }],
    appearances: [{ ref: "story:act55side", note: "…" }]
  },
  // 玩法向编辑点评（18 位）：
  curated: true, strengths: ["…"], usage: ["…"], build: ["…"], synergy: ["…"]
}
```

`window.ARK_ARCHIVES`（`archives.js`）：

```js
window.ARK_ARCHIVES = {
  oxi: {
    archive: [{ t: "基础档案", x: "【代号】塔露拉\n【性别】女\n…" }, { t: "综合体检测试", x: "…" } /* 共 9 段 */],
    voice: [{ t: "干员报到", x: "你好！终于见到你了，罗德岛的Dr.{@nickname}…" } /* 共 12 条 */]
  }
  // …441 键，键名与 ARK_OPERATORS[].id 一致
};
```

### 2. 主线 / 支线 / 活动

- `ARK_MAIN[]`：`{ id, ep, title, en, arc, year, date, tags[], summary, guide[], spoiler, cast[], npcCast[], scriptCount, scriptLines, lore, fullStory }`（`id` 为 `ep01`–`ep17`）
- `ARK_STORIES[]`：`{ id, actId, title, en, code, year, date, start, end, region, difficulty, tags[], summary, guide[], spoiler, stages[{ code, name }], stageCount, editorial, cast[], npcCast[], scriptCount, scriptLines, lore, fullStory }`
- `ARK_EVENTS[]`：`{ id, actId, title, en, year, date("YYYY.MM"), start, end, type(collab|mini|special), subtype, partner, code, difficulty, tags[], summary, guide[], rewards[], notes, stages[], stageCount, editorial, featured?, cast[], npcCast[], scriptCount, scriptLines, lore, fullStory }`
  - `fullStory`（v0.4 统一派生字段，主线 / 支线 / 活动均有）：`{ key, kind("main"|"story"|"event"), available, reason?, chapterCount, segmentCount, lineCount, charCount, speakerCount }`；无脚本时 `available:false, reason:"no-script"`。详情页入口卡、hero 按钮与侧栏均只依据该字段判断，不依赖正文分块是否已加载。

`window.ARK_FULL_STORIES`（`fullstories.js`）：按活动 `id` 索引，`ARK_DATA.fullStories` 为同一对象。

```js
window.ARK_FULL_STORIES = {
  p3r: {
    id: "p3r", actId: "act54side", available: true,
    chapters: [
      {
        id: "st01", code: "SR-ST-1", title: "月落", kind: "story", // kind ∈ stage|story|tutorial|scene
        segments: [
          { label: "", lines: [ ["裹里奥", "送到了！…"], "旁白文本", /* … */ ] }
          // lines 元素：[说话人, 台词] 为对话；字符串为旁白
        ]
      }
      // …10 章
    ],
    counts: { chapters: 10, segments: 13, lines: 2108, chars: …, speakers: 36 }
  },
  act1dp: { id: "act1dp", actId: "act1dp", available: false, chapters: [], counts: { chapters: 0, segments: 0, lines: 0, chars: 0, speakers: 0 } }
  // …40 键，键名与 ARK_EVENTS[].id 一致
};
```

`window.ARK_PORTRAITS`（`portraits.js`，v0.5 / v0.5.1，布局由 v0.6 消费）：

```js
window.ARK_PORTRAITS = {
  morphs: {
    c: "char_4152_morphs",               // charId
    n: "Morpheus",                        // wiki 英文名（用于拼接文件名）
    e1: "https://arknights.wiki.gg/images/Morpheus_icon.png",           // 精英一头像（180×180，小头像固定用）
    e2: "https://arknights.wiki.gg/images/Morpheus_Elite_2_icon.png",  // 精英二头像（34 位与 e1 相同或缺失）
    a1: "https://arknights.wiki.gg/images/thumb/Morpheus.png/960px-Morpheus.png",             // 精英一 / 默认全身立绘（v0.5.1 起 960px 高清，列表卡片固定展示）
    a1w: 960, a1h: 973,                    // a1 宽高（原图不足 960px 时为原图宽高；用于 <img width/height> 与等比缩放）
    a2: "https://arknights.wiki.gg/images/thumb/Morpheus_Elite_2.png/960px-Morpheus_Elite_2.png", // 精英二全身立绘（详情页主视觉固定展示）
    a2w: 960, a2h: 769
  },
  kormr: { c: "char_4220_kormr", n: "Koromaru", e1: "…/Koromaru_icon.png", a1: "…/images/Koromaru.png", a1w: 601, a1h: 781 }, // 单立绘：只有 a1（原图不足 960px，直接返回原图）
  lemuen: { c: "char_4193_lemuen", n: "Lemuen", e1: "…", e2: "…", a1: "…/images/Lemuen.png", a1w: 781, a1h: 1192, a2: "…/960px-Lemuen_Elite_2.png", a2w: 960, a2h: 960 } // v0.5.1 补齐精英一立绘
  // …441 键，键名与 ARK_OPERATORS[].id 一致；ARK_DATA.portraits 为同一对象
};
// a1 441 张（960px 缩略 222 + 原图 219）/ a2 407 张 / 双立绘 407 位 / 单立绘 34 位（均无 a2）
// 没有 /thumb/ 的 a1 地址说明原图宽度不足 960px，该地址已是现有最高清版本
```

`window.ARK_FS_CHUNKS`（`fs/main-*.js`、`fs/story-*.js`，v0.4）：每个分块文件在加载时把自己挂到该对象上，键为 `"<kind>:<id>"`。

```js
window.ARK_FS_CHUNKS = window.ARK_FS_CHUNKS || {};
window.ARK_FS_CHUNKS["main:ep01"] = {
  id: "ep01", kind: "main", ep: "EP 01", actId: "main_ep01", available: true,
  chapters: [
    {
      id: "main_00-01", code: "0-1", title: "坍塌", kind: "stage", // kind ∈ stage|story|tutorial|scene
      segments: [ { label: "战斗前", lines: [ ["阿米娅", "——天空越来越暗淡了。"], "旁白文本" ] } ]
    }
    // …17 章
  ],
  counts: { chapters: 17, segments: 24, lines: 1346, chars: 22814, speakers: 22 }
};
// 支线为 "story:<storyId>"，结构相同（无 ep 字段，含 actId）
```

`TFG.ART_THEMES`（`core.js`，v0.4）：

```js
TFG.ART_THEMES = {
  main:  { ep01: { a: "#f2e33b", b: "#463c0e", ink: "#14150a" }, /* …ep02–ep17，ep16 另带 motif:"split" */ },
  story: { act55side: { a: "#ffb37a", b: "#1f3247", ink: "#24160a" }, /* …50 篇 */ },
  event: { p3r: { a: "#7fd4ff", b: "#162a5e", ink: "#071634" }, /* …40 项 */ }
};
// a = 亮色主强调，b = 深色底衬，ink = 亮色上的文字色；motif? 覆盖默认母题
TFG.artTheme(kind, item); // 命中返回该条主题；否则 main→ART_MAIN_DEFAULT、story→regionTheme、event→eventTheme
TFG.artMotif(kind, item); // main→hazard、story→rings、event→collab:split / mini:dots / special:chevron
```

公共的 `cast` / `npcCast` / `lore` 结构：

```js
cast: [{ id: "oxi", name: "塔露拉", lines: 667, files: 17, major: true }],
npcCast: [{ name: "米拉娜", lines: 518 }],
lore: {
  subtitle: "乌萨斯早春：从雪原到圣骏堡",
  world: ["…"], plot: [{ t: "雪原余火", x: "TL-1～TL-2 …" }],
  characters: [{ name: "塔露拉", id: "oxi", role: "主角", note: "…" }, { name: "九", role: "主要人物", note: "…" }],
  spoilers: [{ t: "冻河的真实身份", x: "…" }],
  themes: ["革命", "牺牲"], curated: true
}
```

### 3. 玩法 `window.ARK_MODES[]`

```js
{
  id: "stronghold", name: "卫戍协议", alias: "自走棋 / 卫戍", category: "autochess", categoryLabel: "自走棋 · 联合模拟",
  tagline: "…", intro: ["…"], howto: ["…"], tips: ["…"],
  facts: [{ label: "活动记录", value: "4" }],
  records: [{ title: "卫戍协议：规程", start: "2026-11-08", end: "", tag: "常驻赛季", note: "…", open: true }],
  lists: [
    { title: "阵营羁绊", items: [{ title: "炎", tag: "阵营" }] },
    { title: "首领名录", items: [{ title: "…", meta: "…", text: "…", tag: "首领" }] }
  ]
}
```

### 4. 扩展指南

- **新增剧情解析**：直接在 `tools/curated/lore.json` 的 `items` 里加一个 `"<type>:<id>"`（或在现有条目上改稿），重跑 `node tools/build-data.mjs`。想关联新干员，在该条目 `characters` 里写 `{ "name": "…", "id": "<干员id>" }`；未填 `id` 的角色自动显示为“剧情人物”。
- **新增角色档案**：在 `lore.json` 的 `operators` 里按干员名加 `life/background/personality/relations/appearances`；`appearances[].ref` 填 `type:id` 即可把某段剧情标为核心登场并置顶。
- **新增干员/活动的脚本出场**：把对应脚本放进 `tools/.cache/story/activities/<actId>/`（`fetch-upstream --only=story` 会自动下载），构建时自动统计 `cast` 与 `appearances`；如果说话人是新干员但名字与 `character_table` 不一致，在 `build-data.mjs` 的 `SPEAKER_ALIAS` 中加映射。
- **活动完整故事**：不需要单独维护正文——只要 `tools/.cache/story/activities/<actId>/level_*.txt` 存在，`node tools/build-data.mjs` 会自动重新生成 `fullstories.js` 并回填 `events[].fullStory`；排序异常时优先检查 `stage_table.json` 中对应 ST 关的 `unlockCondition[0].stageId`。新增活动只要在 `events.json` / 自动生成的 `ARK_EVENTS` 中有条目且 `actId` 对上缓存目录，即自动获得完整故事映射；找不到脚本则自动标为 `available:false`。
- **新页面 / 新筛选**：`core.js` 的 `KINDS` 注册 → `views.js` 写列表与 `xxxParts()` → `app.js` 的 `LISTING` / `PAGE_FOR_SCOPE` / `DEFAULTS` / `handleRoute` 登记 → `index.html` 加 `data-nav` 链接。
- **替换为接口数据**：保持 `window.ARK_DATA.*` 字段不变，异步加载后调用 `TFG.rebuildSearch()` 并重新 `handleRoute()` 即可。

---

## 八、本地存储与隐私

- 仅使用一项本地存储：`localStorage["terra-field-guide:bookmarks:v1"]`，元素形如 `"operator:silverash"`、`"mode:stronghold"`。
- 数据只保存在当前浏览器，不上传任何服务器；无账号、无埋点。页面运行时唯一的第三方请求是 `arknights.wiki.gg` 上的干员头像 / 立绘图片（`<img referrerpolicy="no-referrer">`，不携带来源页信息），其余数据、脚本、样式全部同源加载；需要完全离线时可按需把 `portraits.js` 中的图片地址替换为本地路径。

---

## 九、已知限制

1. **深度剧情解析与角色档案的覆盖**：107 个剧情条目与 91 位干员已完成编辑级 `lore` 整理；其余 350 位干员（多为低星与少出场角色）只有官方档案、语音与出场索引，没有编辑撰写的生平/性格/关系。11 条纯玩法归档活动没有独立剧情脚本，只提供活动概述与玩法说明；`story:grani`（骑兵与猎人）无已下载脚本，人物卡取自剧情整理而非台词统计。
2. **剧情脚本范围**：只下载了 `activities/` 全部活动目录与 `obt/main/` 主线脚本（排除 `memory/` 干员密录、`rogue/`、`sandboxperm/`、`training/`、`guide/` 等），且 12 个 `mark` 类文件下载失败，因此 96/107 个剧情条目有脚本统计；仅在干员密录或文本中被提及的干员不会有 `appearances`。
3. **台词统计口径**：按 `[name="…"]` 的对话行计数，包含分支、重复与幻觉段落；不区分同一角色的不同形态。`major` / `key` 只是整理时的粗排序，编辑列出的关键出场以 `lore.json` 为准。
4. **编排与时间线**：`lore.plot` 的关卡分段由编辑根据脚本与关卡标题归纳（如 TL-1～TL-2 / TL-ST-1），并非官方章节划分。
5. **玩法数据口径**：沿用 v0.2，以 CN 服当前数据表与 PRTS 页面为准；部分早期记录为自动生成备注。
6. **17 位低星单位无技能**（1★ 机器人、2★ 12F 等基础单位），详情页以提示条说明。
7. **干员立绘为外链图片**：来自 arknights.wiki.gg（经 Cloudflare 缓存，浏览器协商 WebP），未随站点打包，无网络或图源不可达时会回退为汉字字形与主题渐变（不会出现破图），但头像与立绘将不可见；34 位单立绘干员（无精英二立绘的早期 / 联动 / 机械单位）在列表与详情共用同一张；精英一与精英二立绘均取 960px 高清（441 张精英一中 222 张为 960px 缩略图、219 张因 wiki 原图宽度不足 960px 直接返回原图，其中 `amoris` 325×1165、`jesica` 409×1250 为现有最高清），单张约 0.5–1.6 MB，列表 441 张立绘依赖 `loading="lazy"` 按视口加载，快速滚动到底部时会有较多图片请求；档案卡片按 2.65× 取景显示「胸口以上」特写，宽幅 / 方幅立绘的裁切范围更大，详情页目标区宽 860px、立绘框高约 859px。
8. **`archives.js` 约 4.6 MB + `fullstories.js` 约 4.4 MB**：二者仍在首屏加载；`portraits.js` 约 156 KB，主线 / 支线完整故事分块（66 个文件，合计约 19.5 MB）已改为按需加载，仅在进入对应阅读页时请求单个分块；`file://` 下已验证可用（分块以相对路径 `<script>` 动态插入），低端设备首屏可能有短暂延迟。
9. **完整故事的文本口径**：仅保留对话与旁白，`[charslot]` 等舞台指令与演出参数被剔除；`secondary-plan`（act1vhalfidle）唯一脚本为纯演出/视频指令，解析后无正文，按无脚本处理；11 项无脚本活动与支线 `grani`（无已下载脚本目录）只提供占位提示。章节顺序由关卡表解锁关系推断（主线 ST / spst / TR 节点按 `unlockCondition` 前置定位），个别缺关卡数据的 ST 以「第 01 幕 / 第 01 话」回退命名；主线 `level_main_9_chapter_recap.txt`、`main_10/11/12_zone_enter.txt` 等纯演出文件不纳入正文。
10. **完整故事分块按需加载**：主线 / 支线阅读页首屏会先显示加载占位；若分块请求失败会显示「正文加载失败」占位并提供「重新加载」（不会白屏），但在极弱网下需手动重试；单章正文较长（EP08 约 6,000 条、支线最长约 8,600 条），低端设备整页渲染时可能有短暂卡顿，目录跳转采用聚焦定位。

---

## 十、验证记录（v0.3.1 · 2026-12-15）

- 构建：`node tools/build-data.mjs --only=all` 输出 `story lore: parsed 96 items / 286124 dialogue lines; curated items=107 curated operators=91; operators with appearances=269`；干员 441、`archives.js` 441 键（4649 KB）、主线 17、支线 50（withCast 49）、活动 40（withCast 28）、玩法 8、检索索引 556。
- `node --check` 覆盖 `data.js` / `core.js` / `views.js` / `views-detail.js` / `app.js`，语法通过。
- 数据自检：`act55side` 的 cast 为 塔露拉 667 / 冻河 422 / 奥尔佳 156 / 赫拉格 151 / 凯尔希 44 / 阿米娅 43 …；塔露拉 17 段出场（首条 `story:act55side` 核心登场），冻河/奥尔佳同样包含 `story:act55side`；curated 条目 107 / 干员 lore 91；全部 `characters[].id`、`relations[].id` 与 `appearances[].ref` 校验通过（0 失效）；`items` 无空世界/空脉络/空剧透、无“整理中”占位文本。
- Headless Edge（`playwright-core`）v0.3.1 专项测试 **137 项全部通过、0 页面报错**：首页新标题「泰拉很大，故事很长。」、12 张解析卡、指标 107 / 91；干员列表 441 卡与 91 个“剧情档案”标记；塔露拉/冻河/奥尔佳页的剧情模块与关系跳转；未整理干员（12F 等）的档案履历/出场索引/官方档案/语音；《时间啊，向前！》`#lore` 四面板、5 条剧透与双向跳转（且无顶部徽章行）；act56side / EP01 / EP17 / P3R 等新补齐条目的世界观、事件脉络、人物卡与剧透；纯玩法归档 `event:act1dp` 的三面板与无相关干员；巴别塔与 EP08；玩法页不受影响；检索（不死的黑蛇 / 冻河 / 费奥多尔 / 米拉娜）；收藏；7 个视口（1440/1280/1024/900/768/600/390）× 10 条路由无横向溢出；`file://` 直开加载 441 键档案、12 张解析卡、act55side 解析与干员页跳转均正常。
- v0.2 回归套件（适配新的干员区块命名、首页指标改为 107、银灰检索改为断言包含银灰与凛御银灰及 lore 关联命中）**86 项全部通过、0 页面报错**，筛选/排序/分面/收藏/玩法/移动端导航与检索浮层无回归。

## 十一、验证记录（v0.3.2 · 2026-12-15）

- 构建：`node tools/build-data.mjs --only=all` 输出 `full stories: events=40 available=29 missing=11 chapters=205 segments=254 lines=59811 chars=1357078`，`fullstories.js` 4413 KB；无脚本活动 11 项：`act1dp, act1arkhub, act9switch, act1football, rilakkuma, act5switch, secondary-plan, act3switch, act42d0, act2switch, act1switch`（以构建日志 `full stories missing:` 为准）。
- 数据自检：40 个活动 id 与 `ARK_FULL_STORIES` 40 键一一对应；`available:true` 29 项、`available:false` 11 项；`p3r` = 10 章 / 13 段 / 2,108 行（对话 1,978 + 旁白 130）/ 36 位发声角色，章节序 `SR-ST-1 → SR-1 … SR-8 → SR-ST-2`；`act21mini` = 7 章「第 01 话…」；`ave-mujica` = 9 章（首章 `SS-ST-1`）；`act1lock` = 3 章「第 01 幕…」。
- `node --check` 覆盖 `data.js` / `core.js` / `views.js` / `views-detail.js` / `app.js`，语法通过。
- Headless Edge（`playwright-core`）v0.3.2 专项测试 `flow4.js` **58 项全部通过、0 页面报错**：数据映射与覆盖（40/29/11、205 章 / 59,811 行）；活动页三处入口（hero 主按钮 → `#/story/p3r`、入口卡、侧栏）与标题 `月行水上 · 完整故事`；阅读页 10 章 / 1,978 行 / 130 旁白 / 11 段标签、章节目录点击跳转并聚焦 `fs-ch-4`、说话人链接到干员页并可浏览器返回、`back-link` 与面包屑返回活动页；占位活动 `act1dp` 与 `secondary-plan` 的入口卡、hero 无主按钮与阅读页占位卡；`act21mini` / `ave-mujica` / `act1lock` 章节命名；未知活动 id 渲染 404；7 视口（1440/1280/1024/900/768/600/390）× 关键路由无横向溢出；`file://` 直开加载 40 键 `fullStories`、完整故事页 10 章 1,978 行正常；全程无控制台错误。
- 回归：`flow3.js` **137 项**、`flow2r.js` **86 项**全部通过、0 页面报错，现有页面结构、样式与交互无回归。
- 截图目检（`fs4-*.png`）：活动详情页 hero 主按钮与整卡入口、阅读页目录与分章排版、占位页、移动端 390px 版式正常。

## 十二、验证记录（v0.4 · 2026-12-15）

- 抓取：`node tools/fetch-portraits.mjs` 以每批 12 位干员 × 3 个文件名查询 arknights.wiki.gg，`fetched=441 failBatches=0`，映射 441/441；`tools/.cache/portraits.json` 记录 `{ source, fetched, items }`。
- 构建：`node tools/build-data.mjs --only=all` 输出 `full stories [event]: events=40 available=29 missing=11 chapters=205 segments=254 lines=59811 chars=1357078`、`full stories [story]: stories=50 available=49 missing=1 chapters=587 segments=984 lines=189640`（missing: `grani(1stact)`）、`full stories [main]: chapters=17 available=17 missing=0 nodes=296 segments=426 lines=67318 chars=1525028`、`portraits: mapped=441/441 dualAvatar=407 withArt=407`、`wrote portraits.js (110 KB, 441 keys)`；`assets/js/data/fs/` 产出 66 个分块（17 个 `main-*.js` 约 4.9 MB + 49 个 `story-*.js` 约 14.5 MB），`fullstories.js` 仍为 40 键 / 4,413 KB。
- 分块静态自检（`flow5.js` 启动时执行）：66 个文件全部可执行并挂载到 `window.ARK_FS_CHUNKS`（键 `main:<id>` / `story:<id>`），逐章重算的章数 / 段数 / 台词数 / 字符数与各条目 `fullStory` 元数据完全一致（66/66，0 空章、0 坏行）；`portraits.js` 441 键、407 双头像、34 单头像、407 立绘、0 非法 URL。
- 构建修复：`writeFullStoryChunks()` 清理过期分块时改为只匹配同前缀 `kind + "-"`（首版曾误删刚写入的 `main-*.js`，重跑 `--only=content` 后恢复 66 个文件）；`views-detail.js` 的 `fullStoryData()` 改为主线 / 支线以 `fullStory` 元数据判断「是否收录」（首版在未加载分块时会把详情页入口卡误显示为"暂未收录"，已修复并补充「首次直接进入详情页」用例）。
- `node --check` 覆盖 `data.js` / `core.js` / `views.js` / `views-detail.js` / `app.js` 与工具脚本，语法通过。
- Headless Edge（`playwright-core`）v0.4 专项测试 `flow5.js` **99 项全部通过、0 页面报错**：
  - 数据层：`ART_THEMES` 17/50/40 共 107 套配色合法且亮色 × 深底组合互不相同，`artTheme` / `artMotif` 回退与母题（main→hazard、ep16→split、story→rings、p3r→split、act21mini→dots、act1lock→chevron）正确；`avatarPick` 对双头像干员 240 次抽样同时出现 e1/e2 且 `src/label` 对应，单头像干员恒定。
  - 主线阅读页：`#/story/main/ep01` 首帧渲染 `.story-loading`（eyebrow / h1「EP 01 黑暗时代·上」/ 进度条 / 标题与导航高亮），延迟 900ms 的分块载入后渲染 17 章 / 17 目录 / 1,346 条（1,302 对话 + 44 旁白）/ 24 个分段标签，首末章 `0-1 → 1-12`、`data-chapter="main_00-01"`，目录跳转到 `fs-ch-5` 并聚焦，说话人（杜宾）跳转干员页、返回保持 17 章，`back-link` 回详情且 hero 按钮 / 入口卡 / 侧栏三处入口齐全；`ep08` 25 章按 `R8-1 … EG-1 … JT8-1 … END8-1, EG-5` 排序、5,979 条；`ep17` 23 章 7,002 条，`TR-28` 位于 `17-2` 与 `17-3` 之间；`ep15` 19 章，`15-17` 为 4 段（战斗前 / 战斗后 / 战斗后 · 变体 01 / 战斗后 · 变体 02）。
  - 支线阅读页：`#/story/story/act55side` 14 章（`TL-ST-1, TL-1…TL-10, TL-ST-4`）/ 8,604 条 / 316 位发声角色，主题 `#ffb37a/#1f3247` + rings，目录跳转 `fs-ch-7`；`grani` 直接渲染占位（无加载占位、未请求分块）：`∅`、`NO STORY SCRIPT / 暂无剧情数据`、「本篇暂未收录完整剧情」、返回支线介绍 / 浏览全部支线；`grani` 详情页入口卡为「完整故事 · 暂未收录」且无 hero 按钮、无故事链接。
  - 活动阅读页与旧链接：`#/story/p3r` 与 `#/story/event/p3r` 均直接渲染 10 章 / 1,978 条（不请求 `event:` 分块），主题 `#7fd4ff/#162a5e` + split；`act21mini` 7 章 dots、`act1lock` 3 章 chevron；`act1dp` 占位正常；未知主线 / 支线 / 活动 id 均渲染 404。
  - 加载失败与重试：拦截 `fs/main-ep08.js` 后显示 `.fs-empty--error`（`!`、`LOAD FAILED / 正文加载失败`、指标与徽章改为「正文加载失败」、无章节、无 hero 按钮），0 JS 报错；解除拦截点击「重新加载」后恢复 25 章 / 5,979 条与正确标题。
  - 主题背景与可读性：各页 `.hero-art` 为 9 个图层、`aria-hidden="true"`、`position:absolute`、`pointer-events:none`，hero 文案层 `position:relative; z-index:2`；三端 `--d-a` 分别为 `#f2e33b` / `#ffb37a` / `#7fd4ff`、`#c6b2ff`。
  - 干员头像：`#/operators` 441 张卡片全部为照片模式（`.op-visual--photo`），单次渲染即同时出现精英一 / 精英二（e1 244 / e2 197），标题均为「名字 · 精英一/二头像」，图片 `loading=lazy` `decoding=async` `width/height=180` `referrerpolicy=no-referrer` `alt=""`；滚动到底部后 441 张图片 `loaded 395 / broken 0 / pending 46`，0 张静默失败；同一页用 `TFG.views.operators()` 重新生成 HTML 后 40 张卡片头像层级与上次不同（确认重新随机）；干员详情 `morphs` 展示 `.op-art-photo`（`object-fit:cover`）与遮罩，关系 / 同职业头像与活动 / 支线详情页登场人物头像均按 40px 裁切（NPC 无头像）；拦截 `arknights.wiki.gg/**` 后，已请求的头像全部标记 `is-broken`、父容器 `avatar-broken`、图片 `display:none`，卡片恢复汉字字形并隐藏遮罩（列表页与干员详情页立绘均验证），0 JS 报错。
  - 响应式：7 视口（1440 / 1280 / 1024 / 900 / 768 / 600 / 390）× 10 条路由（三端阅读页、三端详情页、干员列表与详情、`grani` 占位）均无横向溢出。
  - `file://` 直开专项 `flow5-file.js` **8 项全部通过、0 页面报错**：`#/story/main/ep01` 动态插入的本地分块脚本正常载入（17 章 / 1,346 条 / 主题 `#f2e33b` + hazard）、`#/detail/main/ep08` 未预载分块时入口卡按元数据显示「25 章 / 5,979 条」且点击后渲染 25 章、`#/story/story/act55side` 14 章 / 8,604 条 / `TL-ST-1`、`grani` 占位、`#/operators` 441 张照片卡同时出现 e1/e2 且 0 破图、旧活动链接 `#/story/p3r` 10 章 / 1,978 条且不请求分块。
- 回归：`flow4.js` **58 项**（仅版本号与文案适配）、`flow3.js` **137 项**（仅版本号与「入口卡先于 lore」断言适配）、`flow2r.js` **86 项** 全部通过、0 页面报错；现有页面结构、样式与交互无回归。
- 截图目检（`v5-*.png`）：主线 EP01 阅读页 hero 警示斜纹背景与目录 / 分章排版、主线详情入口卡与立绘背景、支线《时间啊，向前！》阅读页 rings 主题、P3R 活动阅读页 split 主题、`grani` 占位页、加载占位、加载失败占位、干员列表头像卡片（桌面与 390px 移动端）、干员详情立绘、头像被拦截后的字形降级页均正常，文字对比度与层级清晰。

## 十三、验证记录（v0.5 · 2026-12-15）

> 以下为 v0.5 交付时的数据状态（当时精英一立绘为 420px、`lemuen` 缺 `a1` 回退 `a2`）；v0.5.1 已补齐蕾缪安独立精英一立绘并把全部精英一立绘升级为 960px 高清，最新状态与验证见第十四节。

- 抓取：`node tools/fetch-portraits.mjs --force` 每批 12 位干员，先查 3 个图标 / 精英二立绘文件名（`iiurlwidth=960`，36 标题），再查 12 个精英一 / 默认立绘文件名（`iiurlwidth=420`，12 标题），`fetched=441 failBatches=0`；`portraits: operators=441 cached=0 toFetch=441 ... | e1+e2=407 single=34 | art1=440 art2=407 singleArt=35 | missing=0`。未找到精英一立绘的仅 `lemuen`（改用 `a2`），34 位单立绘干员只有 `a1`。
- 构建：`node tools/build-data.mjs --only=operators` 输出 `portraits: mapped=441/441 dualAvatar=407 art1=440 art2=407 singleArt=35`、`wrote portraits.js (161 KB, 441 keys)`；三端完整故事、`fs/` 66 个分块与 `fullstories.js` 未改动。
- 数据自检（`flow6.js` 启动时执行）：`portraits.js` 441 键、`a1` 440 / `a2` 407 / 双立绘 406 / 单立绘 35、441 位干员全部有全身立绘、0 非法 URL、0 缺失宽高、无遗留旧字段 `p`。
- `node --check` 覆盖 `data.js` / `core.js` / `views.js` / `views-detail.js` / `app.js` 与工具脚本，语法通过。
- Headless Edge（`playwright-core`）v0.5 专项测试 `flow6.js` **39 项全部通过、0 页面 / 控制台报错**：
  - 固定展示：`artPick(id,"e1")` 连续 60 次恒为精英一立绘（`a1`，含原始宽高与「精英一」标签），`artPick(id,"e2")` 恒为精英二立绘（`a2`）；`avatarPick` 连续 60 次恒为精英一头像；单立绘干员 `kormr` 两个 tier 均返回 `a1`；无 `a1` 的 `lemuen` 两个 tier 均回退 `a2`；未知 id 全部返回 `null` / 空串；列表重渲染 60 张卡片的 `tier + src` 与上次完全一致（不再随机）。
  - 档案列表 7:3：`#/operators` 441 张卡片全部为 `.op-visual--art`（441 张精英一立绘、1 张回退：`蕾缪安` 为精英二立绘）；1440 / 1024 / 768 / 390 四个视口下 441 张卡片的「图像区高度 / 卡片总高度」均为 **0.700**（`grid-template-rows: 7fr 3fr`，桌面卡片高 640px），文字区 `scrollHeight ≤ clientHeight`（0 裁切）；立绘 `object-fit: contain`、`object-position: 50% 100%`（底部对齐、完整展示不裁切）、`width/height` 取原始立绘缩略尺寸（如 `420×426`）、`loading="lazy"` `decoding="async"` `referrerpolicy="no-referrer"` `alt=""`，标题为「名字 · 精英一立绘」；首屏首卡图片成功加载，0 横向溢出；点击卡片进入 `#/detail/operator/morphs`。
  - 干员详情满幅立绘：`morphs` 页固定展示 `960px-Morpheus_Elite_2.png`（960×769，`data-avatar-tier="e2"`，`title="莫菲丝 · 精英二立绘"`），`object-fit: contain`、无圆角 / 无旧左侧框，元素渲染比例 1.248 与原始比例 1.248 一致；立绘显示为 **680×545**（旧框为 370px 宽），hero 高 639px，`.op-stage` 绝对铺满 hero（`pointer-events:none`），`.op-stage-shade` 与文字层 z-index 3、`.detail-intro` 相对定位置顶；标题文字亮度 0.86、与 hero 底色对比度 **16.9:1**；背景含主题渐变（`::before`）、斜纹 / 光晕 / 网格、英文轮廓字（`Morpheus`，CSS 大写）与汉字字形水印；`amiya`：列表 `420px-Amiya.png` ↔ 详情 `960px-Amiya_Elite_2.png`（960×1034，渲染 609×656，比例一致）；`kormr` 列表与详情同为 `420px-Koromaru.png`（420×546）；`lemuen` 列表与详情同为 `960px-Lemuen_Elite_2.png`；登场人物 / 关系 / 同职业小头像 5 张全部固定为精英一头像（`_icon.png`）。
  - 响应式：7 视口（1440 / 1280 / 1024 / 900 / 768 / 600 / 390）× 5 条路由（列表、`morphs`、`kormr`、`lemuen`、`amiya` 详情）全部 0 横向溢出；列表列数 4 / 3 / 2 / 1 随断点切换且卡片比例保持 0.70、文字区无裁切（390px 卡片宽 354px、比例 0.70）；详情在 ≤860px 立绘舞台改为流内区块（`position: relative`，高 `min(60vh, 460px)`，390px 为 400px），单列网格，立绘居中且不超出视口，面包屑 → 立绘 → 文字纵向排列；>860px 舞台绝对定位铺满 hero。
  - 失败兜底：拦截 `https://arknights.wiki.gg/**` 后，列表已请求图片全部标记 `is-broken`、父容器 `avatar-broken`、`display:none`，首卡恢复字形（`.op-glyph` opacity 0.9）且遮罩 `display:none`；详情页图片全部 `is-broken`、`.op-stage-art.avatar-broken`、图片隐藏，`.op-stage-glyph` 提升至 opacity 0.3，0 JS 页面错误。
  - `file://` 直开：`#/operators` 441 张卡片 7:3（0.70）、固定 `e1`、`contain`、0 溢出；`#/detail/operator/morphs` 正常加载精英二立绘（960×769，渲染比例一致、`title="莫菲丝 · 精英二立绘"`），0 页面错误。
- 回归：`flow5.js` **99 项**（适配 v0.5 固定阶段、立绘尺寸与兜底断言）、`flow3.js` **137 项**（版本号）、`flow4.js` **58 项**（版本号）、`flow5-file.js` **8 项**、`flow2r.js` **86 项** 全部通过、0 页面报错；三端完整故事、主题背景、搜索、筛选、收藏、玩法分区与移动导航无回归。
- 截图目检（`v6-*.png`）：档案卡片（莫菲丝 / 初旬 / 罗兰，精英一立绘完整展示 + 7:3 文字区）、干员详情（莫菲丝、阿米娅桌面 / 平板 / 移动端满幅精英二立绘与文字对比）、单立绘（虎狼丸）、移动端卡片与列表、图片被拦截后的字形降级页均正常，人物完整、无拉伸与异常裁切，文字清晰可读。

## 十四、v0.5.1 立绘数据修补与 v0.6 立绘示例（2026-12-16）

### 1. 蕾缪安精英一立绘缺失原因与修复

- **现象**：v0.5 缓存中 `lemuen` 只有 `a2`（`960px-Lemuen_Elite_2.png`），没有 `a1`，列表卡片（固定精英一）只能回退精英二立绘。
- **原因**：wiki 上 `File:Lemuen.png` 自身存有干员精英一立绘（781×1192，935 KB），同时带有一条指向 `File:Lemuen NPC.png` 的重定向；抓取脚本当时带 `redirects=1`，API 跟随重定向返回了 `File:Lemuen NPC.png` 的 imageinfo，`collect()` 再按请求标题 `File:Lemuen.png` 匹配不到，于是该条目 `a1` 为空。
- **排查**：对全部 441 位干员的 4 类文件标题（`File:<EN>.png` / `File:<EN> Elite 2.png` / `File:<EN> icon.png` / `File:<EN> Elite 2 icon.png`，共 1764 个）做重定向探测，仅发现这 1 个重定向；不跟随重定向时 441/441 个 `File:<EN>.png` 全部存在，其余干员没有缺失的精英一立绘；407 个 `File:<EN> Elite 2.png` 对应 407 位有精英二立绘的干员，其余 34 位（早期低星 / 联动 / 机械单位）wiki 上确无精英二立绘。
- **修复**：`tools/fetch-portraits.mjs` 去掉 `redirects=1`（保留 `normalized` 映射处理大小写差异，如 `de Toledo → De Toledo`）；`isComplete` 改为必须命中 `a1`；缓存升级 `version: 3`；`--force` 重抓 441/441（`failBatches=0`），日志 `e1+e2=407 single=34 | art1=441 art2=407 singleArt=34 | missing=0`。
- **高清化**：`THUMB_ART1` 由 420 改为 960。441 张精英一立绘中，222 张原图宽度 ≥960 返回 960px 缩略图；219 张原图宽度 <960 直接返回原图（原图宽度 min 325 / p10 606 / p25 738 / median 970 / max 2173；高度 781–2245）。其中 `amoris`（325×1165）与 `jesica`（409×1250）原图宽度不足 420px，已是 wiki 现有最高清版本。`portraits.js` 重建后 159,689 字节（约 156 KB），441 键，`a1` 441 / `a2` 407 / 双立绘 407 / 单立绘 34。

### 2. v0.6 立绘示例页（`sample-v0.6.html` + `assets/css/sample-v0.6.css`，历史对照；正式站已按 2.65× / 860px 迁移，见第十五节）

- **档案卡片（示例）**：精英一立绘胸口以上取景，取景缩放默认 **2.15×**（滑杆 1.7–3.0 可调）；图像区 : 文字区改回 **1 : 1**（`grid-template-rows: 1fr 1fr`，卡片高 500px，≤540px 为 480px）；立绘以画布顶部为基准放大、横向居中、`object-fit: contain` 等比不拉伸；切回「当前版」时仍为正式站的 7:3 / 640px。蕾缪安使用补齐后的精英一立绘（`Lemuen.png` 781×1192），坐姿构图在 2.15× 下头部、光环与上身取景正常，不再需要额外的纵向焦点偏移。
- **详情头图（示例）**：hero 最小高度 740 → **860px**，立绘容器 `min(76%, 1120px)`（≤1024 为 `min(72%, 880px)`），图片填满容器并 `object-fit: contain; object-position: center bottom`，底部向下溢出 10% 后渐隐；1440 宽屏实测可见立绘：阿米娅 **878×946**、莫菲丝 **1094×877**、德克萨斯 **754×946**，较正式站（609×656 / 680×545 / 498×624）放大约 **44%–61%**；主题色薄雾、细斜纹、三层暗角覆盖人物，右侧遮罩在文字区起始处（约视口 48%）压暗至约 0.74，文字保持清晰。
- **响应式**：1440 / 1366 / 1024 / 768 / 390 五个宽度均 0 横向溢出；卡片比例 0.50、文字区 0 截断；≤1024 立绘容器 `min(72%, 880px)`；≤860 改纵向流式（舞台 `min(70vh, 540px)`，立绘 `min(100%, 460px)` 居中）；≤540 舞台 `min(62vh, 440px)`、立绘 `min(100%, 420px)`。滑杆与「当前版 / 新示例」切换均可用：切回当前版时卡片 0.70 / 640px，详情三例为 609×656 / 680×545 / 498×624。
- **示例页验证**：五个视口截图目检通过，0 页面 / 控制台报错（`sample-v62.js`、`sample-v62-vp.js`、`sample-v62-int.js`）。

### 3. 正式站回归（v0.5.1，2026-12-16）

- `flow6.js` **40 项全部通过**（新增 2 项 v0.5.1 数据校验：222 张 960px 缩略 + 219 张原图、0 张遗留 420px；蕾缪安 `a1 = .../images/Lemuen.png` 781×1192 且非 NPC 文件；列表 441 张卡片全部为 e1、0 张 e2 回退；虎狼丸两处同为 `Koromaru.png` 601×781）。
- 回归：`flow5.js` 99 项、`flow4.js` 58 项、`flow3.js` 137 项、`flow5-file.js` 8 项、`flow2r.js` 86 项 全部通过，0 页面 / 控制台报错；版本断言更新为 `v0.5.1 高清立绘版`。

## 十五、v0.6 正式站迁移验证（2026-12-16）

将定稿方向（档案卡片「胸口以上」特写 + 详情页放大融合）迁移到正式站，并按最终确认的参数调整：

- **档案卡片**：`content.css` 卡片改回图像 : 文字 = **1 : 1**（`grid-template-rows: minmax(0,1fr) minmax(0,1fr)`，桌面高 500px，≤760px 为 480px）；`portraits.css` 立绘放大 **2.65×**（`height: calc(2.65 * 100%)`），`top: 0; left: 50%; transform: translate(-50%, 0)` 横向精确居中，`object-fit: contain; object-position: top center`，`object-fit` 等比不拉伸；因 2.65× 高度下可见段为画布顶部 1/2.65，其取景窗中点恰好落在图像区垂直中点（无上下偏移）；遮罩改为顶部 0.64 / 底部 0.93 的上下渐变 + 左右 0.24 压暗，装饰方框透明度降至 0.16；悬停仅 `scale(1.03)`。
- **详情页 hero**：`detail.css` 最小高度 **860px**、内边距 28/48px、背景径向渐变 `#16211d → #0a0f0d → #070a09`、`detail-op-grid` 43% / 1fr；`portraits.css` `.op-stage-art` 改为宽 **`min(860px, 86%)`** 的目标区，`top:0; bottom:0; left:50%; translateX(-50%)` 水平居中，`display:flex; align-items:center; justify-content:center` 双向居中，内部立绘 `width:100%; height:100%; object-fit:contain; object-position:center`，底部 74%→100% 渐隐；新增 `.op-stage-art::before` 主题光晕、`.op-stage::after` 主题色薄雾（`mix-blend-mode: screen`），`.op-stage-shade` 改为更柔和的右侧 0.5→0.95 压暗 + 上下暗角 + 细斜纹；`detail-lead` / `op-quote` / `fact dt` 轻微提亮；网格 72px、斜纹 ::after 宽 58% 透明度 0.9、英文轮廓字 0.2、汉字水印 0.1。
- **响应式**：移除 ≤1024 的 48% 收束；≤860px hero 纵向流式（舞台 `min(70vh,540px)`、margin 0 0 -30px、立绘 `min(92%,460px)` 居中、单列网格、ghost / glyph 重排、移动端遮罩与底部蒙版）；≤540px 舞台 `min(62vh,440px)`、立绘 `min(92%,420px)`、卡片 480px；≤760px 卡片 480px。
- **版本与文案**：`data.js` 版本 `v0.6 特写立绘版`，`index.html` 页脚 `v0.6 PORTRAIT` 与资料说明同步。
- **几何实测**（Headless Edge，`v06-check.js` / `v06-vp.js`）：1440 / 1280 / 1024 / 900 / 768 / 600 / 390 七视口：441 张卡片图像区 / 卡片总高恒为 **0.500**（桌面 500px，≤760px 480px），卡片立绘 `k = 2.65`，图像水平中心与图像区中心偏差 **0.00px**、顶部偏差 **0.00px**，441 张卡片文字区 0 裁切；详情页目标区宽 **860px**、hero 高 **860px**，目标区中心与 hero 中心偏差 **0.00px**，图片中心与目标区中心水平 / 垂直偏差在动画结束后均为 **0.00px**；7 视口 × 5 路由 0 横向溢出；0 页面 / 控制台报错。
- **测试**：`flow6.js` 升级为 v0.6 专项 **46 项全部通过**（数据高清与蕾缪安、1:1、2.65×、居中、860 目标区、双向居中、融合层、对比度、响应式、断图兜底、`file://`）；回归 `flow5.js` 99 项、`flow4.js` 58 项、`flow3.js` 137 项、`flow5-file.js` 8 项、`flow2r.js` 86 项全部通过。
- **截图目检**：1440 桌面档案卡片（阿米娅 / 蕾缪安 / 莫菲丝）、详情 hero（阿米娅 / 莫菲丝 / 德克萨斯 / 蕾缪安），1024 / 768 / 390 卡片刻特写与详情页均正常，人物居中、文字清晰可读。

## 十六、v0.7 封面焦点校正与详情 6.5 : 3.5 分栏（2026-12-16）

- **档案封面（任务 A）**：
  - 默认 2.65× 顶部取景（等价焦点 FX=0.5、FY=1/(2×2.65)=0.188679）对 372 位干员保持不变，未注入任何变量；
  - 新增 `assets/js/data/bust-focus.js`（`window.ARK_BUST_FOCUS`，69 项 `id: [K, FX, FY]`），由头像模板匹配 + 肤色面部定位给出初值，再逐张渲染拼图目检微调；
  - `portraits.css` `.op-photo` 改为焦点对齐模型：`left/top: 50%; height: calc(var(--bust-k, 2.65) * 100%); transform: translate(calc(var(--bust-fx, 0.5) * -100%), calc(var(--bust-fy, 0.188679) * -100%))`，并以焦点为 `transform-origin`，hover `scale(1.03)` 时焦点不漂移；默认参数代入后图片 top=0、水平居中，与旧取景逐像素等价；
  - 覆盖典型：予愿安洁莉娜 `aglna2 [2.65, 0.581, 0.29]`、凯尔希·思衡托 `kalts2 [4, 0.542, 0.401]`、幽灵鲨 `ghost`、极境 `elysm`、刻刀 `cutter`、维什戴尔 `wisdel`、灰毫 `ashlok` 等共 69 位（K=4 的全身远景 / 头部过小立绘 6 位：`kalts2 / tanya / ashlok / rosmon / yuki / stward`；K=3.2–3.4 的 3 位：`wisdel / crow / huang`；其余 60 位保持 2.65 仅平移焦点）；`archet`、`glider`、`elysm`、`pasngr`、`tomimi`、`skgoat` 等在二轮目检中按面部实际位置修正 FX；
  - `views.js` 仅在 `ARK_BUST_FOCUS` 命中时向 `.op-visual` 追加 `--bust-k/fx/fy`，其余 HTML 与样式不变。
- **详情顶部（任务 B）**：
  - 模板 `views-detail.js` 将元信息与文字介绍包入 `.detail-op-side`；`detail.css` `.detail-op-grid` 改为 `minmax(0, 6.5fr) minmax(0, 3.5fr)`（无 gap，列宽严格 65% / 35%），左栏留给立绘、右栏 `.detail-op-side{grid-column:2; padding-left: clamp(16px,2vw,32px)}` 纵向居中；
  - `portraits.css` `.op-stage-art` 桌面宽度 = `(min(100%, 1240px) − 2×28px) × 0.65`，left = 容器内容区左缘，框中心与 65% 栏中线重合，无需 translate 偏移；
  - 文字防溢出：`.detail-op-side` 及其标题 / 英文名 / 简介 / 引文 / 事实值 `overflow-wrap: anywhere`、`min-width: 0`；标题 `clamp(32px, 3.4vw, 54px)`，事实值 `clamp(12px, 1vw, 14px)`；hero 仅设 `min-height: 860px`，内容增高时 hero 随动，不裁切；
  - 遮罩右侧压暗起点由 22% 后移至 46% 起步、64% 深度压暗，使立绘主体（≤65%）不受遮挡、右栏文字保持高对比（实测对比度 ≥ 16）；
  - 响应式 ≤860 仍为「面包屑 → 立绘舞台 → 文字」纵向流式，`.detail-op-side` 回到单列并取消左内边距，新增标题 / 简介断点字号；≤540 继承原有舞台 `min(62vh,440px)`、立绘 `min(92%,420px)`。
- **实测**（Headless Edge，1440 / 1280 / 1024 / 900 桌面 + 860 / 768 / 390 移动，10 位长名 / 长英文 / 长简介 / 长引文干员）：
  - 封面 441/441 张：命中 69 位焦点参数、372 位默认；焦点点与容器中心偏差 max 0.00px；默认干员 top 偏差 0.00px、水平中心偏差 0.00px；
  - 详情 1440：grid 1184px → 左栏 770px（立绘框 770×859）/ 右栏 414px；1440 / 1280 / 1024 / 900 全部 0 子元素越界、0 横向滚动、hero 保持 860px；
  - 响应式 860 / 768 / 390：立绘宽 460 / 460 / 359px 居中，无横向溢出。
- **测试**：`flow6.js` 按 v0.7 规格更新断言后 **46 项全部通过**；回归 `flow5.js` 99 项、`flow4.js` 58 项、`flow3.js` 137 项、`flow5-file.js` 8 项、`flow2r.js` 86 项全部通过。
- **版本与文案**：`data.js` 版本 `v0.7 分栏详情版`，`index.html` 页脚 `v0.7 PORTRAIT` 与资料说明同步；`README.md` 顶部简介与目录树同步。
- **目检**：69 位修正封面 6 张拼图逐张检查；真实站点卡片合成图（aglna2 / kalts2 / ghost / elysm / skgoat / tomimi / glider / archet / morphs / amiya）通过；1440 / 1024 / 900 详情与 768 / 390 移动端截图检查通过。注：部分测试运行时对 arknights.wiki.gg 的图片请求超时，像素级断言以本地立绘缓存替换截图核对，布局几何不依赖远端图片。

## 十七、剧情篇章专属立绘背景（2026-12-16）

- **映射表**：新增 `assets/js/data/chapter-art.js`（`window.ARK_CHAPTER_ART`），按 `main / story / event` 三个模块分组、以数据条目 id 为键：`main` 对应 `ARK_MAIN[].id`（如 `ep01`），`story` 对应 `ARK_STORIES[].id`（如 `act42side`），`event` 对应 `ARK_EVENTS[].id`（如 `act1dp`）。字段：`src`（本地立绘路径）、`focus`（裁切焦点 `[x%, y%]` → CSS `object-position`）、`zoom`（可选取景放大倍数，默认 1）、`tone`（可选主色调，作加载成功后的底衬混色）。`core.js` 新增 `TFG.chapterArt(kind, id)`，未收录或 `src` 为空时返回 `null`，卡片维持原主题渐变 + 大字代号占位。
- **已接入素材**：「众生行记」（支线 `act42side`，2025 拉特兰 SideStory）——从提供的 1679×961 主视觉截图中裁取左侧人物区 `(0, 70)–(1054, 800)` → `assets/img/chapter-art/story-act42side.jpg`（1054×730，约 194 KB），避开顶部「本章回想」、右侧标题 / 简介 / 按钮面板与左下角 logo；`focus: [50, 10]` 使 3 列 / 2 列卡片带的裁切窗口自人物头顶上方起、保留面部与上半身。主线与活动映射组已预留并完成组件级注入验证，待后续补图时只需在映射表加行。
- **渲染与加载状态**：
  - `views.js` 的 `chapterCard / storyCard / eventCard` 命中映射时在卡片内插入装饰图层 `.chapter-art > img.chapter-art-img`（`alt=""`、`loading="lazy"`、`decoding="async"`），宿主（三类卡片本身，即 `.chapter-card / .story-card / .event-card`）追加 `has-chapter-art` 与内联变量 `--art-x / --art-y / --art-zoom / --art-tone`；立绘统一铺满整张卡片（`inset: 0`），未命中的卡片 DOM 与样式保持原样；
  - `app.js` 在捕获阶段监听图片 `load / error`，并在每次渲染后调用 `syncChapterArts()` 兜底校准：加载成功 → 宿主加 `is-art-ready`（立绘 0.5s 淡入、切换浅色文字与蒙版）；加载失败 → 宿主加 `is-art-error`，`.chapter-art` 隐藏，完整退回 `content.css` 原主题渐变 + 斜纹 + 大字代号占位，不出现破图、不改变高度；加载前也保持原占位样式，避免文字颜色先行闪变。
- **裁切 / 可读性 / 遮罩**：
  - 共享契约：`.chapter-art` 绝对定位铺满宿主卡片、`overflow:hidden`，图片 `object-fit: cover`、`object-position: var(--art-x, 50%) var(--art-y, 30%)`、`transform: scale(var(--art-zoom, 1))` 以焦点为原点；遮罩由 `.chapter-art::after` 绘制；三类卡片的宿主类名统一为 `has-chapter-art`（不加载时不产生任何视觉影响，加载失败时 `is-art-error` 隐藏图层并完整退回原主题渐变占位）；
  - 支线（整卡立绘横幅，初版卡片尺寸 384×304、顶部标识带 104px；v0.10 起，见第十八节）：立绘铺满整张卡片，底部重压暗托住下方文字区，顶部与左侧轻压暗保证年份 / 地区 / 代号可读；`story-year` 为深色玻璃胶囊，`story-region` 与超大 `story-code` 改白色加投影，文字区（kicker / 标题 / 摘要 / 主要人物 / 标签 / 难度）整体切浅色，标题带背景透明、隐藏占位斜纹；
  - 活动（整卡立绘横幅，初版卡片尺寸 384×331、顶部标识带 128px；v0.10 起，见第十八节）：同上，另将 `event-badge`、`event-code` 改为深色玻璃底，`event-partner`、超大 `event-year` 改白色加投影，隐藏原旋转方框装饰，文字区（kicker / 标题 / 摘要 / 主要人物 / 底部信息栏）切浅色；
  - 主线章节卡片（整卡背景）：左侧 0.95 → 右侧 0.24 的横向蒙版 + 上下暗角，主线文字（标题 / 摘要 / 英文名 / 人物行 / 标签）整体切为浅色，EP 竖栏与强调条保持在上层（`z-index`）；默认 `object-position` 取 72% / 26% 把人物留在右侧；
  - 悬停：支线 / 活动 / 主线立绘分别以 `scale(zoom × 1.035 / 1.03)` 轻微推近，卡片原有抬升与边框高亮保持不变。
- **响应式**：≤1024（列表转 2 列）立绘焦点上移 4%；≤640 支线 / 活动改为单列布局（标识带 96 / 128px，整卡立绘同样铺满）并换用更轻的底部压暗 + 左侧压暗蒙版；≤540 主线章节卡片转为纵向布局时，蒙版改为纵向全面压暗（0.88 / 0.72 / 0.86）并调整 EP 分隔线颜色；`prefers-reduced-motion` 下关闭淡入与悬停推近。全程不改动剧情文本、卡片尺寸与栅格列宽。
- **验证**（Headless Edge，`art-test.js` 14 项全部通过）：支线 `act42side` 在 1440 / 1024 / 768 / 640 / 390 / 320 六视口下立绘 `object-fit: cover`、焦点正确（≤1024 为 `50% 6%`）、横幅高度 104 / 96px、同行卡片等高、0 横向溢出、文本仍为「2025 MT 拉特兰」；人为延迟加载时先显示原渐变深色文字、加载完成后切换浅色文字且高度 304px 不变；图片 404 时 `.is-art-error` 隐藏图层、恢复原渐变与 `#231b08` 文字色、无破图；向 `main.ep01` / `event.act1dp` 临时注入同图后，章节卡片标题 / 活动徽标与年份切为白色、同行高度 173 / 331px 与未配图卡片一致；坏图注入同样正确兜底；映射表结构为 `main / story / event` 且未收录 id 返回 `null`。另截图目检 1440 支线卡片 / 上下文、1024 两列卡片、390 移动端支线 / 活动 / 主线（注入）与 404 兜底；全部路由冒烟（首页 / 干员 / 主线 / 支线 / 活动 / 玩法 / 收藏 / 三类详情）0 报错、0 横向溢出。

## 十八、支线 / 活动卡片改为整卡立绘横幅（v0.10，2026-12-16）

- 需求：在初版实现基础上，仅调整「支线剧情」「活动档案」的展示样式——改为与「主线剧情」一致的横幅图文卡，只增加图片区域在卡片中的占比、文字区域相应适配；保持原有版面大小、卡片比例、整体布局和其他模块不变。
- 过程说明：v0.9（6 : 4 分栏、卡高 520px）与 v0.9.1（2 : 1 分栏、卡高 640px）两版纵向分栏实验均不理想，已在本版完整回退，卡片尺寸与结构恢复初版。
- 改动：
  - `assets/css/content.css`：`.story-card` / `.event-card` 恢复初版 `flex` 纵向布局与自然高度（支线 384×304、活动 384×331）；`.story-visual` 恢复 `height: 104px`、`.event-visual` 恢复 `height: 128px`；移除 `min-height: 0` 与固定卡高；栅格列数、间距、文字内容、文字区样式均未改。
  - `assets/css/responsive.css`：恢复初版 ≤640 单列布局（去掉 v0.9.1 的限宽居中）与 `.story-visual { height: 96px }`。
  - `assets/js/views.js`：`storyCard / eventCard` 将立绘图层 `artLayer()` 从顶部标识带移到卡片宿主内部（`.story-card` / `.event-card` 直接子元素），宿主类名改为 `story-card--art has-chapter-art` / `event-card--art has-chapter-art` 并携带 `--art-x/y/zoom/tone`；卡片 DOM 结构、文案、交互不变。
  - `assets/css/chapter-art.css`：支线 / 活动改为与主线一致的整卡立绘横幅——`.chapter-art` 铺满卡片（`inset: 0`），原顶部标识带与下方文字区 `position: relative; z-index: 1` 叠在立绘上；加载成功后标识带背景透明、隐藏斜纹与旋转方框，文字区整体切浅色加投影，蒙版为「底部重压暗（0.42 → 0.08 → 0.62 → 0.94）+ 左侧轻压暗（0.5 → 0）」，年份 / 地区 / 徽标 / 代号改为玻璃底或白字投影；失败时保持初版主题渐变 + 大字代号占位。
- **验证**（Headless Edge，`file://` 直开 + 临时注入）：
  - 1440 / 1024 / 768 / 640 / 390 五视口：支线卡片 384×304（≤640 单列 604×296、390 为 354×296）、活动卡片 384×331（≤640 604×304、390 为 354×304），顶部标识带 104 / 96 / 128px 与初版一致，0 横向溢出、0 脚本报错；
  - 众生行记（`story.act42side`）立绘整卡覆盖 382×302（与卡片净尺寸一致）、`is-art-ready` 下标识带背景透明、标题白色、蒙版生效；1440 桌面、640 单列、390 移动端截图目检通过；
  - 劫持立绘请求为 404：卡片进入 `is-art-error`，图层隐藏、卡高仍 384×304、恢复原渐变与深色文字；向 `event.act1dp` 注入同图后 384×331 整卡横幅下徽标玻璃底、标题白色、标识带透明，截图正常；
  - 全路由（首页 / 干员 / 主线 / 支线 / 活动 / 玩法 / 收藏 / 三类详情）冒烟 0 报错、0 横向溢出；主线、干员、首页等其他模块未改动。

## 十九、全量篇章立绘补全（v0.11，2026-12-16）

- 需求：以《众生行记》为基准，检查并补全除其外的全部剧情与活动条目，为每个条目添加与其主题匹配的专属背景立绘；剧情文本、活动结构、配置规则与卡片样式不变，统一立绘的引用方式、命名规范与展示层级，避免缺失、重复或错误引用。
- 后续（v0.12）：按同一规范补齐主线 17 章立绘（`main-ep01.jpg` … `main-ep17.jpg`，来自官方主线剧情主视觉 kv），映射现为 107 条 / 107 张 / 9.7 MB，详情页与完整故事页顶部立绘见第二十节。
- 变更范围（未改动 `content.css` / `responsive.css` / `chapter-art.css` / `views.js` / `app.js` / 任何剧情与活动数据）：
  - `assets/img/chapter-art/`：v0.11 新增 89 张、保留原有 1 张；v0.12 再新增主线 17 张，共 107 张 1054×730 JPEG（progressive，q82），合计 9.7 MB；
  - `assets/js/data/chapter-art.js`：重写为全量映射，v0.11 时 `story` 50 项、`event` 40 项、`main` 预留；v0.12 补齐 `main` 17 项；表头注释补充字段说明、命名规范与校验命令；
  - `tools/check-chapter-art.mjs`（新增）：`vm` 加载 `chapter-art.js / main.js / stories.js / events.js`，校验分组键、条目覆盖（缺失即 ERROR）、非法 key、`src` 是否符合 `assets/img/chapter-art/<kind>-<id>.jpg`、`src` 唯一（重复引用即 ERROR）、`focus/zoom/tone` 合法性、文件存在非空、图片目录无孤儿文件；三组均为必填（缺失即 ERROR）；
  - `README.md` 顶部简介、目录树与本节同步。
- 命名与引用规范：`assets/img/chapter-art/<kind>-<id>.jpg`（`kind ∈ main | story | event`，`id` 为 `ARK_MAIN / ARK_STORIES / ARK_EVENTS` 的条目 id）；映射键形如 `story.act42side` / `event.act1dp`，值统一为 `{ src: "assets/img/chapter-art/<kind>-<id>.jpg", focus: [50, 10], zoom: 1, tone: "#rrggbb" }`。同一 `src` 只允许被一个条目引用，文件与映射一一对应，无孤儿文件。展示层级沿用 v0.10 契约：`views.js` 由 `TFG.chapterArt(kind, id)` 取映射，`.chapter-art > img.chapter-art-img` 作为卡片直接子元素铺满整卡，宿主加 `has-chapter-art` 与 `--art-x/y/zoom/tone`，`app.js` 捕获 `load / error` 切换 `is-art-ready` / `is-art-error`。
- 素材来源与处理：
  - **支线 49 篇 + 活动 20 项（共 69 张）**：官方剧情回顾主视觉（mixstory kv，`torappu.prts.wiki/assets/mixstory/kv/kv_<stem>.png`，632×456 RGBA，中心装饰区约 488×314、四角透明）；处理为用不透明像素平均色 ×0.20 作底衬合成 → 按 1.444 比例中心裁切 → LANCZOS 放大到 1054×730 → JPEG q82；
  - **活动 20 项（联动 / 特别行动 / 故事集横幅）**：`arknights.wiki.gg` 的 `CN <EN> banner.png`（1560×500，17 项）或 `Artwork`（`ave-mujica` 用 Somniloquium Serenum CN Artwork、`luoxiaohei` 用 BW Key Visual 手选框 (190,129,1240,856)）；横幅按构图取 722×500 窗口后放大到 1054×730；`act2switch`（登览锦绣）无横幅，改用国家地理联动时装宣传图；`act1arkhub`（奇象巡展）用 `Interactive Exhibition` 页 `CN Interactive Exhibition banner.png`；
  - **《众生行记》`story.act42side`**：保留原 `story-act42side.jpg`（1054×730，用户提供截图裁切），仅按同一规范补齐字段；
  - 主色调 `tone`：取各图高饱和高亮像素均值、最大通道归一到 0.72 得到，作 `is-art-ready` 底衬混色。
- 清单（`条目 id → assets/img/chapter-art/<kind>-<id>.jpg`，v0.11 为 90 条 + v0.12 主线 17 条共 107 条）：
  - 主线 17：`ep01` `ep02` `ep03` `ep04` `ep05` `ep06` `ep07` `ep08` `ep09` `ep10` `ep11` `ep12` `ep13` `ep14` `ep15` `ep16` `ep17` → 均对应 `assets/img/chapter-art/main-<id>.jpg`；
  - 支线 50：`act56side` `act55side` `act52side` `act53side` `act51side` `ci-sui-xing` `yasainus-revenge` `unpromised-land` `act46side` `act44side` `act43side` `act42side`（原图） `act41side` `xiang-jian-huan` `act39side` `act38side` `act37side` `act35side` `path-of-life` `babel` `here-a-people-sows` `silverheart-train` `zwillingsturme-im-herbst` `act28side` `act27side` `act26side` `lone-trail` `deng-lin-yi` `what-the-firelight-casts` `il-siracusano` `act20side` `act19side` `act18side` `stultifera-navis` `act16side` `invitation-to-wine` `break-the-ice` `near-light` `dossoles-holiday` `under-tides` `act18d0` `who-is-real` `mansfield-break` `maria-nearl` `act12d0` `twilight-of-wolumonde` `darknights-memoir` `code-of-brawl` `heart-of-surging-flame` `grani` → 均对应 `assets/img/chapter-art/story-<id>.jpg`；
  - 活动 40：`act1dp` `p3r` `act1arkhub` `act21mini` `act9switch` `act1football` `mh-second` `crossroads` `rilakkuma` `act5switch` `secondary-plan` `ave-mujica` `act19mini` `act18mini` `dungeon-meshi` `act17mini` `act3switch` `r6s-lucent` `act16mini` `act42d0` `act2switch` `act15mini` `act1switch` `mh-flame` `spring-equinox` `luoxiaohei` `sunset-path` `act11mini` `sparks-in-the-clouds` `act9mini` `act8mini` `act1lock` `lamplight-overture` `r6s-originium` `act15d5` `following-the-wind` `act10d5` `midday-chat` `act6d5` `battlefield-secrets` → 均对应 `assets/img/chapter-art/event-<id>.jpg`；
  - 逐条 `focus / zoom / tone` 以 `assets/js/data/chapter-art.js` 为准（本轮统一 `focus: [50, 10]`、`zoom: 1`，`tone` 为各图提取的主色）。
- **验证**：
  - `node tools/check-chapter-art.mjs`（v0.11 时）：`映射覆盖：main: 0/17 · story: 50/50 · event: 40/40`、`PASS 映射 90 条`；v0.12 补齐主线后：`映射覆盖：main: 17/17 · story: 50/50 · event: 40/40`、`PASS 映射 107 条，图片引用唯一、文件齐全、命名规范、无孤儿文件`；
  - Headless Edge（`file://` 直开，1440 与 390 视口，滚全页触发懒加载）：支线页 `arts == cards == 50`、`is-art-ready == 50`、`is-art-error == 0`；活动页 `40 / 40 / 0`；所有 `<img>` 解码尺寸均为 1054×730；0 横向溢出、0 脚本报错；
  - 截图目检：支线首屏、活动首屏与「众生行记」周边卡片——新配图与原有《众生行记》整卡立绘、底部压暗蒙版、白色标题、玻璃年份 / 徽标风格一致，文字可读；未改动剧情文本、卡片尺寸（支线 384×304、活动 384×331）与栅格布局。

## 二十、详情页 / 完整故事页顶部立绘（v0.12，2026-12-16）

- 需求：在所有剧情详情页（主线 / 支线 / 活动）顶部增加与各自主题对应的立绘，并同步应用到完整故事页；立绘作为顶部背景，标题及其他文字浮在立绘上方，保持原有页面结构、文案和交互不变；调整层级、遮罩与对比度确保文字清晰可读，桌面端与移动端均呈现良好。
- 改动范围：
  - `assets/img/chapter-art/main-ep01.jpg` … `main-ep17.jpg`（新增 17 张）：按 v0.11 同一规范从官方主线剧情主视觉 kv 处理为 1054×730 JPEG（progressive，q82）；
  - `assets/js/data/chapter-art.js`：补齐 `main` 分组 17 项（`src: assets/img/chapter-art/main-<id>.jpg`、`focus: [50, 10]`、`zoom: 1`、各图提取的 `tone`），表头更新为「主线 17 / 支线 50 / 活动 40 全部条目」；
  - `assets/js/views-detail.js`：`textHero()` 命中 `TFG.chapterArt(kind, id)` 时在 hero 内最前插入立绘图层 `<span class="chapter-art hero-chapter-art"><img class="chapter-art-img" …></span>`，宿主追加 `detail-hero--artwork has-chapter-art`、`data-chapter-art="<kind>:<id>"` 与 `--art-x/y/zoom/tone`（复用卡片同一套映射与 `app.js` 的 `load / error → is-art-ready / is-art-error` 状态同步）；同时把 eyebrow 的内联主题色改为由 CSS 控制（`.detail-hero--text .eyebrow`），DOM 文案、按钮、面包屑、交互与数据完全不变；主线 / 支线 / 活动详情页与三端「完整故事」阅读页共用 `textHero()`，因此一次接入全部生效，玩法详情页不传 `art`、保持原样；
  - `assets/css/chapter-art.css`：新增「剧情详情页 / 完整故事页顶部立绘」一节——立绘 `z-index: 0` 铺满 hero，`hero-art` 装饰 `z-index: 1`，渐晕 `::before` 与水印 `z-index: 2`，容器 / 文案 `z-index: 3`；`is-art-ready` 时立绘 0.7s 淡入、底衬混入 `--art-tone`、立绘层内 `::after` 绘制「左侧重压暗（0.95 → 0.92 → 0.74 → 0.34 → 0.1）+ 上下暗角」蒙版，隐藏原斜纹覆盖、压低装饰与描边水印、隐藏原主题渐变 `::before` 改为明暗渐晕；标题 / 英文名 / 副标题 / 简介 / 事实表 / 面包屑 / 返回链接 / 浅色描边徽标与次要按钮全部切浅色加投影，描边徽标与次要按钮改深色玻璃底；失败状态不套用任何就绪样式，完整退回原主题渐变 + 装饰背景；
  - `tools/check-chapter-art.mjs`：`main` 改为必填分组，去掉预留分组 WARN；
  - `README.md` 顶部简介、目录树、第十九节统计与本节同步。
- 响应式：≤900px 立绘蒙版转为纵向为主（上下重压暗 + 左侧轻压暗）；≤640px 立绘焦点上移至 `var(--art-x) 14%`、纵向蒙版加强（0.78 → 0.56 → 0.72 → 0.94）并降低水印存在感；`prefers-reduced-motion` 下取消立绘淡入过渡。
- **验证**（Headless Edge，`file://` 直开）：
  - `node tools/check-chapter-art.mjs`：`映射覆盖：main: 17/17 · story: 50/50 · event: 40/40`、`PASS 映射 107 条，图片引用唯一、文件齐全、命名规范、无孤儿文件`；
  - 1440 / 390 两视口遍历全部 107 条 × 2 类页面（详情 + 完整故事，共 214 页 × 2 = 428 次路由）：`is-art-ready` 全部命中、`is-art-error` 为 0、图片解码均为 1054×730、0 横向溢出、0 脚本报错；1024 / 768 / 390 下主线 / 支线 / 活动详情首屏 hero 高度 579–740px，无溢出；
  - 失败兜底：拦截 `story-act42side.jpg` 返回失败 → hero 进入 `is-art-error`，立绘层 `display: none`，标题 / 简介恢复原主题字色（`#ecece2` / `#c6ccc2`，无投影），原装饰层与斜纹恢复，卡高不变、无破图；
  - 目检桌面 / 平板 / 移动端主线、支线、活动详情与完整故事首屏截图：立绘整幅铺底、左侧文字区压暗充分，标题、副标题、简介、事实表与按钮清晰可读，人物与主视觉保留在右侧可见区域；
  - 全路由冒烟（首页 / 干员 / 主线 / 支线 / 活动 / 玩法 / 收藏 / 干员详情 / 玩法详情 / 完整故事）0 报错、0 横向溢出；玩法详情等未配立绘的 `textHero` 页面保持原样式。

## 二十一、主线卡片含人物立绘上半身取景（v0.13，2026-12-16）

- 需求：在现有剧情卡片实现中补充立绘展示规则——支线 / 活动保持现状；仅处理主线剧情卡片：主线卡片若使用包含人物的立绘，应展示人物上半身，确保人物主体清晰、构图统一；无人物立绘的卡片保持不变。
- 人物判定（17 章）：含人物立绘 13 章 `ep01 ep02 ep03 ep05 ep06 ep07 ep08 ep09 ep11 ep12 ep13 ep14 ep15`；无人物立绘 4 章 `ep04`（手套与武器特写）、`ep10`（日蚀 / 抽象主视觉）、`ep16`（掌印光谱）、`ep17`（抽象绿色光谱）不配置 `card`，DOM 类名、内联变量与外观均与改动前完全一致。`ep01 / ep05 / ep12` 原图即为人物胸像特写（源图不含头部），按上半身 / 躯干取景；`ep06 / ep07` 为巨像 / 剪影人物，同样按头肩与上半身取景。
- 改动范围：
  - `assets/js/data/chapter-art.js`：`main` 组 13 个人物条目新增可选 `card: { height, right, top }`（统一 `height: 160`，`right` 按人物位置 -0.2 ~ -20.5，`top` 0 ~ 6 微调头顶留白）；`focus / zoom / tone` 与 `src` 不变，详情页 / 完整故事页顶部仍沿用原 `focus / zoom`；表头补充 `card` 字段与无人物清单说明；
  - `assets/js/views.js`：新增 `cardArtStyle(art)`，`chapterCard()` 命中 `art.card` 时追加宿主类 `.chapter-card--figure` 并输出内联变量 `--art-fig-h / --art-fig-r / --art-fig-t`；其余卡片、详情页 `heroArtStyle()` 与页面结构 / 文案 / 交互未改；
  - `assets/css/chapter-art.css`：在文件末新增「主线剧情卡片 · 含人物立绘（chapter-card--figure）」一节——`.chapter-art-img` 改为按 1054:730 原比例的绝对定位图层（高度 `--art-fig-h`% 卡片高度、右缘 `--art-fig-r`% 卡片宽度出血、顶边 `--art-fig-t`%），左缘 `mask-image` 渐隐融入暗底；蒙版为「左侧重压暗（0.95 → 0.9 → 0.58 → 0.1 → 0）+ 上下轻暗角」，右侧人物区基本不压暗；悬停保持与普通卡片一致的 `scale(1.03)`（以图片中心为原点）；`≤540px` 卡片切为纵向布局后恢复整幅 `cover` 并以 `scale(1.16)`、`transform-origin: 50% 20%` 聚焦上半身，同步减轻纵向蒙版；`prefers-reduced-motion` 下取消手机端悬停放大；
  - `tools/check-chapter-art.mjs`：新增第 6 项校验——`card` 必须为对象，`height ∈ (0,400]`、`right ∈ [-100,100]`、`top ∈ [-100,100]`，非主线条目配置 `card` 输出 WARN；
  - `README.md` 顶部简介、目录树与本节同步。
- 取景效果：桌面 / 平板 13 张人物卡片统一为「左侧文字区 + 右侧上半身立绘」横幅——立绘显示高度统一为卡片高度 160%（约 274px @173 高卡片），人物头肩至胸口占满卡高、头顶保留少量留白，左侧以暗色渐变与文字蒙版保证标题 / 摘要 / 主创可读；无人物 4 章仍为原整卡 cover 构图。
- **验证**（Headless Edge，`file://` 直开）：
  - `node tools/check-chapter-art.mjs`：`映射覆盖：main: 17/17 · story: 50/50 · event: 40/40`、`PASS 映射 107 条，图片引用唯一、文件齐全、命名规范、无孤儿文件`；
  - 多视口（1440 / 1280 / 1024 / 900 / 768 / 641 / 640 / 600 / 560 / 541 / 540 / 500 / 390 / 360）扫描主线页：17 张卡片全部 `is-art-ready`、0 `is-art-error`、图片解码均为 1054×730、0 横向溢出、0 脚本报错；13 张 `.chapter-card--figure`、4 张非人物卡片 `ep04 / ep10 / ep16 / ep17` 无 `--art-fig-*` 变量；`>540px` 立绘为 absolute 取景（高度为卡高 160%、宽高比 1.444），`≤540px` 切回 static + `scale(1.16)` 整幅 cover；
  - 失败兜底：拦截 `main-ep03.jpg` → 卡片进入 `is-art-error`，立绘层 `display: none`，标题恢复原主题字色 `rgb(236, 236, 226)`，无破图；
  - 详情页 / 完整故事页回归：`#/detail/main/ep03`、`#/detail/main/ep14`、`#/detail/story/act42side`、`#/detail/event/act1dp` 与三端完整故事页均未出现 `.chapter-card--figure`，`--art-x/y` 仍为 `50% / 10%`、`object-position: 50% 10%`、`transform: scale(1)`，顶部立绘表现不变；
  - 支线 / 活动回归：1440 与 390 下 `#/stories` 50/50、`#/events` 40/40 全部 `is-art-ready`、0 失败、0 横向溢出；
  - 目检 1440 / 1024 / 768 / 640 / 560 / 540 / 390 截图：人物上半身位于卡片右侧、头肩清晰、13 张卡构图统一，左侧文字在暗色蒙版上可读；`ep04 / ep10 / ep16 / ep17` 保持原样；悬停仅轻微放大不跳动。

## 二十二、全局悬浮回到顶部按钮（v0.14，2026-12-16）

- 需求：为所有页面添加全局悬浮的「回到顶部」小按钮，固定在页面右下角，滚动时保持可见，点击后平滑返回页面顶部；样式简洁、不遮挡主要内容，桌面端与移动端均可用，统一应用于现有所有页面并保持与当前界面风格一致。
- 实现范围：
  - `index.html`：在页脚之后、检索浮层之前新增单个全局 `<button class="to-top" id="to-top" data-action="scroll-to-top" aria-label="回到顶部" title="回到顶部">`（内嵌上箭头 SVG，`aria-hidden`），所有 hash 路由页面共用同一实例，不随 `#app` 重绘；
  - `assets/css/base.css`：新增「回到顶部」一节——`.to-top` 固定右下角（`right: max(24px, env(safe-area-inset-right) + 16px)`、`bottom: calc(24px + env(safe-area-inset-bottom))`，`z-index: 60`，低于移动导航遮罩 70 与检索浮层 150），44×44、1px `--line-strong` 描边、4px 小圆角、深色玻璃底 + `backdrop-filter`，默认 `opacity: 0 / visibility: hidden / translateY(10px) / pointer-events: none`；`.is-visible` 时淡入上移到位；悬停转强调色 `--accent`、上浮 2px、左上角出现 9px 强调色角标（呼应品牌斜角），箭头同步上移 2px；`::before` 角标与 `svg` 均有过渡；`body.nav-open` / `body.search-open` 时隐藏；`prefers-reduced-motion: reduce` 取消全部过渡与悬停位移；`≤1340px` 时 `.footer-bottom` 增加 `padding-right: 84px` 为按钮留位，避免遮住右侧版权文字；
  - `assets/css/responsive.css`：`≤640px` 按钮缩为 42×42、`right: max(14px, env(safe-area-inset-right) + 10px)`、`bottom: calc(18px + env(safe-area-inset-bottom))`、图标 17px；`≤560px` 页脚改为纵向左对齐后取消右侧留白；
  - `assets/js/app.js`：新增 `syncBackToTop() / queueBackToTop() / scrollPageToTop()`——监听 `scroll`（passive）与 `resize`，用 `requestAnimationFrame` 合并重算，`scrollY > 360` 时给按钮加 `.is-visible`；委托点击 `data-action="scroll-to-top"` 时（若开启减少动效走 `jumpToTop()` 瞬时回顶，否则 `window.scrollTo({ top: 0, left: 0, behavior: "smooth" })`，并递增 `scrollRestoreSeq` 取消可能待执行的列表滚动恢复）；`handleRoute()` 结尾、完整故事加载失败分支与启动时各同步一次状态；
  - `README.md` 顶部简介、目录树与本节同步。
- 层级与避让：`z-index: 60` 位于正文之上、移动端导航（遮罩 70 / 菜单 75）、页头（80）、检索浮层（150）、跳过链接（200）、toast（250）之下；按钮仅在滚动超过 360px 后出现，顶端首屏不显示、不占位、也不进入 Tab 顺序（隐藏时 `visibility: hidden`）；桌面端距右 / 下 24px、移动端距右 14px / 下 18px 并叠加安全区，宽屏中页脚右侧文字自动留出 84px 空隙。
- **验证**（Headless Edge，`file://` 直开）：
  - 路由覆盖：1440 / 768 / 390 三视口遍历 16 条代表路由（首页、干员、主线、支线、活动、玩法、收藏、干员详情、主线 / 支线 / 活动详情、玩法详情、三端完整故事、404）——顶部时按钮均为 `visibility: hidden / pointer-events: none`，滚动到 900px 后均进入 `.is-visible`（`visibility: visible; opacity: 1; pointer-events: auto`），点击后 120ms 时 `scrollY` 处于 0 与起点之间（平滑滚动生效）、约 1.2s 内回到 0 且按钮自动隐藏，0 横向溢出、0 脚本报错；
  - 层级与浮层：1440 下按 `/` 打开检索浮层、390 下打开移动导航时按钮均变为 `visibility: hidden`，关闭后恢复；顶部时 `focus()` 无法聚焦隐藏按钮；
  - 减少动效：模拟 `prefers-reduced-motion: reduce` 后点击按钮立即回到 `scrollY = 0`，过渡时长为 0；
  - 页脚避让：在 1440 / 1366 / 1340 / 1280 / 1024 / 900 / 768 / 640 / 561 / 560 / 430 / 390 / 360 共 13 个宽度滚到页底，按钮与 `.footer-bottom` 两段版权文字无矩形交叠；
  - 样式与交互：计算样式为 44×44（≤640 为 42×42）、`border-radius: 4px`、`z-index: 60`、深色玻璃底 `rgba(13, 17, 15, 0.84)` + 1px `rgba(236, 238, 226, 0.22)` 描边；悬停后边框 / 图标变为 `rgb(242, 227, 59)`、`translateY(-2px)`、左上角标显形；
  - 目检 1440 / 768 / 390 下首页、干员、主线、支线、活动、详情、完整故事滚动中截图与页底截图：按钮小巧、不遮挡卡片标题 / 正文，视觉与站内深色玻璃 + 强调色风格一致。

## 二十三、可收起回到顶部控件、支线代号弱化与整卡点击（v0.15，2026-12-16）

- 需求：① 为悬浮按钮增加收起 / 折叠功能，确保手机端有足够点击区域、可直接点击操作；② 支线剧情卡片上的 DS、TL 等代号缩小并降低不透明度；③ 干员档案、支线剧情、活动档案、玩法分区卡片由仅上半部分可点改为整卡任意区域均可跳转，同时保持现有样式与其他交互正常。
- ① 可收起的回到顶部控件：
  - `index.html`：`#to-top` 按钮外新增定位容器 `#to-top-dock`，内部拆为「回到顶部」主按钮 `#to-top`（`data-action="scroll-to-top"`）与「收起 / 展开」手柄 `#to-top-toggle`（`data-action="toggle-to-top"`，带 `aria-expanded` / `aria-controls`）；
  - `assets/css/base.css`：固定定位移至 `.to-top-dock`，两个分段共享深色玻璃底、1px 描边与 4px 圆角（主按钮 44×44、收起手柄 32×44，中间 1px 分隔线）；悬停整组上浮 2px、图标 / 描边转强调色，主按钮左上角出现 9px 强调角标；收起态 `.is-collapsed` 隐藏主按钮、手柄扩为 44×44 并将下箭头旋转 180° 为展开箭头；`body.nav-open` / `body.search-open` 时隐藏；`≤1340px` 页脚右侧留白增至 120px 以避让展开态控件；`prefers-reduced-motion` 下取消全部过渡；
  - `assets/css/responsive.css`：`≤640px` 主按钮 46×46、收起手柄 44×46（收起后 46×46），距右 14px / 距下 18px 并叠加 `safe-area-inset` 安全区；`≤560px` 页脚纵向布局取消右侧留白；
  - `assets/js/app.js`：新增 `setToTopCollapsed() / readToTopCollapsed()`，委托 `data-action="toggle-to-top"` 切换收起态并同步 `aria-expanded` / `aria-label` / `title` / `data-collapsed`，状态写入 `localStorage`（`tfg.toTopCollapsed`，读取失败时降级为默认展开）；启动时恢复上次选择；`syncBackToTop()` 改为切换 `#to-top-dock.is-visible`；
  - 交互：默认展开，点击主按钮平滑回顶（减少动效时瞬时）；点击右侧手柄收起为 46 / 44px 手柄，滚动时仍保持可见，直接点击（触屏 `tap` / 键盘 Enter / 鼠标）即可展开；移动端两段均为 ≥44px 的真实 `<button>`，不依赖悬停。
- ② 支线代号弱化：
  - `assets/css/content.css`：`.story-code` 字号 `86px → 46px`、字重 `900 → 800`、`bottom: -14px → -2px`、`right: 12px → 14px`、`opacity: 0.88 → 0.34`，并加 `pointer-events: none`；
  - `assets/css/chapter-art.css`：立绘就绪态 `.story-card.is-art-ready .story-code` 不透明度 `0.84 → 0.30`、投影收敛为 `0 4px 18px rgba(0,0,0,.45)`，保留白色但视觉退到年份 / 地区与标题之后。
- ③ 整卡点击：
  - `assets/js/views.js`：新增 `cardHit(href)`，在 `opCard() / storyCard() / eventCard() / modeCard()` 的 `<article>` 内首部插入透明链接 `<a class="card-hit" href="…" tabindex="-1" aria-hidden="true" data-card-hit="1"></a>`；不改变原有标题链接、立绘链接与 DOM 结构顺序；
  - `assets/css/content.css`：`.card-hit { position: absolute; inset: 0; z-index: 2; border-radius: inherit; }`，覆盖整张卡片并位于立绘层（0）与文字 / 标识区（1）之上、收藏按钮（z-index 5）之下；`.mode-more` 提升为 `position: relative; z-index: 3` 保持独立可点；新增 `.mode-card:hover .mode-title a` 让玩法标题在整卡悬停时同样高亮；
  - 因使用原生 `<a>` 热区，点击卡片任意位置均走正常链接跳转（支持中键 / Ctrl 新标签打开），并自然复用 `app.js` 中「干员列表 → 详情」的离开位置记录与返回滚动恢复逻辑；`tabindex="-1"` + `aria-hidden` 使热区不进入键盘 Tab 顺序、不重复暴露给读屏器。
- **验证**（Headless Edge，`file://` 直开）：
  - 整卡点击：干员 / 支线 / 活动 / 玩法四类卡片分别点击摘要正文、卡片边角、立绘区，全部跳转到对应 `#/detail/<type>/<id>`；收藏按钮点击后停留在原页面并正常切换 `aria-pressed` 与 toast；玩法「进入玩法」链接独立可点；卡片悬停位移（`translateY(-4px)`）与标题强调色保持；干员列表点击卡片正文进入详情后点返回，回到列表且滚动位置恢复（`scrollY = 600`）；
  - 支线代号：计算样式 `font-size: 46px; opacity: 0.3`（立绘就绪态），目检桌面 / 移动端支线卡片 DS / TL 等代号明显缩小变淡、不抢标题；
  - 回到顶部控件：桌面 1440 下展开态 76×44（主按钮 44×44 + 手柄 32×44），收起后 44×44；手机 390 下展开态 90×46（主按钮 46×46、手柄 44×46），收起后 46×46，距右 14 / 距下 18；点击主按钮 120ms 时处于中间滚动位置、约 1.2s 回到 0 并隐藏；点击 / 触屏 `tap` / 键盘 Enter 均可收起与展开，收起态刷新页面后保持，展开后恢复默认；`aria-expanded` / `aria-label` 随状态切换；检索浮层与移动导航打开时隐藏；`prefers-reduced-motion` 下立即回顶、过渡时长 0；
  - 避让：1440 / 1340 / 1280 / 1024 / 768 / 640 / 561 / 560 / 390 / 360 滚到页底，展开态控件与 `.footer-bottom` 两段版权文字均无重叠；
  - 回归：1440 / 768 / 390 三视口遍历 16 条代表路由，0 横向溢出、0 脚本报错；50 张支线卡片立绘 50/50 `is-art-ready`、0 失败；四类列表卡片热区数量与卡片数一致；`node tools/check-chapter-art.mjs` PASS（映射 107 条）。
## 二十四、剧透细节默认折叠与干员卡片纯色配色背景（v0.16，2026-12-16）

- 需求：① 为页面中所有剧透细节内容添加可展开 / 收起的折叠按钮，初始状态折叠隐藏，避免页面加载时直接显示剧透；② 干员档案页干员卡片背景调整为与对应干员配色一致的纯色背景，保持干员辨识度与整体界面风格协调。
- ① 剧透细节折叠（覆盖 107 条主线 / 支线 / 活动详情页）：
  - `assets/js/views-detail.js`：新增 `loreSpoilerPanel()`，将 `loreSection()` 的剧透面板由普通 `.lore-panel` 改为 `.lore-panel--spoilers.lore-panel--wide.lore-panel--fold[data-spoiler-fold="1"]`；标题栏右侧新增 `<button class="spoiler-toggle" data-action="toggle-spoiler" aria-expanded="false" aria-controls="spoiler-body-<kind>-<id>">`（文案「展开剧透细节」+ 下拉箭头），正文包入 `.spoiler-fold-body[hidden]`（服务端渲染即带 `hidden`，浏览器不渲染、无首屏闪现），并显示折叠提示 `.spoiler-fold-hint`（只告知已折叠条数与含关键结局 / 人物真相，不泄露具体内容）；11 条纯玩法归档活动的「补充说明」沿用同一折叠结构，按钮 / 提示改为「展开补充说明 / 收起补充说明」。
  - `assets/js/app.js`：扩展 `toggleSpoiler()` 兼容新折叠面板与旧 `.spoiler` 组件；点击切换 `.spoiler-fold-body.hidden`、`aria-expanded`、面板 `.is-open` 与 `data-label-expanded / data-label-collapsed` 文案（展开时「收起剧透细节」、箭头旋转 180°，收起时恢复「展开剧透细节」）；不做状态持久化，切换条目 / 重新进入 / 刷新都回到初始折叠态。
  - `assets/css/lore.css`：新增折叠面板样式——按钮 40px 高（≤760px 44px 触控高度）、胶囊圆角、红系半透明底与描边、focus-visible 焦点环；`.spoiler-fold-body[hidden]{display:none!important}`；折叠提示为虚线提示卡 + 信息图标，展开后 `.is-open .spoiler-fold-hint` 隐藏；箭头随展开旋转 180°。
- ② 干员卡片纯色配色背景（覆盖干员档案 441 张卡片）：
  - `assets/js/views.js`：`cardBg()` 继续读取 `window.ARK_CARD_BG`，新增 `cardBgStyle(id)` 只取每位干员专属 5 色色板的主强调色 `c[2]` 输出内联变量 `--card-bg`；`opCard()` 移除 `data-motif` 与旧 `--bg-1…--bg-5 / --bg-gx / --bg-gy` 注入（删除 `bgAttr / bgStyle`）。
  - `assets/css/content.css` / `assets/css/portraits.css` / `assets/css/card-bg.css`：`.op-visual` 背景改为 `var(--card-bg, var(--op-b))` 纯色，移除径向高光、双色渐变、斜纹 `::before` 与旋转方框 `::after`；文字统一浅色（FILE 编号 `#f3f4ec`、星级 / 职业徽标白色、分支半透明白），失败态 `.avatar-broken` 同样回退纯色底 + 白色汉字字形；`.op-scrim` 收敛为上下轻量透明暗角（顶 0.42 → 0、底 0 → 0.78），保证顶部编号与底部星级可读并让干员主色大面积露出；`card-bg.css` 重写为纯色背景层（`background-image: none`、伪元素 `content: none`），v0.8 母题图层停用，`card-bg.js` 色板保留并同步注释为 v0.16。
- **验证**（Headless Edge，`file://` 直开）：
  - 剧透折叠：107 条详情页逐条校验（1440 视口）——每页 1 个折叠面板、按钮 `aria-expanded="false"` 且 `aria-controls` 与正文 id 一致、正文 `hidden` 且计算 `display:none`、`.lore-spoiler` 不可见；逐页程序化点击展开后正文与所有 `.lore-spoiler` 可见、文案变「收起…」、`aria-expanded="true"`、提示隐藏、面板 `.is-open`，再次点击恢复折叠；普通条目「剧透细节」与 11 条纯玩法归档「补充说明」标题 / 按钮文案分别匹配；离开后返回 / 切换条目后再次打开仍为折叠；390 手机端 6 条代表详情页按钮高度 44px、不超面板、0 横向溢出；全流程 0 脚本报错。
  - 干员卡片：441/441 张卡片 `.op-visual` 计算背景色与 `ARK_CARD_BG[id].c[2]` 完全一致、`background-image: none`、`::before / ::after` 内容为 `none`、无 `data-motif` 残留；1440 / 390 目检莫菲丝、初旬、罗兰、冻河、国度、塔露拉、奥尔佳、镜匠等卡片，纯色底随干员配色且立绘与白色文字清晰；拦截 `arknights.wiki.gg` 图片后 12/12 卡片仍为对应纯色底 + 白色汉字字形兜底，0 报错；筛选 / 搜索重渲染仍保持纯色背景；多条常规与完整故事路由在 1440 / 390 下 0 横向溢出、0 脚本报错；整卡点击与收藏交互不受影响。

## 二十五、干员卡片职业图标替换为游戏职业图标（v0.17，2026-12-16）

- 需求：修改干员卡片右侧用于职业显示的小图标，将原有通用线条图标替换为对应的《明日方舟》游戏职业图标；职业按 先锋、近卫、重装、狙击、术士（站内数据写法「术师」）、医疗、辅助、特种 从上到下与图标一一对应；保持卡片原有布局、图标尺寸、间距与对齐方式，并统一图标风格。
- 实现：
  - `assets/js/core.js`：`TFG.classIcon()` 的图标源由 8 个 24×24 线性描边路径改为 `CLASS_ICONS` 中的 8 个游戏职业图标（单色填充矢量，`viewBox="0 0 24 24"`），键值固定为 `先锋 / 近卫 / 重装 / 狙击 / 术师 / 医疗 / 辅助 / 特种`；每个图标按自身轮廓紧凑归一化到 24×24 视区（以 `<g transform>` 定位缩放），输出 `<svg class="class-icon" data-class-icon="<职业>">`，未知职业回退「特种」。
  - `assets/css/content.css`：`.op-class-chip svg` 由线性描边（`fill: none; stroke: currentColor; stroke-width: 1.7`）改为 `fill: currentColor; stroke: none; flex: none`；尺寸仍为 14×14，`.op-class-chip` 的高度 28px、内边距 0 8px、圆角胶囊、`gap: 5px` 与底部右对齐均未改动。
  - 干员档案列表 441 张卡片（`views.js` 的 `opCard()`）与干员详情页角色卡（`views-detail.js`）共用 `TFG.classIcon()`，一处替换两处同步生效；无新增图片资源或外部请求。
- **验证**（Headless Edge，`file://` 直开）：
  - 档案列表 441/441 张卡片：每张卡片 `.op-class-chip` 内存在唯一 `svg.class-icon`，`data-class-icon` 与同徽标文字及干员 `cls` 一致；8 个职业的图标内容互不相同且全部命中；SVG 计算尺寸 14×14、`fill` 为 `rgb(255,255,255)`、`stroke: none`，徽标高度保持 28px；
  - 详情页角色卡（莫菲丝 / 术师）：职业徽标显示对应法杖图标、14×14、白色填充，排版未变；
  - 1440 / 390 视口截图目检：先锋（斜刃）、近卫（剑）、重装（盾）、狙击（弩）、术师（法杖）、医疗（十字）、辅助（方框 N）、特种（三角）依次对应且风格统一，1440 / 390 横向溢出均为 0，全程 0 脚本报错；
  - `node tools/check-chapter-art.mjs` 不受影响，仍 PASS。

## 二十六、干员档案卡片居中规则统一修正（v0.18，2026-12-16）

- **问题**：干员档案页中矩、佩德洛等卡片的人物明显偏离画面中心（落在卡片右侧 / 下方），要求排查定位、尺寸、偏移或样式覆盖导致的差异，统一修正居中规则，且不影响其他卡片与页面整体布局。
- **排查结论**：CSS 定位模型本身无偏移——`.op-photo` 的 `left/top: 50%` + `translate(-FX, -FY)` 对 441 张卡片实测焦点与图像区中心偏差均 ≤ 0.01px，不存在样式覆盖或尺寸错误；根因是旧 `bust-focus.js` 仅维护 69 位手工条目，其余 372 位不注入变量、沿用默认 `FX=0.5`（画布水平居中）+ `FY=0.188679`（顶部对齐）。立绘为透明底抠图 PNG，人物在原图中的位置各不相同：矩（面部 x≈0.59，长弓、斗笠偏左上）、佩德洛（面部 x≈0.66，头部靠上）等偏侧 / 偏下构图被按画布居中后人物自然偏离中心；此外 18 位旧手工覆盖锚点本身有偏差（如 特克诺、止颂、稀音、泡泡、红隼、柏喙、蜜莓、钼铅、布丁 等，人物反而偏右或偏左），8 位机械 / 载具单位被按人物放大裁切。
- **实现**：
  - `assets/js/data/bust-focus.js` 重写为覆盖全部 **441 位**干员的 `[K, FX, FY]` 全量取景表（`window.ARK_BUST_FOCUS`）：以头像 / 面部模板匹配锚点为基础，`K` 按桌面卡片图像区宽高比 `282/249` 与立绘宽高比自动提升（窄幅立绘放大至主体铺满卡片，上限 4.0× 防发虚），`FX` 取面部横向中心对齐卡片中线，`FY = max(0.5/K, face_y + (0.5 - 0.33)/K)` 使面部稳定落在图像区上部约 1/3（胸口以上胸像构图，原本靠上的构图保持顶部对齐）；8 位机械 / 载具（GALLUS²、CONFESS-47、PhonoR-0、Friston-3、正义骑士号、THRM-EX、Castle-3、Lancet-2）改为整机居中；18 位错检 / 偏移锚点按实机卡片截图重新校准 FX / face_y 并保留已标定 K；9 位远景 / 小头立绘沿用原放大倍率（凯尔希·思衡托、裂响、维什戴尔、灰毫、羽毛笔、迷迭香、煌、白雪、史都华德）。
  - `assets/js/views.js`：`bustStyle()` 为 441 位全部注入 `--bust-k / --bust-fx / --bust-fy`；未命中数据时仍返回空串回退 CSS 默认值。
  - `assets/css/portraits.css`：定位公式、hover `scale(1.03)` 与 `prefers-reduced-motion` 规则不变（复用同一组变量与焦点原点），仅更新 v0.18 注释说明；布局、卡片尺寸、间距、层级均未改动。
  - `index.html` 页脚「资料说明」与 `README.md` 简介 / 目录树同步为 441 位全量焦点规则。
- **验证**（Headless Edge，`file://` 直开，远程立绘由本地缓存路由替代）：
  - 1440 与 390 视口：441/441 卡片均注入三项变量（0 缺失）、441/441 立绘加载成功、0 破图；焦点与图像区中心偏差 `max|dx| = 0px`、`max|dy| ≤ 0.01px`；0 脚本报错、0 横向溢出；
  - 实机截图目检：矩、佩德洛、祐天寺若麦、八幡海铃、白雪、止颂、稀音、泡泡、红隼、柏喙、安洁莉娜、钼铅、特克诺、布丁、望 等人物面部均居中、头胸构图正常且无裁头；8 位机械整机居中；随机抽检联络表其余干员的可见主体包围盒 / 质心均对称居中；
  - 详情页（矩）精英二立绘 6.5 : 3.5 分栏不受影响；hover 与 reduced-motion 规则复用相同变量，未引入回归。

## 二十七、干员详情精英二立绘点击放大查看与首页标题文案改写（v0.19，2026-12-16）

- **需求**：① 在所有干员详情页为精英二立绘添加点击放大查看功能，放大视图展示立绘并提供关闭方式，不影响原有页面布局与交互；② 首页大标题由「泰拉很大，故事很长」改为「欢迎来到泰拉，这片大地已等候多时」，其余标题统一改写为风格相近的句子，保持原有语义与层级，语气更沉浸、叙事化、富有泰拉世界观氛围。
- **实现 · 立绘点击放大**：
  - `assets/js/views-detail.js`：`detailOperator()` 为详情 hero 立绘追加透明热区 `<button class="op-art-trigger" data-action="open-art-lightbox" data-art-name/en/label aria-label="放大查看…" title="点击放大查看…">`，内含 `span.op-art-zoom-hint`（`expand` 图标 + 「点击放大」）；按 `TFG.artPick(id, "e2").tier` 区分「精英二立绘」（407 位）与单立绘干员回退的「角色立绘」（34 位）。`.op-stage` 不再整体 `aria-hidden`，改为网格 / 轮廓字 / 汉字字形 / 阴影遮罩 4 个装饰子层各自 `aria-hidden="true"`，保证热区按钮可被读屏与键盘访问。
  - `index.html`：新增全屏浮层 `#art-lightbox`（`role="dialog" aria-modal="true"`）：背景层 `.art-lightbox-backdrop`、舞台 `#art-lightbox-img`、左上角 kicker + 名称 / 英文名 `#art-lightbox-title`、右上角 `.art-lightbox-close`（关闭图标 + 文案，≤640px 收为 42×42 图标按钮）、底部「点击背景或按 Esc 关闭」提示。
  - `assets/js/app.js`：新增 `openArtLightbox()` / `closeArtLightbox()`——打开时读取触发按钮所在 `.detail-hero--opstage` 的主题变量与立绘原图地址，写入浮层并锁定 `body.art-lightbox-open`，立即将焦点移入关闭按钮；关闭时清空 `src`、恢复滚动与焦点到原立绘热区；支持 `Esc`、点击背景、关闭按钮三种关闭方式，浮层打开期间拦截 `/` 等全站快捷键并将 Tab 焦点限制在关闭按钮；路由切换 `handleRoute()` 自动收起；破图监听改为通过 `closest(".op-stage-art, .op-visual")` 添加 `avatar-broken`（保持卡片与详情立绘失败的既有降级）。
  - `assets/css/portraits.css`：新增 `.op-art-trigger`（绝对铺满 `.op-stage-art` 的透明热区、`cursor: zoom-in`、focus-visible 主题色内描边）、`.op-art-zoom-hint`（右上角胶囊提示，hover / focus 提亮）及 `#art-lightbox` 全套样式（模糊暗化背景、干员主题色径向光晕、原比例 `contain` 全屏大图、顶部信息与关闭按钮、底部提示、入场动画；≤640px 紧凑排版、减弱动效下关闭动画）；详情 hero 内 `.detail-hero-main` 设 `pointer-events: none`、`.detail-topline` 与 `.detail-op-side` 保持 `auto`，让立绘空白热区点击透传到热区按钮，同时面包屑、收藏 / 跳转 / 右侧所有链接交互不变；6.5 : 3.5 分栏、立绘取景、hover、动效规则均未改动。
  - `assets/css/base.css`：`body.art-lightbox-open { overflow: hidden }`（与导航 / 检索浮层一致），并在浮层打开时隐藏右下角回到顶部控件。
  - `assets/js/core.js`：`ICONS` 新增 `expand` 图标（四角外扩符号），用于热区提示。
- **实现 · 首页标题文案**：
  - `assets/js/views.js`：首页大标题 `欢迎来到泰拉，<br><span class="hero-em">这片大地<br>已等候多时<em>。</em></span>`（保留原两段式强调与句末点缀样式）；五个分区标题依次改写为「推开五扇门，在泰拉的地图上相逢」「先听一段故事，再记住一个人的名字」「每一处战场，都另有一章自己的传说」「七年光阴，在泰拉大地上留下回声」「不知从何读起？<br>让四篇故事为你引路。」；入口卡名称、剧情条目名、指标、描述与页脚等其余文案与层级不变。
  - `assets/css/content.css`：`.hero-title` 字号上限 `92px → 84px`（`clamp(46px, 6.4vw, 84px)`），以容纳更长的首个分句并维持桌面 3 行、移动端 3 行不折碎。
  - `index.html` 页脚「资料说明」同步加入立绘点击放大说明。
- **验证**（Headless Edge，`file://` 直开，远程立绘由本地缓存路由替代）：
  - 全量渲染 441/441 位干员详情页均含热区按钮，标签计数 407「精英二立绘」+ 34「角色立绘」；DOM 路由逐页 441/441 命中，按钮与立绘框完全等大（0 偏差）、无 `avatar-broken`、`aria-label` 均含干员名，装饰子层各自 `aria-hidden`；
  - 1440 与 390 视口抽取 16 位覆盖宽幅 / 窄幅 / 单立绘（矩、佩德洛、莫菲丝、蕾缪安、安赛尔、卡夫卡、缄默德克萨斯、塔露拉、德如尔、焰影苇草、史尔特尔、蜜莓、史都华德、熔岩、12F、梓兰）：真实点击热区中心打开浮层、大图与原图地址一致且加载成功、自然尺寸与显示尺寸落在视口内、干员名称 / 英文 / 标签 / 主题变量正确、`body` 滚动锁定；`Esc` / 点击背景 / 关闭按钮均关闭且焦点回到热区、`/` 被拦截、Tab 停留在关闭按钮；打开状态下切换路由自动关闭；1440 下大图显示高度 908.7px（原详情立绘框 860px），390 下窄幅立绘也完整展示（如 356.9×503.3）；
  - 破图回归：拦截详情立绘后 `.op-stage-art` 添加 `avatar-broken`、热区隐藏、字形水印恢复；拦截列表卡片立绘后 `.op-visual` 仍正确添加 `avatar-broken`、图片隐藏；全程 0 脚本报错、0 横向溢出；主线 / 支线 / 活动 / 玩法详情页均无热区按钮且页面正常；
  - 首页 1440 / 1280 / 1024 / 768 / 390 / 360 视口：h1 文本与目标文案一致（含句末点缀），五个分区标题按新文案渲染且每个均为单行（编辑推荐两行 `<br>`），h1 / h2 / h3 层级数量不变，0 横向溢出、0 报错；截图目检标题换行自然、卡片与轮播布局未受影响。
## 二十八、干员详情背景故事扩展为三段式剧情概括（v0.20，2026-12-17）

- **背景**：此前干员详情页「背景故事」模块内容过简（91 位收录 lore 的干员平均仅约 81 字、约 1.9 段），难以承担详情页的角色介绍职责。
- **内容扩展**（`tools/curated/lore.json` → `operators["<干员名>"].background`）：
  - 全部 91 位收录 lore 的干员 `background` 由 `string[]` 改为**三段式对象数组** `[{ t, x } × 3]`，固定小标题依次为「身份与背景」「关键经历」「关系与立场」：「身份与背景」交代种族 / 出身 / 阵营 / 职务与公开身份；「关键经历」按时间顺序梳理生平节点、重大事件与剧情出场；「关系与立场」梳理重要人物关系、性格特征与立场变化。
  - 文案取材于站内已打包的官方档案（`assets/js/data/archives.js`：客观履历、档案资料、晋升记录、语音）与既有 lore 底稿（`life / personality / relations / appearances`）互证改写，保留原有设定与风格，不杜撰剧情；`_meta.updatedAt` 更新为 `2026-12-17`。
  - 篇幅：单干员 361–672 字（平均 515 字、中位 519 字），三段合计；最短 Mon3tr / 乌有 361 字，最长 雷蛇 672 字。其余 350 位无 lore 干员保持官方「档案履历」路径不变。
- **渲染与样式**：
  - `assets/js/views-detail.js`：新增 `backgroundStory(background)`，结构化 `background` 输出 `.story-brief` → 3 个 `.story-brief-part`（序号 `.story-brief-mark` + `<h3>` 小标题 + `<p>` 正文）；旧版 `string[]` 或混合数据自动降级为 `paragraphs()` 段落渲染，向后兼容。
  - `assets/css/lore.css`：新增 `.story-brief / .story-brief-part / .story-brief-mark / .story-brief-body / .story-brief-plain`，沿用既有变量（`--line / --bone / --text-soft / --accent / --radius-md / --ease`）；正文 14.5px / 行高 1.92，≤640px 为 14px / 1.88 并收窄序号列；不使用 body 子选择器，避免懒加载样式表时序问题。
  - `assets/js/core.js`：`operatorLoreText()` 检索文本同步展开对象形式 `background`（`t + x`）。
- **数据与校验**：
  - `tools/build-data.mjs`：更新 lore 结构说明注释；重建 `assets/js/data/operators.js`（441 位干员，其中 91 位带结构化 `lore.background`），与重建前备份逐项比对确认除 `background` 外无其他字段变化。
  - `tools/merge-lore.cjs`：校验循环增加 `background` 对象 `t / x` 完整性检查；运行结果 `issues=13`（均为既有 `appearances empty`，与本次无关）、`placeholder-like=0`、无 background 异常。
- **验证**（Headless Edge，`file://` 直开，拦截全部远程请求）：
  - 91/91 位 lore 干员详情页均渲染「背景故事」`h2` + 恰好 3 个 `.story-brief-part`，小标题依次为「身份与背景 / 关键经历 / 关系与立场」，每段正文 ≥ 70 字，无 `[object Object]` / `undefined` / `null`，检索 haystack 含背景故事文本；350 位非 lore 干员页面结构不变、无 `.story-brief`。
  - 1440 / 768 / 390 视口抽样（阿米娅、陈、薇薇安娜、蕾缪安 等）：`.story-brief` 宽度与主栏一致（804 / 712 / 354px），无截断、0 横向溢出、0 页面 / 控制台报错；桌面正文 14.5px / 27.84px 行高，移动端 14px / 26.32px 行高；截图目检序号、标题与段落层级清晰。
  - `node --check` 检查 `views-detail.js / core.js / app.js / views.js` 全部通过；`node tools/check-chapter-art.mjs` → `PASS 映射 107 条…`。

## 二十九、玩法分区卡片背景替换为最新一期主题（v0.21，2026-12-17）

- **目标**：玩法分区 8 张玩法卡片（`#/modes`）原先使用 `TFG.modeTheme(id)` 的通用双色渐变 + 斜纹 + 大字占位；本轮核对每个玩法历次开放记录，找出各自最新一期活动主题，并以该期主题主视觉替换卡片背景，做到玩法 ↔ 主题一一对应；保持现有页面结构、布局与交互不变，适配不同屏幕并兼顾文字可读性；最新一期资料缺失的玩法明确标注并采用可确认的最近一期主题。
- **核对口径**：以站内 `modes.js` 的开放记录为底，交叉核对鹰角官方公告（ak.hypergryph.com）、活动主题官网与 PRTS Wiki（PRTS 媒体库原图 + 活动页），截至 2026-12-17。
- **核对结果（8 个玩法最新一期）**：

| 玩法 id | 玩法 | 最新一期主题 | 开放时间 | 标注 | 素材（PRTS 原图 → `assets/img/mode-art/`） | 取色 a / b / alt |
| --- | --- | --- | --- | --- | --- | --- |
| `is` | 集成战略 | 沉沦者的黑流树海（内容拓展Ⅰ 旧日重燃 2026-10-16） | 2026-07-17 | 最新主题 | `主题图_沉沦者的黑流树海.png` → `is.jpg` 1200×384 | `#6FDCC6` / `#0E2426` / `#C24B62` |
| `stronghold` | 卫戍协议 | 卫戍协议·规程 序列Ⅰ（序列Ⅱ 计划 2026-12-26，尚未上线） | 2026-11-08 | 最新主题 | `活动名称_卫戍协议·规程.png` → `stronghold.jpg` 800×390 | `#E45B45` / `#2A1310` / `#C9B79F` |
| `ra` | 生息演算 | 重启锚点 | 2026-05-15 | 最新主题 | `活动名称_重启锚点.png` → `ra.jpg` 800×390 | `#7AD9CE` / `#1B2429` / `#E8C25A` |
| `cc` | 危机合约 | 作战赛季 #5 涤墨作战（主测试地：大炎 墨染书阁） | 2026-06-26 ~ 07-10 | 最新主题 | `活动预告_危机合约涤墨作战_01.jpg` → `cc.jpg` 1200×384 | `#E3DACB` / `#15120F` / `#C4663C` |
| `sss` | 保全派驻 | #13 追溯 / 追溯安保派驻（无独立主题主视觉） | 2026-12-16 04:00 开启 | **最近可确认**（fallback） | 通用头图 `保全派驻_头图.png` → `sss.jpg` 1200×384 | `#B9C2C8` / `#191B1D` / `#93AEFF` |
| `coop` | 促融共竞 | 促融共竞 #2（#3 尚未开放） | 2025-10-21 ~ 11-11 | 最新主题 | 官方头图 `促融共竞_头图.jpg` → `coop.jpg` 1200×384 | `#E8525B` / `#1F2429` / `#59C3E6` |
| `bossrush` | 引航者试炼 | 引航者试炼 #6（#7 尚未开放） | 2025-12-26 ~ 2026-01-09 | 最新主题 | `活动预告_引航者试炼06_01.jpg` → `bossrush.jpg` 1200×384 | `#F0E23C` / `#2C2117` / `#C98B3E` |
| `vecbreak` | 矢量突破 | 矢量突破 #3 拟生态（训练官 Touch） | 2026-09-29 ~ 10-20 | 最新主题 | `活动预告_矢量突破03_01.JPG` → `vecbreak.jpg` 1200×384 | `#56C9C4` / `#1B2430` / `#B49BFF` |

- **素材处理**：PRTS 媒体库原图经 Pillow 裁切为横幅（1200×384 或 800×390，`cover` 语义），JPEG quality 84 progressive，共 8 张约 0.6 MB，存放于 `assets/img/mode-art/<玩法id>.jpg`；取色（`a` 主强调 / `b` 深底 / `ink` 亮底文字 / `alt` 点缀）由各主视觉的代表色提取，用于回退渐变、胶囊圆点与卡片底边收口线。
- **数据与构建**：
  - 新增 `tools/curated/mode-themes.json`：`_meta`（`updatedAt / basis / visual / fallbackRule`）+ `themes.<id>`（`title / kind / date / label / status / note / source / art / fx / fy / palette{a,b,ink,alt}`）；`sss` 为 `label: "最近可确认"`、`status: "fallback"`，`note` 注明 2026-12-16 开启的 #13 周期官方未发布独立主视觉；其余 7 项 `status: "latest"`、`label: "最新主题"`。
  - `tools/build-data.mjs`：新增 `applyModeThemes(modes)`，读取底稿写入 `m.latestTheme`，未知 id 输出警告、校验 `art` 文件存在，日志输出 `mode themes: applied=8/8 fallback=sss`；`writeData("modes.js", …)` 说明与日志同步追加 `latest=<标题> (<status>)`。
  - 重建 `assets/js/data/modes.js`（`node tools/build-data.mjs --only=content`，约 3.2s，42 KB / 8 items），8 项 `latestTheme` 逐项核对正确。
- **渲染与样式**：
  - `assets/js/views.js`：新增 `modeThemeVars(lt)`（输出 `--mt-a / --mt-b / --mt-ink / --mt-alt / --mt-fx / --mt-fy / --mt-art`；`--mt-art` 用 `new URL(lt.art, document.baseURI).href` 转为绝对地址，避免 CSS 变量内相对 `url()` 按 `content.css` 位置解析导致 404）与 `modeThemeLabel(lt)`（右上角主题胶囊：状态圆点 + 标签 + 主题名，`title` 含日期与备注；fallback 追加 `.mode-theme--fallback`）；`modeCard(m)` 命中 `latestTheme` 时宿主追加 `.mode-card--theme`、主视觉区改为 `.mode-visual--theme`（`aria-label` 含玩法名 / 主题 / 日期），未命中时保持原 `themeStyle(pal,"d")` 渐变；`modeHay(m)` 纳入主题标题 / 类别 / 标注 / 日期 / 备注以便搜索命中；`V.modeParts` 在存在 fallback 项时于网格下方输出 `.mode-theme-note` 标注说明。
  - `assets/css/content.css`：新增玩法卡片主题背景样式块——四层背景（左暗幕保证左侧标题区可读 + 底部渐隐 + `var(--mt-art, none)` 主视觉 cover + `linear-gradient(140deg, var(--mt-a), var(--mt-b))` 回退），`background-position: center, center, var(--mt-fx) var(--mt-fy), center`；主视觉浅斜纹与 2px 主题色底边收口线；序号胶囊改玻璃暗底白字、大字代号白色 0.14、分类底标白字带投影；主题胶囊 `max-width: calc(100% - 118px)` 超长省略，fallback 为琥珀色虚线边框；`≤640px` 胶囊收窄至 22px 高并缩字号。
- **验证**（Headless Edge，`file://` 直开，拦截外部请求）：
  - 8/8 卡片命中 `.mode-visual--theme`，主视觉 8/8 加载成功（1200×384 / 800×390），0 本地请求失败、0 页面 / 控制台报错；标注 7「最新主题」+ 1「最近可确认」，`.mode-theme-note` 正常显示。
  - 360 / 390 / 768 / 1024 / 1440 五视口：胶囊与序号 / 分类标无重叠（`clipped` 全 false）、0 横向溢出、主视觉高度恒 132px、卡片宽 584 / 476 / 348 / 354 / 324px，`≤760px` 单列；320px 极窄视口下「卫戍协议·规程 序列Ⅰ」胶囊名称以省略号收尾，无溢出。
  - 搜索「黑流树海」命中集成战略、「重启锚点」命中生息演算；筛选「卡牌构筑·常驻」仅显示保全派驻并附主题标注；点击卡片热区跳转 `#/detail/mode/<id>` 正常；首页 8 张玩法预览与详情页区块未受影响。
  - 回退验证：模拟 `--mt-art: none` 时显示主题色渐变（`rgb(14,36,38)` 底 + 白字）；`node --check` 覆盖 `views.js / core.js / app.js / build-data.mjs` 通过。

## 三十、玩法卡片图文比例调整（v0.22，2026-12-17）

- **目标**：在**卡片外框尺寸、栅格边界与页面结构不变**的前提下，扩大玩法卡片主题图的展示区域与视觉权重，压缩文字区占比，并通过收紧排版、控制字号与行距保留信息可读性。
- **样式**（`assets/css/content.css`，全部限定在 `.mode-card--theme` 作用域内，无 JS / HTML 改动）：
  - 主题图区：新增断点变量 `--mv-h`（默认 `165.2px`，`761–1023px` 为 `166.55px`，`≤640px` 为 `173px`），`.mode-visual--theme { height: var(--mv-h) }`；原高度 `132px`，提升约 24%–31%。图片仍为 `cover` 铺满、`background-position` 取景焦点不变，左暗幕 / 底部渐隐 / 斜纹 / 主题色收口线、序号胶囊与主题胶囊样式均未改动。
  - 文字区：`.mode-body` 内边距 `18px 18px 16px → 15px 18px 13px`、`gap 10px → 6px`；`.mode-head` 间距 `10px → 8px`；`.mode-title` `21px / 1.3 → 20px / 1.25`；`.mode-alias` `10.5px → 10px`；`.mode-tagline` 行高 `1.75 → 1.6`（字号 13.5px 不变）；`.mode-facts` `gap 8px → 6px 8px`、`padding-top 12px → 8px`，`dt` `9.5px → 9px / 行高 1.4`，`dd` `margin-top 2px → 1px / 行高 1.65 → 1.6`（字号 14px 不变）；`.mode-foot` 与 `.mode-more` `12px → 11.5px / 行高 1.5`。
  - 断点取值依据：简介行高与数据值行高收紧后，1 行 / 2 行简介与 1 行 / 2 行数据值卡片各节省不同高度，`--mv-h` 按断点取中值补偿，使卡片总高与调整前一致；`tagline` 与 `dd` 字号不变，换行位置与事实栅格行高保持原样。
- **验证**（Headless Edge，`file://` 直开，拦截全部外部请求）：
  - 320–1600px 共 **30 个宽度**逐卡比对调整前基线：卡片宽度全部不变；卡片高度最大偏差 **1.38px**（≥1024px 与 641–760px 偏差 +0.02px，761–1023px 为 −0.66 ~ +1.38px，≤640px 为 −0.98 ~ +1.04px）；8 张卡片简介行数在所有宽度下与调整前完全一致（`22222222` 等序列未变）。
  - 主题图占比：1440px 由 40.9% → **51.2%**（165.2 / 322.5），768px 由 35.8%–38.1% → 45.3%–48.2%，390px 由 33.4%–35.6% → 43.9%–46.5%，360px 由 33.4% → 43.9%；文字区占比同幅下降。
  - 排版与可读性：桌面标题 20px/25px、简介 13.5px/21.6px、数据标签 9px/12.6px、数据值 14px/22.4px、底栏 11.5px/17.25px；360 / 390 / 768 / 1440 视口下 8 张卡片序号胶囊与主题胶囊无重叠（最小间距 46.9px）、胶囊无额外截断、分类标均在画面内、0 横向溢出、0 页面 / 控制台报错、0 本地请求失败。
  - 回归：筛选「卡牌构筑 · 常驻」仅剩保全派驻（卡片 322.5px 高、主题图 165.2px）并显示主题标注；搜索「重启锚点」命中生息演算；点击热区跳转 `#/detail/mode/is` 正常；首页 8 张玩法预览（`.mode-mini`，高 143.2px）与详情页未受影响；截图目检 1440 / 768 / 390 / 360 图文比例协调、主题图主体更突出。

## 三十一、主题图加深、玩法详情页首主题图与主题剧情概括（v0.23，2026-12-17）

- **目标**：① 将玩法卡片主题图区的颜色整体加深，增强对比度与视觉突出感，同时保持文字可读性与原有风格；② 为 8 个玩法详情页页首统一添加「最新主题」图像，桌面端与移动端展示一致；③ 对集成战略与生息演算各自的独立小剧情按主题分类整理，为每个主题概括剧情核心、关键事件与整体氛围，不添加原文未提供的信息。
- **需要调整的页面区域**：玩法分区卡片（`.mode-card--theme .mode-visual--theme` 及其上的序号胶囊 / 主题胶囊 / 分类标 / 底边线，`content.css`）；8 个玩法详情页页首 hero（`detailMode()` → `textHero()`，`views-detail.js` + `chapter-art.css`）；集成战略 / 生息演算详情页正文新增「主题剧情概览」区块（`loreList()`，`views-detail.js` + `detail.css`）；配套数据与底稿（`tools/curated/mode-lore.json`、`tools/build-data.mjs`、`assets/js/data/modes.js`、`views.js` 的 `modeHay`）。
- **一、卡片主题图区整体加深**（`assets/css/content.css` 末尾 v0.23 块，位于 v0.22 块之后、首页玩法预览之前）：
  - 背景改为五层：① 左暗幕 `90deg rgba(4,8,9): 0.94 / 0.80 / 0.36 / 0.46`（原 0.88 / 0.64 / 0.14 / 0.32）；② 上下渐隐 `180deg 0.58 / 0.12 / 0.82`（原 0.34 / 0 / 0.60）；③ 整体暗色叠层 `rgba(4,8,9,0.36)` 均匀压在主题图上；④ `var(--mt-art)`；⑤ 回退主题渐变；`background-position: center, center, center, var(--mt-fx) var(--mt-fy), center`。
  - 序号胶囊底色 `rgba(4,8,9,.62)` + 投影，非回退主题胶囊底色 `rgba(4,8,9,.64)`（琥珀色「最近可确认」胶囊保持原样），分类标文字投影加强为 `0 1px 2px rgba(0,0,0,.9), 0 2px 10px rgba(0,0,0,.72)`，大字代号不透明度 0.14 → 0.11，浅斜纹 0.045 → 0.035，底边主题色收口线 2px → 3px；悬停滤镜 `saturate(1.06) brightness(1.05)` → `saturate(1.08) brightness(1.12) contrast(1.03)`。外框尺寸、`--mv-h` 与 v0.22 图文比例均未改动。
  - 实测（1440px，元素截图亮度均值 / 标准差）：8 张卡片主题图区平均亮度 35.5 / 37.2 / 45.1 / 50.4 / 47.6 / 79.4 / 56.7 / 61.5 → 22.7 / 23.3 / 25.7 / 26.9 / 28.1 / 37.8 / 30.0 / 32.1（整体压暗约 36%–52%）；卡片外框 584×322.52px（1440）、348×345.47/367.86px（768）、354×372.31/393.91px（390）、324×393.91px（360）与 v0.22 一致，主题图高 165.19 / 166.55 / 173px 不变，0 横向溢出。
- **二、玩法详情页页首「最新主题」图像**：
  - 数据与渲染：`detailMode(m)` 取 `m.latestTheme.art`（8 个玩法均有，`assets/img/mode-art/<id>.jpg`）、`fx / fy` 与 `palette.b`，组装 `themeArt = { id, src, focus:[fx,fy], tone }` 传入 `textHero()`；`textHero()` 在 `o.themeArt` 存在时走与篇章立绘相同的分支——宿主输出 `detail-hero detail-hero--text detail-hero--artwork has-chapter-art detail-hero--mode-theme`，内联 `--art-x / --art-y / --art-tone`，插入 `<span class="chapter-art hero-chapter-art"><img class="chapter-art-img" src="assets/img/mode-art/<id>.jpg" alt="" fetchpriority="high" decoding="async"></span>`，并加 `data-chapter-art="mode-theme:<id>"`；加载状态沿用 `app.js` 的 `syncChapterArt()`（成功 `is-art-ready` 淡入并切换蒙版与白色文字，失败 `is-art-error` 隐藏图层退回玩法主题渐变，不出现破图）。页首标签追加「最新主题 · 主题名」（保全派驻为「最近可确认 · 追溯安保派驻」）。
  - 展示方式（`assets/css/chapter-art.css` 末尾 v0.23 块）：整幅 `cover` 铺满 hero，桌面端左暗右亮蒙版（纵向 0.52 / 0.10 / 0.24 / 0.86，横向 0.95 / 0.90 / 0.70 / 0.22 / 0.06，文字区在左、主题图主画面留在右侧约 50%），hero 底衬为玩法深色 `--art-tone` 径向渐变；`≤900px` 改为纵向为主压暗（0.66 / 0.36 / 0.54 / 0.92 + 横向 0.62 / 0.24 / 0.04）；`≤640px` 加强上下压暗（0.74 / 0.46 / 0.64 / 0.94），`object-position` 固定为 `var(--art-x) var(--art-y)`（主题图焦点，不再沿用篇章立绘手机端 14% 上抬裁切）。桌面端、平板、手机共用同一张主题图、同一焦点与同一加载状态。
  - 验证（Headless Edge，`file://` 直开）：1440 / 768 / 390 / 360 四个视口 × 8 个玩法全部 `is-art-ready`，图片 8/8 加载成功（1200×384 或 800×390）、完全覆盖 hero（`imgCoversHero` 全 true）、标题均为白色 `rgb(255,255,255)`、0 页面 / 控制台报错、0 文档横向溢出；hero 高度桌面恒 534.9px、768 为 556.8px、390 为 597.7–623.8px、360 为 594.7–620.8px。失败回退实测：把 `cc` 页图片地址改为不存在文件后宿主转为 `is-art-error`，图层 `display:none`、标题回到 `rgb(236,236,226)`、hero 高 534.9px 不变且无破图（移动端 hero `scrollWidth 402 vs 390` 来自既有 `.detail-watermark` 负右边距，父级 `overflow:hidden`，与主线详情页一致，非新增溢出）。
- **三、集成战略 / 生息演算主题剧情分类与概括**：
  - 底稿 `tools/curated/mode-lore.json`（`_meta` 说明只摘官方主题表与 PRTS 已写明内容；`modes.<id>`：`title / lead / items[title / meta / kind / core / events[] / mood / source]`），经 `build-data.mjs` 新增的 `applyModeLore(modes)` 写入 `m.themeLore`，日志 `mode lore: modes=2 themes=10 withoutLore=stronghold,cc,sss,coop,bossrush,vecbreak`。
  - 分类结果：集成战略 7 个主题（6 常驻 + 1 限时）——沉沦者的黑流树海（2026-07-17，4 结局）、岁的界园志异（2025-07-15，5 结局）、萨卡兹的无终奇语（2024-07-16，5 结局）、探索者的银凇止境（2023-07-13，5 结局）、水月与深蓝之树（2022-09-27，4 结局）、傀影与猩红孤钻（2022-01-05，4 结局）、刻俄柏的灰蕈迷境（2020-08-25 至 09-15，限时，首次尝试）；生息演算 3 个主题——重启锚点（2026-05-15，4 章主线 + 3 支线 / 4 区域）、沙洲遗闻（2024-02-03，含 2024-04-25 / 2024-08-22 两次内容扩展）、沙中之火（2023-01-29 至 03-05，限时，首个主题）。
  - 资料缺口标注（不补写）：《刻俄柏的灰蕈迷境》官方只收录「迷尘幻梦 / 茫然行者 / 归于荒野」三个结局名称、无结局简述；《沙中之火》PRTS 列出 3 个结局但未给出名称与简述；生息演算的数据表本身不含剧情文本，三个主题的概括均取自 PRTS 主题页 / 日志 / 剧情链原文。其余内容来自 `roguelike_topic_table` 的开篇词、结局名称与简述、结局章节链、主题干员 / 藏品 / 场景说明、月度小队名与 PRTS 主题页。
  - 渲染：`detailMode()` 在「玩法介绍」之后插入「主题剧情概览」块（`loreList()`），每个主题一张 `.lore-theme` 卡片（序号 + 主题名 + 开放信息 + 类型标签；`dl.lore-row` 固定给出「剧情核心 / 关键事件 / 整体氛围」；底部「依据：…」）；`views.js` 的 `modeHay()` 纳入 `themeLore` 文本，`modeList` / 全站检索可命中；侧栏条目信息追加「剧情主题 N 个」；`dataNotice` 与其余区块文案同步说明口径。验证：`is` 页 7 张、`ra` 页 3 张 `.lore-theme` 卡片，三段标签齐全，`loreOverflow` 全 false；1440 / 768 / 390 / 360 无溢出，桌面为「左标签 + 右正文」两栏、≤640px 自动改为标签在上单列；搜索「黑流树海」命中集成战略、「舒巴特」命中生息演算（「舒巴特」仅见于新增的剧情概括）、「故事」命中 2 个玩法；其余 6 个玩法详情页不出现该区块、区块编号连续（01 起）。

## 三十二、玩法主题主视觉亮度调整（v0.24，2026-12-17）

- **目标**：调整页面中主题图像的亮度，适当提亮暗部并增强主体可见度，使主题更突出、更容易辨认；保持原有构图、颜色与整体风格，避免过曝、失真或明显噪点。
- **调整范围**：① 8 张主题主视觉图片文件（`assets/img/mode-art/<id>.jpg`，玩法分区卡片的 `--mt-art` 与 8 个玩法详情页页首图共用同一套文件，只处理一次即同时作用于两处）；② v0.23 压在主题图上的两层页面遮罩（`content.css` 卡片主题图区、`chapter-art.css` 详情页首蒙版），适度回调，让提亮后的主题主体透出来。
- **一、图片层亮度调整**（`tools/enhance-mode-art.py`；原图 `tools/source/mode-art/` 保留不动，可随时重跑或回滚）：
  - 处理流程（不改构图、不缩放、不裁切）：全部在 sRGB 编码值上对亮度 `Y = 0.2126R + 0.7152G + 0.0722B` 操作，再按 `Y'/Y` 比例回写 RGB，保持色相与饱和度不变：
    1. **暗部提亮曲线**：`Y' = Y + lift × w(Y)`，`w(Y) = Y^0.8 (1-Y)^2.4` 归一化——峰值在 `Y≈0.25`，主要抬升暗部与中低亮度，`Y=0` 与 `Y=1` 端点固定；黑场锚定 `smoothstep(0.010, 0.055, Y)` 让黑边 / 纯黑区域保持黑（`stronghold`、`ra` 的约 14% 黑边不发灰）；近黑处按 `max_ratio`（1.25–2.2×）封顶放大倍率，防止把 JPEG 暗部噪点一起放大。`lift` 逐图取值：is 0.108 / stronghold 0.104 / sss 0.104 / ra 0.094 / cc 0.088 / bossrush 0.074 / vecbreak 0.074 / coop 0.018（已很亮的促融共竞只做极轻微处理）。
    2. **主体可见度**：大半径（≈1.8% 图宽）与中半径（≈0.65% 图宽）的亮度局部对比（clarity 0.16–0.34 / definition 0.12–0.26），按当前亮度加权（避开近黑与高光），`tanh` 软限幅（±0.085 / ±0.055）防边缘光晕；再加 1.15px 细锐化（0.14–0.32，仅中间调）。
    3. **高光保护**：曲线在 0.8 以上几乎为零，局部对比 / 锐化在高光区淡出，输出不做硬提亮；实测 ≥250 的像素占比 8 张全部持平或略降（cc 4.42% → 4.26%、bossrush 7.48% → 7.19%、sss 3.62% → 3.55%、coop 4.87% → 4.81%）。
  - 实测（源图 → 输出，亮度分位 p5 / p25 / p50 / p75 / p95，0–255）：
    | 主题 | p5 | p25 | p50 | p75 | p95 | 均值 | 暗部高频残差 |
    | --- | --- | --- | --- | --- | --- | --- | --- |
    | is 沉沦者的黑流树海 | 21.5→35.0 | 30.2→49.8 | 39.0→62.8 | 61.1→90.9 | 167.7→185.6 | 56.3→78.3 | 4.25→6.33（1.49×） |
    | stronghold 卫戍协议 | 1.0→1.0 | 22.0→34.0 | 55.9→82.0 | 80.0→109.0 | 135.0→160.0 | 56.3→75.7 | 5.11→7.51（1.47×） |
    | ra 重启锚点 | 1.0→1.0 | 31.4→47.4 | 78.8→101.4 | 107.1→130.0 | 169.6→183.3 | 76.2→92.7 | 4.36→5.84（1.34×） |
    | cc 涤墨作战 | 6.1→8.0 | 32.7→47.4 | 75.5→96.3 | 201.6→207.6 | 249.0→248.9 | 109.3→119.8 | 11.72→13.41（1.14×） |
    | sss 保全派驻 | 18.0→32.0 | 35.0→56.0 | 57.0→82.0 | 98.0→121.0 | 198.0→211.0 | 75.0→95.1 | 5.10→7.22（1.42×） |
    | coop 促融共竞 | 70.8→70.6 | 175.0→176.1 | 193.0→194.0 | 214.0→215.5 | 248.0→248.0 | 185.2→186.0 | 9.63→9.87（1.03×） |
    | bossrush 引航者试炼 | 39.8→53.2 | 62.2→75.5 | 89.2→103.5 | 143.2→154.8 | 254.0→253.4 | 109.7→121.7 | 11.89→12.77（1.07×） |
    | vecbreak 矢量突破 | 28.0→38.0 | 44.1→59.0 | 108.0→121.6 | 166.2→174.6 | 225.7→229.5 | 111.5→122.5 | 8.15→9.75（1.20×） |
  - 编码与目检：同尺寸 JPEG（quality 88、progressive、4:2:0），8 张合计约 0.7 MB（原 0.6 MB）；1:1 与 2× 放大目检暗部无块状噪点、无边缘光晕、无明显色偏，高光区未新增过曝，风格与原图一致。
- **二、页面遮罩回调**：
  - 卡片（`assets/css/content.css` 末尾 v0.24 块，位于 v0.23 块之后、首页玩法预览之前）：横向 `0.94 / 0.80 / 0.36 / 0.46` → `0.92 / 0.76 / 0.24 / 0.34`，纵向 `0.58 / 0.12 / 0.82` → `0.46 / 0.04 / 0.76`，整体暗色叠层 `0.36` → `0.18`；左侧文字区（0.92 / 0.76）与底部压暗、序号 / 主题胶囊底色、分类标投影、3px 底边线、代号水印保持不变；悬停滤镜 `saturate(1.08) brightness(1.12) contrast(1.03)` → `saturate(1.06) brightness(1.06) contrast(1.02)`，避免提亮后的高光在悬停时过曝。
  - 详情页页首（`assets/css/chapter-art.css` 末尾 v0.24 块）：桌面端蒙版纵向 `0.52 / 0.10 / 0.24 / 0.86` → `0.46 / 0.06 / 0.20 / 0.84`、横向 `0.95 / 0.90 / 0.70 / 0.22 / 0.06` → `0.95 / 0.88 / 0.58 / 0.16 / 0.04`、`::before` 明暗渐晕 `0.42 / 0.08 / 0 / 0.34` → `0.32 / 0.04 / 0 / 0.28`；≤900px 纵向 `0.64 / 0.32 / 0.52 / 0.90` + 横向 `0.58 / 0.20 / 0.03`；≤640px 纵向 `0.72 / 0.44 / 0.62 / 0.93` + 横向 `0.50 / 0.16 / 0.03`；数据标签 `.fact dt` 改为 `rgba(255,255,255,.74)` 并加投影，`.fact dd` 投影加强（`0 1px 4px` + `0 2px 14px`）。失败回退（`is-art-error`）不变。
- **三、效果与回归验证**（Headless Edge，`file://` 直开）：
  - 卡片主题图区平均亮度（元素截图，0–255）：1440px 8 张 22.7 / 23.3 / 25.7 / 26.9 / 28.1 / 37.8 / 30.0 / 32.1 → **34.3 / 35.3 / 39.8 / 40.2 / 42.7 / 57.7 / 45.5 / 48.8**；390px 26.9 / 25.3 / 27.2 / 29.7 / 32.2 / 39.2 / 31.7 / 36.0 → 38.8 / 36.2 / 40.1 / 42.7 / 46.8 / 58.2 / 46.1 / 53.1；1024 / 768 / 640 / 360 视口同样整体抬升。
  - 详情页 hero 平均亮度（元素截图）：1440px is 24.5→33.0、stronghold 25.5→34.2、ra 31.7→41.0、cc 33.8→41.7、sss 34.0→43.9、coop 50.5→59.3、bossrush 40.9→49.4、vecbreak 40.3→49.6；390px 各页 42.0–65.0 → 47.8–70.3。
  - 布局回归：6 个视口（1440 / 1024 / 768 / 640 / 390 / 360）× 8 张卡片，宽高与 v0.22 / v0.23 完全一致（1440 584×322.52、主题图 165.19px；768 348×345.47 / 367.86、主题图 166.55px；390 354×393.91 / 372.31、主题图 173px；360 324×393.91、主题图 173px），五层背景齐全、`background-size: cover`，序号 / 主题 / 分类胶囊均在画面内且无重叠，0 横向溢出、0 页面 / 控制台报错、0 本地请求失败；筛选「卡牌构筑 · 常驻」仍只剩保全派驻，悬停滤镜生效，移除 `--mt-art` 后回退渐变正常且文字清晰。
  - 详情页回归：6 个视口 × 8 个玩法全部 `is-art-ready`，主题图 8/8 加载并完全覆盖 hero、标题白色、hero 高度与 v0.23 一致（1440 534.9 / 1024 511.6 / 768 556.8 / 640 519.1 / 390 597.7–623.8 / 360 594.7–620.8），`dt / dd` 投影生效、无文字溢出、无横向溢出；故障注入 `cc` 图源后 `is-art-error`、`.hero-chapter-art` 隐藏、标题回到 `rgb(236,236,226)`、hero 高 534.9px 不变；`is` 7 张 / `ra` 3 张 `.lore-theme` 卡片不受影响。
  - 截图目检 1440 / 390 / 768 / 360：暗部细节与主体（角色 / 纹章 / 场景）明显更易辨认，高光区域无新增过曝与光晕，标题、简介、数据、胶囊与分类标仍清晰可读。
- **改动文件**：`tools/enhance-mode-art.py`（新增）、`tools/source/mode-art/*.jpg`（新增，原图备份）、`assets/img/mode-art/*.jpg`（8 张提亮版）、`assets/css/content.css`、`assets/css/chapter-art.css`、`README.md`、`.workbuddy/memory/2026-12-17.md`。


## 三十三、主题图二次提亮与卫戍协议羁绊图鉴（v0.25，2026-12-17）

- **目标**：在 v0.24 基础上再提高主题图亮度、保持整体风格不变；完善「卫戍协议」详情页的阵营羁绊 / 特质羁绊展示，补充游戏内效果说明与拥有该羁绊的干员列表，并支持点击羁绊切换查看（如点「炎」显示炎干员与炎效果）；卫戍协议内容统一按「规程为标准」口径处理。
- **一、主题主视觉二次提亮**（`tools/enhance-mode-art.py`；仍以 `tools/source/mode-art/` 原图为输入、只调 `lift`，算法 / clarity / definition / sharpen / max_ratio 不变）：
  - `lift`：is 0.108→0.156 / stronghold 0.104→0.148 / sss 0.104→0.146 / ra 0.094→0.134 / cc 0.088→0.118 / bossrush 0.074→0.098 / vecbreak 0.074→0.106 / coop 0.018→0.025。
  - 实测（亮度分位 0–255，p 列为源图 → v0.25；均值列为 v0.24 → v0.25）：
    | 主题 | p5 | p25 | p50 | p75 | p95 | 均值 |
    | --- | --- | --- | --- | --- | --- | --- |
    | is 沉沦者的黑流树海 | 21.5→42.0 | 30.2→59.9 | 39.0→74.0 | 61.1→103.4 | 167.7→189.5 | 78.3→88.1 |
    | stronghold 卫戍协议 | 1.0→1.0 | 22.0→41.0 | 55.9→93.8 | 80.0→120.0 | 135.0→166.7 | 75.7→83.5 |
    | ra 重启锚点 | 1.0→1.0 | 31.4→55.9 | 78.8→111.6 | 107.1→138.5 | 169.6→186.3 | 92.7→99.4 |
    | cc 涤墨作战 | 6.1→8.7 | 32.7→53.9 | 75.5→104.2 | 201.6→208.5 | 249.0→248.9 | 119.8→123.7 |
    | sss 保全派驻 | 18.0→37.0 | 35.0→65.0 | 57.0→93.0 | 98.0→131.0 | 198.0→212.0 | 95.1→103.4 |
    | coop 促融共竞 | 70.8→72.1 | 175.0→177.0 | 193.0→194.0 | 214.0→216.0 | 248.0→248.0 | 186.0→186.4 |
    | bossrush 引航者试炼 | 39.8→59.0 | 62.2→81.8 | 89.2→109.2 | 143.2→157.9 | 254.0→253.4 | 121.7→126.0 |
    | vecbreak 矢量突破 | 28.0→44.1 | 44.1→67.0 | 108.0→128.4 | 166.2→177.3 | 225.7→229.6 | 122.5→127.6 |
  - 高光与噪点：≥254 像素占比全部下降或持平（is 0.04→0.02%、stronghold 0.05→0.03%、ra 0.11→0.07%、cc 1.87→1.48%、sss 3.02→2.82%、coop 3.94→3.74%、bossrush 4.92→4.24%、vecbreak 0.04→0.03%），无新增过曝；暗部高频残差较 v0.24 为 0.97–1.03×（无明显新增噪点）；stronghold / ra 的约 14% 黑边保持纯黑（p5 仍为 1.0）；JPEG 规格与尺寸不变（quality 88、progressive、4:2:0，8 张合计约 0.7 MB）。
  - 页面遮罩：卡片 `assets/css/content.css` 末尾 v0.25 块——横向 `0.92 / 0.74 / 0.18 / 0.26`、纵向 `0.40 / 0 / 0.72`、均匀叠层 `0.12`，hover `saturate(1.05) brightness(1.05) contrast(1.01)`；详情页首 `assets/css/chapter-art.css` 末尾 v0.25 块——桌面纵向 `0.40 / 0.02 / 0.14 / 0.82`、横向 `0.95 / 0.86 / 0.50 / 0.12 / 0.02`，`::before` `0.26 / 0.02 / 0 / 0.24`，≤900px 纵向 `0.60 / 0.24 / 0.46 / 0.90` + 横向 `0.54 / 0.16 / 0.02`，≤640px 纵向 `0.70 / 0.40 / 0.58 / 0.93` + 横向 `0.46 / 0.14 / 0.02`。
  - 页面实测：卡片主题图区（元素截图，1440px）34.3 / 35.3 / 39.8 / 40.2 / 42.7 / 57.7 / 45.5 / 48.8 → **42.3 / 43.5 / 49.1 / 48.4 / 52.1 / 69.3 / 54.8 / 59.1**（390px 46.9–69.3）；详情页 hero（1440px）33.0–59.3 → 39.6–67.4（is 39.6 / stronghold 40.7 / ra 48.3 / cc 47.8 / sss 51.6 / coop 67.4 / bossrush 56.4 / vecbreak 57.5，390px 52.2–76.1）；外框尺寸、图文比例、构图与交互不变。
- **二、卫戍协议羁绊图鉴**：
  - **口径**：`tools/.cache/activity_table.json` → `activity.AUTOCHESS.act3autochess.V3_1_1`（`versionInfoDict` 中 seasonName =「规程」的最新版本，`contentType: "EXPAND"`，2026-12-02 更新，规程 序列Ⅰ，对应活动记录「卫戍协议：规程」）。不使用全局 `autoChessData.bondInfoDict`（含过期 `lateranoShip` 且描述为旧文本），不混入旧赛季「卫戍协议：盟约」与 V3_1 旧版数值；页面与数据说明均标注「以《卫戍协议·规程》当前版本为准（V3_1_1，2026-12-02 更新）」。
  - **数据构建**（`tools/build-data.mjs` `buildModes` 卫戍协议段）：`bondInfoDict` 26 项按 `SH_CORE_BOND_IDS`（10 个阵营核心盟约）与其余 16 个附加盟约分为「阵营羁绊 · 核心盟约」/「特质羁绊 · 附加盟约」。效果解析 `shResolveEffect(b)`：以 `effectInfoDataDict[effectId].effectDesc` 的 `{i:…%}` 占位符对应 `effectDescParamDataDict[effectId].descParamInfos[i]` 的 `descParamBase` / `descParamPerStack`，代入 `effectBuffInfoDataDict[effectId]` 的各组 `blackboard`（仅 `valueStr == null` 的数值参与），输出 `(base±per×层数)%` / `base` 形式，再清除 `</>`、`<@…>` 标签与「（受层数影响）」字样（保留「每 0.2 秒至多触发 1 次」等附加说明）；缺参数时 `console.warn`。干员列表 `shBondOperators(b)`：`chessIdList` → 去重 `_a` / `_b` 棋子 → `charShopChessDatas[chessId].charId` → `character_table.name`，附 `chessLevel` 阶，按阶降序 / 名称排序；「绝技」无固定干员，输出规则说明。激活条件 `shCondNote(b)`：默认「仅战场区干员计入激活。」，独行 / 绝技 / 调和 / 特殊枚举给出对应说明。
  - **结果**：26 / 26 羁绊均有激活人数、激活条件、效果行与干员列表，无占位符或标签残留。阵营 10 项（炎、萨尔贡、维多利亚、谢拉格、阿戈尔、叙拉古、卡西米尔、乌萨斯、伊比利亚、莱塔尼亚，各 10 名干员）；特质 16 项（精准 13、迅捷 14、灵巧 15、坚守 13、助力 9、远见 9、奇迹 11、投资人 5、突袭 10、不屈 10、调和 2、协防干员 9、独行 5、绝技 0（通用）、聚合 13、奥术 15）。示例「炎」：核心盟约 · 阵营，激活所需人数 3，激活条件「仅战场区干员计入激活。」；效果 ①「【炎】干员攻击力 +(23+0.9×层数)%」，②「<在场 6 名不同的【炎】干员> 战斗开始后，【炎】干员每次攻击造成攻击力 20% 的随机元素损伤；全场敌人元素损伤恢复速度 +(80+1.5×层数)%」；干员 10 名：夕（6 阶）、烛煌（6）、老鲤（5）、黍（5）、仇白（4）、余（4）、风絮（3）、诗怀雅（3）、截云（2）、拜松（1）。
  - **名录修正**：`lists` 改为 首领名录 10（`autoChessData.bossInfoDict` 映射 `enemy_handbook_table`，V3_1_1 的 16 个配置合并同名强化版本：假想敌：胄 / 铳 / 管 / 械 / 茧 / 鳍、盐风主教昆图斯、阿利斯泰尔，帝国余晖、“萨米的意志”、矩兽）、干员名录 144（规程参战干员：唯一 `_a` 棋子、排除 12 个 DIY 位，带 N 阶标签）、策略名录 61（`auto.bandDataDict` 的 bandName）、官方提示 21；facts = 活动记录 4 / 羁绊总数 26 / 首领名录 10 / 干员名录 144。
  - **交互与样式**：`assets/js/views-detail.js` 新增 `bondGroup(group, board)`：每组 `.bond-board[data-bond-group]` 顶部说明 + `.bond-grid[role="group"]` 内 26 个 `button.bond-chip[data-action="select-bond"][aria-pressed]`（名称 / 激活人数 / 类型 · 干员数）+ 对应的 `article.bond-panel[role="region"][hidden]`（名称 +「核心盟约 · 阵营」/「附加盟约 · 特质」徽标 +「激活所需人数 N」+ 激活条件 + 游戏内效果列表 + 干员胶囊或通用说明），首组末尾附口径说明 `.bond-board-foot`；默认选中首项。`assets/js/app.js` 新增 `selectBond(btn)`：点击切换同组 chip 的 `is-active` / `aria-pressed` 与面板 `hidden`。样式 `assets/css/detail.css` 末尾 v0.25 块（激活 chip 金色边框 / 渐变底 / 左侧 accent 条、面板左边框与 `bondPanelIn` 动效、效果菱形标记、≤640px 两列 chip 与缩排面板）。
  - **详情页接入**：区块序列 玩法介绍 / 玩法要点 / 实战提示 / 相关活动记录 / 阵营羁绊 / 特质羁绊 / 首领名录 / 干员名录 / 策略名录 / 官方提示；数据条目 236 → 262（含 26 项羁绊），侧栏新增「羁绊构成：阵营 10 项 / 特质 16 项」，dataNotice 追加规程版本说明；`assets/js/views.js modeHay()` 纳入 bondBoard 文本，搜索「流沙」等效果关键词可命中卫戍协议。
- **三、验证**（Headless Edge，`file://` 直开）：卡片 6 视口（1440 / 1024 / 768 / 640 / 390 / 360）× 8 张宽高与 v0.22–v0.24 完全一致、四层背景齐全、0 溢出 0 报错；详情页 2 视口 × 8 全部 `is-art-ready`、hero 高度不变、标题白色，故障注入 `cc` 图源回退 `is-art-error`（标题回 `rgb(236, 236, 226)`）；卫戍协议页 4 视口（1440 / 768 / 390 / 360）逐一点击 26 个羁绊：均只有一个 chip 激活、只显示一个名称匹配的面板、面板有效果且无横向溢出，页面不出现「拉特兰」与残留标记；侧栏「数据条目 262 项」、hero facts 4 / 26 / 10 / 144；无控制台报错与文档横向溢出。截图目检 1440 / 360：主题图更亮且无过曝、暗部更易辨认，羁绊图鉴点击切换与干员列表排版正常。
- **改动文件**：`tools/enhance-mode-art.py`、`assets/img/mode-art/*.jpg`（8 张二次提亮版）、`tools/build-data.mjs`、`assets/js/data/modes.js`（重建）、`assets/js/views-detail.js`、`assets/js/app.js`、`assets/js/views.js`、`assets/css/detail.css`、`assets/css/content.css`、`assets/css/chapter-art.css`、`README.md`、`.workbuddy/memory/2026-12-17.md`。

## 三十四、羁绊图标化 + 策略 / 首领名录交互图鉴（v0.26，2026-12-17）

- **目标**：保持原有视觉风格与数据展示逻辑不变的前提下——① 将每个羁绊右侧的「激活所需人数」替换为该羁绊对应的图标，其余羁绊信息（激活条件、游戏内效果、干员列表、激活人数徽标）保留；② 完整删除「干员名录」章节（含标题与内容）；③ 为「策略名录」每个策略项添加图标，并实现点击后查看具体效果；④ 为「首领名录」每个首领项实现点击后查看首领图像与首领特性。新增图标与交互样式与现有界面保持一致。
- **一、羁绊图标化**：羁绊 `icon` 字段（`assets/img/stronghold/bonds/<bondId>.png`，26 张）来自 PRTS 盟约图标，由 `tools/fetch-stronghold-icons.py` 抓取并落地到 `assets/img/stronghold/{bonds,strategies,bosses}/`，生成 `tools/source/stronghold-icons/manifest.json`（含 source / version / group 归类）。`views-detail.js` 的 `bondGroup()`：chip 右上角 `.bond-chip-act`（「N 人」文字）改为 `.bond-chip-icon`（30×30 图标，圆角 7px，`object-fit: cover`）；面板内「激活所需人数 N」徽标保留（属其他羁绊信息）。数据层由 `build-data.mjs` 在 `shBondItems` 每项写入 `icon`。
- **二、删除干员名录**：`build-data.mjs` 的 stronghold `lists` 移除「干员名录」（原 144 名参战干员列表）；参战干员信息已由「阵营羁绊 / 特质羁绊」面板中的「拥有该羁绊的干员」胶囊承载。`facts` 由 活动记录 4 / 羁绊总数 26 / 首领名录 10 / 干员名录 144 改为 **活动记录 4 / 羁绊总数 26 / 首领名录 10 / 策略名录 61**；侧栏「羁绊构成」「数据条目」同步更新。
- **三、策略名录交互图鉴**：新增 `strategyBoard`（61 项，`build-data.mjs` 由 `shData.bandDataListDict` 解析 `bandDesc` 首行 `【策略名】` 与正文效果，发起人 / 解锁条件取自全局 `bandDataDict`，图标为 PRTS「策略发起人」头像）。每项含 `{id, name, initiator, kind(泛用型策略/盟约型策略), hp(初始目标生命值), unlock, effects[], icon}`。`views-detail.js` 新增 `strategyGroup(board)`：`.strategy-grid` 内 61 个 `button.strategy-chip`（图标 + 名称）+ 对应 `article.strategy-panel`（大图标 + 策略名 +「kind · 发起人 · 生命值」+ 解锁条件 + 策略效果列表）；`app.js` 新增 `selectBoard()` 通用切换 + `select-strategy` 分支。
- **四、首领名录交互图鉴**：新增 `bossBoard`（10 名，`build-data.mjs` 由 `shData.bossInfoDict`（16 配置）合并同名强化版本，映射全局 `autoChessData.bossInfoDict.enemyId` → `enemy_handbook_table`，取名称 / 描述 / `abilityList` 特性分组「基础特性 / 隐秘核心」；图像为 PRTS 敌人头像 `assets/img/stronghold/bosses/<enemyId>.png`）。每项含 `{id, name, enemyId, image, desc, traits[{title, items[]}]}`。`views-detail.js` 新增 `bossGroup(board)`：`.boss-grid` 内 10 个 `button.boss-chip`（方形缩略图 + 名称）+ 对应 `article.boss-panel`（大图 + 首领名 +「首领」徽标 + 描述 + 分组特性列表）；`app.js` 新增 `select-boss` 分支。
- **五、样式与交互**：`assets/css/detail.css` 末尾 v0.26 块新增 `.bond-chip-icon`、`.strategy-*`、`.boss-*` 全套样式（chip 选中态沿用 bond 的金色边框 / 渐变底 / accent 条或底部条，面板左边框 + `bondPanelIn` 动效，效果列表复用 `.bond-effects` 菱形标记，≤640px 缩小图标与网格列）。`views.js` `modeHay()` 纳入 strategyBoard / bossBoard 文本，保证搜索一致（如搜策略名 / 首领名 / 特性关键词可命中卫戍协议）。`detailMode` 区块序列：玩法介绍 / 玩法要点 / 实战提示 / 相关活动记录 / 阵营羁绊 / 特质羁绊 / 策略名录 / 首领名录 / 官方提示；数据条目 262 → 334（+61 策略 +10 首领 +26 图标，原干员名录 144 移除）。
- **六、验证**（Headless Edge，`file://` 直开，4 视口 1440 / 768 / 390 / 360）：羁绊 26/26 chip 显示图标、`.bond-chip-act` 残留 0；策略 61 chip / 61 panel、首领 10 chip / 10 panel 齐全；点击策略（如「意志鼓舞」「加急调派」）与首领（如「盐风主教昆图斯」「假想敌：胄」）均唯一激活、唯一可见面板、名称匹配、首领面板含图像与特性分组；滚动后 97/97 图标（26 羁绊 + 61 策略 + 10 首领）全部加载成功、0 破损 0 请求错误；页面无「干员名录」区块、无标签残留、无控制台报错、无文档横向溢出；移动端 360 网格 3 列无溢出。
- **改动文件**：`tools/fetch-stronghold-icons.py`（新增）、`tools/source/stronghold-icons/{manifest.json,raw/}`、`assets/img/stronghold/{bonds(26),strategies(61),bosses(10)}/*.png`、`tools/build-data.mjs`、`assets/js/data/modes.js`（重建）、`assets/js/views-detail.js`、`assets/js/app.js`、`assets/js/views.js`、`assets/css/detail.css`、`README.md`、`.workbuddy/memory/2026-12-17.md`。

## 三十五、剧情出场关联修复 + 静态资源缓存版本化（v0.26.1，2026-12-17）

- **目标**：修复「遥」详情页未关联《墟》、「贝洛内」详情页未关联《十字路口》的问题，并根治因浏览器缓存旧数据导致的关联不显示。

- **根因**：①「贝洛内」的出场关联缺失有两层——官方剧情脚本《十字路口》(act20mini) 中该角色以本名「德米特里」发言，而 SPEAKER_ALIAS 无「德米特里→贝洛内」映射，导致其被计入 NPC、无法建立 cast 与反向出场索引；同时 lore.json operators 缺少「贝洛内」条目。②「遥」关联《墟》的数据其实已正确（appearances 含 story:act44side），用户看到空态是浏览器缓存了旧版 operators.js 所致。

- **修复**：`tools/build-data.mjs` 的 SPEAKER_ALIAS 新增「德米特里→贝洛内 / 德米特里·贝洛内→贝洛内 / 莱昂图索→伺夜 / 拉维妮娅→斥罪」；`tools/curated/batches/ops-c.js` 新增「贝洛内」完整剧情条目（life 3 段 / background 三段式 / personality / relations 5 条 / appearances→event:crossroads），经 merge-lore.cjs 并入 lore.json；`index.html` 全部 CSS/JS 引用追加 `?v=0.26.1` 缓存破坏版本号（file:// 下经实测资源正常加载）。

- **验证**（Headless Edge，file:// 直开）：遥详情页显示「关键剧情出场」并关联「支线 · 墟 · 核心登场」（#/detail/story/act44side）；贝洛内详情页首条关联「活动 · 十字路口 · 核心登场」（#/detail/event/crossroads，台词 132 条）；十字路口详情页 cast 含贝洛内/伺夜/斥罪且可反向跳转；全量 441 干员重建正常、appearances=903，其余干员关联不受影响。

- **改动文件**：`tools/build-data.mjs`、`tools/curated/batches/ops-c.js`、`tools/curated/lore.json`（重建）、`assets/js/data/{operators,events,stories,archives,portraits}.js`（重建）、`index.html`、`README.md`。

## 三十六、首页右侧展示框改为五类最新一期内容（v0.27，2026-12-17）

- **目标**：把首页右侧 PRTS // FIELD TERMINAL 展示框原有内容（四则精选活动）替换为五类最新一期内容，顺序固定为：主线剧情 → 支线剧情 → 联动活动 → 集成战略 → 卫戍协议；标题、期数与活动名称必须准确；沿用展示框原有样式、布局与交互，不改动首页其他区域。

- **实现**：`assets/js/views.js` 用 `V.heroSlides()` 取代 `V.heroEvents()`——每类都从现有数据表按开放时间（`start` 优先，其次 `date`）取最新一条，不写死文案：主线取 `D.mainChapters`（`ep` 作期数）、支线取 `D.sideStories`、联动取 `D.events` 中 `type === "collab"`（`partner` 作活动方）、集成战略与卫戍协议取 `D.modes` 对应条目的 `latestTheme`（`kind` 作期数类型、`note` 首句作简介）。`V.heroFeature(slide)` 沿用原有 `.tf-top / .tf-title / .tf-desc / .tf-link` 结构，仅把「年份 + 活动类型」换成「日期 + 类别 · 期数/活动方」，链接文案按类型区分（剧情类「阅读剧情解析」、玩法类「查看玩法档案」）。主题色分别取 `TFG.artTheme("main"|"story"|"event", item)` 与 `TFG.modeTheme("is"|"stronghold")`，与各详情页配色一致。

- **交互保持不变**：圆点切换（`hero-go`）、左右箭头（`hero-step`）、6.5 秒自动轮播、悬停暂停、键盘/无障碍标签全部沿用；圆点数量随内容变为 5 个，切换时同步更新 `--t-a / --t-b / --t-ink` 主题变量。

- **验证**（Headless Edge，file:// 直开）：5 项依次为「2026-05-01 / 主线剧情 · EP 17 / 相变临界 → #/detail/main/ep17」「2026-12-02 / 支线剧情 · SideStory / 星星不愿入睡 → #/detail/story/act56side」「2026-09-04 / 联动活动 · 女神异闻录3 Reload / 月行水上 → #/detail/event/p3r」「2026-07-17 / 集成战略 · 主题 / 沉沦者的黑流树海 → #/detail/mode/is」「2026-11-08 / 卫戍协议 · 赛季 / 卫戍协议·规程 序列Ⅰ → #/detail/mode/stronghold」；圆点、箭头切换与五个详情页跳转均正常，无 JS 报错；首页其他区域未改动。

- **改动文件**：`assets/js/views.js`（`V.heroSlides` / `V.heroFeature` / 首页展示框渲染）、`assets/js/app.js`（`setHero` 改用 `V.heroSlides` 与 `slide.theme`）、`index.html`（静态资源缓存版本号 `?v=0.26.1` → `?v=0.27`）、`README.md`。

## 三十七、展示框五类内容的主题背景（v0.27.2，2026-12-17）

- **目标**：在不改变展示框原有内容结构的前提下，为五类内容各加一层与其主题相符的背景设计——色彩、视觉元素与氛围都能突出主题，同时整体风格统一、信息层级清晰、背景不干扰文字可读性，并适配桌面端与移动端。

- **实现**：`V.heroFeature()` 在正文之前插入一个纯装饰背景层 `<span class="tf-backdrop" data-motif="…" aria-hidden="true">`（辉光 `tf-bg-glow` / 纹样 `tf-bg-pattern` / 轮廓大字 `tf-bg-type`，文字内容由 `content: attr(data-type)` 生成，不进入 DOM 文本流），正文结构与交互完全不变；背景层 `pointer-events: none` 且位于正文之下（`.terminal-feature` 设 `isolation: isolate`，正文元素 `z-index: 1`）。样式追加在 `assets/css/content.css` 末尾，沿用详情页 `.hero-art` 的图层语言（纯 CSS 渐变、无外链图片），颜色全部取自展示框主题变量 `--t-a / --t-b`，切换内容时自动换色。

- **五套母题**（`data-motif`）：主线「相变临界」= `hazard` 警示斜纹 + 竖向虚线色带；支线「星星不愿入睡」= `stars` 星点 + 月轮；联动「月行水上」= `moonwater` 满月 + 水面波纹；集成战略「沉沦者的黑流树海」= `nodes` 探索节点 + 路径斜线 + 弧形暗流；卫戍协议「规程 序列Ⅰ」= `grid` 阵线方格 + 部署色块。轮廓大字分别取 `EP 17` / `SideStory` / `CROSSOVER` / 玩法字形「集」「卫」。

- **可读性保障**：背景层之上叠一层压暗蒙版（`.tf-backdrop::after`：左侧文字区 0.95 → 右侧 0.3 的横向渐变 + 上下渐变），确保日期、标题、简介与链接始终清晰；纹样与大字不透明度控制在 0.08—0.36 之间。

- **响应式**：轮廓大字使用容器查询单位（`container-type: inline-size` + `7.4cqw`，玩法单字水印 `16cqw`），任何宽度下都不被裁剪；`assets/css/responsive.css` 的 `≤640px` 区块收窄大字、加大右侧留白并加深蒙版。旧浏览器回退 `clamp()` 字号。

- **验证**（Headless Edge，file:// 直开，1440×900 与 390×844）：5 项背景母题随切换正确变化；正文均在容器内、无溢出裁剪（`scrollWidth === clientWidth`），无 JS 报错；桌面端与移动端整页布局与首页其他区域未受影响。

- **改动文件**：`assets/js/views.js`（`V.heroSlides` 增加 `motif` / `type`，`V.heroFeature` 前置背景层）、`assets/css/content.css`（展示框主题背景样式块）、`assets/css/responsive.css`（窄屏收敛）、`index.html`（缓存版本号 `?v=0.27.2`）、`README.md`。

## 三十八、首页剧情解析卡片与活动档案示例卡片主题立绘背景（v0.28.1，2026-12-17）

- **目标**：为首页「剧情解析」区域的 12 张剧情卡片，以及「活动档案」示例部分的 3 张活动卡片，添加与各自主题匹配的背景；视觉风格分别参考「主线剧情 / 支线剧情」卡片与「活动档案」页面的活动卡片。布局、内容与交互保持不变。

- **实现**：两处卡片均复用既有 `chapter-art` 立绘图层与 `is-art-ready` / `is-art-error` 状态机（与主线 / 支线 / 活动卡片完全同源），不新增图片资源、不改动数据结构：
  - `V.loreShowcase()` 的 `.lore-pick` 按条目类型（main / story / event）调用 `chapterArt()`，输出 `artClass` / `artLayer` / `artStyle` 与 `data-chapter-art`；
  - `V.homeTimelinePanel()` 的 `.tl-card` 按活动 id 调用 `chapterArt("event", id)`，主题色变量 `--t-a/-b/-ink` 与立绘变量并存。
  - 12 篇剧情解析条目与全部活动条目均有立绘命中（main 17 / story 50 / event 40 全覆盖）。

- **样式**（`assets/css/chapter-art.css` 追加 v0.28 区块）：立绘铺满整卡做背景、文字叠放其上；`is-art-ready` 时底衬混入 `--art-tone`、文字切浅色并加投影，`.lore-pick::before` 左侧色条与 `.tl-card::before` 顶线提升至立绘之上，`.tl-card::after` 原光晕装饰在有立绘时隐藏；加载失败隐藏图层、完整退回原主题渐变，不出现破图。蒙版为纵向「上轻下重」+ 横向「左重右轻」双层渐变（纵向 0.66 / 0.46 / 0.74 / 0.95，横向 0.74 / 0.46 / 0.18），亮色立绘上文字依然清晰。

- **状态同步**：首页切换年份时 `set-home-year` 会局部重渲染时间线面板，此前未调用立绘同步；本次在 `app.js` 的重渲染后补上 `syncChapterArts()`，确保切换年份后新卡片立绘正常淡入。

- **验证**（Headless Edge，file:// 直开，1440×900 / 900×1000 / 390×844）：剧情解析 12 张与活动示例 3 张立绘全部加载成功（naturalWidth 1054，0 报错）；切换到 2024 年后新卡片同样正确就绪；卡片无横向溢出、文档无横向滚动；亮色立绘（p3r《月行水上》）单独放大核对，标题 / 简介 / 人物 / 链接均清晰可读；无 JS 报错；首页其他区域未改动。

- **改动文件**：`assets/js/views.js`（`V.loreShowcase` / `V.homeTimelinePanel` 接入立绘）、`assets/js/app.js`（`set-home-year` 补 `syncChapterArts()`）、`assets/css/chapter-art.css`（v0.28 样式块）、`index.html`（缓存版本号 `?v=0.28.1`）、`README.md`。

## 三十九、立绘背景清晰度与视觉强度提升（v0.29.3，2026-12-17）

- **目标**：在不改变内容结构、布局与交互的前提下，提升立绘背景的清晰度与视觉强度（适度增强对比度 / 亮度 / 层次感），同时不影响文字可读性。

- **排查**：源图 `1054×730`、`--art-zoom` 默认 1（未放大），清晰度损失并非来自放大，而是 v0.28 为保可读性把首页两处卡片蒙版整体压得过重（纵向 0.66 / 0.46 / 0.74 / 0.95），把画面层次压平。

- **实现**（纯 CSS，`assets/css/chapter-art.css` 追加 v0.29 → v0.29.3 四块）：
  - **图片层滤镜**：卡片类（story / event / chapter / lore-pick / tl-card）`contrast(1.1) saturate(1.1) brightness(1.06)`；篇章详情页页首 `1.07 / 1.06 / 1.04`；玩法页页首主题图已在图片层提亮两轮（v0.24 / v0.25），只补 `contrast(1.04) saturate(1.05)` 避免过曝。
  - **蒙版改为按文字位置分区压暗**：左侧文字区（0–42%）重压暗 0.87 / 0.64、底部入口区 0.93、右上角角标区单独一层径向压暗 0.86；中部与右侧主体画面基本不压暗（62% 处 0.15 → 100% 处 0.02），立绘主体与层次完整透出。
  - **层次感**：主体侧补一层极淡暖白径向高光（`.chapter-art::before`），画面有明暗过渡而非均匀压暗。
  - **文字兜底**：标题 / 简介 / 人物 / 入口补双层投影，角标类（年份 / 代号 / 徽标）补三层近距离投影；`.tl-code` 不透明度 0.72 → 0.92 并加 `box-shadow` 外扩底衬（不改变布局尺寸）。

- **可读性量化**（Headless Edge，隐藏文字后采样纯背景，取最亮 5% 像素为最不利口径，未计文字投影）：15 张卡片 60 处文字区域，v0.29 初版有 31 处低于 3:1（右上角角标仅 1.16–2.56）；经 v0.29.1–v0.29.3 三轮修正后仅剩 2 处（巴别塔标题 2.99、长夜临光简介 2.93），已贴近 3:1 大字号门槛且未计投影，其余均达 3.2–10.4:1。

- **验证**：1440×900 / 900×1000 / 390×844 三视口下 12 张剧情解析 + 3 张活动示例立绘全部加载成功（15/15）、无横向溢出、无 JS 报错；逐卡截图核对亮色立绘（逐影集趣 / 奇象巡展 / 月行水上）与深色立绘（相变临界 / 长夜临光）文字与角标均清晰。

- **改动文件**：`assets/css/chapter-art.css`（v0.29–v0.29.3 样式块）、`index.html`（缓存版本号 `?v=0.29.3`）、`README.md`。

## 四十、剧情与干员条目校对（v0.30.0，2026-12-17）

- **目标**：对 `tools/curated/lore.json` 的 107 条剧情条目与 93 条干员条目做全面校对（时间线 / 因果 / 动机 / 衔接 / 前后设定一致性），并重点核查人物身份判定（遥 与 羽生萌萌香）。

- **身份判定结论**：遥 = 本名紫野遥 = 艺名羽生萌萌香，全库已合并为同一条目——`operators` 中无「萌萌香 / 羽生萌萌香」独立条目，`items` 的 `characters` 无「萌萌香」，仅 `story:act44side` 正文以「萌萌香」称呼，`build-data.mjs` 的 `SPEAKER_ALIAS` 把「萌萌香 / 羽生萌萌香」映射到「遥」；同条目内别名并存检查 18 组为 0 处。

- **修正清单**（依据官方剧情脚本与干员档案 `tools/.cache`）：
  - `main:ep06`：原 `characters` 含 `W`、第 5 节 plot 写「W、凯尔希与 W 的旧识」，但 EP06 全部脚本 0 处出现 W（W 作为说话人最早见于 EP01/02/03/04，EP06 无）；该章实为弑君者戏份（84 条台词）。改写第 5 节为「龙门的追猎」（塔露拉命弑君者刺杀「叛徒」霜星 → 龙门布雾设伏 → 被红与凯尔希截住），`characters` 移除 W、补入 阿米娅（主角）/ 陈 / 弑君者；第 1 节「陈、诗怀雅登城」改为在龙门一侧布控。
  - 名称笔误：`event:dungeon-meshi`「玛露希尔」→「玛露西尔」（官方脚本 643:0）；`story:lone-trail`「克里斯滕」→「克丽斯腾」（447:0）；`main:ep10/11/12`「工人自救会」→「工人自救军」（官方 366:0，脚本 0 处「自救会」）。
  - `story:act44side` 与干员「星熊」：删除无据的「调查仁田街失踪案」表述，改为『回到东国御机，卷入第三次锻冶町抗争』；`world` 补官方年表（1078 年第二次抗争、1099 年第三次抗争）；三船光平备注补「旧名原田金兵卫」（档案《某爱好者自建百科》原文），铁斋去掉无据的「二代目」，惟任刑警备注由「失踪案」改为「铁斋案与二十年前旧案」。
  - `event:crossroads`：组合名「卡彭、甘比诺」拆为两条独立角色（`characters` 不会按顿号拆分）；`main:ep10/11` 费斯特备注补「即干员白铁」，`main:ep11` 的 role 由「登场干员」统一为「主要人物」。

- **身份映射修复（`tools/build-data.mjs`）**：新增 `makeOpResolver()`，`characters[].id` 解析同时查询 `SPEAKER_ALIAS`，使以本名显示的干员（拉维妮娅 / 莱昂图索 / 德米特里 / 费斯特 / 玛嘉烈·临光 / 玛莉娅·临光）详情页人物卡可正常跳转；`SPEAKER_ALIAS` 补入档案可查的本名映射（费斯特→白铁、恩希欧迪斯→银灰、恩雅→初雪、诺希斯→灵知、乔迪→流明、玛嘉烈→耀骑士临光、玛莉娅→瑕光、阿尔图罗→塑心、索娜→焰尾、林雨霞→林、爱布拉娜→死芒、拉芙希妮→焰影苇草、卢西恩→傀影、费德里科→送葬人）与英文代号映射（Logos→逻各斯、Rosmontis→迷迭香、Mantra→真言、Mechanist→机械师、Raidian→电弧、Frost→霜华、Thermal-EX→THRM-EX）。修复前白铁 / 灵知 / 流明 / 瑕光 / 塑心 / 逻各斯 / 真言 / 机械师 / 电弧 / 焰影苇草 的出场索引为 0，现均已接回对应章节。

- **核对后保留（非遗漏）**：`冻河`（剧情中作「费奥多尔」）、`达里奥`（《覆潮之下》说话人标签为「大审判官」）、`叶莉萨维塔女大公`（说话人标签为「叶莉莎女大公」）、`斥罪 / 伺夜`（《叙拉古人》脚本以本名「拉维妮娅 / 莱昂图索」发言）均为合理异名。

- **无法确认 / 未改动**：11 个早期轻量活动条目（`story:grani`、`event:act1dp`、`event:act1switch` 等）本地缓存无对应关卡脚本，无法逐句校对；`main:ep16` 的「叶莉萨维塔」全名与说话人标签「叶莉莎」并存，未强行统一。

- **改动文件**：`tools/curated/lore.json`、`tools/curated/batches/{events-a,main,ops-a,stories-a}.js`、`tools/build-data.mjs`、`assets/js/data/*.js`（重新生成）、`index.html`（`?v=0.30.0`）、`README.md`。

## 四十一、右下角悬浮栏新增「返回上一页」与详情页主题关键词排版（v0.30.1，2026-12-17）

- **悬浮栏新增按钮**：`index.html` 的 `#to-top-dock` 在「回到顶部」左侧新增 `.to-back`（`data-action="go-back"`，44×44，左箭头图标，`aria-label/title` 为「返回上一页」）；展开态由两段变为「返回上一页 + 回到顶部 + 收起」三段，收起态同时隐藏两个主按钮、仅保留 44px 手柄，沿用原有 localStorage 记忆与滚动阈值。
- **返回逻辑**：`assets/js/app.js` 新增 `goBackPage()` 与 `go-back` 点击分支——`history.length > 1` 时调用 `history.back()`；直接打开页面（无历史）时退回首页 `#/`。
- **样式**：`assets/css/base.css` 将 `.to-back` 并入原有按钮基础样式与悬停 / 角标高亮 / 减少动效规则，圆角分配为左侧按钮左圆角、中间按钮直角、手柄右圆角；`assets/css/responsive.css` 手机端三段统一 46px 高、主按钮 46×46；页脚底部让位由 120px 调至 170px 以适配加宽后的悬浮栏。
- **主题关键词**：`assets/css/lore.css` 将主题关键词行（`.lore-hub .lore-themes`）限定在剧情区块内，标签字号由 `.tag` 的 11.5px 提升到 13px（`padding: 5px 13px`、`min-height: 30px`），「主题关键词」标签由 10px 提升到 12px；整行 `flex-direction: row` 横向排列、`align-items: center` 居中对齐、统一 10px 间距。同时将选择器限定为 `.lore-hub` 作用域，避免与 `detail.css` 中玩法详情页同名 `.lore-themes`（主题剧情卡片列）冲突。
- **改动文件**：`index.html`（`?v=0.30.1`）、`assets/css/base.css`、`assets/css/responsive.css`、`assets/css/lore.css`、`assets/js/app.js`、`README.md`。

## 四十二、返回上一页的首页隐藏与卡片定位恢复（v0.30.2，2026-12-17）

- **首页移除返回按钮**：`assets/js/app.js` 新增 `syncBackControl(page)`，路由为 `home` 时把 `#to-back` 从 `#to-top-dock` 中移除，其余页面自动插回最左侧；`base.css` 补 `.to-top:first-child` 左侧圆角，使首页仅剩「回到顶部 + 收起」时仍保持原圆角样式。
- **点击卡片时的返回快照**：在全局链接点击委托中，凡站内 `#/` 链接（非新标签、非同页锚点）均记录来源 hash 的快照——页面滚动位置、目标卡片的链接、卡片视口位置与文档坐标（`returnSnapshots`）。普通点击链接会设 `pendingNavLink`，目标页仍按原逻辑回到页首，不误用旧快照。
- **返回后恢复位置并定位卡片**：`goBackPage()` 调用 `history.back()` 前标记 `returnViaButton`；路由渲染后由 `restoreReturnPosition()` 用 `offsetTop` 链计算卡片文档坐标（不受 `.page` 入场动画 `translateY` 影响），把被点击的卡片还原到点击时的视口位置，并短暂高亮（`.is-return-target`，约 1.9 秒淡出）。浏览器原生后退（非链接点击）同样命中该快照，列表页与详情页之间的返回体验保持一致；无快照时退回既有 `opListReturn` / 页面顶部逻辑。
- **覆盖范围**：主线 / 支线 / 活动 / 玩法 / 干员 / 收藏列表卡片、首页卡片，以及详情页内的人物卡、出场条目、关系卡等链接；筛选项写入 hash 的列表在后退时按原 URL 恢复筛选并精确还原位置。
- **改动文件**：`assets/js/app.js`、`assets/css/base.css`、`index.html`（`?v=0.30.2`）、`README.md`。

## 四十三、页内「返回XX」统一为卡片定位恢复（v0.30.3，2026-12-17）

- **范围**：详情页页首「返回主线剧情 / 返回支线剧情 / 返回活动档案 / 返回玩法分区 / 返回干员档案」（`views-detail.js` 的 `.back-link`），以及完整故事页页首「返回章节介绍 / 返回支线介绍 / 返回活动介绍」与正文加载失败 / 暂无数据时的返回按钮，统一加上 `data-return-link="1"` 标记。
- **逻辑**：`assets/js/app.js` 的链接点击监听识别 `data-return-link` 后，不再按普通链接处理（普通链接置 `pendingNavLink` 并回到页首），而是与悬浮栏「返回上一页」一致：命中 `returnSnapshots[目标 hash]` 时置 `returnViaButton`，路由渲染后调用 `restoreReturnPosition()` 把被点击卡片还原到离开时的视口位置并高亮（`.is-return-target`）；未命中快照（如直接打开详情页）时仍按普通跳转回到页首。
- **来路校验**：新增 `navChain` 记录本次会话的页面访问链（渲染后入栈，按历史回退截断）。只有目标页在当前访问链内且存在快照时才恢复定位，避免从收藏等其他入口进入详情后误用旧快照；普通链接跳转、Ctrl/中键新标签打开等行为不受影响。
- **干员列表兼容**：返回干员档案同时保留原有 `opListReturn` 的筛选条件与排序状态恢复，悬浮栏返回与页内返回定位一致。
- **验证**：主线 / 支线 / 活动 / 玩法 / 干员 / 收藏六个列表逐项测试「点卡片 → 详情 → 页内返回 / 悬浮栏返回」，返回后卡片视口位置与点击前一致（误差 0px）且高亮；完整故事页返回支线介绍回到原详情位置；详情页内点击人物卡进入另一干员详情再返回可还原；首页仍不显示返回按钮，从首页卡片进入详情返回后首页 `#to-back` 不出现。
- **改动文件**：`assets/js/views-detail.js`、`assets/js/app.js`、`index.html`（`?v=0.30.3`）、`README.md`。

## 四十四、筛选状态下列表详情的返回修复（v0.30.4，2026-12-17）

- **问题**：从筛选后的主线列表（如 `#/main?arc=乌萨斯寒潮`）进入详情页（如「怒号光明」）后点击页首「返回主线剧情」或面包屑「主线剧情」，会跳到未筛选的 `#/main` 顶部；同时模板里的详情页面包屑列表链接未标记为返回链接。
- **根因**：筛选状态保存在 URL 查询串中，返回快照按「离开时的完整地址」保存（`#/main?arc=…`），而返回链接只写列表基础地址（`#/main`），定位快照时匹配不到；且筛选通过 `replaceState` 改写 URL 时未同步 `navChain`（访问链），导致带筛选参数的地址不在访问链内。
- **修复 1（`assets/js/app.js`）**：新增 `findReturnSnapshotHash()`，返回链接点击时除精确匹配外，还会从 `navChain` 末尾向前查找同一列表页、带筛选参数且存有快照的地址；命中后若与链接地址不同，则拦截默认跳转并将 hash 切到带参数的地址，`applyRouteFilters()` 据此还原筛选状态，随后仍按快照还原卡片位置与高亮。
- **修复 2（`assets/js/app.js`）**：新增 `replaceHashKeepTrail()`，筛选 chip、搜索框输入、下拉选择、重置筛选等改写 URL 的地方统一调用它，把 `navChain` 末项同步为带参数的地址，保证返回时能匹配到快照。干员列表继续走原有的 `opListReturn` 状态恢复，行为保持一致。
- **修复 3（`assets/js/views-detail.js`）**：主线 / 支线 / 活动 / 玩法 / 干员详情页及完整故事页的面包屑列表链接（含完整故事页的详情页上一级链接）补加 `data-return-link="1"`，与「返回XX」按钮、悬浮栏返回统一逻辑。
- **验证**：主线筛选「乌萨斯寒潮」→「怒号光明」→ 返回主线剧情 / 面包屑 / 悬浮栏返回，均回到 `#/main?arc=…`，筛选 chip 保持、卡片视口位置 443→443（误差 0px）、高亮生效；未筛选主线同样正常。支线（地区筛选）、活动（年份筛选）、玩法（分类筛选）、干员（职业筛选）的返回均保持筛选状态与原卡片位置。
- **改动文件**：`assets/js/app.js`、`assets/js/views-detail.js`、`index.html`（`?v=0.30.4`）、`README.md`。

## 四十五、返回上一页滚动位置恢复的持久化与多拍校准（v0.30.5，2026-12-17）

- **背景**：v0.30.2–v0.30.4 已实现列表 → 详情返回的卡片定位恢复，但返回快照只保存在内存 `returnSnapshots` 与 `navChain` 中；详情页被刷新、或浏览器从缓存恢复页面后快照丢失，返回会退回页首。
- **改动 1 · 会话级持久化（`assets/js/app.js`）**：新增 `RETURN_STORE_KEY = "tfg.return.v1"` 与 `saveReturnStore()` / `loadReturnStore()`，把返回快照与访问链同步写入 `sessionStorage`（按标签页隔离），在启动时、`captureReturnSnapshot()`、`replaceHashKeepTrail()`、路由更新访问链后写回；隐私模式或存储异常时静默降级为纯内存。详情页刷新后再点返回，仍可还原列表滚动位置与卡片高亮。
- **改动 2 · 多拍校准（`assets/js/app.js`）**：抽出 `alignReturnPosition()`，`restoreReturnPosition()` 除首帧同步定位外，再在下一帧、140ms、420ms 各校准一次（受 `scrollRestoreSeq` 令牌保护，新导航会取消旧校准），抵消入场动画、字体与封面图加载引起的文档高度变化。
- **覆盖范围**：支线剧情、主线剧情、活动档案、玩法分区、干员档案、我的收藏列表，以及详情页内联返回、面包屑列表链接、完整故事页返回与悬浮栏「返回上一页」、浏览器原生后退；带筛选参数的列表（如 `#/stories?region=…`）同步恢复筛选状态与滚动位置。
- **验证**：无头浏览器逐项回归——支线列表滚动后点击「众生行记」再经悬浮按钮 / 页内「返回支线剧情」/ 浏览器后退返回，卡片视口位置均为 392/399/391 → 392/399/391（误差 0px）并高亮；主线、活动、玩法、干员、收藏五类列表与筛选态全部通过；详情页刷新后再返回同样还原（377 → 377）。
- **其他**：`index.html` 静态资源版本提升为 `?v=0.30.5`；清理了项目根目录下一个 0 字节的误建文件 `1`。


## 四十六、干员详情种族字段、首页展示框主题立绘与资料分区五卡背景轮播（v0.31.0，2026-12-17）

- **干员详情页 · 剧情出场 → 种族**（`assets/js/views-detail.js`）：首屏 `.fact-grid` 第 6 格由「剧情出场 N 段 / —」改为「种族」并显示 `o.race`（缺失时显示 `—`）；侧栏「条目信息」中的同名字段同步改为「种族」。正文的「关键剧情出场 / 剧情出场」列表区块保留。441 位干员中 8 位机械 / 特殊单位无种族字段，显示 `—`。
- **首页右侧展示框 · 五类内容主题立绘**（`assets/js/views.js`、`assets/css/entry-bg.css`）：`V.heroSlides()` 为五个展示项补充 `art` 字段——主线 / 支线 / 联动取 `chapter-art` 映射的对应期立绘，集成战略与卫戍协议取 `mode-art` 最新一期主题图；`V.heroFeature()` 在 `.tf-backdrop` 内新增 `.tf-bg-art` 图层，保留原 CSS 主题纹样、轮廓大字与渐变蒙版，图片自左侧渐隐并压暗，文字层始终位于最上。`initHeroHover()` 预载其余四项立绘，切换展示时以 `tfArtIn` 淡入。
- **资料分区五张入口卡片 · 背景立绘轮播**（`assets/js/views.js`、`assets/js/app.js`、`assets/css/entry-bg.css`）：
  - 每张 `.entry-card` 内新增 `.entry-bg` 图层，按卡片类型轮播：干员档案 10 位热门干员精英二立绘（阿米娅 / 陈 / 银灰 / 能天使 / 星熊 / 史尔特尔 / 泥岩 / 浊心斯卡蒂 / 维什戴尔 / 丰川祥子）、主线剧情 5 张经典篇章立绘（EP17 / EP14 / EP08 / EP06 / EP01）、支线剧情 5 张经典立绘（时间啊，向前！/ 巴别塔 / 孤星 / 叙拉古人 / 众生行记）、活动档案 5 张联动立绘（P3R / 彩虹六号 / 怪物猎人 / 迷宫饭 / Ave Mujica）、玩法分区 8 个玩法最新一期主题立绘（is / stronghold / ra / cc / sss / coop / bossrush / vecbreak）。
  - 交互：每 4.2s 推进一张，`.entry-bg-slide` 以 1.15s 透明度 + 6.8s 缓慢缩放交叉淡入；鼠标悬停或键盘聚焦卡片区、搜索 / 导航浮层打开、页面不可见时暂停；离开首页即停止定时器；`prefers-reduced-motion: reduce` 下不启动轮播，仅保留首张。
  - 可读性与布局：卡片原有尺寸 / 内边距 / 网格完全不变（1440 宽下均为 226×330）；深色三卡叠加 0.94 / 0.84 / 0.95 的深色蒙版并略提亮正文与页脚标签，亮黄 / 米白两卡对图片做灰阶去色并叠加 0.8–0.94 提色蒙版、略提英文副题与标签不透明度。逐像素采样 5 卡共 33 张幻灯片与 5 帧展示框，正文字号 13.5px 的 5% 最差分位对比度最低 4.79:1（深色三卡 4.79–5.11，亮色两卡 5.10–5.93），展示框最低 6.46:1。
  - 素材：新增 `tools/fetch-entry-art.py`，从 arknights.wiki.gg 拉取 640px 精英二立绘并按 RGBA 转 WebP（quality 78）输出到 `assets/img/entry-art/*.webp`（10 张合计约 1.1MB），源 PNG 存放于 `tools/source/entry-art/`；剧情 / 活动 / 玩法立绘直接复用现有 `assets/img/chapter-art` 与 `assets/img/mode-art`。
- **验证**：无头浏览器实测首页五个展示框依次切换背景图均加载成功、入口卡片轮播推进与悬停暂停、减少动效静止、移动端 390px 布局正常、点击入口卡片跳转正常、干员详情「种族」字段（阿米娅「卡特斯/奇美拉」、无种族单位显示「—」）；页面无脚本错误。
- **改动文件**：`assets/js/views.js`、`assets/js/views-detail.js`、`assets/js/app.js`、`assets/css/entry-bg.css`（新增）、`assets/img/entry-art/*.webp`（新增 10 张）、`tools/fetch-entry-art.py`（新增）、`index.html`（`?v=0.31.0`，并引入 `entry-bg.css`）、`README.md`。


## 四十七、整体加载性能优化与干员精英二立绘本地化（v0.32.0，2026-12-17）

- **瓶颈定位（改前实测）**：
  - **立绘链路**：干员详情页主视觉（`a2`，精英二立绘）与列表卡片（`a1`）全部指向 `arknights.wiki.gg` 的 960px PNG（当日实测阿米娅 1.06MB / 原始图 3.68MB，图片 CDN 仅 `cache-control: max-age=14440`，约 4 小时），跨域 TTFB 约 1.0s，单连接下载耗时 1.7–13.7s；441 位干员的 `a1/a2` 与 180px 头像（`e1/e2`，848 张）均依赖该链路，列表与详情都受影响。
  - **关键路径脚本**：`index.html` 首屏同步加载 16 个脚本合计 11.64MB，其中 `archives.js` 4.76MB 只在干员详情页使用、`fullstories.js` 4.52MB 只在活动完整故事阅读页使用，却阻塞所有页面的解析与首次渲染。
  - **列表渲染**：`#/operators` 一次插入 441 张卡片并完成整页布局，主线程长任务约 520ms（路由渲染至稳定约 1.07s）。
- **优化 1 · 立绘 / 头像本地优化版 WebP（核心）**：
  - 新增 `tools/fetch-portrait-local.mjs`（并发 20 拉取原图，失败重试，原始 PNG 缓存到系统临时目录、可续传）与 `tools/build-portrait-local.py`（Pillow 压缩，生成清单）。产出 `assets/img/portraits/` 共 1730 张 WebP（合计 92.7MB）：精英二 `-e2.webp` 441 张（最大宽 800、质量 72，平均 123KB，阿米娅 150KB）、精英一 `-a1.webp` 441 张（最大宽 640、质量 68，平均 72KB；档案卡片立绘框实测约 651×660，640px 基本 1:1）、180px 头像 `-icon.webp` / `-icon2.webp` 848 张（质量 82，平均 11KB）。仅有单立绘的干员 `-e2` 由 `a1` 生成，两处仍共用同一张。
  - 生成 `assets/js/data/portrait-local.js`（`window.ARK_PORTRAITS_LOCAL`，441 条，80KB）。`assets/js/core.js` 的 `avatarPick / artPick` 改为**本地清单优先、远程原图兜底**：`localPortrait(id,key)` 查本地路径，`artImg / avatarImg` 在本地地址上附加 `data-remote-src` 远程回退地址；`app.js` 的图片 `error` 监听先换回远程原图，远程也失败才标记 `is-broken` 交由主题字形兜底。详情页 / 列表 / 放大浮层 / 关系卡 / 搜索与收藏等所有立绘位统一走这套函数。
  - 新增可选 `_headers`（Netlify / Cloudflare Pages 等静态托管适用）：`/assets/img/portraits/*` 等图片目录 `max-age=31536000, immutable`，CSS / JS 1 小时协商缓存；GitHub Pages 会忽略该文件，沿用其默认协商缓存。
- **优化 2 · 加载时机与优先级**：
  - `core.js` 新增 `TFG.preloadPortrait(id,tier)`（同一地址只预载一次、`decoding=async`）；`app.js` 在 `pointerover / focusin / touchstart` 命中 `a[href^="#/detail/operator/"]` 或 `.op-card / .related-op` 时预取精英二立绘，鼠标移入卡片即开始拉图、点击时直接命中缓存。
  - 详情页立绘保持 `loading="eager" fetchpriority="high" decoding="async"` 并保留 `width/height` 占位（无布局偏移）；放大浮层复用同一本地地址不重复下载。
  - 干员列表前 8 张卡片（首屏可见范围）改为 `eager + fetchpriority="high"`，其余 433 张维持 `loading="lazy"`，避免 441 张图同时抢占带宽。
- **优化 3 · 非关键数据按需加载（`assets/js/app.js`）**：
  - `archives.js` 从 `index.html` 移除：进入干员档案列表后在浏览器空闲时预载；直达干员详情页时立即载入，载入期间「档案履历 / 官方档案 / 语音记录」先显示占位说明（`data-archives-pending`），加载完成后**原位补全**（`refreshOperatorDetailInPlace()`：保留滚动位置、关闭入场与立绘动画重播、不跳回页首）；加载失败时提供「重新加载」按钮；加载完成后重建检索索引使档案文本可被搜索。
  - `fullstories.js` 从 `index.html` 移除：仅在进入已收录官方脚本的活动完整故事页时载入（`loadFullStories()`），复用于主线 / 支线的分块加载与占位 / 失败重试流程；无脚本的活动不加载该文件。
- **优化 4 · 首屏脚本与列表渲染**：
  - `index.html` 全部 15 个首屏脚本统一加 `defer`（保持顺序执行，不阻塞 HTML 解析与首次绘制），并引入 `portrait-local.js`。
  - `assets/css/content.css` 为 `.op-card` 增加 `content-visibility: auto` 与 `contain-intrinsic-size: auto 500px`（≤640px 媒体查询下 480px，与卡片固定高度一致），屏外卡片跳过布局与绘制，不改变页面总高度。
- **优化效果（无头 Edge 实测，禁外网对照）**：
  - 首屏 JS：16 个 / 11,637,268 字节 → 15 个 / 2,448,811 字节（**-79%**）；首页、干员列表、活动详情均不再请求 `archives.js / fullstories.js`（仅列表空闲时按需拉取一次 archives）。
  - 干员列表路由渲染（两次 rAF）：约 **1074ms → 118–129ms**，主线程长任务约 519ms → 62–70ms；441 张卡片全部本地 WebP，首屏 8 张加载完成 640px 宽。
  - 列表点击进入详情：hash 变化到立绘加载并完成两帧绘制约 **152ms**（同机对比改前立绘单请求 1.7s 以上）；路由同步渲染约 80ms、绘制约 87ms。立绘请求耗时约 5ms；阿米娅精英二 150KB（改前远程 960px PNG 1.06MB / Cloudflare WebP 806KB），平均 123KB。
  - 本地立绘模式下页面**零外部图片请求**（仅本地文件加载失败时才回退 `arknights.wiki.gg`）；`file://` 直接打开同样生效。
- **验证**：
  - 综合脚本 30/30 通过：首屏资源与体积、列表 441 卡 / eager-lazy 分布 / 悬停预载、点击详情立绘 152ms、直达详情立绘 286ms 且早于档案加载、档案延迟 900ms 时先占位后原位补全且滚动 650→650、立绘展示框 770×859 与改前一致、放大浮层打开关闭、本地失败回退远程原图、活动完整故事按需加载与无脚本活动不加载、移动端 390px 无横向溢出、`file://` 正常、全程 0 脚本错误 / 0 个 4xx。
  - 返回定位回归：桌面端详情返回列表 4066→4066（高亮 1 个）、移动端 4194→4194；列表总高度 58,726px 与改前一致（`contain-intrinsic-size` 与实际高度吻合）。
  - 视觉抽检：首页展示框立绘正常、干员列表卡片与详情页立绘位置 / 裁切 / 蒙版无变化、移动端详情正常。
- **改动文件**：`index.html`（`?v=0.32.0`，脚本 `defer`、移除 `archives.js / fullstories.js`、引入 `portrait-local.js`）、`assets/js/core.js`、`assets/js/views.js`、`assets/js/views-detail.js`、`assets/js/app.js`、`assets/css/content.css`、`assets/js/data/portrait-local.js`（新增）、`assets/img/portraits/*.webp`（新增 1730 张）、`tools/fetch-portrait-local.mjs`（新增）、`tools/build-portrait-local.py`（新增）、`_headers`（新增，可选）、`README.md`。
- **维护说明**：若 `portraits.js` 重新生成或新增干员，先运行 `node tools/fetch-portrait-local.mjs` 再运行 `python tools/build-portrait-local.py`，即可增量补齐本地 WebP 与清单；缺失项自动回退远程原图。

## 四十八、GitHub 部署与访问（v0.32.0，2026-12-17）

- **仓库**：<https://github.com/biran820/arknights-tfg>（公开，默认分支 `main`）
- **线上访问**：<https://biran820.github.io/arknights-tfg/>（GitHub Pages，来源 `main` 分支根目录 `/`，已强制 HTTPS）
- **提交内容**：2080 个文件 / 138.0MB —— `index.html`、`assets/`（css / js / img，含 1730 张本地 WebP 立绘与头像）、`tools/`（数据构建与抓取脚本、`tools/curated/` 编辑数据）、`README.md`、`_headers`、`.nojekyll`、`.gitignore`、`.gitattributes`。
- **排除项（已写入 `.gitignore`，仅本地保留）**：`.tmp-bg/`（281MB 背景生成临时目录）、`.workbuddy/`、`tools/.cache/`（158MB 上游抓取缓存）、`tools/source/`（12MB 原始 PNG）、`tools/__pycache__/`，以及未上线草稿 `sample-v0.6.html` / `sample-v0.8.html` 与仅其引用的 `assets/css/sample-v0.6.css` / `assets/css/sample-v0.8.css`。
- **路径与入口**：`index.html` 内 26 处资源引用全部为相对路径（`assets/...` 或 `assets/...?v=0.32.0`），无 `/assets` 绝对路径，因此部署在项目子路径 `/arknights-tfg/` 下可直接运行；全站为 Hash 路由，不依赖服务端重写；`.nojekyll` 关闭 GitHub Pages 的 Jekyll 处理。
- **缓存说明**：`_headers` 仅对 Netlify / Cloudflare Pages 生效，GitHub Pages 会忽略；GitHub Pages 沿用其 CDN 缓存策略（HTML 约 10 分钟，静态资源按 `?v=` 版本号区分），更新后若浏览器仍是旧样式，确认 `index.html` 的 `?v=` 版本号已提升即可。
- **更新流程**：修改本地文件 → `git add -A` → `git commit -m "..."` → `git push origin main`；Pages 会自动重新构建（通常 30–60 秒）。
- **部署后核对**：远端 `main` HEAD 与本地提交一致；线上入口 26 个引用资源全部返回 200；草稿文件（`sample-v0.6.html`、`assets/css/sample-v0.6.css`）返回 404；Pages 最新构建状态 `built`，对应提交 `6d2bc41`。
