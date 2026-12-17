#!/usr/bin/env node
/*
 * 泰拉攻略站 · 数据构建脚本
 * ---------------------------------------------------------------------------
 * 将上游原始数据（官方游戏数据表 + PRTS 基础信息）转换为站内统一的 JS 数据文件。
 *
 * 用法：
 *   node tools/fetch-upstream.mjs        # 先抓取/更新原始数据到 tools/.cache
 *   node tools/build-data.mjs            # 再生成 assets/js/data/*.js
 *
 * 目录约定：
 *   tools/.cache/            原始数据缓存（不随站点发布）
 *   tools/curated/*.json     人工撰写的编辑内容（按标题/姓名与真实数据合并）
 *   assets/js/data/*.js      生成产物（window.ARK_* 全局变量）
 *
 * 设计原则：
 *   1. 所有真实数据取自官方表（character_table / skill_table / uniequip_table /
 *      activity_table / stage_table / roguelike_topic_table / zone_table）与 PRTS 基础信息。
 *   2. 结构统一：同类条目字段一致，视图只依赖统一字段，新增条目无需改视图。
 *   3. 编辑内容（攻略要点、点评等）单独存放，合并时以“真实数据为准、编辑内容补充”为原则。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, def) => {
  const hit = process.argv.slice(2).find((a) => a.startsWith("--" + name + "="));
  return hit ? hit.split("=").slice(1).join("=") : def;
};
const SRC = path.resolve(ROOT, arg("src", "tools/.cache"));
const OUT = path.resolve(ROOT, arg("out", "assets/js/data"));
const CURATED = path.join(ROOT, "tools", "curated");
const ONLY = arg("only", "all");

const readSrc = (f) => JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8"));
const readCur = (f) => JSON.parse(fs.readFileSync(path.join(CURATED, f), "utf8"));
const writeData = (file, globalName, value, note) => {
  const body = JSON.stringify(value).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const header = "/* " + note + " */\n/* 由 tools/build-data.mjs 生成，数据源：官方游戏数据表 + PRTS。请勿手工编辑；修改请改 tools/ 下的脚本或 tools/curated/ 后重新生成。 */\n";
  fs.writeFileSync(path.join(OUT, file), header + "window." + globalName + " = " + body + ";\n");
  const kb = Math.round(fs.statSync(path.join(OUT, file)).size / 1024);
  console.log("  wrote " + file + " (" + kb + " KB, " + (Array.isArray(value) ? value.length + " items" : Object.keys(value).length + " keys") + ")");
};
const cleanCur = (v) => String(v == null ? "" : v).replace(/（示例条目[^）]*）/g, "").replace(/示例攻略：/g, "").replace(/[；;]s*示例条目[^。]*。/g, "。").replace(/示例条目仅介绍基本思路。?/g, "").trim();
const pad2 = (n) => String(n).padStart(2, "0");
const tsDate = (ts) => {
  // 游戏内时间以 UTC+8 为准
  const d = new Date((ts + 8 * 3600) * 1000);
  return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate());
};
const tsDateTime = (ts) => tsDate(ts) + " " + pad2(new Date((ts + 8 * 3600) * 1000).getUTCHours()) + ":" + pad2(new Date((ts + 8 * 3600) * 1000).getUTCMinutes());

/* ========================================================================== *
 * 剧情向编辑内容：tools/curated/lore.json
 *   items["<type>:<id>"] → { subtitle, world[], plot[{t,x}], characters[{name,id?,role,note}], spoilers[{t,x}], themes[] }
 *   operators["<干员名>"] → { life[], background[{t,x}], personality[], relations[{name,id?,note}], appearances[{ref,note}] }
 *   （background 兼容旧版 string[]；现为三段式剧情概括：身份与背景 / 关键经历 / 关系与立场）
 * ========================================================================== */
const LORE = fs.existsSync(path.join(CURATED, "lore.json")) ? readCur("lore.json") : { items: {}, operators: {} };
LORE.items = LORE.items || {};
// 干员头像与立绘映射（tools/fetch-portraits.mjs 抓取到 tools/.cache/portraits.json）
const PORTRAIT_CACHE = fs.existsSync(path.join(SRC, "portraits.json")) ? readSrc("portraits.json") : { items: {} };
LORE.operators = LORE.operators || {};

// 说话人名称 → 干员名（多数同名直接命中；此处只放剧情里以本名/别名发言的角色）
const SPEAKER_ALIAS = {
  "费奥多尔": "冻河", "费奥多尔·弗拉基米罗维奇": "冻河",
  "晖洁": "陈", "陈晖洁": "陈",
  "萌萌香": "遥", "羽生萌萌香": "遥",
  "德米特里": "贝洛内", "德米特里·贝洛内": "贝洛内",
  "莱昂图索": "伺夜", "拉维妮娅": "斥罪",
  // 以本名发言的干员（依据干员档案中的本名记录）
  "费斯特": "白铁", "恩希欧迪斯": "银灰", "恩雅": "初雪", "诺希斯": "灵知", "乔迪": "流明",
  "玛嘉烈": "耀骑士临光", "玛嘉烈·临光": "耀骑士临光",
  "玛莉娅": "瑕光", "玛莉娅·临光": "瑕光",
  "阿尔图罗": "塑心", "索娜": "焰尾", "林雨霞": "林",
  "爱布拉娜": "死芒", "拉芙希妮": "焰影苇草",
  "卢西恩": "傀影", "费德里科": "送葬人",
  // 以英文代号发言的干员（说话人标签即干员英文名）
  "Logos": "逻各斯", "Rosmontis": "迷迭香", "Mantra": "真言", "Mechanist": "机械师",
  "Raidian": "电弧", "Frost": "霜华", "Thermal-EX": "THRM-EX"
};
// 名称（本名/别名/代号）→ 干员记录：在 applyStoryLore 内使用
function makeOpResolver(byName) {
  return (name) => {
    if (!name) return null;
    return byName[name] || byName[SPEAKER_ALIAS[name]] || null;
  };
}
const VOICE_TITLES = ["干员报到", "任命助理", "交谈1", "交谈2", "交谈3", "信赖提升后交谈1", "信赖提升后交谈2", "信赖提升后交谈3", "晋升后交谈1", "晋升后交谈2", "闲置", "观看作战记录"];

function buildArchives(H, W, charId) {
  const number = (v) => String(v == null ? "" : v).replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").trim();
  const archive = [];
  const entry = H.handbookDict && H.handbookDict[charId];
  const seen = new Set();
  ((entry && entry.storyTextAudio) || []).forEach((g) => {
    const stories = (g.stories || []).filter((s) => !s.patchIdList || !s.patchIdList.length || s.patchIdList.includes(charId));
    stories.forEach((s) => {
      const x = number(s.storyText);
      if (!x) return;
      const key = g.storyTitle + "\u0000" + x;
      if (seen.has(key)) return;
      seen.add(key);
      archive.push({ t: g.storyTitle || "档案", x });
    });
  });
  const voice = [];
  const seenV = new Set();
  ((W[charId]) || []).forEach((w) => {
    if (!String(w.voiceId || "").startsWith("CN")) return;
    if (VOICE_TITLES.indexOf(w.voiceTitle) === -1 || seenV.has(w.voiceTitle)) return;
    const x = number(w.voiceText);
    if (!x) return;
    seenV.add(w.voiceTitle);
    voice.push({ t: w.voiceTitle, x });
  });
  voice.sort((a, b) => VOICE_TITLES.indexOf(a.t) - VOICE_TITLES.indexOf(b.t));
  return { archive, voice };
}

/* ========================================================================== *
 * 通用：游戏内富文本占位符替换
 * ========================================================================== */
function fmtNum(v, fmt) {
  let dec = 0;
  const dm = fmt.match(/\.(0+|#+)/);
  if (dm) dec = (dm[1].match(/0/g) || []).length;
  let n = Number(v);
  if (!isFinite(n)) return String(v);
  const hasPct = fmt.includes("%");
  if (hasPct) n *= 100;
  let s = Math.abs(n).toFixed(dec);
  if (dm && /#/.test(dm[1])) s = s.replace(/\.?0+$/, "");
  const sign = n < 0 ? "-" : (fmt.startsWith("+") ? "+" : "");
  return sign + s + (hasPct ? "%" : "");
}
function renderGameText(desc, blackboard) {
  if (!desc) return "";
  const bb = {};
  (blackboard || []).forEach((b) => { bb[b.key] = b; });
  const val = (rawKey, fmt) => {
    let key = rawKey, neg = false;
    if (key.startsWith("-")) { neg = true; key = key.slice(1); }
    let b = bb[key] || bb[key.toLowerCase()];
    if (!b) {
      // 形如 atk_scale_AOE 的占位符在部分版本中对应 atk_scale
      const base = key.replace(/_[A-Za-z0-9]+$/, "");
      if (base !== key && (bb[base] || bb[base.toLowerCase()])) b = bb[base] || bb[base.toLowerCase()];
    }
    if (!b) return null;
    if (b.valueStr !== null && b.valueStr !== undefined && String(b.valueStr) !== "") return String(b.valueStr);
    let n = Number(b.value);
    if (neg) n = -n;
    return fmtNum(n, fmt || "");
  };
  let s = desc.replace(/\{(-?[A-Za-z0-9_@.\[\]]+)(?::([^}]*))?\}/g, (m, k, f) => {
    const v = val(k, f || "");
    return v === null ? m : v;
  });
  s = s.replace(/<[^>]*>/g, "").replace(/\n{3,}/g, "\n\n").trim();
  s = s.replace(/\{([^{}]*)\}/g, "？"); // 极少数上游缺失键，避免界面出现原始占位符
  return s;
}

/* ========================================================================== *
 * 一、干员
 * ========================================================================== */
const PROF_CN = { WARRIOR: "近卫", TANK: "重装", PIONEER: "先锋", CASTER: "术师", MEDIC: "医疗", SNIPER: "狙击", SPECIAL: "特种", SUPPORT: "辅助" };
const SP_CN = { INCREASE_WHILE_IDLE: "自动回复", INCREASE_WITH_TIME: "自动回复", INCREASE_WHEN_ATTACK: "攻击回复", INCREASE_WHEN_TAKEN_DAMAGE: "受击回复" };
const TRIGGER_CN = { AUTO: "自动触发", MANUAL: "手动触发", PASSIVE: "被动" };
const PHASE_CN = { PHASE_0: "初始", PHASE_1: "精英1", PHASE_2: "精英2" };
const PHASE_RANK = { PHASE_0: 0, PHASE_1: 1, PHASE_2: 2 };

function buildOperators() {
  const C = readSrc("character_table.json");
  const S = readSrc("skill_table.json");
  const U = readSrc("uniequip_table.json");
  const P = readSrc("prts-ops.json");
  const curated = readCur("operators.json");
  const byName = {};
  curated.forEach((c) => { byName[c.name] = c; });

  // 官方干员档案（handbook_info_table）与语音（charword_table）：可选，缺失时仍可构建
  let H = { handbookDict: {} }, W = {};
  try { H = readSrc("handbook_info_table.json"); } catch (e) { console.warn("  (missing handbook_info_table.json, skip archives)"); }
  try {
    const cw = readSrc("charword_table.json").charWords || {};
    Object.values(cw).forEach((w) => { if (w.charId) (W[w.charId] = W[w.charId] || []).push(w); });
  } catch (e) { console.warn("  (missing charword_table.json, skip voices)"); }
  const archives = {};

  // 旧版可读 id 保留，保证既有链接与收藏不失效
  const legacyId = {};
  curated.forEach((c) => { legacyId[c.name] = c.id; });

  const equips = {};
  Object.values(U.equipDict || {}).forEach((e) => {
    if (!e.charId) return;
    (equips[e.charId] = equips[e.charId] || []).push(e);
  });

  const PLAY = Object.keys(PROF_CN);
  const used = new Set();
  const ops = [];
  const list = Object.entries(C).filter(([, v]) => PLAY.includes(v.profession) && !v.isNotObtainable);
  for (const [charId, v] of list) {
    const p = P[charId] || {};
    const suffix = charId.replace(/^char_\d+_/, "");
    let id = legacyId[v.name] || suffix;
    if (used.has(id)) id = suffix;
    if (used.has(id)) id = charId;
    used.add(id);

    const rarity = parseInt(String(v.rarity).replace("TIER_", ""), 10);
    const cur = byName[v.name] || null;
    const name = v.name;
    let glyph = cur && cur.glyph ? cur.glyph : (name.match(/[A-Za-z0-9]/) ? name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2) : name.slice(0, 1));
    const cls = PROF_CN[v.profession];
    const subName = (U.subProfDict && U.subProfDict[v.subProfessionId] && U.subProfDict[v.subProfessionId].subProfessionName) || "";
    const branch = p.branch || subName || v.subProfessionId;

    // ---- 属性（最高精英阶段满级）----
    const lastPhase = v.phases[v.phases.length - 1];
    const maxFrame = lastPhase.attributesKeyFrames[lastPhase.attributesKeyFrames.length - 1];
    const a = maxFrame.data;
    const rankCN = v.phases.length >= 3 ? "精英2" : (v.phases.length === 2 ? "精英1" : "初始");
    const stats = {
      hp: a.maxHp, atk: a.atk, def: a.def, res: a.magicResistance,
      cost: a.cost, block: a.blockCnt, interval: a.baseAttackTime,
      respawn: a.respawnTime, maxLv: lastPhase.maxLevel, rank: rankCN
    };

    // ---- 特性 ----
    let trait = "";
    const tc = (v.trait && v.trait.candidates) || [];
    const tcPick = tc.slice().sort((x, y) => (PHASE_RANK[(y.unlockCondition || {}).phase] || 0) - (PHASE_RANK[(x.unlockCondition || {}).phase] || 0))[0];
    if (tcPick) trait = renderGameText(tcPick.overrideDescripton || v.description || "", tcPick.blackboard);
    else trait = renderGameText(v.description || "", []);

    // ---- 天赋 ----
    const talents = [];
    (v.talents || []).forEach((group) => {
      const cands = (group.candidates || []).filter((c) => !c.isHideTalent);
      if (!cands.length) return;
      const base = cands.filter((c) => (c.requiredPotentialRank || 0) === 0);
      const pool = base.length ? base : cands;
      pool.sort((x, y) => (PHASE_RANK[(y.unlockCondition || {}).phase] || 0) - (PHASE_RANK[(x.unlockCondition || {}).phase] || 0));
      const pick = pool[0];
      const pot = cands.filter((c) => (c.requiredPotentialRank || 0) > 0)
        .sort((x, y) => (y.requiredPotentialRank || 0) - (x.requiredPotentialRank || 0))[0];
      const t = {
        name: pick.name || "天赋",
        unlock: PHASE_CN[(pick.unlockCondition || {}).phase] || "初始",
        desc: renderGameText(pick.description || "", pick.blackboard)
      };
      if (pot && pot.description) t.pot = renderGameText(pot.description, pot.blackboard);
      talents.push(t);
    });

    // ---- 技能 ----
    const skills = [];
    (v.skills || []).forEach((cs) => {
      const sk = S[cs.skillId];
      if (!sk || !sk.levels || !sk.levels.length) return;
      const lv = sk.levels[sk.levels.length - 1];
      const spType = String(lv.spData.spType);
      const st = lv.skillType || "AUTO";
      const spLabel = st === "PASSIVE" ? "被动" : (SP_CN[spType] || "自动回复");
      let dur = lv.duration;
      if (dur === undefined || dur === null) dur = 0;
      const s = {
        name: lv.name || sk.levels[0].name,
        sp: spLabel,
        trigger: TRIGGER_CN[st] || "自动触发",
        cost: lv.spData.spCost || 0,
        init: lv.spData.initSp || 0,
        dur: dur,
        desc: renderGameText(lv.description || "", lv.blackboard)
      };
      if (lv.spData.maxChargeTime && lv.spData.maxChargeTime > 1) s.charges = lv.spData.maxChargeTime;
      skills.push(s);
    });

    // ---- 模组 ----
    const modules = (equips[charId] || []).slice()
      .sort((x, y) => (x.charEquipOrder || 0) - (y.charEquipOrder || 0))
      .map((e) => ({
        name: e.uniEquipName,
        code: e.typeName1 === "ORIGINAL" || e.type === "ORIGINAL" ? "证章" : (e.typeName1 + "-" + (e.typeName2 || "")),
        kind: e.typeName1 === "ORIGINAL" || e.type === "ORIGINAL" ? "证章" : "模组"
      }));

    const releaseFull = String(p.release || "").trim();
    const release = releaseFull ? releaseFull.slice(0, 10) : "";
    const tags = (Array.isArray(v.tagList) && v.tagList.length ? v.tagList : String(p.tags || "").split(/\s+/).filter(Boolean));
    const summary = (cur && cur.summary) || v.itemUsage || (rarity + "★" + cls + "·" + branch + "干员，隶属" + (p.nation || "泰拉") + "。");

    const op = {
      id, charId, name, en: v.appellation || (cur && cur.en) || "",
      glyph, rarity, cls, branch,
      faction: p.nation || "", org: p.org || "", team: p.team || "",
      race: p.race || "", birthday: p.birthday || "", height: p.height || "",
      illustrator: p.illustrator || "",
      cv: {
        cn: (p.cv && p.cv.cn) || "", jp: (p.cv && p.cv.jp) || "",
        kr: (p.cv && p.cv.kr) || "", en: (p.cv && p.cv.en) || ""
      },
      release, year: release ? parseInt(release.slice(0, 4), 10) : 2019,
      obtain: p.obtain || v.itemObtainApproach || "",
      position: v.position === "RANGED" ? "远程位" : "近战位",
      tags,
      summary,
      quote: v.itemDesc || "",
      stats, trait, talents, skills, modules
    };
    if (cur) {
      ["strengths", "usage", "build", "synergy"].forEach((k) => { if (Array.isArray(cur[k]) && cur[k].length) op[k] = cur[k]; });
      op.curated = true;
    }
    const arch = buildArchives(H, W, charId);
    if (arch.archive.length || arch.voice.length) archives[id] = arch;
    if (LORE.operators[name]) op.lore = LORE.operators[name];
    ops.push(op);
  }
  // 默认按实装日期降序，同日按稀有度降序、名称
  ops.sort((x, y) => (y.release || "").localeCompare(x.release || "") || y.rarity - x.rarity || x.name.localeCompare(y.name, "zh-Hans-CN"));
  return { ops, archives };
}

/* ========================================================================== *
 * 二、主线剧情（来自编辑底稿；EP17 已按 PRTS 官方活动信息补充）
 * ========================================================================== */
function buildMain() {
  const cur = readCur("main.json");
  return cur.map((c) => ({
    id: c.id, ep: c.ep, title: c.title, en: c.en || "", arc: c.arc, year: c.year,
    date: c.date || "", tags: c.tags || [], summary: c.summary || "",
    guide: c.guide || [], spoiler: c.spoiler || ""
  }));
}

/* ========================================================================== *
 * 三、活动分类公共逻辑
 * ========================================================================== */
const COLLAB = {
  "源石尘行动": { partner: "彩虹六号：围攻" },
  "水晶箭行动": { partner: "彩虹六号：围攻" },
  "好久不见": { partner: "罗小黑战记" },
  "落叶逐火": { partner: "怪物猎人" },
  "泡影苍霆": { partner: "怪物猎人" },
  "泰拉饭": { partner: "迷宫饭" },
  "无忧梦呓": { partner: "BanG Dream! Ave Mujica" },
  "月行水上": { partner: "女神异闻录3 Reload" },
  "慵懒心意合作活动": { title: "慵懒心意", partner: "轻松小熊" },
  "虹彩茶会合作活动": { title: "虹彩茶会", partner: "三丽鸥家族" },
  "温情时光合作活动": { title: "温情时光", partner: "三丽鸥家族" },
  "魔法与友谊合作活动": { title: "魔法与友谊", partner: "小马宝莉" },
  "宿于繁星合作活动": { title: "宿于繁星", partner: "中国航天神舟传媒" },
  "登览锦绣合作活动": { title: "登览锦绣", partner: "中国国家地理" }
};
const SPECIAL_ACTS = new Set(["纷争演绎", "荷谟伊智境", "奇象巡展", "逐影集趣", "阵地足球锦标", "次生预案"]);
const SKIP_ACTS = new Set(["愚人节活动", "尖灭测试作战"]); // 愚人节趣味页不归档；尖灭测试作战归入危机合约玩法记录
const COOP_NAMES = new Set(["罗德岛防御协议", "罗德岛促融共竞", "促融共竞#1", "促融共竞#2", "共竞目标"]);
const STORY_REGION_HINTS = {
  "火山旅梦": "汐斯塔", "太阳甩在身后": "萨尔贡", "揭幕者们": "叙拉古", "众生行记": "拉特兰",
  "雪山降临1101": "谢拉格", "空想花庭": "拉特兰", "出苍白海": "伊比利亚", "不义之财": "哥伦比亚",
  "遗尘漫步": "其他", "追迹日落以西": "其他", "挽歌燃烧殆尽": "其他", "红丝绒": "其他",
  "吾导先路": "拉特兰", "绿野幻梦": "哥伦比亚", "尘影余音": "莱塔尼亚", "密林悍将归来": "萨尔贡", "理想城：长夏狂欢季": "萨尔贡",
  "墟": "其他", "昨日海": "其他", "星星不愿入睡": "其他", "直到大地变成一颗酸橙": "其他", "时间啊，向前！": "其他", "人们，我们": "其他"
};

function makeStageLookup() {
  const S = readSrc("stage_table.json").stages;
  const list = Object.values(S).sort((a, b) => a.stageId.localeCompare(b.stageId));
  return function stagesOf(actId, limit = 24) {
    const seen = new Set(); const out = []; let count = 0;
    for (const st of list) {
      if (!st.stageId.startsWith(actId + "_")) continue;
      if (seen.has(st.code)) continue;
      seen.add(st.code);
      if (/-ST-|-TR-/.test(st.code)) continue;
      count++;
      if (out.length < limit) out.push({ code: st.code, name: st.name || "" });
    }
    return { list: out, count };
  };
}

function modeOfAct(v) {
  if (v.name === "刻俄柏的灰蕈迷境") return "is";
  if (/^卫戍协议/.test(v.name || "")) return "stronghold";
  if (v.name === "生息演算：沙中之火") return "ra";
  if (v.name === "引航者试炼") return "bossrush";
  if (/^VEC_BREAK/.test(v.type || "")) return "vecbreak";
  if (COOP_NAMES.has(v.name)) return "coop";
  if (v.type === "TYPE_ACT5D1") return "cc";
  return "";
}

function classifyActs() {
  const A = readSrc("activity_table.json");
  const all = Object.values(A.basicInfo).filter((v) => !v.isReplicate);
  const groups = { collab: [], mini: [], special: [], story: [], mode: [], unknown: [] };
  for (const v of all) {
    if (SKIP_ACTS.has(v.name)) continue;
    const mode = modeOfAct(v);
    if (mode) { groups.mode.push({ act: v, mode }); continue; }
    if (COLLAB[v.name]) { groups.collab.push(v); continue; }
    if (v.displayType === "MINISTORY" || v.type === "MINISTORY") { groups.mini.push(v); continue; }
    if (SPECIAL_ACTS.has(v.name)) { groups.special.push(v); continue; }
    if (v.displayType === "SIDESTORY" || v.displayType === "BRANCHLINE" || /^TYPE_ACT\d+/.test(v.type || "")) {
      groups.story.push(v); continue;
    }
    groups.unknown.push(v);
  }
  return { A, all, groups };
}

const actDates = (v) => {
  const start = tsDate(v.startTime);
  const end = v.endTime > 2000000000 ? "" : tsDate(v.endTime);
  return { start, end };
};

/* ========================================================================== *
 * 四、支线剧情（SideStory / 主线关联故事）
 * ========================================================================== */
function buildStories(groups, stagesOf) {
  const curated = readCur("stories.json");
  const curByTitle = {};
  curated.forEach((c) => { curByTitle[c.title] = c; });
  const out = [];
  for (const v of groups.story) {
    const cur = curByTitle[v.name] || null;
    const { start, end } = actDates(v);
    const st = stagesOf(v.id, 24);
    const prefix = st.list.length ? st.list[0].code.split("-")[0] : "";
    const year = parseInt(start.slice(0, 4), 10);
    const tags = cur && cur.tags && cur.tags.length ? cur.tags : ["SideStory", year + "年"];
    const region = (cur && cur.region) || STORY_REGION_HINTS[v.name] || "其他";
    out.push({
      id: (cur && cur.id) || v.id, actId: v.id,
      title: v.name, en: (cur && cur.en) || "", code: prefix || (cur && cur.code) || "—",
      year, date: start, start, end,
      region, difficulty: (cur && cur.difficulty) || "待校对",
      tags, summary: (cur && cleanCur(cur.summary)) || ("官方 SideStory 活动记录，开放于 " + start + (end ? " 至 " + end : "") + "。"),
      guide: cur && cur.guide && cur.guide.length ? cur.guide.map(cleanCur) : [
        "先推进剧情关，开启全部活动关卡与活动商店。",
        "活动代币优先兑换寻访凭证、限定奖励与稀缺养成素材。",
        "高难关卡可以等队伍练度提升后再补，不必第一天搬空商店。"
      ],
      spoiler: (cur && cleanCur(cur.spoiler)) || "",
      stages: st.list, stageCount: st.count,
      editorial: !!(cur && cur.summary)
    });
  }
  out.sort((a, b) => b.start.localeCompare(a.start));
  return out;
}

/* ========================================================================== *
 * 五、活动档案（联动 / 故事集 / 特别活动）
 * ========================================================================== */
function buildEvents(groups, stagesOf) {
  const curated = readCur("events.json");
  const curByTitle = {};
  curated.forEach((c) => { curByTitle[c.title] = c; });
  const out = [];
  const push = (v, type) => {
    const realName = v.name;
    const ck = COLLAB[realName];
    const lookup = (ck && ck.title) || realName;
    const cur = curByTitle[lookup] || null;
    const { start, end } = actDates(v);
    const st = stagesOf(v.id, 24);
    const prefix = st.list.length ? st.list[0].code.split("-")[0] : "";
    const year = parseInt(start.slice(0, 4), 10);
    const title = (cur && cur.title) || (ck && ck.title) || realName;
    const subtype = (cur && cur.subtype) || (type === "collab"
      ? ((v.displayType === "MINISTORY" || v.type === "MINISTORY" || v.type === "SWITCH_ONLY") ? "轻量联动" : "SideStory 联动")
      : (type === "mini" ? "故事集" : "特别行动"));
    const partner = (cur && cur.partner) || (ck && ck.partner) || "";
    let tags = cur && cur.tags && cur.tags.length ? cur.tags : (type === "collab" ? ["联动活动", year + "年"] : (type === "mini" ? ["故事集", year + "年"] : ["特别活动", year + "年"]));
    const autoSummary = type === "collab"
      ? ("官方联动活动记录：" + (partner ? "与《" + partner + "》联动，" : "") + "开放于 " + start + "。")
      : (type === "mini" ? ("官方故事集活动记录，开放于 " + start + "。") : ("官方特别活动记录，开放于 " + start + "。"));
    const autoGuide = type === "collab" ? [
      "联动关卡以机制展示与剧情体验为主，首次遇到新机制先读教学提示。",
      "活动商店优先兑换限定奖励、寻访凭证与稀缺养成素材。",
      "联动限定内容是否复刻以官方公告为准。"
    ] : (type === "mini" ? [
      "故事集以剧情阅读与轻量关卡为主，按开放节奏完成即可。",
      "留意活动任务与登录奖励的领取期限。"
    ] : [
      "按活动说明完成对应挑战目标即可领取奖励。",
      "本条目用于归档活动记录，具体开放时间与规则以官方公告为准。"
    ]);
    const ev = {
      id: (cur && cur.id) || v.id, actId: v.id, title, en: (cur && cur.en) || "",
      year, date: start.slice(0, 7).replace("-", "."), start, end,
      type, subtype, partner, code: (cur && cur.code && cur.code !== "—" ? cur.code : "") || prefix || "—",
      difficulty: (cur && cur.difficulty) || "", tags,
      summary: (cur && cleanCur(cur.summary)) || autoSummary,
      guide: cur && cur.guide && cur.guide.length ? cur.guide.map(cleanCur) : autoGuide,
      rewards: (cur && cur.rewards) || [],
      notes: (cur && cleanCur(cur.notes)) || ("开放时间 " + start + (end ? " 至 " + end : "") + "（CN 服官方活动记录）。"),
      stages: st.list, stageCount: st.count,
      editorial: !!(cur && cur.guide)
    };
    if (cur && cur.featured) ev.featured = true;
    out.push(ev);
  };
  groups.collab.forEach((v) => push(v, "collab"));
  groups.mini.forEach((v) => push(v, "mini"));
  groups.special.forEach((v) => push(v, "special"));
  out.sort((a, b) => b.start.localeCompare(a.start));
  return out;
}

/* ========================================================================== *
 * 六、玩法分区（独立玩法）
 * ========================================================================== */
function buildModes(groups) {
  const R = readSrc("roguelike_topic_table.json");
  const A = readSrc("activity_table.json");
  const themes = A.actThemes || [];
  const auto = A.autoChessData || {};
  const enemyData = (() => { try { return readSrc("enemy_handbook_table.json").enemyData || {}; } catch (e) { return {}; } })();
  const prtsCC = readSrc("prts-cc.json");
  const curEvents = readCur("events.json");
  const curEv = {};
  curEvents.forEach((e) => { curEv[e.title] = e; });

  // ---- 集成战略 ----
  const isThemes = Object.entries(R.topics).sort((a, b) => a[1].startTime - b[1].startTime).map(([key, t]) => {
    const d = R.details[key] || {};
    const endings = Object.values(d.endings || {}).map((e) => ({ name: e.name || "", desc: (e.desc || "").replace(/\s+/g, " ").trim() }));
    const diffs = Object.values(d.difficulties || {});
    const diffNames = diffs.map((x) => x.name).filter((n, i, arr) => n && arr.indexOf(n) === i);
    const updates = themes.filter((x) => x.type === "ROGUELIKE" && String(x.funcId || "").startsWith(key + "_"))
      .sort((a, b) => b.startTs - a.startTs)
      .map((x) => ({ title: (x.timeNodes && x.timeNodes[0] && x.timeNodes[0].title || "").trim(), start: tsDate(x.startTs), end: tsDate(x.endTs) }));
    return { key, name: t.name, start: tsDate(t.startTime), lineText: String(t.lineText || "").replace(/\s*\n\s*/g, " ").trim(), endings, diffNames, diffCount: diffs.length, updates, stageCount: Object.keys(d.stages || {}).length };
  });
  const oldIs = groups.mode.find((m) => m.mode === "is").act;
  const isRecords = [
    ...isThemes.map((t) => ({ title: t.name, start: t.start, end: "", tag: "常驻主题", note: "官方常驻主题 · " + t.endings.length + " 个结局 · " + t.updates.length + " 次内容更新" })),
    { title: oldIs.name, start: actDates(oldIs).start, end: actDates(oldIs).end, tag: "限时主题", note: "集成战略的首次尝试，限时开放。" }
  ].sort((a, b) => b.start.localeCompare(a.start));
  const isEndings = [];
  isThemes.forEach((t) => t.endings.forEach((e) => isEndings.push({ title: t.name + " · " + e.name, text: e.desc })));
  const isUpdates = themes.filter((x) => x.type === "ROGUELIKE").sort((a, b) => b.startTs - a.startTs)
    .map((x) => ({ title: (x.timeNodes && x.timeNodes[0] && x.timeNodes[0].title || "").trim(), meta: tsDate(x.startTs), tag: "更新" }));

  // ---- 卫戍协议（v0.25 起以「规程」当前版本为唯一口径）----
  // 赛季专属数据位于 activity_table.activity.AUTOCHESS.act3autochess.<版本号>；
  // 取 versionInfoDict 中 seasonName === "规程" 且 startTime 最新的版本（当前为 V3_1_1，
  // 2026-12-02 更新），避免混入旧赛季或全局 autoChessData 中的过期盟约（如 拉特兰）。
  const shVersions = Object.values(auto.versionInfoDict || {})
    .filter((v) => v && v.seasonName === "规程" && A.activity && A.activity.AUTOCHESS && A.activity.AUTOCHESS.act3autochess && A.activity.AUTOCHESS.act3autochess[v.versionId])
    .sort((a, b) => (a.startTime || 0) - (b.startTime || 0));
  const shVer = shVersions.length ? shVersions[shVersions.length - 1] : null;
  const shData = shVer ? A.activity.AUTOCHESS.act3autochess[shVer.versionId] : (auto || {});
  const shChars = readSrc("character_table.json");
  const SH_CORE_BOND_IDS = new Set(["yanShip", "sargonShip", "victoriaShip", "kjeragShip", "egirShip", "siracusaShip", "kazimierzShip", "ursusShip", "iberiaShip", "lethaniaShip"]);
  const shFmtNum = (v) => {
    const r = Math.round(v * 1000) / 1000;
    if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
    return String(r).replace(/0+$/, "").replace(/\.$/, "");
  };
  // 将官方 effectInfoDataDict.effectDesc 中的 {i:0%} 占位符按效果参数表与 buff 黑版值
  // 解析为带「层数」的具体公式（如 +(23+0.9×层数)%），并清除官方标记标签。
  const shResolveEffect = (b) => {
    const e = (shData.effectInfoDataDict && shData.effectInfoDataDict[b.effectId]) || {};
    const info = (shData.effectDescParamDataDict && shData.effectDescParamDataDict[b.effectId]) || {};
    const bb = {};
    ((shData.effectBuffInfoDataDict && shData.effectBuffInfoDataDict[b.effectId]) || []).forEach((g) => {
      (g.blackboard || []).forEach((x) => {
        if (x && x.key != null && x.valueStr == null && x.value !== undefined) bb[x.key] = x.value;
      });
    });
    let text = String(e.effectDesc || b.desc || "");
    const missing = [];
    text = text.replace(/\{(\d+):([^}]+)\}/g, (m, idx, spec) => {
      const pi = (info.descParamInfos || [])[+idx];
      if (!pi) { missing.push("idx" + idx); return m; }
      let base = bb[pi.descParamBase];
      let per = pi.descParamPerStack ? bb[pi.descParamPerStack] : 0;
      if (base === undefined) { missing.push("base:" + pi.descParamBase); return m; }
      if (per === undefined) per = 0;
      const pct = /%$/.test(spec);
      const k = pct ? 100 : 1;
      const bs = shFmtNum(base * k);
      const ps = shFmtNum(Math.abs(per) * k);
      if (Math.abs(per) > 1e-12) return "(" + bs + (per < 0 ? "-" : "+") + ps + "×层数)" + (pct ? "%" : "");
      return bs + (pct ? "%" : "");
    });
    text = text.replace(/<\/>/g, "").replace(/<[@$][^>]*>/g, "");
    text = text.replace(/（受层数影响，([^）]+)）/g, "（$1）").replace(/（受层数影响）/g, "");
    text = text.replace(/（至多\(([^()]+)\)）/g, "（至多$1）").replace(/[ \t]{2,}/g, " ");
    const lines = text.split("\n").map((s) => s.trim()).filter(Boolean);
    if (missing.length) console.warn("  stronghold bond effect: unresolved params for " + b.name + " (" + b.bondId + "): " + missing.join(","));
    return { effectName: e.effectName || "", lines };
  };
  const shBondOperators = (b) => {
    const seen = new Set();
    const out = [];
    (b.chessIdList || []).forEach((cid) => {
      const base = cid.replace(/_b$/, "_a");
      if (seen.has(base)) return;
      seen.add(base);
      const s = (shData.charShopChessDatas && (shData.charShopChessDatas[base] || shData.charShopChessDatas[cid])) || null;
      if (!s) return;
      const ch = s.charId && shChars[s.charId];
      const nm = ch && ch.name;
      if (!nm) return;
      out.push({ name: nm, tier: s.chessLevel || 0 });
    });
    out.sort((a, b) => (b.tier - a.tier) || a.name.localeCompare(b.name, "zh"));
    return out;
  };
  const shCondNote = (b) => {
    if (b.bondId === "soloShip") return "仅在场 1 名【独行】干员时生效；在场 2 名及以上【独行】干员时失效。";
    if (b.bondId === "suntShip") return "所有干员的精锐状态均可激活盟约；没有干员固定拥有【绝技】。";
    if (b.bondId === "maniShip") return "激活时使场上核心盟约的激活人数 +1；【调和】干员享受已激活的核心盟约效果。";
    if (b.activeCondition === "BOARD_AND_DECK") return "战场区与整备区的该盟约干员均可计入激活。";
    if (b.activeCondition === "BOARD_ALL_CHESS") return "在场精锐状态干员计入激活（所有干员的精锐状态均可激活）。";
    return "仅战场区干员计入激活。";
  };
  const shBondItems = Object.values(shData.bondInfoDict || {})
    .sort((a, b) => (a.identifier || 0) - (b.identifier || 0))
    .map((b) => {
      const isCore = SH_CORE_BOND_IDS.has(b.bondId);
      const eff = shResolveEffect(b);
      const ops = shBondOperators(b);
      return {
        id: b.bondId,
        name: b.name,
        icon: "assets/img/stronghold/bonds/" + b.bondId + ".png",
        kind: isCore ? "核心盟约" : "附加盟约",
        activate: Number((b.activeParamList || [])[0] || b.activeCount || 0),
        condition: shCondNote(b),
        effects: eff.lines,
        operators: ops,
        operatorNote: ops.length ? "" : (b.bondId === "suntShip" ? "无固定干员：任意干员晋升为精锐状态后均可计入【绝技】。" : "官方数据中未列出固定拥有该羁绊的干员。")
      };
    });
  const shBondBoard = {
    name: "卫戍协议·规程",
    version: shVer ? shVer.versionId : "",
    updated: shVer ? tsDate(shVer.startTime) : "",
    note: "以《卫戍协议·规程》当前版本为准" + (shVer ? "（" + shVer.versionId + "，" + tsDate(shVer.startTime) + " 更新）" : "") +
      "：核心盟约（阵营羁绊）与附加盟约（特质羁绊）共 " + shBondItems.length + " 项。点击羁绊查看游戏内效果与拥有该羁绊的干员；激活人数按不同名干员计算，未达到所需人数时盟约不生效。",
    groups: [
      { key: "faction", title: "阵营羁绊", label: "核心盟约", note: "核心盟约以干员所属阵营划分，对应页面上的「阵营羁绊」；3 名激活基础效果，6 名触发额外强化。", items: shBondItems.filter((b) => SH_CORE_BOND_IDS.has(b.id)) },
      { key: "trait", title: "特质羁绊", label: "附加盟约", note: "附加盟约反映干员作战定位或整备特性，对应页面上的「特质羁绊」；激活人数与效果档位视具体盟约而定。", items: shBondItems.filter((b) => !SH_CORE_BOND_IDS.has(b.id)) }
    ]
  };
  // 规程首领名录（v0.26）：按名称合并同名强化配置，取基础配置的首领手册资料
  // （简介 + 特性分组：TITLE 文本作为分组标题，其余为特性条目），图像取自 PRTS「头像 敌人 <名称>.png」
  const shCleanDesc = (s) => String(s || "").replace(/<\/>/g, "").replace(/<[@$][^>]*>/g, "").replace(/[ \t]{2,}/g, " ").trim();
  const shBossItems = [];
  const shBossSeen = new Set();
  let shBossConfigs = 0;
  Object.values(shData.bossInfoDict || {}).sort((a, b) => (a.sortId || 0) - (b.sortId || 0)).forEach((b) => {
    shBossConfigs++;
    const g = (auto.bossInfoDict || {})[b.bossId] || {};
    const eid = b.enemyId || g.enemyId || "";
    const en = enemyData[eid] || {};
    const nm = en.name || eid || b.bossId;
    if (!nm || shBossSeen.has(nm)) return;
    shBossSeen.add(nm);
    const desc = String(en.description || "").replace(/\r/g, "").split("\n").map((s) => shCleanDesc(s)).filter(Boolean).join(" ");
    const groups = [];
    let cur = { title: "基础特性", items: [] };
    (en.abilityList || []).forEach((x) => {
      const text = shCleanDesc(x && x.text);
      if (!text) return;
      if (x.textFormat === "TITLE") {
        if (cur.items.length) groups.push(cur);
        cur = { title: text, items: [] };
      } else {
        text.split("\n").map((s) => s.trim()).filter(Boolean).forEach((s) => cur.items.push(s));
      }
    });
    if (cur.items.length) groups.push(cur);
    shBossItems.push({
      id: b.bossId, name: nm, enemyId: eid,
      image: "assets/img/stronghold/bosses/" + eid + ".png",
      desc, traits: groups
    });
  });
  const shBossBoard = {
    title: "首领名录",
    note: "《卫戍协议·规程》首领配置（官方 bossInfoDict，" + shBossConfigs + " 个配置；同名强化版本合并显示，共 " + shBossItems.length + " 名首领）。点击首领查看首领图像与首领特性（基础特性与隐秘核心强化）。",
    items: shBossItems
  };
  // 规程策略名录（v0.26）：bandDataListDict 给出策略名（bandDesc 首行【…】）与具体效果；
  // 发起人 / 解锁条件取自全局 bandDataDict；图标为 PRTS「策略发起人」头像。
  const shStrategyItems = Object.values(shData.bandDataListDict || {})
    .filter((b) => b && b.bandId)
    .sort((a, b) => (a.sortId || 0) - (b.sortId || 0))
    .map((b) => {
      const g = (auto.bandDataDict || {})[b.bandId] || {};
      const raw = String(b.bandDesc || "").replace(/\\n/g, "\n");
      const lines = raw.split("\n").map((s) => s.trim()).filter(Boolean);
      let name = g.bandName || b.bandId;
      let body = lines;
      const m = lines[0] && lines[0].match(/^【(.+)】$/);
      if (m) { name = m[1]; body = lines.slice(1); }
      const effects = body.map((s) => s.replace(/<\/>/g, "").replace(/<[@$][^>]*>/g, "").replace(/[ \t]{2,}/g, " ").trim()).filter(Boolean);
      return {
        id: b.bandId,
        name,
        initiator: g.bandName || "",
        kind: b.bandType === "BONDRELEVANT" ? "盟约型策略" : "泛用型策略",
        hp: b.totalHp || 0,
        unlock: g.unlockDesc || "",
        effects,
        icon: "assets/img/stronghold/strategies/" + b.bandId + ".png"
      };
    });
  const shStrategyBoard = {
    title: "策略名录",
    note: "《卫戍协议·规程》可选策略（官方 bandDataListDict 共 " + shStrategyItems.length + " 项；对应 PRTS 策略报告）。点击策略查看发起人、初始目标生命值、解锁条件与具体效果。",
    items: shStrategyItems
  };
  const shActs = groups.mode.filter((m) => m.mode === "stronghold").map((m) => m.act).sort((a, b) => b.startTime - a.startTime);
  const shRecords = shActs.map((v) => {
    const { start, end } = actDates(v);
    let tag = "赛季", note = "";
    if (/^卫戍协议$/.test(v.name)) { tag = "首次测试"; note = "卫戍协议首次上线测试。"; }
    else if (v.type === "AUTOCHESS") { tag = "常驻赛季"; note = "自【规程·序列Ⅰ】起，卫戍协议赛季化常驻，可通过【终端 - 卫戍协议】访问。"; }
    else { tag = "赛季"; note = "卫戍协议：盟约 赛季开放。"; }
    if (v.name === "卫戍协议:盟约") {
      const cur = start.startsWith("2026") ? curEv["卫戍协议：盟约"] : null;
      if (cur && cur.summary) note = cleanCur(cur.summary);
    }
    return { title: v.name.replace(":", "："), start, end: end || "", tag, note, open: !end };
  });

  // ---- 生息演算 ----
  const raActs = groups.mode.filter((m) => m.mode === "ra").map((m) => m.act);
  const sandbox = themes.filter((x) => x.type === "SANDBOX_PERM").sort((a, b) => b.startTs - a.startTs);
  const raRecords = [
    ...raActs.map((v) => { const { start, end } = actDates(v); return { title: v.name, start, end, tag: "主题", note: "生息演算首个主题，限时开放。" }; }),
    ...sandbox.map((x) => ({ title: (x.timeNodes && x.timeNodes[0] && x.timeNodes[0].title || "").replace(/^.*?<([^>]+)>.*$/, "$1") || x.funcId, start: tsDate(x.startTs), end: tsDate(x.endTs), tag: "内容更新", note: (x.timeNodes && x.timeNodes[0] && x.timeNodes[0].title) || "" }))
  ].sort((a, b) => b.start.localeCompare(a.start));

  // ---- 危机合约（PRTS 赛季分类，日期与官方一致）----
  const ccRecords = prtsCC.map((s) => {
    const isClassic = s.cat.includes("经典");
    let note = isClassic ? "经典赛季" : "作战赛季";
    const cur = s.name === "危机合约" ? curEv["危机合约 β"] : null;
    if (cur && cur.summary) note = cleanCur(cur.summary);
    return { title: s.name, start: (s.start || "").slice(0, 10), end: (s.end || "").slice(0, 10), tag: isClassic ? "经典赛季" : "作战赛季", note };
  }).sort((a, b) => b.start.localeCompare(a.start));

  // ---- 引航者试炼 ----
  const brActs = groups.mode.filter((m) => m.mode === "bossrush").map((m) => m.act).sort((a, b) => a.startTime - b.startTime);
  const brRecords = brActs.map((v, i) => {
    const { start, end } = actDates(v);
    const idx = i + 1;
    let note = "第 " + idx + " 期引航者试炼。";
    if (idx === 4 && curEv["引航者试炼 #04"]) note = cleanCur(curEv["引航者试炼 #04"].summary) || note;
    return { title: "引航者试炼 #" + idx, start, end, tag: "首领连战", note };
  }).reverse();

  // ---- 矢量突破 ----
  const vbActs = groups.mode.filter((m) => m.mode === "vecbreak").map((m) => m.act).sort((a, b) => b.startTime - a.startTime);
  const vbRecords = vbActs.map((v) => {
    const { start, end } = actDates(v);
    let note = "矢量突破限时挑战。";
    if (start === "2026-02-24" && curEv["矢量突破2「巫术之夜」"]) note = cleanCur(curEv["矢量突破2「巫术之夜」"].summary) || note;
    return { title: v.name, start, end, tag: "限时挑战", note };
  });

  // ---- 促融共竞 / 联机 ----
  const coActs = groups.mode.filter((m) => m.mode === "coop").map((m) => m.act).sort((a, b) => b.startTime - a.startTime);
  const coRecords = coActs.map((v) => {
    const { start, end } = actDates(v);
    let tag = "联机赛季", note = "促融共竞联机玩法。";
    if (v.type === "MULTIPLAY") { tag = "联机测试"; note = "罗德岛防御协议：首次多人联机测试玩法。"; }
    else if (v.type === "MULTIPLAY_VERIFY2") { tag = "联机测试"; note = "罗德岛促融共竞：联机玩法测试开放。"; }
    else if (v.type === "TEAM_QUEST") { tag = "配套活动"; note = "与促融共竞赛季同期开放的共竞目标。"; }
    return { title: v.name, start, end, tag, note };
  });

  // ---- 保全派驻区域 ----
  let sssZones = [];
  try {
    const j = readSrc("prts-modes.json");
    const pg = (j.query && j.query.pages || []).find((p) => p.title === "保全派驻");
    const t = pg && pg.revisions && pg.revisions[0].slots.main.content || "";
    t.split("\n").forEach((l) => {
      const m = l.match(/^\|\s*(\d\d)\s+([^|]+)\|([^|]+)\|(.+)$/);
      if (m) sssZones.push({ title: m[3].trim(), text: m[4].replace(/<[^>]+>/g, "").trim(), meta: m[1] + " · " + m[2].trim(), tag: "常驻区域" });
    });
  } catch (e) { sssZones = []; }

  const totalEndings = isEndings.length;
  const modes = [
    {
      id: "is", name: "集成战略", en: "INTEGRATED STRATEGIES", alias: "肉鸽 / IS", category: "roguelike", categoryLabel: "Roguelike 探索", glyph: "集",
      tagline: "七个主题、随机节点与收藏品构筑，把塔防玩成一局局 Roguelike 远征。",
      intro: [
        "集成战略是《明日方舟》的 Roguelike 玩法：干员需要特定的“招募券”并消耗“希望”才能招募入队，再用这支临时队伍通过随机出现的节点与关卡。",
        "每次探索的事件、关卡与奖励都以节点为单位随机生成，途中还能获得“收藏品”等强化。目标可以是收集活动道具领取奖励，也可以是带队伍走到终点、揭开结局。",
        "游玩不消耗理智，也不计入模组任务进度。自《傀影与猩红孤钻》起集成战略常驻开放，并按“主题”持续更新内容与奖励扩散；更早的《刻俄柏的灰蕈迷境》则是限时开放的首次尝试。"
      ],
      howto: [
        "开局：选择难度与战术分队，确定本局的基础加成与初始资源。",
        "招募：用招募券 + 希望招募干员，希望有限，优先保证核心输出与稳定开局。",
        "推进：在作战、不期而遇、商店、安全屋等节点间行进，按状态（生命、希望、源石锭）做取舍。",
        "构筑：收藏品会持续改变队伍能力，围绕已有核心干员与收藏品决定后续招募。",
        "结算：击败终点首领达成结局，或中途失败重开；奖励与图鉴进度按主题分别累计。"
      ],
      tips: [
        "先用低希望、低星干员稳住开局，再把希望集中给能一锤定音的核心。",
        "不期而遇与商店是补强与调整构筑的关键，别在状态健康时盲目跳过。",
        "每个主题都有多个结局，达成条件与隐藏路线可以在主题详情与更新记录中对照。"
      ],
      facts: [
        { label: "收录主题", value: String(isThemes.length + 1) },
        { label: "常驻主题", value: String(isThemes.length) },
        { label: "结局收录", value: String(totalEndings) },
        { label: "历史更新", value: String(isUpdates.length) }
      ],
      records: isRecords,
      lists: [
        { title: "主题一览", note: "按上线时间排列；结局与难度名称来自游戏数据。", items: isThemes.map((t) => ({ title: t.name, meta: t.start + " 起 · 常驻 · 结局 " + t.endings.length + " 个", text: t.lineText + " 结局：" + t.endings.map((e) => e.name).join("、") + "。", tag: "主题" })).reverse() },
        { title: "结局收录", note: "各主题结局名称与官方简述。", items: isEndings.map((e) => ({ title: e.title, text: e.text, tag: "结局" })) },
        { title: "更新记录", note: "官方活动表中的主题开放与内容扩充节点。", items: isUpdates }
      ]
    },
    {
      id: "stronghold", name: "卫戍协议", en: "", alias: "自走棋 / 卫戍", category: "autochess", categoryLabel: "自走棋 · 联合模拟", glyph: "卫",
      tagline: "全自动塔防遇上自走棋：调配资金与干员，靠盟约和站位守住阵线。",
      intro: [
        "卫戍协议结合了全自动塔防与自走棋玩法：玩家在资金与干员之间做平衡，购买、部署并调整干员阵线，抵御一波波敌方攻势。",
        "玩法强调“盟约”与“特质”的组合：同阵营或同特质的干员彼此叠加羁绊效果，配合装备与站位形成成型阵容。",
        "自【规程·序列Ⅰ】起，卫戍协议正式赛季化常驻，可通过【终端 - 卫戍协议】访问，包含个人模拟与联合模拟等不同权限的开放阶段，并按“周期—序列”持续更新。"
      ],
      howto: [
        "模拟中通过资金购买与升级干员，组建能互相触发盟约/特质的阵容。",
        "注意站位与前后排分工：谁负责阻挡、谁负责输出、谁提供辅助，都会影响自动战斗结果。",
        "每个回合结束后根据战况调整阵容，必要时卖掉低收益干员换取资金与刷新。",
        "联合模拟等模式下可按规则与其他玩家协作或对战，具体以当期赛季规则为准。"
      ],
      tips: [
        "先确定一到两个核心盟约，再围绕它补齐干员，避免阵容过于分散。",
        "前期不要为了追高星花光资金，保持经济才能在中后期成型。",
        "每期赛季的羁绊、干员池与首领配置都会轮换，开打前先看当期池子。"
      ],
      facts: [
        { label: "活动记录", value: String(shRecords.length) },
        { label: "羁绊总数", value: String(shBondItems.length) },
        { label: "首领名录", value: String(shBossItems.length) },
        { label: "策略名录", value: String(shStrategyItems.length) }
      ],
      records: shRecords,
      bondBoard: shBondBoard,
      bossBoard: shBossBoard,
      strategyBoard: shStrategyBoard,
      lists: [
        { title: "官方提示", note: "来自游戏数据中的玩法提示文本。", items: (auto.gameTipsList || []).map((t) => ({ title: t.tip || "", tag: "提示" })) }
      ]
    },
    {
      id: "ra", name: "生息演算", en: "RECLAMATION ALGORITHM", alias: "RA / 生息", category: "sandbox", categoryLabel: "模拟经营 · 生存", glyph: "生",
      tagline: "从一座大本营开始，采集、建造、探索，在敌袭中活下去。",
      intro: [
        "生息演算是模拟经营与回合制策略结合的游戏模式：从一个基地（大本营）起步，逐步向外探索、战斗、采集资源、建造设施并抵御敌袭。",
        "玩法不消耗理智，也不计入模组任务进度。目标可以是收集活动道具领取奖励，也可以是击败敌袭、完成演算取得胜利，或在演算中了解沿途人物与故事。",
        "主题先后包括《沙中之火》《沙洲遗闻》与《重启锚点》；《重启锚点》的内部关卡会以随机区块组装，地图结构随局变化。"
      ],
      howto: [
        "先经营大本营：采集食材、素材与货币，建造设施和研究装置。",
        "编队出击探索周边区域，在更大范围的地图上处理敌袭、资源点和事件。",
        "用食材烹饪获得增益、用素材升级基地，形成“采集—建造—防守”的循环。",
        "按主题目标推进：完成演算目标或撑过敌袭即可取得胜利并结算奖励。"
      ],
      tips: [
        "前期优先保证食物与基础建材的稳定来源，再扩大探索范围。",
        "敌袭强度会随时间上升，提前修好防线与留出击杀手段比临时应对更稳。",
        "不同主题的地图与机制差异很大，换主题后先读一遍当期说明。"
      ],
      facts: [
        { label: "收录主题", value: "3" },
        { label: "活动记录", value: String(raRecords.length) },
        { label: "开放起始", value: "2023-01-29" },
        { label: "理智消耗", value: "不消耗" }
      ],
      records: raRecords,
      lists: [
        { title: "主题与开放节点", note: "官方活动主题（basicInfo / actThemes SANDBOX_PERM）。", items: raRecords.map((r) => ({ title: r.title, meta: r.start + (r.end ? " 至 " + r.end : ""), text: r.note, tag: r.tag })) }
      ]
    },
    {
      id: "cc", name: "危机合约", en: "CONTINGENCY CONTRACT", alias: "CC / 合约", category: "crisis", categoryLabel: "高难挑战 · 赛季", glyph: "约",
      tagline: "自选合约抬高危机等级，把同一张地图逼到极限。",
      intro: [
        "危机合约是以赛季为单位限时开放的高难挑战模式：在行动地点中自行选择合约（词条）提高危机等级并完成作战，休赛期仍保留常驻入口。",
        "最初的经典赛制历经十三个赛季，于 2023 年 3 月以《起源行动》落幕；2019 年 11 月的初代“危机合约”是最早的起点。",
        "2023 年 11 月起启用“作战赛季”：浊燃、潮曦、净罪、弧光、涤墨依次以 #1—#5 编号开放；2023 年 5 月的《尖灭测试作战》同属作战赛季序列。"
      ],
      howto: [
        "选择行动地点与合约组合：合约越严苛，危机等级越高，奖励与评价也更高。",
        "先求稳定通关再冲高等级：把合约按“能处理的敌人/机制”分批加上去。",
        "首次完成训练场与赛季任务可领取合约赏金与养成素材。",
        "休赛期可以回顾赛季记录，部分常设兑换所仍会保留。"
      ],
      tips: [
        "不同赛季的常驻行动地点与轮换地点不同，先看当季词条表再配队。",
        "危机等级提升往往是指数级难度增长，低配时优先拿保底奖励。",
        "经典赛季与作战赛季的记录都在本页归档，可按年份对照。"
      ],
      facts: [
        { label: "收录赛季", value: String(ccRecords.length) },
        { label: "经典赛季", value: String(ccRecords.filter((r) => r.tag === "经典赛季").length) },
        { label: "作战赛季", value: String(ccRecords.filter((r) => r.tag === "作战赛季").length) },
        { label: "起始时间", value: "2019-11-19" }
      ],
      records: ccRecords,
      lists: []
    },
    {
      id: "sss", name: "保全派驻", en: "STATIONARY SECURITY SERVICE", alias: "SSS / 保全", category: "cards", categoryLabel: "卡牌构筑 · 常驻", glyph: "保",
      tagline: "类集换式卡牌玩法常驻模式，模组升级材料的重要来源。",
      intro: [
        "保全派驻是以类集换式卡牌玩法为主的常驻游戏模式，可通过【终端 - 常态事务】访问。",
        "解锁条件为：开启至少一件干员的专属模组、通关主题曲 1-5，并完成此模式的保全演练关卡。",
        "通过该模式可以获取模组升级所需的数据增补条与数据增补仪（也可从其他途径获取）；模式不消耗理智。",
        "自 2024 年 12 月起引入“派驻周期”概念：每 4 个奖励周期组成一个派驻周期，周期刷新时会更新 2 个武装保全场所，并可能复刻往期场所。"
      ],
      howto: [
        "任务流程：任务准备 → 确认信息与暂离 → 调度与清理 → 结算委托。",
        "战斗中通过干员调度、战术装备、接力与导能组件来构建输出循环。",
        "增幅装置与危险等级会影响难度；通过标准补给后还会开启奖励更高的应急补给模式。",
        "奖励按周期结算，未结束的任务在奖励周期更新时会被结算上限与状态重置，记得及时收尾。"
      ],
      tips: [
        "先开至少一个模组再进入模式，否则连解锁条件都未满足。",
        "导能元件与定向导能元件决定流派，优先围绕它们配置干员。",
        "应急补给模式奖励更高但难度提升，量力而行。"
      ],
      facts: [
        { label: "常驻区域", value: String(sssZones.length) },
        { label: "玩法类型", value: "常驻 / 卡牌" },
        { label: "理智消耗", value: "不消耗" },
        { label: "解锁条件", value: "主线 1-5" }
      ],
      records: [{ title: "保全派驻", start: "", end: "", tag: "常驻", note: "常驻开放，可通过【终端 - 常态事务】访问。" }],
      lists: sssZones.length ? [{ title: "常驻区域", note: "PRTS 收录的四个常驻保全区域；武装保全场所按派驻周期轮换。", items: sssZones.map((z) => ({ title: z.title, meta: z.meta, text: z.text, tag: "区域" })) }] : []
    },
    {
      id: "coop", name: "促融共竞", en: "", alias: "联机 / 共竞", category: "multiplayer", categoryLabel: "多人联机", glyph: "竞",
      tagline: "从罗德岛防御协议到促融共竞：多人联机协作的赛季记录。",
      intro: [
        "促融共竞是《明日方舟》的多人联机玩法系列：玩家与其他博士协作完成关卡目标，活动类型在官方数据中记为 MULTIPLAY / MULTIPLAY_V3 等。",
        "2021 年 2 月的《罗德岛防御协议》是多人联机的首次测试；2024 年 5 月推出《罗德岛促融共竞》，2025 年正式以《促融共竞 #1》《#2》赛季化开放，并配套《共竞目标》。",
        "联机关卡强调分工与沟通，适合与好友或匹配队友一起完成挑战与兑换奖励。"
      ],
      howto: [
        "按活动规则组建联机房间或参与匹配，与队友分工处理不同路线与目标。",
        "关注赛季任务与共竞目标，按期完成可领取对应奖励。",
        "测试期玩法（罗德岛防御协议、罗德岛促融共竞）规则与正式赛季可能不同。"
      ],
      tips: [
        "联机延迟与分工比单人更难控制，提前约定各自负责的方向会更稳。",
        "如果只想拿奖励，优先完成日常任务与低难度关卡。",
        "赛季记录与开放日期见本页“相关活动记录”。"
      ],
      facts: [
        { label: "活动记录", value: String(coRecords.length) },
        { label: "首次联机", value: "2021-02" },
        { label: "最新记录", value: coRecords.length ? coRecords[0].title : "—" },
        { label: "玩法类型", value: "多人联机" }
      ],
      records: coRecords,
      lists: []
    },
    {
      id: "bossrush", name: "引航者试炼", en: "", alias: "首领连战", category: "challenge", categoryLabel: "首领连战", glyph: "引",
      tagline: "连续迎战强化首领的限时挑战，按期更新试炼条件。",
      intro: [
        "引航者试炼是以首领连战为核心的限时挑战玩法（官方活动类型 BOSS_RUSH），自 2022 年 8 月首次开放，至 2025 年底共开放六期。",
        "每一期会设置若干场首领战与试炼条件，需要在连续作战中分配干员与技能，逐关突破。"
      ],
      howto: [
        "每期从第一期首领开始逐关推进，注意干员再部署与技能回转的衔接。",
        "试炼条件会改变首领强度或战场规则，先读条件再配队。",
        "奖励按关卡进度发放，练度不足时不必强求全通。"
      ],
      tips: [
        "首领连战更看重“车轮战”续航：准备多组输出与治疗，避免一套阵容打到底。",
        "提前查清每期首领的机制与出场顺序，再决定决战技交给谁。"
      ],
      facts: [
        { label: "收录期数", value: String(brRecords.length) },
        { label: "首次开放", value: brRecords.length ? brRecords[brRecords.length - 1].start : "—" },
        { label: "最近一期", value: brRecords.length ? brRecords[0].start : "—" },
        { label: "玩法类型", value: "首领连战" }
      ],
      records: brRecords,
      lists: []
    },
    {
      id: "vecbreak", name: "矢量突破", en: "", alias: "矢量突破", category: "challenge", categoryLabel: "限时挑战", glyph: "矢",
      tagline: "以“矢量突破”为名的限时挑战系列，四期主题各不相同。",
      intro: [
        "矢量突破是 2024 年 9 月起开放的限时挑战玩法（官方活动类型 VEC_BREAK / VEC_BREAK_V2），至今共四期：《矢量突破》《矢量突破：无机物》《矢量突破#2 巫术之夜》《矢量突破#3 拟生态》。",
        "每期围绕不同主题设置关卡与挑战目标，属于偏硬核的限时内容。"
      ],
      howto: [
        "先完成普通关卡熟悉当期机制，再挑战更高难度的目标。",
        "根据当期主题调整队伍，不要照搬上一期的阵容。",
        "活动限时开放，注意关闭时间与奖励领取期限。"
      ],
      tips: [
        "限时挑战的奖励通常按关卡进度发放，优先拿到限定奖励再冲高分。"
      ],
      facts: [
        { label: "收录期数", value: String(vbRecords.length) },
        { label: "首次开放", value: vbRecords.length ? vbRecords[vbRecords.length - 1].start : "—" },
        { label: "最近一期", value: vbRecords.length ? vbRecords[0].start : "—" },
        { label: "玩法类型", value: "限时挑战" }
      ],
      records: vbRecords,
      lists: []
    }
  ];
  return modes;
}

/* ========================================================================== *
 * 七、剧情解析索引：解析官方剧情脚本的说话人，建立 活动/支线/主线 ↔ 干员 双向关联
 * ========================================================================== */
function applyStoryLore(ops, main, stories, events) {
  const SCRIPT_DIR = path.join(SRC, "story");
  const byName = {};
  ops.forEach((o) => { byName[o.name] = o; });
  const resolveOp = makeOpResolver(byName);
  const itemByKey = {};
  const allItems = [];
  main.forEach((c) => { const it = { type: "main", item: c }; itemByKey["main:" + c.id] = it; allItems.push(it); });
  stories.forEach((s) => { const it = { type: "story", item: s }; itemByKey["story:" + s.id] = it; allItems.push(it); });
  events.forEach((e) => { const it = { type: "event", item: e }; itemByKey["event:" + e.id] = it; allItems.push(it); });

  const readDir = (dir) => {
    try { return fs.readdirSync(dir).filter((f) => /\.txt$/i.test(f)); } catch (e) { return []; }
  };
  const scriptsOf = (entry) => {
    const type = entry.type, item = entry.item;
    let files = [];
    if (type === "main") {
      const nn = String(item.ep).replace(/[^0-9]/g, "");
      files = readDir(path.join(SCRIPT_DIR, "main")).filter((f) => {
        const m = f.match(/^level_(?:main_|st_)?(\d{2})-/);
        if (!m) return false;
        return m[1] === nn || (nn === "01" && m[1] === "00");
      });
      return files.map((f) => path.join(SCRIPT_DIR, "main", f));
    }
    if (!item.actId) return [];
    const dir = path.join(SCRIPT_DIR, "activities", item.actId);
    return readDir(dir).filter((f) => /^level_/i.test(f)).map((f) => path.join(dir, f));
  };

  const splitNames = (raw) => raw.split(/[&＆、]/).map((s) => s.trim()).filter(Boolean);
  let parsedItems = 0, parsedLines = 0;
  for (const entry of allItems) {
    const item = entry.item;
    if (item.spoiler && !item.lore) { /* 旧字段在下方合并 */ }
    const texts = [];
    for (const p of scriptsOf(entry)) {
      try { texts.push(fs.readFileSync(p, "utf8")); } catch (e) { /* 忽略单个不可读文件 */ }
    }
    const opCount = {}, npcCount = {}, fileSet = {};
    let lines = 0;
    for (const t of texts) {
      for (const m of t.matchAll(/^\[name="([^"]+)"\](.*)$/gm)) {
        const tx = m[2].trim();
        if (!tx) continue;
        lines++;
        for (const nmRaw of splitNames(m[1])) {
          const nm = nmRaw.replace(/[？?！!]+$/g, "");
          const target = SPEAKER_ALIAS[nm] || nm;
          const op = byName[target];
          if (op) {
            opCount[op.id] = opCount[op.id] || { id: op.id, name: op.name, lines: 0, files: 0 };
            opCount[op.id].lines++;
            fileSet[op.id] = fileSet[op.id] || new Set();
            fileSet[op.id].add(t);
          } else {
            npcCount[nm] = (npcCount[nm] || 0) + 1;
          }
        }
      }
    }
    Object.keys(opCount).forEach((id) => { opCount[id].files = fileSet[id] ? fileSet[id].size : 0; });
    const cast = Object.values(opCount).filter((c) => c.lines >= 2).sort((a, b) => b.lines - a.lines).slice(0, 30);
    cast.forEach((c, i) => { c.major = c.lines >= 12 || (i < 4 && c.lines >= 5); });
    const npcCast = Object.entries(npcCount).filter(([, n]) => n >= 6).sort((a, b) => b[1] - a[1]).slice(0, 10)
      .map(([name, n]) => ({ name, lines: n }));
    item.cast = cast;
    item.npcCast = npcCast;
    item.scriptCount = texts.length;
    item.scriptLines = lines;
    if (texts.length) { parsedItems++; parsedLines += lines; }

    const key = entry.type + ":" + item.id;
    const cur = LORE.items[key] || null;
    const characters = cur && cur.characters && cur.characters.length
      ? cur.characters.map((c) => Object.assign({}, c, { id: c.id || (resolveOp(c.name) ? resolveOp(c.name).id : undefined) }))
      : cast.slice(0, 8).map((c) => ({ name: c.name, id: c.id, role: c.major ? "主要人物" : "登场人物", note: "台词 " + c.lines + " 条" }));
    const spoilers = (cur && cur.spoilers && cur.spoilers.length) ? cur.spoilers
      : (item.spoiler ? [{ t: "剧情焦点", x: item.spoiler }] : []);
    item.lore = {
      subtitle: (cur && cur.subtitle) || "",
      world: (cur && cur.world) || [],
      plot: (cur && cur.plot) || [],
      characters,
      spoilers,
      themes: (cur && cur.themes) || [],
      curated: !!cur
    };
    // 列表卡片与详情页导语：若原摘要只是"官方活动记录，开放于…"的模板文本，
    // 改用编辑整理的剧情副题（去掉与标题重复的前缀），读起来更像一段故事简介。
    if (cur && cur.subtitle && /^官方.*记录，开放于/.test(item.summary || "")) {
      let tag = cur.subtitle;
      const seg = tag.split(/[：:]/)[0];
      if (tag.indexOf(item.title + "：") === 0) tag = tag.slice(item.title.length + 1);
      else if (item.title && item.title.indexOf(seg) === 0 && seg.length >= 2 && tag.length > seg.length + 1) tag = tag.slice(seg.length + 1);
      if (tag && tag !== "特别行动记录") item.summary = tag + (/[。！？…”"]$/.test(tag) ? "" : "。");
      else if (cur.world && cur.world[0]) {
        const first = String(cur.world[0]).split("。")[0].trim();
        if (first) item.summary = first + "。";
      }
    }
  }

  // 反向索引：干员 → 关键剧情出场
  const apps = {};
  allItems.forEach((entry) => {
    const item = entry.item;
    (item.cast || []).forEach((c) => {
      (apps[c.id] = apps[c.id] || []).push({
        type: entry.type, id: item.id, title: entry.type === "main" ? item.ep + " " + item.title : item.title,
        date: item.start || item.date || (item.year + ""), year: item.year || 0,
        lines: c.lines, files: c.files, major: !!c.major
      });
    });
  });
  ops.forEach((o) => {
    const list = (apps[o.id] || []).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const notes = {};
    ((o.lore && o.lore.appearances) || []).forEach((a) => { if (a.ref) notes[a.ref] = a; });
    list.forEach((a) => { const n = notes[a.type + ":" + a.id]; if (n) { a.note = n.note || ""; a.key = true; } });
    Object.keys(notes).forEach((ref) => {
      if (list.some((a) => a.type + ":" + a.id === ref)) return;
      const ent = itemByKey[ref];
      if (!ent) return;
      const it = ent.item;
      list.push({
        type: ent.type, id: it.id, title: ent.type === "main" ? it.ep + " " + it.title : it.title,
        date: it.start || it.date || (it.year + ""), year: it.year || 0,
        lines: 0, files: 0, major: true, note: notes[ref].note || "", key: true
      });
    });
    list.sort((a, b) => (b.key ? 1 : 0) - (a.key ? 1 : 0) || String(b.date).localeCompare(String(a.date)));
    o.appearances = list;
  });
  console.log("  story lore: parsed " + parsedItems + " items / " + parsedLines + " dialogue lines; " +
    "curated items=" + Object.keys(LORE.items).length + " curated operators=" + Object.keys(LORE.operators).length +
    "; operators with appearances=" + ops.filter((o) => o.appearances.length).length);
}

/* ========================================================================== *
 * 七点五、完整故事：按剧情顺序整理官方剧情脚本全文
 *   - 活动 / 支线：story/activities/<actId>/level_*.txt
 *   - 主线：story/main/level_main_*.txt、level_st_*.txt、level_spst_*.txt、level_main_trNN_*.txt
 *   活动写入 fullstories.js（window.ARK_FULL_STORIES，按活动 id 索引，首屏加载）；
 *   主线 / 支线写入按需分块 assets/js/data/fs/<kind>-<id>.js（window.ARK_FS_CHUNKS["kind:id"]），
 *   由前端在进入阅读页时加载；条目上回填派生字段 fullStory（统计信息）。
 * ========================================================================== */
const STAGE_TABLE = readSrc("stage_table.json").stages || {};
const STAGE_BY_ID = {}, STAGE_BY_CODE = {};
Object.values(STAGE_TABLE).forEach((v) => {
  if (!v || !v.stageId) return;
  if (!STAGE_BY_ID[v.stageId]) STAGE_BY_ID[v.stageId] = v;
  if (v.code && !STAGE_BY_CODE[v.code]) STAGE_BY_CODE[v.code] = v;
});

function parseStoryLines(raw) {
  const out = [];
  for (const line of raw.split(/\r?\n/)) {
    const s = line.trim();
    if (!s) continue;
    if (s[0] === "[") {
      const m = s.match(/^\[name=(?:"([^"]+)"|'([^']+)')[^\]]*\]([\s\S]*)$/);
      if (m) {
        const name = (m[1] || m[2] || "").trim();
        const text = (m[3] || "").trim();
        if (text) out.push(name ? [name, text] : text);
      }
      continue; // 舞台指令 / 演出参数不进入正文
    }
    out.push(s); // 无标签行 = 旁白
  }
  return out;
}

// 段落排序：战斗前 → 剧情 → 战斗后 → 战斗后变体
function segRank(seg) {
  if (seg === "beg") return 0;
  if (!seg) return 1;
  if (seg === "end") return 2;
  const m = /^end_variation(\d+)$/i.exec(seg);
  return m ? 2 + parseInt(m[1], 10) : 9;
}
function segLabel(seg) {
  if (seg === "beg") return "战斗前";
  if (seg === "end") return "战斗后";
  const m = /^end_variation(\d+)$/i.exec(seg);
  return m ? "战斗后 · 变体 " + m[1] : "";
}

// 把同章节的分段脚本整理成 segments 并统计台词 / 字符 / 说话人
function assembleSegments(segs) {
  const speakerSet = new Set();
  let lines = 0, chars = 0, segCount = 0;
  const segments = segs.slice()
    .sort((a, b) => segRank(a.seg) - segRank(b.seg))
    .map((sg) => {
      sg.lines.forEach((ln) => {
        lines++;
        if (Array.isArray(ln)) { chars += ln[0].length + ln[1].length; if (ln[0]) speakerSet.add(ln[0]); }
        else chars += ln.length;
      });
      segCount++;
      return { label: segLabel(sg.seg), lines: sg.lines };
    });
  return { segments, lines, chars, segCount, speakers: speakerSet.size };
}

/* 活动 / 支线：读取 activities/<actId> 目录下的关卡脚本，按关卡表解锁关系排序 */
function collectActFullStory(actId, fallbackWord) {
  const dir = path.join(SRC, "story", "activities", actId || "");
  let files = [];
  try { files = fs.readdirSync(dir).filter((f) => /^level_.*\.txt$/i.test(f)); } catch (err) { files = []; }

  const groups = {};
  for (const f of files) {
    const m = f.match(/^level_(.+?)(?:_(beg|end)(?:_(variation\d+))?)?\.txt$/i);
    if (!m) continue;
    const base = m[1];
    const seg = m[2] ? (m[3] ? m[2] + "_" + m[3] : m[2]) : "";
    let lines = [];
    try { lines = parseStoryLines(fs.readFileSync(path.join(dir, f), "utf8")); } catch (err) { lines = []; }
    if (!lines.length) continue;
    const g = groups[base] || (groups[base] = { base, segs: [] });
    g.segs.push({ seg, lines });
  }

  const bases = Object.keys(groups);
  const infoMap = {};
  bases.forEach((base) => {
    infoMap[base] = {
      base,
      stage: STAGE_BY_ID[base] || null,
      suffix: base.startsWith(actId + "_") ? base.slice(actId.length + 1) : base
    };
  });

  // 依据关卡表的 unlockCondition 推断剧情节点顺序：
  // 数字关按关卡号；ST/TR/entry 排在其解锁前置关卡之后；前置为主线时作为开场。
  const posCache = {};
  const posOf = (base, depth) => {
    if (posCache[base] != null) return posCache[base];
    const info = infoMap[base];
    const suffix = info.suffix;
    const num = /^(\d+)$/.exec(suffix);
    if (num) return (posCache[base] = parseInt(num[1], 10));
    if (/^entry$/i.test(suffix)) return (posCache[base] = -2);
    const stNum = /^st(\d+)$/i.exec(suffix);
    const st = info.stage;
    const unlockSid = (st && st.unlockCondition && st.unlockCondition[0] && st.unlockCondition[0].stageId) || "";
    let pos;
    if (!unlockSid || /^main($|_)/.test(unlockSid)) {
      pos = -1 + (stNum ? parseInt(stNum[1], 10) * 0.001 : 0);
    } else if (unlockSid.startsWith(actId + "_")) {
      const u = unlockSid.slice(actId.length + 1);
      const um = /^(\d+)$/.exec(u);
      if (um) pos = parseInt(um[1], 10) + 0.5;
      else if (infoMap[unlockSid] && (depth || 0) < 8) pos = posOf(unlockSid, (depth || 0) + 1) + 0.01;
      else {
        const usm = /^st(\d+)$/i.exec(u);
        pos = usm ? -1 + parseInt(usm[1], 10) * 0.001 + 0.01 : 0.5;
      }
    } else {
      const um = /_(\d+)$/.exec(unlockSid);
      pos = um ? parseInt(um[1], 10) + 0.5 : -0.5;
    }
    return (posCache[base] = pos);
  };

  const ordered = bases.slice().sort((a, b) => posOf(a) - posOf(b) || a.localeCompare(b));
  let fallbackNo = 0;
  const chapters = [];
  const totals = { chapters: 0, segments: 0, lines: 0, chars: 0, speakers: 0 };
  const speakerSet = new Set();
  for (const base of ordered) {
    const g = groups[base];
    const info = infoMap[base];
    const st = info.stage;
    let code = "", title = "", kind = "scene";
    if (st) {
      code = st.code || "";
      title = st.name || "";
      kind = (st.isStoryOnly || /-ST-\d/i.test(code)) ? "story" : (/TR-\d/i.test(code) ? "tutorial" : "stage");
    } else {
      fallbackNo++;
      title = "第 " + pad2(fallbackNo) + " " + fallbackWord;
    }
    const asm = assembleSegments(g.segs);
    asm.segments.forEach((sg) => sg.lines.forEach((ln) => { if (Array.isArray(ln) && ln[0]) speakerSet.add(ln[0]); }));
    totals.segments += asm.segCount;
    totals.lines += asm.lines;
    totals.chars += asm.chars;
    chapters.push({ id: base, code, title, kind, segments: asm.segments });
  }
  totals.chapters = chapters.length;
  totals.speakers = speakerSet.size;
  return { chapters, counts: totals };
}

function fullStoryMeta(kind, id, result) {
  const ch = result.chapters;
  if (!ch.length) {
    return {
      meta: { key: id, kind, available: false, reason: "no-script", chapterCount: 0, segmentCount: 0, lineCount: 0, charCount: 0, speakerCount: 0 },
      data: { id, kind, available: false, reason: "no-script", chapters: [], counts: { chapters: 0, segments: 0, lines: 0, chars: 0, speakers: 0 } }
    };
  }
  const c = result.counts;
  return {
    meta: {
      key: id, kind, available: true,
      chapterCount: c.chapters, segmentCount: c.segments, lineCount: c.lines,
      charCount: c.chars, speakerCount: c.speakers
    },
    data: { id, kind, available: true, chapters: ch, counts: c }
  };
}

/* 活动：全部活动 id 建立映射（含无脚本占位） */
function buildFullStories(events) {
  const all = {};
  const missing = [];
  let availableCount = 0, totalChapters = 0, totalSegments = 0, totalLines = 0, totalChars = 0;

  for (const e of events) {
    const fallbackWord = (/mini$/i.test(e.actId || "") || e.type === "mini") ? "话" : "幕";
    const result = collectActFullStory(e.actId || "", fallbackWord);
    const out = fullStoryMeta("event", e.id, result);
    e.fullStory = out.meta;
    all[e.id] = Object.assign({ actId: e.actId || "" }, out.data);
    if (out.meta.available) {
      availableCount++; totalChapters += out.meta.chapterCount; totalSegments += out.meta.segmentCount;
      totalLines += out.meta.lineCount; totalChars += out.meta.charCount;
    } else {
      missing.push(e);
    }
  }

  console.log("  full stories [event]: events=" + events.length + " available=" + availableCount + " missing=" + missing.length +
    " chapters=" + totalChapters + " segments=" + totalSegments + " lines=" + totalLines + " chars=" + totalChars);
  if (missing.length) console.log("  full stories [event] missing: " + missing.map((e) => e.id + "(" + e.actId + ")").join(", "));
  return all;
}

/* 支线：SideStory 活动目录复用活动逻辑 */
function buildStoryFullStories(stories) {
  const all = {};
  const missing = [];
  let availableCount = 0, totalChapters = 0, totalSegments = 0, totalLines = 0;

  for (const s of stories) {
    const result = collectActFullStory(s.actId || "", "幕");
    const out = fullStoryMeta("story", s.id, result);
    s.fullStory = out.meta;
    all[s.id] = Object.assign({ actId: s.actId || "" }, out.data);
    if (out.meta.available) {
      availableCount++; totalChapters += out.meta.chapterCount; totalSegments += out.meta.segmentCount; totalLines += out.meta.lineCount;
    } else {
      missing.push(s);
    }
  }

  console.log("  full stories [story]: stories=" + stories.length + " available=" + availableCount + " missing=" + missing.length +
    " chapters=" + totalChapters + " segments=" + totalSegments + " lines=" + totalLines);
  if (missing.length) console.log("  full stories [story] missing: " + missing.map((s) => s.id + "(" + s.actId + ")").join(", "));
  return all;
}

/* 主线：按 EP 归并脚本。EP01 含 main_00（0-x）与 main_01（1-x）；其余 EPnn 含 main_nn、st_nn、spst_nn 与教学关 */
function buildMainFullStories(main) {
  const dir = path.join(SRC, "story", "main");
  let files = [];
  try { files = fs.readdirSync(dir).filter((f) => /^level_.*\.txt$/i.test(f)); } catch (err) { files = []; }

  const groups = {};
  for (const f of files) {
    const m = f.match(/^level_(.+?)(?:_(beg|end)(?:_(variation\d+))?)?\.txt$/i);
    if (!m) continue;
    const base = m[1];
    // 仅收录主线关卡 / 剧情节点 / 教学关脚本；跳过 recap、zone_enter 等演出文件
    if (!/^(main_\d{2}-\d+|st_\d{2}-\d+|spst_\d{2}-\d+|main_tr\d+)$/i.test(base)) continue;
    const seg = m[2] ? (m[3] ? m[2] + "_" + m[3] : m[2]) : "";
    let lines = [];
    try { lines = parseStoryLines(fs.readFileSync(path.join(dir, f), "utf8")); } catch (err) { lines = []; }
    if (!lines.length) continue;
    const g = groups[base] || (groups[base] = { base, segs: [] });
    g.segs.push({ seg, lines });
  }

  const stageOfBase = (base) => {
    if (STAGE_BY_ID[base]) return STAGE_BY_ID[base];
    const mm = /^main_(\d{2})-(\d+)$/i.exec(base);
    if (mm) return STAGE_BY_CODE[parseInt(mm[1], 10) + "-" + parseInt(mm[2], 10)] || null;
    const tr = /^main_tr(\d+)$/i.exec(base);
    if (tr) return STAGE_BY_CODE["TR-" + parseInt(tr[1], 10)] || null;
    return null;
  };

  const epOfBase = (base) => {
    let m = /^main_(\d{2})-/.exec(base);
    if (m) { const p = parseInt(m[1], 10); return p <= 1 ? 1 : p; }
    m = /^(?:st|spst)_(\d{2})-/.exec(base);
    if (m) return parseInt(m[1], 10);
    m = /^main_tr(\d+)$/.exec(base);
    if (m) {
      const st = STAGE_BY_CODE["TR-" + parseInt(m[1], 10)];
      const us = st && st.unlockCondition && st.unlockCondition[0] && st.unlockCondition[0].stageId;
      const um = us && /^main_(\d{2})-/.exec(us);
      if (um) { const p = parseInt(um[1], 10); return p <= 1 ? 1 : p; }
    }
    return 0;
  };

  const posCache = {};
  const posOf = (base, depth) => {
    if (posCache[base] != null) return posCache[base];
    const mm = /^main_(\d{2})-(\d+)$/.exec(base);
    if (mm) return (posCache[base] = parseInt(mm[1], 10) * 1000 + parseInt(mm[2], 10));
    if ((depth || 0) > 6) return (posCache[base] = 90000);
    const st = stageOfBase(base);
    const unlockSid = (st && st.unlockCondition && st.unlockCondition[0] && st.unlockCondition[0].stageId) || "";
    let pos;
    if (unlockSid && groups[unlockSid]) {
      pos = posOf(unlockSid, (depth || 0) + 1) + 0.2;
    } else if (unlockSid) {
      const um = /^main_(\d{2})-(\d+)$/.exec(unlockSid);
      if (um) pos = parseInt(um[1], 10) * 1000 + parseInt(um[2], 10) + 0.2;
      else {
        const code = st && st.code;
        const cm = code && /^(\d+)-(\d+)$/.exec(code);
        pos = cm ? parseInt(cm[1], 10) * 1000 + parseInt(cm[2], 10) + 0.2 : 90000;
      }
    } else {
      // 无解锁记录（如 7-1）：按关卡代码数字排在所属章节开头
      const code = st && st.code;
      const cm = code && /^(\d+)-(\d+)$/.exec(code);
      pos = cm ? parseInt(cm[1], 10) * 1000 + parseInt(cm[2], 10) - 0.5 : 90000;
    }
    return (posCache[base] = pos);
  };

  const all = {};
  const missing = [];
  let availableCount = 0, totalChapters = 0, totalSegments = 0, totalLines = 0, totalChars = 0;

  for (const c of main) {
    const epNum = parseInt(String(c.ep).replace(/[^0-9]/g, ""), 10) || 1;
    const bases = Object.keys(groups).filter((b) => epOfBase(b) === epNum)
      .sort((a, b) => posOf(a) - posOf(b) || a.localeCompare(b));
    const chapters = [];
    const speakerSet = new Set();
    const totals = { chapters: 0, segments: 0, lines: 0, chars: 0, speakers: 0 };
    for (const base of bases) {
      const g = groups[base];
      const st = stageOfBase(base);
      let code = "", title = "", kind = "scene";
      if (st) {
        code = st.code || "";
        title = st.name || "";
        kind = (/^TR-/i.test(code) || /-TR-/i.test(code)) ? "tutorial"
          : ((st.isStoryOnly || /^st_|^spst_/i.test(base)) ? "story" : "stage");
      } else {
        const cm = /^main_(\d{2})-(\d+)$/.exec(base);
        if (cm) code = parseInt(cm[1], 10) + "-" + parseInt(cm[2], 10);
      }
      if (!title) title = kind === "tutorial" ? "教学关卡" : "剧情节点";
      const asm = assembleSegments(g.segs);
      asm.segments.forEach((sg) => sg.lines.forEach((ln) => { if (Array.isArray(ln) && ln[0]) speakerSet.add(ln[0]); }));
      totals.segments += asm.segCount;
      totals.lines += asm.lines;
      totals.chars += asm.chars;
      chapters.push({ id: base, code, title, kind, segments: asm.segments });
    }
    totals.chapters = chapters.length;
    totals.speakers = speakerSet.size;

    const out = fullStoryMeta("main", c.id, { chapters, counts: totals });
    c.fullStory = out.meta;
    all[c.id] = Object.assign({ ep: c.ep, actId: "" }, out.data);
    if (out.meta.available) {
      availableCount++; totalChapters += out.meta.chapterCount; totalSegments += out.meta.segmentCount;
      totalLines += out.meta.lineCount; totalChars += out.meta.charCount;
    } else {
      missing.push(c);
    }
  }

  console.log("  full stories [main]: chapters=" + main.length + " available=" + availableCount + " missing=" + missing.length +
    " nodes=" + totalChapters + " segments=" + totalSegments + " lines=" + totalLines + " chars=" + totalChars);
  if (missing.length) console.log("  full stories [main] missing: " + missing.map((c) => c.id).join(", "));
  return all;
}

/* 按需分块：主线 / 支线的完整故事写入 assets/js/data/fs/<kind>-<id>.js（进入阅读页时由前端加载） */
function writeFullStoryChunks(kind, map, note) {
  const dir = path.join(OUT, "fs");
  fs.mkdirSync(dir, { recursive: true });
  const keep = new Set();
  let total = 0, written = 0;
  for (const id of Object.keys(map)) {
    const item = map[id];
    if (!item.available) continue;
    const safe = String(id).replace(/[^a-zA-Z0-9_-]/g, "_");
    const file = kind + "-" + safe + ".js";
    keep.add(file);
    const key = kind + ":" + id;
    const body = JSON.stringify(item).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
    const content = "/* " + note + " · " + key + "（按需加载分块，由 tools/build-data.mjs 生成，请勿手工编辑） */\n" +
      "window.ARK_FS_CHUNKS = window.ARK_FS_CHUNKS || {};\n" +
      "window.ARK_FS_CHUNKS[" + JSON.stringify(key) + "] = " + body + ";\n";
    fs.writeFileSync(path.join(dir, file), content);
    total += fs.statSync(path.join(dir, file)).size;
    written++;
  }
  let removed = 0;
  fs.readdirSync(dir).forEach((f) => {
    if (!f.startsWith(kind + "-") || !/\.js$/i.test(f) || keep.has(f)) return;
    try { fs.unlinkSync(path.join(dir, f)); removed++; } catch (err) { /* ignore */ }
  });
  console.log("  full story chunks [" + kind + "]: wrote " + written + " files, " + Math.round(total / 1024) + " KB" + (removed ? ", removed stale " + removed : ""));
}

/* ========================================================================== *
 * 玩法最新主题（v0.21）：tools/curated/mode-themes.json
 *   themes["<玩法 id>"] → { title, kind, date, label, status, note, source,
 *                           art, fx, fy, palette{a,b,ink,alt} }
 *   来源：官方公告 / 主题站 / PRTS 交叉核对；渲染见 views.js 的 modeCard()。
 * ========================================================================== */
function applyModeThemes(modes) {
  const file = path.join(CURATED, "mode-themes.json");
  if (!fs.existsSync(file)) return;
  const cur = readCur("mode-themes.json");
  const themes = cur.themes || {};
  const ids = new Set(modes.map((m) => m.id));
  Object.keys(themes).forEach((id) => {
    if (!ids.has(id)) { console.warn("  mode-themes: unknown mode id " + id); return; }
  });
  let applied = 0;
  modes.forEach((m) => {
    const t = themes[m.id];
    if (!t) return;
    const pal = t.palette || {};
    m.latestTheme = {
      title: t.title || "",
      kind: t.kind || "",
      date: t.date || "",
      label: t.label || (t.status === "fallback" ? "最近可确认" : "最新主题"),
      status: t.status === "fallback" ? "fallback" : "latest",
      note: t.note || "",
      source: t.source || "",
      art: t.art || "",
      fx: t.fx || "50%",
      fy: t.fy || "50%",
      palette: { a: pal.a || "#D5DDD2", b: pal.b || "#4B5B52", ink: pal.ink || "#101713", alt: pal.alt || pal.a || "#D5DDD2" }
    };
    if (!fs.existsSync(path.join(ROOT, m.latestTheme.art))) console.warn("  mode-themes: missing art " + m.latestTheme.art + " for " + m.id);
    applied++;
  });
  const missing = modes.filter((m) => !m.latestTheme).map((m) => m.id);
  console.log("  mode themes: applied=" + applied + "/" + modes.length + (missing.length ? " missing=" + missing.join(",") : "") +
    " fallback=" + modes.filter((m) => m.latestTheme && m.latestTheme.status === "fallback").map((m) => m.id).join(","));
}

/* ========================================================================== *
 * 玩法主题剧情概括（v0.23）：tools/curated/mode-lore.json
 *   modes["<玩法 id>"] → { title, lead, items: [{ title, meta, kind,
 *                           core, events[], mood, source }] }
 *   仅概括官方主题表与 PRTS 已写明的内容；渲染见 views-detail.js 的 loreList()。
 * ========================================================================== */
function applyModeLore(modes) {
  const file = path.join(CURATED, "mode-lore.json");
  if (!fs.existsSync(file)) return;
  const cur = readCur("mode-lore.json");
  const mset = cur.modes || {};
  const ids = new Set(modes.map((m) => m.id));
  Object.keys(mset).forEach((id) => {
    if (!ids.has(id)) console.warn("  mode-lore: unknown mode id " + id);
  });
  let applied = 0, themes = 0;
  modes.forEach((m) => {
    const s = mset[m.id];
    if (!s || !Array.isArray(s.items) || !s.items.length) return;
    m.themeLore = {
      title: s.title || "主题剧情概览",
      lead: s.lead || "",
      items: s.items.map((it) => ({
        title: it.title || "",
        meta: it.meta || "",
        kind: it.kind || "主题",
        core: it.core || "",
        events: (it.events || []).filter(Boolean),
        mood: it.mood || "",
        source: it.source || ""
      }))
    };
    const missing = m.themeLore.items.filter((it) => !it.core || !it.events.length || !it.mood).map((it) => it.title);
    if (missing.length) console.warn("  mode-lore: incomplete item(s) for " + m.id + ": " + missing.join(","));
    applied++;
    themes += m.themeLore.items.length;
  });
  const uncovered = modes.filter((m) => !m.themeLore).map((m) => m.id);
  console.log("  mode lore: modes=" + applied + " themes=" + themes + (uncovered.length ? " withoutLore=" + uncovered.join(",") : ""));
}

/* ========================================================================== *
 * 主流程
 * ========================================================================== */
console.log("build from " + SRC);
const { ops, archives } = buildOperators();
const main = buildMain();
const { groups } = classifyActs();
const stagesOf = makeStageLookup();
const stories = buildStories(groups, stagesOf);
const events = buildEvents(groups, stagesOf);
const modes = buildModes(groups);
applyModeThemes(modes);
applyModeLore(modes);
(() => {
  const shm = modes.find((m) => m.id === "stronghold");
  if (!shm || !shm.bondBoard) return;
  const gs = shm.bondBoard.groups;
  const ops = shm.bondBoard.groups.reduce((n, g) => n + (g.items || []).reduce((k, b) => k + (b.operators || []).length, 0), 0);
  const st = (shm.strategyBoard || { items: [] }).items.length;
  const bs = (shm.bossBoard || { items: [] }).items.length;
  console.log("  stronghold: 规程 " + shm.bondBoard.version + " (" + shm.bondBoard.updated + ") bonds=" + gs.map((g) => g.title + ":" + g.items.length).join("/") + " bond-ops=" + ops + " strategies=" + st + " bosses=" + bs);
})();
applyStoryLore(ops, main, stories, events);
const fullStories = buildFullStories(events);
const storyFullStories = buildStoryFullStories(stories);
const mainFullStories = buildMainFullStories(main);

if (ONLY === "all" || ONLY === "operators") {
  writeData("operators.js", "ARK_OPERATORS", ops, "干员档案 · 全部可获得干员（官方 character_table / skill_table / uniequip_table + PRTS 基础信息 + 剧情出场索引）");
  writeData("archives.js", "ARK_ARCHIVES", archives, "干员档案与语音 · 官方 handbook_info_table（档案资料）与 charword_table（CN 语音摘录），按干员 id 索引");
  const pItems = (PORTRAIT_CACHE && PORTRAIT_CACHE.items) || {};
  const portraits = {};
  ops.forEach((o) => {
    const p = pItems[o.id];
    if (!p || !(p.e1 || p.e2)) return;
    const item = { c: p.c || o.charId || "", n: p.n || o.en || o.name };
    if (p.e1) item.e1 = p.e1;
    if (p.e2) item.e2 = p.e2;
    // 全身立绘：a1 = 精英一（默认立绘，列表卡片固定展示），a2 = 精英二（详情页固定展示）；单立绘干员仅有一项
    if (p.a1) { item.a1 = p.a1; item.a1w = p.a1w || 0; item.a1h = p.a1h || 0; }
    if (p.a2) { item.a2 = p.a2; item.a2w = p.a2w || 0; item.a2h = p.a2h || 0; }
    portraits[o.id] = item;
  });
  writeData("portraits.js", "ARK_PORTRAITS", portraits, "干员头像与立绘资源映射 · 精英一 / 精英二头像（180×180，人物卡小头像）与精英一（960px 高清，档案列表）/ 精英二（960px，详情页主视觉）全身立绘，按干员 id 索引；来源 arknights.wiki.gg（Arknights Terra Wiki）");
  console.log("  portraits: mapped=" + Object.keys(portraits).length + "/" + ops.length +
    " dualAvatar=" + ops.filter((o) => { const p = portraits[o.id]; return p && p.e1 && p.e2 && p.e1 !== p.e2; }).length +
    " art1=" + ops.filter((o) => portraits[o.id] && portraits[o.id].a1).length +
    " art2=" + ops.filter((o) => portraits[o.id] && portraits[o.id].a2).length +
    " singleArt=" + ops.filter((o) => { const p = portraits[o.id]; return p && (!!p.a1 !== !!p.a2); }).length);
  const byR = {}, noSkill = ops.filter((o) => !o.skills.length).length, noTal = ops.filter((o) => !o.talents.length).length, cur = ops.filter((o) => o.curated).length;
  ops.forEach((o) => { byR[o.rarity] = (byR[o.rarity] || 0) + 1; });
  const appN = ops.reduce((n, o) => n + (o.appearances ? o.appearances.length : 0), 0);
  console.log("  operators total=" + ops.length + " rarity=" + JSON.stringify(byR) + " noSkill=" + noSkill + " noTalent=" + noTal + " curated=" + cur + " appearances=" + appN + " archives=" + Object.keys(archives).length);
}

if (ONLY === "all" || ONLY === "content") {
  writeData("main.js", "ARK_MAIN", main, "主线剧情 · 主题曲 EP01—EP17（官方章节名 + 剧情解析 + 脚本人物索引）");
  console.log("  main total=" + main.length + " last=" + main[main.length - 1].ep + " " + main[main.length - 1].title);

  console.log("  activity groups: collab=" + groups.collab.length + " mini=" + groups.mini.length + " special=" + groups.special.length + " story=" + groups.story.length + " mode=" + groups.mode.length + " unknown=" + groups.unknown.length);
  if (groups.unknown.length) console.log("  UNCLASSIFIED: " + groups.unknown.map((v) => v.name + "[" + v.type + "/" + v.displayType + "]").join(", "));
  if (process.argv.includes("--verbose")) {
    console.log("  mode acts: " + groups.mode.map((m) => m.mode + ":" + m.act.name).join(" | "));
  }

  writeData("stories.js", "ARK_STORIES", stories, "支线剧情 · SideStory 与主线关联故事（官方活动表 + 关卡表 + 剧情脚本人物索引；编辑内容来自 tools/curated/）");
  const curatedSt = stories.filter((s) => s.editorial).length;
  console.log("  stories total=" + stories.length + " curated=" + curatedSt + " withStages=" + stories.filter((s) => s.stageCount > 0).length + " withCast=" + stories.filter((s) => s.cast.length).length + " range=" + stories[stories.length - 1].start + " → " + stories[0].start);

  writeData("events.js", "ARK_EVENTS", events, "活动档案 · 联动 / 故事集 / 特别活动（官方活动表 + 关卡表 + 剧情脚本人物索引；编辑内容来自 tools/curated/）");
  writeData("fullstories.js", "ARK_FULL_STORIES", fullStories, "活动完整故事 · 官方剧情脚本全文（按活动 id 索引，含章节/段落/对话与旁白；无脚本的活动标记 available:false）");
  writeFullStoryChunks("main", mainFullStories, "主线完整故事");
  writeFullStoryChunks("story", storyFullStories, "支线完整故事");
  const byType = {}; events.forEach((e) => { byType[e.type] = (byType[e.type] || 0) + 1; });
  console.log("  events total=" + events.length + " types=" + JSON.stringify(byType) + " featured=" + events.filter((e) => e.featured).length + " withStages=" + events.filter((e) => e.stageCount > 0).length + " withCast=" + events.filter((e) => e.cast.length).length);

  writeData("modes.js", "ARK_MODES", modes, "玩法分区 · 集成战略 / 卫戍协议（规程当前版本：阵营 / 特质羁绊效果与干员名录）/ 生息演算 / 危机合约 / 保全派驻 / 促融共竞 / 引航者试炼 / 矢量突破（官方数据表 + PRTS + 最新主题 mode-themes.json + 主题剧情概括 mode-lore.json）");
  modes.forEach((m) => console.log("  mode " + m.id + " (" + m.name + ") records=" + m.records.length + " lists=" + m.lists.length + " facts=" + m.facts.length +
    (m.latestTheme ? " latest=" + m.latestTheme.title + " (" + m.latestTheme.status + ")" : " latest=-")));
}

