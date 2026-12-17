/* ==========================================================================
   泰拉攻略站 · 核心层（配置 / 状态 / 工具 / 收藏 / 检索索引）
   ========================================================================== */
(function () {
  "use strict";

  var D = window.ARK_DATA || { meta: {}, operators: [], mainChapters: [], sideStories: [], events: [], modes: [] };
  var TFG = window.TFG = window.TFG || {};
  TFG.data = D;
  if (!D.modes) D.modes = [];
  if (!D.archives) D.archives = {};

  TFG.CLASSES = ["先锋", "近卫", "重装", "狙击", "术师", "医疗", "辅助", "特种"];
  TFG.RARITIES = ["全部", "6", "5", "4", "3", "2", "1"];
  TFG.STORY_DIFFICULTIES = ["全部", "轻松", "中等", "偏高", "待校对"];
  TFG.EVENT_TYPES = {
    collab: { label: "联动活动", short: "联动", en: "CROSSOVER" },
    mini: { label: "小型活动", short: "小型", en: "MINI STORY" },
    special: { label: "特别行动", short: "特别", en: "SPECIAL OP" }
  };
  TFG.KINDS = {
    operator: { label: "干员", badge: "干员", section: "operators", sectionLabel: "干员档案" },
    main: { label: "主线", badge: "主线", section: "main", sectionLabel: "主线剧情" },
    story: { label: "支线", badge: "支线", section: "stories", sectionLabel: "支线剧情" },
    event: { label: "活动", badge: "活动", section: "events", sectionLabel: "活动档案" },
    mode: { label: "玩法", badge: "玩法", section: "modes", sectionLabel: "玩法分区" }
  };

  TFG.OP_THEMES = {
    silverash: { a: "#DCE7EC", b: "#5E7E8C", ink: "#0E1A20" },
    eyjafjalla: { a: "#FFB36B", b: "#8B3E2B", ink: "#2A120B" },
    exusiai: { a: "#FFD84D", b: "#B35B16", ink: "#211405" },
    saria: { a: "#FF8A5C", b: "#7A2E36", ink: "#210C0B" },
    nightingale: { a: "#D9F2E6", b: "#4E8175", ink: "#0D211B" },
    bagpipe: { a: "#F0C97A", b: "#6A5730", ink: "#1E1706" },
    surtr: { a: "#FF6B4A", b: "#5A1F28", ink: "#26090A" },
    mudrock: { a: "#D0B28A", b: "#5A4434", ink: "#1D140B" },
    mountain: { a: "#E5E0D2", b: "#6B6E5E", ink: "#15170F" },
    thorns: { a: "#FFD35A", b: "#8C5A13", ink: "#231602" },
    mlynar: { a: "#E8D9A8", b: "#7A6A3A", ink: "#1D1707" },
    phantom: { a: "#C9B8E8", b: "#4A3B6B", ink: "#150F24" },
    suzuran: { a: "#FFE08A", b: "#A05A2C", ink: "#271604" },
    amiya: { a: "#8FD3FF", b: "#254E86", ink: "#08182B" },
    "reed-alter": { a: "#FF9F7A", b: "#7A3034", ink: "#260D0A" },
    myrtle: { a: "#B9E4C9", b: "#3F7259", ink: "#0B2015" },
    saileach: { a: "#A8D8F0", b: "#3A5F7A", ink: "#081722" },
    shu: { a: "#BFD98A", b: "#3F572A", ink: "#101A08" },
    oxi: { a: "#FF8A57", b: "#6B1F21", ink: "#260A07" },
    tocka: { a: "#C2E8F7", b: "#2E5368", ink: "#0A1C26" },
    alga: { a: "#F1D38A", b: "#6A5026", ink: "#221A08" },
    helage: { a: "#E4CBA3", b: "#68492F", ink: "#1F120A" },
    kalts: { a: "#8FE3D2", b: "#1B4B4A", ink: "#06201E" },
    chen: { a: "#6FDCCB", b: "#154540", ink: "#06201C" },
    theresia: { a: "#F3C7E0", b: "#5E2C53", ink: "#23101F" }
  };
  TFG.DEFAULT_OP_THEME = { a: "#D5DDD2", b: "#4B5B52", ink: "#101713" };

  TFG.REGION_THEMES = {
    "卡西米尔": { a: "#E8C15A", b: "#5A4418", ink: "#211806" },
    "汐斯塔": { a: "#FF9A74", b: "#6E2A2E", ink: "#2A0E0C" },
    "龙门": { a: "#63D8C6", b: "#14443F", ink: "#06201C" },
    "炎": { a: "#FF7657", b: "#5A1C18", ink: "#280A07" },
    "卡兹戴尔": { a: "#B8A4FF", b: "#33265E", ink: "#150E2A" },
    "莱塔尼亚": { a: "#93AEFF", b: "#23315F", ink: "#0B132B" },
    "萨尔贡": { a: "#E6B45E", b: "#5A3A16", ink: "#231606" },
    "哥伦比亚": { a: "#A6CADB", b: "#284452", ink: "#0C1B22" },
    "伊比利亚": { a: "#66CBE8", b: "#123F55", ink: "#061C27" },
    "玻利瓦尔": { a: "#C1DF72", b: "#34451C", ink: "#141D08" },
    "谢拉格": { a: "#BDE7F3", b: "#294E60", ink: "#0B1E27" },
    "拉特兰": { a: "#F0D99A", b: "#5B4A22", ink: "#231B08" },
    "叙拉古": { a: "#E48393", b: "#54202D", ink: "#270C12" },
    "维多利亚": { a: "#E3A1B5", b: "#3D2A42", ink: "#1C1020" },
    "阿戈尔": { a: "#77D9D0", b: "#174A5C", ink: "#062027" },
    "米诺斯": { a: "#D7C378", b: "#47401F", ink: "#1C1908" },
    "其他": { a: "#C6CEC4", b: "#3D4A43", ink: "#111713" }
  };
  TFG.DEFAULT_REGION_THEME = { a: "#C6CEC4", b: "#3D4A43", ink: "#111713" };

  TFG.MODE_THEMES = {
    is: { a: "#7DE0CC", b: "#134A46", ink: "#05211E" },
    stronghold: { a: "#FFB45C", b: "#662F1C", ink: "#241006" },
    ra: { a: "#D7C378", b: "#4A3C1A", ink: "#1C1707" },
    cc: { a: "#FF7965", b: "#5C1E22", ink: "#26090B" },
    sss: { a: "#93AEFF", b: "#25305F", ink: "#0B122B" },
    coop: { a: "#86E0CF", b: "#1D4A52", ink: "#062027" },
    bossrush: { a: "#E48393", b: "#4E1F30", ink: "#260C14" },
    vecbreak: { a: "#C6B2FF", b: "#3A2C6E", ink: "#130D26" }
  };
  TFG.DEFAULT_MODE_THEME = { a: "#D5DDD2", b: "#4B5B52", ink: "#101713" };

  TFG.EVENT_THEMES = {
    collab: { a: "#FF8B5C", b: "#7A2338", ink: "#2A0E12" },
    mini: { a: "#86E0CF", b: "#17524B", ink: "#06201C" },
    special: { a: "#C6B2FF", b: "#3E2D72", ink: "#130D26" }
  };

  /* ---------- 列表筛选状态 ---------- */
  TFG.state = {
    op: { q: "", cls: "全部", rarity: "全部", sort: "default" },
    story: { q: "", region: "全部", difficulty: "全部", sort: "newest" },
    event: { q: "", year: "全部", type: "all", sort: "newest" },
    mode: { q: "", cat: "全部" },
    main: { arc: "全部" },
    saved: { type: "all" },
    homeYear: null,
    heroIndex: 0
  };

  /* ---------- 基础工具 ---------- */
  TFG.qs = function (sel, root) { return (root || document).querySelector(sel); };
  TFG.qsa = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  TFG.esc = function (value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  };

  TFG.pad2 = function (n) { return String(n).padStart(2, "0"); };
  TFG.stars = function (n) { return "★".repeat(Number(n) || 0); };

  TFG.norm = function (value) {
    return String(value == null ? "" : value).toLowerCase().replace(/\s+/g, "");
  };

  TFG.matches = function (text, query) {
    var q = String(query || "").trim();
    if (!q) return true;
    var hay = TFG.norm(text);
    return q.split(/\s+/).filter(Boolean).every(function (term) { return hay.indexOf(TFG.norm(term)) !== -1; });
  };

  TFG.unique = function (arr) {
    var seen = {}, out = [];
    arr.forEach(function (v) { if (!seen[v]) { seen[v] = true; out.push(v); } });
    return out;
  };

  TFG.opTheme = function (id) { return TFG.OP_THEMES[id] || TFG.DEFAULT_OP_THEME; };
  TFG.regionTheme = function (region) { return TFG.REGION_THEMES[region] || TFG.DEFAULT_REGION_THEME; };
  TFG.eventTheme = function (type) { return TFG.EVENT_THEMES[type] || TFG.EVENT_THEMES.mini; };
  TFG.eventType = function (type) { return TFG.EVENT_TYPES[type] || TFG.EVENT_TYPES.mini; };
  TFG.modeTheme = function (id) { return TFG.MODE_THEMES[id] || TFG.DEFAULT_MODE_THEME; };

  /* ==========================================================================
     主题背景：主线 / 支线 / 活动的专属配色与纹样母题（v0.4）
     配色参考各期活动的 PV 与平面设计：a = 亮色主强调，b = 深色底衬，ink = 亮色上的文字色
     母题 motif：hazard（警示斜纹）/ rings（同心环）/ split（斜切双色）/ dots（星点）/ chevron（棱角）
     ========================================================================== */
  TFG.ART_THEMES = {
    main: {
      ep01: { a: "#f2e33b", b: "#463c0e", ink: "#14150a" },
      ep02: { a: "#ffcf4d", b: "#3f2a12", ink: "#1c1405" },
      ep03: { a: "#6fe6d3", b: "#0f3a3a", ink: "#06211f" },
      ep04: { a: "#ff8552", b: "#431a12", ink: "#260d07" },
      ep05: { a: "#ff6b9e", b: "#3d1428", ink: "#260a16" },
      ep06: { a: "#ffd24a", b: "#4a1618", ink: "#1f0d09" },
      ep07: { a: "#ffb454", b: "#44200f", ink: "#221004" },
      ep08: { a: "#ffe9a6", b: "#3a2c10", ink: "#1f1705" },
      ep09: { a: "#8fd3ff", b: "#142c48", ink: "#07182a" },
      ep10: { a: "#ff6f5e", b: "#41110f", ink: "#260908" },
      ep11: { a: "#ff9f55", b: "#3b1e10", ink: "#220f06" },
      ep12: { a: "#b9a2ff", b: "#241b47", ink: "#100b26" },
      ep13: { a: "#dd8bff", b: "#2e1440", ink: "#180a24" },
      ep14: { a: "#aef0ff", b: "#10313d", ink: "#05202b" },
      ep15: { a: "#86f0dd", b: "#0d2f2d", ink: "#04201f" },
      ep16: { a: "#ffd27a", b: "#2f2254", ink: "#1d1433", motif: "split" },
      ep17: { a: "#ff6a66", b: "#3a1014", ink: "#24080a" }
    },
    story: {
      "act56side": { a: "#c7b8ff", b: "#1b1c44", ink: "#0e0e26" },
      "act55side": { a: "#ffb37a", b: "#1f3247", ink: "#24160a" },
      "act52side": { a: "#7fd8e8", b: "#123047", ink: "#06202e" },
      "act53side": { a: "#d6e86b", b: "#33401a", ink: "#1c2309" },
      "act51side": { a: "#ff9b8a", b: "#3d1a22", ink: "#260d12" },
      "ci-sui-xing": { a: "#ff7657", b: "#4a1714", ink: "#280a08" },
      "yasainus-revenge": { a: "#d7c378", b: "#3f3518", ink: "#211b08" },
      "unpromised-land": { a: "#a8c6d8", b: "#1f2c3d", ink: "#0b1620" },
      "act46side": { a: "#bde7f3", b: "#1f3d4d", ink: "#081e27" },
      "act44side": { a: "#c9b38a", b: "#33261a", ink: "#1d140a" },
      "act43side": { a: "#ff5f7a", b: "#3c0f22", ink: "#250812" },
      "act42side": { a: "#f0d99a", b: "#453415", ink: "#231a06" },
      "act41side": { a: "#ff8f6b", b: "#3a1512", ink: "#240b09" },
      "xiang-jian-huan": { a: "#ff9a5c", b: "#45170f", ink: "#260c06" },
      "act39side": { a: "#66cbe8", b: "#0f3547", ink: "#051f2b" },
      "act38side": { a: "#e48393", b: "#43131f", ink: "#270a12" },
      "act37side": { a: "#ffa25e", b: "#3a1b16", ink: "#240e08" },
      "act35side": { a: "#ffc15e", b: "#45280f", ink: "#241405" },
      "path-of-life": { a: "#77d9d0", b: "#0e3a47", ink: "#04222a" },
      "babel": { a: "#b8a4ff", b: "#241a45", ink: "#110b26" },
      "here-a-people-sows": { a: "#d8c87a", b: "#3a2f12", ink: "#1f1806" },
      "silverheart-train": { a: "#c6ecff", b: "#1c3a4d", ink: "#071e2a" },
      "zwillingsturme-im-herbst": { a: "#93aeff", b: "#1f2a55", ink: "#0b102a" },
      "act28side": { a: "#a6cadb", b: "#1f3742", ink: "#0b1d25" },
      "act27side": { a: "#ff9a74", b: "#441c20", ink: "#260f10" },
      "act26side": { a: "#f2dfa6", b: "#3f3217", ink: "#211a08" },
      "lone-trail": { a: "#9fd8ff", b: "#14283c", ink: "#081826" },
      "deng-lin-yi": { a: "#ff8a5a", b: "#3f1610", ink: "#250b07" },
      "what-the-firelight-casts": { a: "#ffb56b", b: "#3b1c1a", ink: "#240f0a" },
      "il-siracusano": { a: "#e08a98", b: "#40141e", ink: "#260a11" },
      "act20side": { a: "#ffcf5e", b: "#4a3412", ink: "#241a05" },
      "act19side": { a: "#a8e07a", b: "#1e3a1c", ink: "#0d1d0a" },
      "act18side": { a: "#a5b4ff", b: "#232a52", ink: "#0c1029" },
      "stultifera-navis": { a: "#58c2d8", b: "#0d2f42", ink: "#041c28" },
      "act16side": { a: "#edda9c", b: "#3e3215", ink: "#211a07" },
      "invitation-to-wine": { a: "#ff8058", b: "#42140f", ink: "#260a07" },
      "break-the-ice": { a: "#b9e3f0", b: "#203c4a", ink: "#081c24" },
      "near-light": { a: "#e8c15a", b: "#453310", ink: "#231a05" },
      "dossoles-holiday": { a: "#ffcc5c", b: "#143b36", ink: "#201a05" },
      "under-tides": { a: "#5fc6e0", b: "#0c2f3f", ink: "#041c27" },
      "act18d0": { a: "#b9b08f", b: "#2f2a1d", ink: "#1b180e" },
      "who-is-real": { a: "#e9b877", b: "#3a2312", ink: "#221206" },
      "mansfield-break": { a: "#9fbfd0", b: "#1d3340", ink: "#0a1a22" },
      "maria-nearl": { a: "#e6bf60", b: "#3f3012", ink: "#211806" },
      "act12d0": { a: "#c1df72", b: "#293a14", ink: "#151f08" },
      "twilight-of-wolumonde": { a: "#93a8f0", b: "#1e2750", ink: "#0b1028" },
      "darknights-memoir": { a: "#a996ff", b: "#221842", ink: "#100b24" },
      "code-of-brawl": { a: "#63d8c6", b: "#103833", ink: "#061f1c" },
      "heart-of-surging-flame": { a: "#ff9558", b: "#401a1c", ink: "#260d0c" },
      "grani": { a: "#e6c15c", b: "#3f3110", ink: "#211a05" }
    },
    event: {
      "p3r": { a: "#7fd4ff", b: "#162a5e", ink: "#071634" },
      "mh-second": { a: "#ffb35c", b: "#3d1c12", ink: "#240e07" },
      "ave-mujica": { a: "#d59bff", b: "#2b1238", ink: "#170a20" },
      "dungeon-meshi": { a: "#ffc56e", b: "#3f2a12", ink: "#241605" },
      "r6s-lucent": { a: "#ff9152", b: "#22262a", ink: "#1a0d05" },
      "mh-flame": { a: "#ff8f4a", b: "#3d1a10", ink: "#240c05" },
      "r6s-originium": { a: "#ff9a5c", b: "#2e2220", ink: "#240c06" },
      "luoxiaohei": { a: "#8fe8c8", b: "#1b3a33", ink: "#061f1a" },
      "act9switch": { a: "#ff8ac7", b: "#3c1440", ink: "#250a26" },
      "rilakkuma": { a: "#ffcf7a", b: "#4a3216", ink: "#241805" },
      "act5switch": { a: "#ffa8b8", b: "#3f1a2a", ink: "#260d16" },
      "act3switch": { a: "#ff9ecf", b: "#3a1733", ink: "#240b1f" },
      "act2switch": { a: "#d9b36a", b: "#2d2312", ink: "#1e1606" },
      "act1switch": { a: "#86b6ff", b: "#131f45", ink: "#070f27" },
      "act21mini": { a: "#8fe07a", b: "#1f3a16", ink: "#0d1d08" },
      "crossroads": { a: "#d6c9a0", b: "#2e2a20", ink: "#1c1910" },
      "act19mini": { a: "#b9c6e8", b: "#20263f", ink: "#0c1022" },
      "act18mini": { a: "#ffb27a", b: "#3a1e1a", ink: "#240f0a" },
      "act17mini": { a: "#ff9a50", b: "#3c1a12", ink: "#240c05" },
      "act16mini": { a: "#e6c98a", b: "#33260f", ink: "#1f1505" },
      "act15mini": { a: "#a8d39a", b: "#1d3320", ink: "#0c1a0c" },
      "spring-equinox": { a: "#cfe59a", b: "#28361a", ink: "#141c08" },
      "sunset-path": { a: "#ffb06b", b: "#3a1c18", ink: "#240e08" },
      "act11mini": { a: "#b9c9d8", b: "#202c3a", ink: "#0c141c" },
      "sparks-in-the-clouds": { a: "#ff9a6b", b: "#2e1f2a", ink: "#240e08" },
      "act9mini": { a: "#d99a7a", b: "#2f2318", ink: "#1e120a" },
      "act8mini": { a: "#c9c2a6", b: "#2c2a1f", ink: "#1a180e" },
      "lamplight-overture": { a: "#ffcf7a", b: "#38260f", ink: "#241705" },
      "act15d5": { a: "#bfb59a", b: "#2b261c", ink: "#1a160d" },
      "following-the-wind": { a: "#d6c08a", b: "#2f2716", ink: "#1c1608" },
      "act10d5": { a: "#c9d6e8", b: "#1e2c3d", ink: "#0c1620" },
      "midday-chat": { a: "#f0d9a0", b: "#382c16", ink: "#1f1706" },
      "act6d5": { a: "#ff8a5c", b: "#3a1412", ink: "#240a08" },
      "battlefield-secrets": { a: "#d0b88a", b: "#2e2418", ink: "#1c1308" },
      "act1dp": { a: "#f2e33b", b: "#2e2a12", ink: "#161405" },
      "act1arkhub": { a: "#c6b2ff", b: "#2a2350", ink: "#120e26" },
      "act1football": { a: "#8fe07a", b: "#14351f", ink: "#081c0d" },
      "secondary-plan": { a: "#86e0cf", b: "#123a3a", ink: "#051f1e" },
      "act42d0": { a: "#ff7965", b: "#381214", ink: "#220809" },
      "act1lock": { a: "#c6b2ff", b: "#2b1f52", ink: "#130d26" }
    }
  };
  TFG.ART_MAIN_DEFAULT = { a: "#f2e33b", b: "#463c0e", ink: "#14150a" };
  TFG.artTheme = function (kind, item) {
    var map = TFG.ART_THEMES[kind] || {};
    var hit = item && map[item.id];
    if (hit) return hit;
    if (kind === "main") return TFG.ART_MAIN_DEFAULT;
    if (kind === "story") return TFG.regionTheme(item && item.region);
    return TFG.eventTheme(item && item.type);
  };
  TFG.artMotif = function (kind, item) {
    var map = TFG.ART_THEMES[kind] || {};
    var hit = item && map[item.id];
    if (hit && hit.motif) return hit.motif;
    if (kind === "main") return "hazard";
    if (kind === "story") return "rings";
    var t = item && item.type;
    return t === "collab" ? "split" : t === "mini" ? "dots" : "chevron";
  };

  // 剧情篇章专属立绘（window.ARK_CHAPTER_ART，assets/js/data/chapter-art.js）
  // kind: main / story / event；未收录或未填写 src 时返回 null，卡片维持原主题渐变占位
  TFG.chapterArt = function (kind, id) {
    var reg = window.ARK_CHAPTER_ART && window.ARK_CHAPTER_ART[kind];
    var art = reg && reg[id];
    return art && art.src ? art : null;
  };

  /* ==========================================================================
     干员头像与立绘（window.ARK_PORTRAITS，由 tools/fetch-portraits.mjs → build-data 生成）
     · 小头像 avatarImg：固定精英一头像（e1，缺失回退 e2），用于人物卡 / 关系卡 / 同职业等小尺寸位
     · 全身立绘 artImg / artPick：固定阶段展示，不再随机
         tier="e1" → 精英一 / 默认立绘 a1（缺失回退 a2，再退 180px 头像）→ 档案列表卡片
         tier="e2" → 精英二立绘 a2（缺失回退 a1，再退 180px 头像）→ 干员详情页主视觉
       仅有单一立绘的干员两处共用同一张；图片加载失败时隐藏图片、由字形兜底。
     ========================================================================== */
  TFG.portraitOf = function (id) { return (D.portraits || {})[id] || null; };
  /* v0.32：本地优化版立绘清单（assets/js/data/portrait-local.js，WebP）优先，
     清单缺失或本地文件加载失败时回退 portraits.js 的远程原图（见 artImg / avatarImg 的 data-remote-src）。 */
  TFG.localPortrait = function (id, key) {
    var reg = window.ARK_PORTRAITS_LOCAL;
    var ent = reg && reg[id];
    return ent && ent[key] ? ent[key] : "";
  };
  TFG.avatarPick = function (id) {
    var p = TFG.portraitOf(id);
    var local = TFG.localPortrait(id, "e1") || TFG.localPortrait(id, "e2");
    var remote = p ? (p.e1 || p.e2 || "") : "";
    if (!local && !remote) return null;
    return { tier: "e1", label: "精英一", src: local || remote, remote: local && remote ? remote : "" };
  };
  TFG.avatarImg = function (o, cls) {
    if (!o) return "";
    var id = typeof o === "string" ? o : o.id;
    var name = typeof o === "string" ? String(o) : (o.name || o.id);
    var pick = TFG.avatarPick(id);
    if (!pick) return "";
    var fallback = pick.remote ? ' data-remote-src="' + TFG.esc(pick.remote) + '"' : "";
    return '<img class="avatar-img' + (cls ? " " + cls : "") + '" src="' + TFG.esc(pick.src) + '"' + fallback + ' alt="" width="180" height="180" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-avatar-id="' + TFG.esc(id) + '" data-avatar-tier="' + pick.tier + '" title="' + TFG.esc(name + " · " + pick.label + "头像") + '">';
  };
  function artEntry(label, tierKey, localSrc, remoteSrc, w, h) {
    if (!localSrc && !remoteSrc) return null;
    return {
      tier: tierKey, label: label, src: localSrc || remoteSrc,
      remote: localSrc && remoteSrc ? remoteSrc : "",
      w: w || 0, h: h || 0
    };
  }
  TFG.artPick = function (id, tier) {
    var p = TFG.portraitOf(id);
    var la1 = TFG.localPortrait(id, "a1"), la2 = TFG.localPortrait(id, "a2");
    var le1 = TFG.localPortrait(id, "e1"), le2 = TFG.localPortrait(id, "e2");
    var pa1 = p && p.a1, pa2 = p && p.a2, pe1 = p && p.e1, pe2 = p && p.e2;
    if (!la1 && !la2 && !le1 && !le2 && !p) return null;
    // 仅有单一立绘的干员：本地 a2 由 a1 生成，远程回退按 a2 → a1 兜底
    var a1 = artEntry("精英一", "e1", la1, pa1 || pa2, (p && (p.a1w || p.a2w)), (p && (p.a1h || p.a2h)));
    var a2 = artEntry("精英二", "e2", la2, pa2 || pa1, (p && (p.a2w || p.a1w)), (p && (p.a2h || p.a1h)));
    var icon1 = artEntry("精英一", "e1", le1, pe1, 180, 180);
    var icon2 = artEntry("精英二", "e2", le2, pe2, 180, 180);
    var order = tier === "e2" ? [a2, a1, icon2, icon1] : [a1, a2, icon1, icon2];
    for (var i = 0; i < order.length; i++) if (order[i]) return order[i];
    return null;
  };
  TFG.artImg = function (o, cls, tier, opts) {
    if (!o) return "";
    var id = typeof o === "string" ? o : o.id;
    var name = typeof o === "string" ? String(o) : (o.name || o.id);
    var pick = TFG.artPick(id, tier);
    if (!pick) return "";
    var dims = pick.w && pick.h ? ' width="' + pick.w + '" height="' + pick.h + '"' : "";
    var fallback = pick.remote ? ' data-remote-src="' + TFG.esc(pick.remote) + '"' : "";
    var eager = !!(opts && opts.eager);
    return '<img class="avatar-img' + (cls ? " " + cls : "") + '" src="' + TFG.esc(pick.src) + '"' + fallback + ' alt=""' + dims + (eager ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" referrerpolicy="no-referrer" data-avatar-id="' + TFG.esc(id) + '" data-portrait-id="' + TFG.esc(id) + '" data-avatar-tier="' + pick.tier + '" data-art-tier="' + pick.tier + '" title="' + TFG.esc(name + " · " + pick.label + "立绘") + '">';
  };
  /* 悬停 / 聚焦干员入口时提前把精英二立绘拉进缓存，缩短进入详情页后的等待（同一张只预载一次） */
  var portraitPreloads = {};
  TFG.preloadPortrait = function (id, tier) {
    if (!id) return;
    var pick = TFG.artPick(id, tier || "e2");
    if (!pick || !pick.src || portraitPreloads[pick.src]) return;
    portraitPreloads[pick.src] = 1;
    try {
      var pre = new Image();
      pre.decoding = "async";
      pre.src = pick.src;
    } catch (err) { /* 预载失败不影响正常加载 */ }
  };
  TFG.portraitSrc = function (id) {
    var pick = TFG.artPick(id, "e2");
    return pick ? pick.src : "";
  };
  TFG.portraitImg = function (o, cls) {
    return TFG.artImg(o, cls, "e2");
  };

  /* ---------- 图标 ---------- */
  var ICONS = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    bookmark: '<path d="M6.5 4h11v16l-5.5-3.6L6.5 20z"/>',
    arrowRight: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    expand: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>'
  };

  TFG.icon = function (name, cls) {
    var body = ICONS[name] || "";
    return '<svg' + (cls ? ' class="' + cls + '"' : "") + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + "</svg>";
  };

  /* 干员职业图标（v0.17）：与《明日方舟》游戏内职业图标一一对应的 8 个单色矢量，
     顺序固定为 先锋 / 近卫 / 重装 / 狙击 / 术师 / 医疗 / 辅助 / 特种；
     每个图标按其轮廓紧凑归一化到 24×24 视区，填充 currentColor，使用见 .op-class-chip svg。 */
  var CLASS_ICONS = {
    "先锋": { t: "translate(0.720 20.279) scale(0.02156 -0.02156)", d: "M671.635166 654.359466l-466.071147-247.136793-63.031576-107.820248L616.087859 547.377301l55.547307 106.982165zM1009.167894 680.476446L82.404918 184.136889 16.48878 70.937323l934.227754 497.586935 58.45136 111.952188zM887.82139 459.885418L417.579322 207.349816l-63.9866-111.542892 465.252555 245.070824 68.976113 119.00767zM528.18668 896c1.247378-2.494756-14.305868-326.540208-14.305868-326.540208h42.293915zM0 384.009745c2.494756 1.227888 326.540208-14.305868 326.540208-14.305868v42.293915zM528.18668-128c-1.247378 2.494756 14.305868 326.540208 14.305868 326.540208h-42.293915zM1046.394336 384.009745c-2.494756-1.247378-326.540208 14.305868-326.540209 14.305868v-42.313405zM528.18668 896c1.247378-2.494756-14.305868-326.540208-14.305868-326.540208h42.293915z" },
    "近卫": { t: "translate(0.720 20.442) scale(0.02198 -0.02198)", d: "M127.806034 715.294118v-175.662764h65.20788V705.172613h160.886072V765.619507H183.350875L52.935115 896 0 843.064885l127.806034-127.770767zM228.17468 654.953024v-65.20788l497.188042-497.223309 45.458603-75.223585 220.274969-110.172751-108.797355 220.627635-76.140515 45.564403-91.093539 90.458741-406.270836 406.270836H243.797768l441.220003-441.502135-15.058823-15.235157L228.17468 654.953024zM936.080452-127.8942l-376.541122 150.482435 125.407908-115.462736-330.941452-35.125499 582.074666 0.1058zM1026.221794-37.611792L875.668825 338.894063l115.462736-125.407908 35.054966 330.976719 0.035267-582.074666z" },
    "重装": { t: "translate(0.620 20.468) scale(0.02223 -0.02223)", d: "M489.842779 759.571543L410.071945 694.733538h-100.947861l26.574143-414.367856 172.659324-134.589081 168.230301 130.160057 23.887686 416.158828-95.623352 4.429024-75.099787 63.047033-1.911983-337.985346-41.627984-0.435642 3.630347 338.420988zM284.340912 629.217868l-67.282439-31.87445 20.354148-391.351454 267.38719-212.496336 279.802978 212.496336 17.716095 387.817915-72.606948 35.407989-20.378351-362.139258-194.780241-146.520822-17.716095-0.459844-187.713165 145.213897-24.783172 363.906027zM755.390593 724.163555V785.952068h-113.557268l-132.144646 91.629969-132.822312-91.629969H250.699693l4.646844-63.773103L118.676058 665.739163l28.558733-509.991207 365.212952-282.22321L863.623351 145.728197l29.212196 519.357504z m65.51567-544.745734l-311.217584-243.475302-312.20988 244.443394-23.815079 448.831955L294.070243 680.599385V731.932498l99.229497 0.871284 116.437343 74.39792 106.68381-75.269204h98.285607l1.766769-54.01957 122.197494-48.69506zM153.745214 736.797164l30.543323 22.774379L32.878847 888.206854l120.866367-151.40969zM838.622359 762.911463l28.752351-33.471803 124.424108 158.694587-153.176459-125.222784zM152.414087 63.440321L31.547719-87.533727l153.636304 118.663956L152.414087 63.440321zM869.165682 65.207091l123.068778-153.17646-153.612101 119.970882 30.543323 33.205578z" },
    "狙击": { t: "translate(0.721 20.460) scale(0.02203 -0.02203)", d: "M972.621446 848.676392l46.328613-274.318816V896H697.307635l275.313811-47.323608zM1018.950059 896v-321.642424L972.621446 848.676392 697.307635 896h321.642424zM447.809179 867.540411L784.008519 778.863167l127.073155-124.428921 83.388776-345.467789-99.281439-158.831221-29.113833 30.435949 84.710894 132.375253-68.831861 267.36748-23.825364 6.624214-134.937707 129.703759-7.496539 29.127463-101.993824 30.435949-165.891598 41.040145L316.769673 735.165158l-30.449579 27.805346zM891.22266 760.32627L819.310404 731.212437l-100.167395-15.892663-35.738047-97.4959-60.885528-61.335321 8.382493-10.590566L393.098073 306.758386v-49.845171h46.328612l236.93153 236.9179 11.026728-8.382494 68.83186 66.623789 96.173784 35.301885 38.832073 172.951975zM359.895219 759.058673l16.437866 10.099883-11.258439-531.668193-39.036524 39.486317 24.479608 24.057076 9.377489 458.024917zM889.27356 219.7849l10.440634 16.219785H367.936961l38.654882-39.881588 24.561389 23.975295 458.120328-0.313492zM489.503567 175.282717l326.044937-9.268448-326.044937-11.244809v20.513257zM285.216058 364.604408l7.67373 326.099457 12.839527-325.990416-19.627302-0.09541-0.885955-0.013631zM349.413694 305.000106l-98.340965-98.450005-2.698754 82.570972-69.704185 0.436163-15.769992-202.297519L5.049941-70.576509l57.409861-57.423491 155.696305 161.652646 204.164839 12.239804-4.293473 77.105314-83.947609-4.075392 97.182408 101.366841-55.269939 17.541902-123.093174-128.736024-11.585561 0.340752-0.654243 14.556916 125.083164 124.415291-16.328825 56.592056z" },
    "术师": { t: "translate(0.720 19.480) scale(0.01948 -0.01948)", d: "M1119.136414-128l38.994122 36.439865-33.153988 44.064127H1106.416476L796.440166 227.028767a356.312313 356.312313 0 0 1-41.920606 58.465511 388.298274 388.298274 0 0 1-59.466676 54.65338l-15.607917-12.283533-276.873664 238.944885v56.77123L343.592374 675.230123v-127.071034l293.44424-256.298424q-5.352386-7.701275-10.717608-15.261359a296.152521 296.152521 0 0 1 37.043132-34.73275A327.612229 327.612229 0 0 1 741.35038 196.467542l326.110481-275.744144-0.975495-16.519234zM98.65333 698.359618l68.721042-61.006931h113.337093v99.141077l-66.539014 58.465511h-115.519121v-96.599657zM108.960203 843.182091L65.011595 807.037441v-131.768811l76.050088-67.142281h163.780443v-46.40018H119.125885L10.178518 655.142632V825.456323L68.6697 880.43059l40.290503-37.248499zM189.682398 896l161.226187-139.803808-34.373356 104.211083L732.583763 896H189.682398zM0 592.441419l161.624087-139.45725-120.07571 29.367528L2.579927 120.59715 0 592.441419z" },
    "医疗": { t: "translate(0.721 20.460) scale(0.02203 -0.02203)", d: "M446.046941 896h142.728924v-465.279016l400.443805-230.073537-68.34119-125.402273-402.171389 235.25629s-412.536893-243.030417-416.652608-243.030418-71.999603 123.674689-71.999603 123.674689l417.719645 239.575249zM670.480425 479.144147V563.033593l244.351511 138.816454 70.068774-122.810897-240.896343-140.544038-73.523942 40.649035zM363.021287 481.735523V563.897385L109.625366 708.303081 35.694934 587.67707 291.682231 440.222696l71.339056 41.512827zM519.164392 211.012951l70.017963-41.055525v-297.957426H447.774525v300.0915l71.389867 38.921451zM274.508014 65.387783v-90.494913h96.64308v-57.72163H222.934551v148.216543h51.573463zM274.508014 701.748425v90.444102h96.64308V849.964968H222.934551v-148.216543h51.573463zM762.499677 701.748425v90.444102h-96.64308V849.964968h148.216543v-148.216543h-51.573463zM762.499677 65.387783v-90.494913h-96.64308v-57.72163h148.216543v148.216543h-51.573463zM934.953208 383.568104l-66.816851-69.408227 41.055525-39.327941 107.669131 108.736168-110.260507 109.396715-38.464149-40.44579 66.816851-68.950925zM89.097603 383.212425l66.816851-69.357416-41.106336-39.378752L7.138987 383.212425l110.260507 109.447526 38.51496-40.445789-66.816851-69.001737z" },
    "辅助": { t: "translate(0.720 20.448) scale(0.02200 -0.02200)", d: "M549.39545 896v-409.900947L478.951562 556.598672V896H0v-1024h478.951562v408.451943l81.980189-79.137912v-153.873082l211.387396-1.449004-488.983129 494.779145H179.787961l1.449004-493.330141h84.822467v-80.531185H92.067487V618.404267h183.912049V803.932513h83.596386v-189.819527L847.110047 125.129857V720.559051h-189.819528v89.169478h280.43801V-40.279525H562.325024v-87.720475H1025.449004V896zM235.853271 654.406444h-143.785784V805.381517h143.785784z" },
    "特种": { t: "translate(0.720 20.290) scale(0.02159 -0.02159)", d: "M521.397334 793.215638l314.721125-613.644305-285.942806-6.579763 47.426408 95.097115h97.084073L523.807742 610.480644l-126.497566-238.516398 142.311798-1.302923-43.485065-85.667208H256.317588L520.306136 793.215638M215.24293 196.053313h91.367497l-91.367497-181.855521 610.044979-0.716607-37.263606 72.75198 93.126443 1.758946 86.970131-165.161815H75.553265l139.689665 273.223017zM518.54719 896l-16.416834-137.767853h40.797786L518.54719 896zM0-127.1531l125.618093 58.90842-21.579667 34.608901L0-127.1531zM1044.977065-128l-102.849508 93.110157-23.615485-33.257118 126.464993-59.853039z" }
  };

  TFG.classIcon = function (cls) {
    var key = CLASS_ICONS[cls] ? cls : "特种";
    var ic = CLASS_ICONS[key];
    return '<svg class="class-icon" data-class-icon="' + TFG.esc(key) + '" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" focusable="false"><g transform="' + ic.t + '"><path d="' + ic.d + '"/></g></svg>';
  };

  /* ---------- 数据查找 ---------- */
  TFG.listFor = function (type) {
    if (type === "operator") return D.operators;
    if (type === "main") return D.mainChapters;
    if (type === "story") return D.sideStories;
    if (type === "event") return D.events;
    if (type === "mode") return D.modes;
    return [];
  };

  TFG.findById = function (type, id) {
    var list = TFG.listFor(type);
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  };

  /* ---------- 收藏夹（localStorage，失败时降级为内存） ---------- */
  var STORAGE_KEY = "terra-field-guide:bookmarks:v1";

  function readBookmarks() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (key) {
        if (typeof key !== "string") return false;
        var parts = key.split(":");
        return parts.length === 2 && !!TFG.findById(parts[0], parts[1]);
      });
    } catch (err) {
      return [];
    }
  }

  TFG.bookmarks = readBookmarks();

  function persistBookmarks() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(TFG.bookmarks)); } catch (err) { /* 忽略隐私模式等写入失败 */ }
  }

  TFG.isSaved = function (type, id) {
    return TFG.bookmarks.indexOf(type + ":" + id) !== -1;
  };

  TFG.toggleBookmark = function (type, id) {
    var key = type + ":" + id;
    var idx = TFG.bookmarks.indexOf(key);
    if (idx === -1) {
      TFG.bookmarks.push(key);
      persistBookmarks();
      return true;
    }
    TFG.bookmarks.splice(idx, 1);
    persistBookmarks();
    return false;
  };

  TFG.savedEntries = function () {
    var entries = [];
    TFG.bookmarks.forEach(function (key) {
      var parts = key.split(":");
      var type = parts[0], id = parts[1];
      var item = TFG.findById(type, id);
      if (item) entries.push({ key: key, type: type, id: id, item: item });
    });
    return entries;
  };

  /* ---------- 轻提示 ---------- */
  var toastTimer = null;
  TFG.toast = function (message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove("is-visible"); }, 2200);
  };

  /* ---------- URL 参数同步 ---------- */
  TFG.replaceHash = function (hash) {
    try {
      window.history.replaceState(null, "", hash);
    } catch (err) { /* file:// 下个别浏览器可能限制 replaceState，忽略即可 */ }
  };

  TFG.buildHash = function (page) {
    var s, p = new URLSearchParams();
    if (page === "operators") {
      s = TFG.state.op;
      if (s.q) p.set("q", s.q);
      if (s.cls !== "全部") p.set("cls", s.cls);
      if (s.rarity !== "全部") p.set("rarity", s.rarity);
      if (s.sort !== "default") p.set("sort", s.sort);
    } else if (page === "stories") {
      s = TFG.state.story;
      if (s.q) p.set("q", s.q);
      if (s.region !== "全部") p.set("region", s.region);
      if (s.difficulty !== "全部") p.set("diff", s.difficulty);
      if (s.sort !== "newest") p.set("sort", s.sort);
    } else if (page === "events") {
      s = TFG.state.event;
      if (s.q) p.set("q", s.q);
      if (s.year !== "全部") p.set("year", s.year);
      if (s.type !== "all") p.set("type", s.type);
      if (s.sort !== "newest") p.set("sort", s.sort);
    } else if (page === "modes") {
      s = TFG.state.mode;
      if (s.q) p.set("q", s.q);
      if (s.cat !== "全部") p.set("cat", s.cat);
    } else if (page === "main") {
      s = TFG.state.main;
      if (s.arc !== "全部") p.set("arc", s.arc);
    } else if (page === "bookmarks") {
      s = TFG.state.saved;
      if (s.type !== "all") p.set("type", s.type);
    }
    var qs = p.toString();
    return "#/" + page + (qs ? "?" + qs : "");
  };

  function oneOf(value, list, fallback) {
    return list.indexOf(value) !== -1 ? value : fallback;
  }

  TFG.applyRouteFilters = function (route) {
    var q = route.query;
    var st = TFG.state;
    if (route.page === "operators") {
      st.op = {
        q: q.get("q") || "",
        cls: oneOf(q.get("cls") || "全部", ["全部"].concat(TFG.CLASSES), "全部"),
        rarity: oneOf(q.get("rarity") || "全部", TFG.RARITIES, "全部"),
        sort: oneOf(q.get("sort") || "default", ["default", "rarity-desc", "rarity-asc", "name"], "default")
      };
    } else if (route.page === "stories") {
      var regions = ["全部"].concat(TFG.unique(D.sideStories.map(function (s) { return s.region; })));
      st.story = {
        q: q.get("q") || "",
        region: oneOf(q.get("region") || "全部", regions, "全部"),
        difficulty: oneOf(q.get("diff") || "全部", TFG.STORY_DIFFICULTIES, "全部"),
        sort: oneOf(q.get("sort") || "newest", ["newest", "oldest", "name"], "newest")
      };
    } else if (route.page === "events") {
      var years = ["全部"].concat(D.meta.years.map(String));
      st.event = {
        q: q.get("q") || "",
        year: oneOf(q.get("year") || "全部", years, "全部"),
        type: oneOf(q.get("type") || "all", ["all", "collab", "mini", "special"], "all"),
        sort: oneOf(q.get("sort") || "newest", ["newest", "oldest"], "newest")
      };
    } else if (route.page === "modes") {
      var cats = ["全部"].concat(TFG.unique(D.modes.map(function (m) { return m.categoryLabel; })));
      st.mode = {
        q: q.get("q") || "",
        cat: oneOf(q.get("cat") || "全部", cats, "全部")
      };
    } else if (route.page === "main") {
      var arcs = ["全部"].concat(TFG.unique(D.mainChapters.map(function (c) { return c.arc; })));
      st.main = { arc: oneOf(q.get("arc") || "全部", arcs, "全部") };
    } else if (route.page === "bookmarks") {
      st.saved = { type: oneOf(q.get("type") || "all", ["all", "operator", "main", "story", "event", "mode"], "all") };
    }
  };

  /* ---------- 全站检索索引 ---------- */
  function joinText() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) {
      var v = arguments[i];
      if (Array.isArray(v)) out.push(v.filter(Boolean).join(" "));
      else if (v != null) out.push(String(v));
    }
    return out.join(" ");
  }

  /* 剧情解析文本：世界观 / 事件脉络 / 主要人物 / 剧透细节 / 说话人，用于检索索引与列表筛选 */
  function loreHaystack(item) {
    if (!item) return "";
    var lore = item.lore || {};
    return joinText(
      lore.subtitle, lore.world, lore.themes,
      (lore.plot || []).map(function (p) { return joinText(p.t, p.x); }),
      (lore.characters || []).map(function (c) { return joinText(c.name, c.role, c.note); }),
      (lore.spoilers || []).map(function (p) { return joinText(p.t, p.x); }),
      (item.cast || []).map(function (c) { return c.name; }),
      (item.npcCast || []).map(function (c) { return c.name; })
    );
  }
  TFG.loreText = loreHaystack;

  function operatorLoreText(o) {
    var lore = o.lore || {};
    var arch = (D.archives && D.archives[o.id]) || {};
    return joinText(
      lore.life,
      (lore.background || []).map(function (b) { return b && typeof b === "object" ? joinText(b.t, b.x) : b; }),
      lore.personality,
      (lore.relations || []).map(function (r) { return joinText(r.name, r.note); }),
      (o.appearances || []).map(function (a) { return joinText(a.title, a.note, a.type === "main" ? "主线" : a.type === "story" ? "支线" : "活动"); }),
      (arch.archive || []).map(function (a) { return a.t; }),
      (arch.voice || []).map(function (v) { return v.t; })
    );
  }
  TFG.operatorLoreText = operatorLoreText;

  function operatorHaystack(o) {
    var cv = o.cv || {};
    return joinText(
      o.name, o.en, o.cls, o.branch, o.faction, o.org, o.team, o.race, o.illustrator,
      cv.cn, cv.jp, cv.kr, cv.en, o.obtain, o.position, o.rarity + "星",
      (o.tags || []).join(" "), o.summary, o.quote, o.trait,
      (o.talents || []).map(function (t) { return t.name; }),
      (o.skills || []).map(function (s) { return s.name; }),
      (o.modules || []).map(function (m) { return m.name + " " + m.code; }),
      o.year, operatorLoreText(o)
    );
  }

  function modeHaystack(m) {
    var parts = [
      m.name, m.en, m.alias, m.categoryLabel, m.tagline,
      (m.intro || []).join(" "), (m.howto || []).join(" "), (m.tips || []).join(" "),
      (m.facts || []).map(function (f) { return f.label + " " + f.value; }).join(" "),
      (m.records || []).map(function (r) { return r.title + " " + r.tag + " " + r.note; }).join(" ")
    ];
    (m.lists || []).forEach(function (l) {
      parts.push(l.title, l.note);
      parts.push((l.items || []).map(function (it) { return joinText(it.title, it.meta, it.text, it.tag); }).join(" "));
    });
    return joinText.apply(null, parts);
  }

  function modeYear(m) {
    var y = 0;
    (m.records || []).forEach(function (r) {
      var n = parseInt(String(r.start || "").slice(0, 4), 10);
      if (n && n > y) y = n;
    });
    return y;
  }

  function buildSearchIndex() {
    var index = [];
    D.operators.forEach(function (o) {
      index.push({
        kind: "operator", id: o.id, title: o.name, year: o.year || 0,
        subtitle: o.rarity + "★ " + o.cls + " · " + o.branch + (o.faction ? " · " + o.faction : ""),
        haystack: operatorHaystack(o),
        href: "#/detail/operator/" + o.id
      });
    });
    D.mainChapters.forEach(function (c) {
      index.push({
        kind: "main", id: c.id, title: c.ep + " " + c.title, year: c.year || 0,
        subtitle: "主线 · " + c.arc + " · " + c.year,
        haystack: joinText(c.ep, c.title, c.en, c.arc, c.tags, c.summary, c.year, c.spoiler, loreHaystack(c)),
        href: "#/detail/main/" + c.id
      });
    });
    D.sideStories.forEach(function (s) {
      index.push({
        kind: "story", id: s.id, title: s.title, year: s.year || 0,
        subtitle: "支线 · " + (s.code !== "—" ? s.code + " · " : "") + s.region + " · " + s.year,
        haystack: joinText(s.title, s.en, s.code, s.region, s.difficulty, s.tags, s.summary, s.year, s.spoiler,
          (s.stages || []).map(function (x) { return x.code + " " + x.name; }), loreHaystack(s)),
        href: "#/detail/story/" + s.id
      });
    });
    D.events.forEach(function (e) {
      var type = TFG.eventType(e.type);
      index.push({
        kind: "event", id: e.id, title: e.title, year: e.year || 0,
        subtitle: "活动 · " + e.year + " · " + type.label + (e.partner ? " · " + e.partner : ""),
        haystack: joinText(e.title, e.en, e.partner, e.subtype, type.label, e.code, e.tags, e.summary, e.difficulty, e.year,
          (e.stages || []).map(function (x) { return x.code + " " + x.name; }), loreHaystack(e)),
        href: "#/detail/event/" + e.id
      });
    });
    D.modes.forEach(function (m) {
      index.push({
        kind: "mode", id: m.id, title: m.name, year: modeYear(m),
        subtitle: "玩法 · " + m.categoryLabel + (m.alias ? " · " + m.alias : ""),
        haystack: modeHaystack(m),
        href: "#/detail/mode/" + m.id
      });
    });
    return index;
  }

  TFG.searchIndex = buildSearchIndex();

  /* 资料异步替换或增删后，可调用 TFG.rebuildSearch() 重建全站检索索引 */
  TFG.rebuildSearch = function () {
    TFG.searchIndex = buildSearchIndex();
    return TFG.searchIndex.length;
  };

  TFG.searchAll = function (rawQuery, kind) {
    var q = String(rawQuery || "").trim();
    if (!q) return [];
    var terms = q.split(/\s+/).filter(Boolean);
    var qn = TFG.norm(q);
    var kindOrder = { operator: 0, mode: 1, main: 2, story: 3, event: 4 };
    var results = [];

    TFG.searchIndex.forEach(function (item) {
      if (kind && kind !== "all" && item.kind !== kind) return;
      var titleN = TFG.norm(item.title);
      var subN = TFG.norm(item.subtitle);
      var hayN = TFG.norm(item.haystack);
      var ok = terms.every(function (term) {
        var t = TFG.norm(term);
        return titleN.indexOf(t) !== -1 || subN.indexOf(t) !== -1 || hayN.indexOf(t) !== -1;
      });
      if (!ok) return;

      var score = 0;
      if (titleN === qn) score += 30;
      else if (titleN.indexOf(qn) !== -1) score += 14;
      else if (hayN.indexOf(qn) !== -1) score += 5;
      terms.forEach(function (term) {
        var t = TFG.norm(term);
        if (titleN.indexOf(t) !== -1) score += 4;
        if (subN.indexOf(t) !== -1) score += 1.5;
      });
      results.push({ item: item, score: score });
    });

    results.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (kindOrder[a.item.kind] !== kindOrder[b.item.kind]) return kindOrder[a.item.kind] - kindOrder[b.item.kind];
      if (b.item.year !== a.item.year) return b.item.year - a.item.year;
      return a.item.title.localeCompare(b.item.title, "zh-CN");
    });

    return results.map(function (r) { return r.item; });
  };

  TFG.highlight = function (text, query) {
    var safe = TFG.esc(text);
    var terms = String(query || "").trim().split(/\s+/).filter(Boolean);
    if (!terms.length) return safe;
    var pattern = terms.map(function (t) {
      return TFG.esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }).join("|");
    try {
      return safe.replace(new RegExp("(" + pattern + ")", "gi"), "<mark>$1</mark>");
    } catch (err) {
      return safe;
    }
  };

  TFG.popularSearches = ["塔露拉", "冻河", "时间啊，向前！", "巴别塔", "不死的黑蛇", "银灰", "凯尔希", "集成战略"];
})();
