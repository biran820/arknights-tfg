/*
 * 泰拉攻略站 · 数据聚合入口
 * 各内容模块由 tools/build-data.mjs 生成到 assets/js/data/ 下，在此统一聚合。
 * 数据版本：官方游戏数据表（CN 服）+ PRTS Wiki + 官方剧情脚本，生成于 2026-12-15。
 * v0.3：新增干员官方档案/语音（archives）与剧情解析数据（各条目的 lore / cast / appearances）。
 * v0.3.1：全量剧情解析（107 条主线/支线/活动）与 91 位干员的角色档案补齐。
 * v0.3.2：活动完整故事（ARK_FULL_STORIES）——40 项活动 ↔ 完整故事映射，29 项含官方剧情脚本全文，11 项玩法归档以占位提示说明。
 * v0.4：完整故事扩展至主线 17 章与支线 50 篇（按需分块 ARK_FS_CHUNKS，统一阅读页）；干员头像与立绘映射（ARK_PORTRAITS）；主线 / 支线 / 活动的主题背景（ART_THEMES）。
 * v0.5：干员立绘映射补充精英一 / 精英二全身立绘（a1 / a2，含原始宽高比），档案卡片改为「图像 7 : 文字 3」并固定展示精英一立绘，干员详情页固定展示精英二立绘并放大融入页面背景；取消精英一 / 精英二随机切换。
 * v0.5.1：补齐蕾缪安独立精英一立绘（File:Lemuen.png，781×1192；此前抓取跟随重定向误拿到 NPC 文件导致缺失），全部 441 位干员的精英一立绘升级为 960px 高清版本（原图不足 960px 的取原图），普通立绘 441 / 精英二立绘 407。
 * v0.6：档案卡片改为图像区 : 文字区 = 1 : 1，立绘按 2.65× 放大取景「胸口以上」并精确居中；详情页精英二立绘迁入 860px 目标区（水平 / 垂直双向居中、放大并加深与背景融合），文字区底色与对比度同步调整。
 */
(function () {
  "use strict";
  window.ARK_DATA = {
    meta: {
      siteName: "泰拉攻略站",
      siteEn: "TERRA FIELD GUIDE",
      version: "v0.7 分栏详情版",
      updated: "2026.12",
      generated: "2026-12-16",
      gameData: "CN 2.8.01",
      span: "2019—2026",
      years: [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
      disclaimer: "本站为玩家向纯前端项目，与鹰角网络无隶属关系。干员数据、官方档案与语音、关卡与活动基础数据整理自官方游戏数据表（CN 服）与 PRTS Wiki；剧情解析由编辑通读官方剧情脚本后撰写，包含关键结局与人物真相，人物出场与台词统计来自官方剧情文本；主线、支线与活动的完整故事正文来自官方剧情脚本全文（按剧情顺序整理，保留对话与旁白、省略舞台指令与演出参数），无脚本的条目以占位提示说明；干员头像与立绘映射自 arknights.wiki.gg（Arknights Terra Wiki），加载失败时以字形兜底；编辑内容仅代表整理者观点，具体数值、关卡机制与活动排期请以游戏内及官方公告为准。"
    },
    operators: window.ARK_OPERATORS || [],
    archives: window.ARK_ARCHIVES || {},
    portraits: window.ARK_PORTRAITS || {},
    mainChapters: window.ARK_MAIN || [],
    sideStories: window.ARK_STORIES || [],
    events: window.ARK_EVENTS || [],
    fullStories: window.ARK_FULL_STORIES || {},
    modes: window.ARK_MODES || []
  };
})();
