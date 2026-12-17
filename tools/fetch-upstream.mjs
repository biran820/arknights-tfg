#!/usr/bin/env node
/* ==========================================================================
 * 泰拉攻略站 · 上游数据抓取脚本
 * --------------------------------------------------------------------------
 * 把上游原始数据下载到 tools/.cache/，供 tools/build-data.mjs 生成站点数据。
 *
 * 数据源：
 *   1) 官方游戏数据表（CN）：Kengxxiao/ArknightsGameData（jsDelivr 镜像）
 *      zh_CN/gamedata/excel/*.json
 *   2) PRTS Wiki API（需浏览器 UA）：
 *      - Category:干员                     → prts-ops.json
 *      - Category:危机合约经典赛季/作战赛季 → prts-cc.json
 *      - 集成战略 / 卫戍协议 / 生息演算 / 保全派驻 → prts-modes.json
 *
 * 用法：
 *   node tools/fetch-upstream.mjs                 # 抓取全部（已存在的游戏数据表会跳过）
 *   node tools/fetch-upstream.mjs --only=data     # 只下载官方数据表
 *   node tools/fetch-upstream.mjs --only=prts     # 只抓 PRTS 干员基础信息
 *   node tools/fetch-upstream.mjs --only=cc       # 只抓 PRTS 危机合约赛季
 *   node tools/fetch-upstream.mjs --only=modes    # 只抓 PRTS 玩法页面
 *   node tools/fetch-upstream.mjs --force         # 强制重新下载已存在的文件
 *   node tools/fetch-upstream.mjs --ref=<branch|commit>   # 固定上游版本（默认 master）
 * ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CACHE = path.join(HERE, ".cache");
fs.mkdirSync(CACHE, { recursive: true });

const argv = process.argv.slice(2);
const getArg = (name, def) => {
  const hit = argv.find((a) => a === "--" + name || a.startsWith("--" + name + "="));
  if (!hit) return def;
  const eq = hit.indexOf("=");
  return eq === -1 ? true : hit.slice(eq + 1);
};
const ONLY = String(getArg("only", "all"));
const FORCE = !!getArg("force", false);
const REF = String(getArg("ref", "master"));
const want = (k) => ONLY === "all" || ONLY === k;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- 1) 官方游戏数据表 ---------- */
const GAME_FILES = [
  "character_table.json",
  "skill_table.json",
  "uniequip_table.json",
  "activity_table.json",
  "roguelike_topic_table.json",
  "stage_table.json",
  "zone_table.json",
  "enemy_handbook_table.json",
  "handbook_info_table.json",
  "charword_table.json"
];

async function fetchGameData() {
  console.log("[data] ref=" + REF + " → " + CACHE);
  for (const file of GAME_FILES) {
    const dest = path.join(CACHE, file);
    if (fs.existsSync(dest) && !FORCE) {
      console.log("  skip " + file + " (" + fs.statSync(dest).size + " bytes)");
      continue;
    }
    const url = "https://cdn.jsdelivr.net/gh/Kengxxiao/ArknightsGameData@" + REF + "/zh_CN/gamedata/excel/" + file;
    let ok = false;
    for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
      try {
        const res = await fetch(url, { headers: { "Accept-Encoding": "gzip, br" } });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const buf = Buffer.from(await res.arrayBuffer());
        JSON.parse(buf.toString("utf8")); // 完整性校验
        fs.writeFileSync(dest, buf);
        console.log("  ok   " + file + " (" + buf.length + " bytes)");
        ok = true;
      } catch (e) {
        console.warn("  retry " + file + " #" + attempt + ": " + e.message);
        await sleep(1500 * attempt);
      }
    }
    if (!ok) console.error("  FAIL " + file);
    await sleep(150);
  }
}

/* ---------- 2) PRTS Wiki ---------- */
const PRTS_API = "https://prts.wiki/api.php";
const PRTS_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  "Accept": "application/json,text/html,*/*",
  "Accept-Language": "zh-CN,zh;q=0.9"
};

async function prtsApi(params) {
  const url = PRTS_API + "?" + new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params }).toString();
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { headers: PRTS_HEADERS });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const text = await res.text();
      if (text.trim().startsWith("<")) throw new Error("blocked by WAF");
      return JSON.parse(text);
    } catch (e) {
      if (attempt === 4) throw e;
      await sleep(1500 * attempt);
    }
  }
}

const fieldOf = (text, key) => {
  const m = text.match(new RegExp("\\|[ \\t]*" + key + "[ \\t]*=[ \\t]*([^\\n]*)"));
  return m ? m[1].trim() : "";
};
const contentOf = (page) => (page.revisions && page.revisions[0] && page.revisions[0].slots && page.revisions[0].slots.main && page.revisions[0].slots.main.content) || "";

async function fetchPrtsOps() {
  const out = path.join(CACHE, "prts-ops.json");
  console.log("[prts] Category:干员 → prts-ops.json");
  const store = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : {};
  if (store && Object.keys(store).length > 5 && !FORCE) {
    console.log("  skip (exists, " + Object.keys(store).length + " entries; use --force to refetch)");
    return;
  }
  let cont = "";
  let batches = 0, pages = 0;
  do {
    const params = {
      generator: "categorymembers", gcmtitle: "Category:干员", gcmnamespace: "0", gcmlimit: "25",
      prop: "revisions", rvprop: "content", rvslots: "main"
    };
    if (cont) params.gcmcontinue = cont;
    const j = await prtsApi(params);
    for (const p of (j.query && j.query.pages) || []) {
      const t = contentOf(p);
      const rec = {
        title: p.title,
        charId: fieldOf(t, "干员id"),
        name: fieldOf(t, "干员名") || p.title,
        branch: fieldOf(t, "分支"),
        illustrator: fieldOf(t, "画师"),
        cv: { cn: fieldOf(t, "中文配音"), jp: fieldOf(t, "日文配音"), kr: fieldOf(t, "韩文配音"), en: fieldOf(t, "英文配音") },
        nation: fieldOf(t, "所属国家"),
        org: fieldOf(t, "所属组织"),
        team: fieldOf(t, "所属团队"),
        tags: fieldOf(t, "标签"),
        hasCharinfo: t.includes("CharinfoV2"),
        obtain: fieldOf(t, "获得方式"),
        release: fieldOf(t, "上线时间"),
        race: fieldOf(t, "种族"),
        birthday: fieldOf(t, "生日"),
        height: fieldOf(t, "身高")
      };
      if (rec.charId) store[rec.charId] = rec;
      pages++;
    }
    batches++;
    cont = (j.continue && j.continue.gcmcontinue) || "";
    process.stdout.write("  batch " + batches + " pages " + pages + " stored " + Object.keys(store).length + (cont ? "\r" : "\n"));
    await sleep(120);
  } while (cont);
  fs.writeFileSync(out, JSON.stringify(store));
  console.log("  done: " + Object.keys(store).length + " operators");
}

async function fetchPrtsCC() {
  console.log("[cc] Category:危机合约经典赛季 / 作战赛季 → prts-cc.json");
  const out = [];
  for (const cmtitle of ["Category:危机合约经典赛季", "Category:危机合约作战赛季"]) {
    let cont = "";
    do {
      const params = { list: "categorymembers", cmtitle, cmnamespace: "0", cmlimit: "50" };
      if (cont) params.cmcontinue = cont;
      const j = await prtsApi(params);
      const titles = (j.query && j.query.categorymembers || []).map((x) => x.title);
      if (titles.length) {
        const r = await prtsApi({ prop: "revisions", rvprop: "content", rvslots: "main", titles: titles.join("|") });
        for (const pg of r.query.pages || []) {
          const t = contentOf(pg);
          out.push({
            cat: cmtitle, title: pg.title,
            name: fieldOf(t, "名称缩短") || pg.title,
            start: fieldOf(t, "活动开始时间"), end: fieldOf(t, "活动结束时间"),
            type: fieldOf(t, "类型"), order: fieldOf(t, "赛季编号") || fieldOf(t, "编号") || ""
          });
        }
      }
      cont = (j.continue && j.continue.cmcontinue) || "";
      await sleep(150);
    } while (cont);
  }
  fs.writeFileSync(path.join(CACHE, "prts-cc.json"), JSON.stringify(out, null, 1));
  console.log("  done: " + out.length + " seasons");
}

async function fetchPrtsModes() {
  console.log("[modes] PRTS 玩法页面 → prts-modes.json");
  const j = await prtsApi({ prop: "revisions", rvprop: "content", rvslots: "main", titles: "集成战略|保全派驻|生息演算|卫戍协议" });
  fs.writeFileSync(path.join(CACHE, "prts-modes.json"), JSON.stringify(j));
  console.log("  done: " + ((j.query && j.query.pages && j.query.pages.length) || 0) + " pages");
}

/* ---------- 3) 剧情脚本（用于登场人物索引与剧情梳理） ---------- */
async function fetchStoryScripts() {
  const dir = path.join(CACHE, "story");
  fs.mkdirSync(path.join(dir, "activities"), { recursive: true });
  fs.mkdirSync(path.join(dir, "main"), { recursive: true });
  const treeFile = path.join(CACHE, "story-tree.json");

  // 通过 GitHub API 获取 story 目录的子树（未登录限流较低，结果会缓存）
  let tree = fs.existsSync(treeFile) ? JSON.parse(fs.readFileSync(treeFile, "utf8")) : null;
  if (!tree || FORCE) {
    console.log("[story] GitHub tree → story-tree.json");
    const ghHeaders = { "User-Agent": "tfg-build", "Accept": "application/vnd.github+json" };
    const listing = await (await fetch("https://api.github.com/repos/Kengxxiao/ArknightsGameData/contents/zh_CN/gamedata/story?ref=" + REF, { headers: ghHeaders })).json();
    const acts = listing.find((x) => x.name === "activities");
    const obt = listing.find((x) => x.name === "obt");
    const actTree = await (await fetch("https://api.github.com/repos/Kengxxiao/ArknightsGameData/git/trees/" + acts.sha + "?recursive=1", { headers: ghHeaders })).json();
    const obtTree = await (await fetch("https://api.github.com/repos/Kengxxiao/ArknightsGameData/git/trees/" + obt.sha + "?recursive=1", { headers: ghHeaders })).json();
    const list = [];
    for (const b of actTree.tree || []) {
      if (b.type === "blob" && b.path.endsWith(".txt") && !b.path.includes("training/") && !b.path.includes("guide/")) {
        list.push({ group: "activities", path: b.path, size: b.size || 0 });
      }
    }
    for (const b of obtTree.tree || []) {
      if (b.type === "blob" && b.path.endsWith(".txt") && b.path.startsWith("main/")) {
        list.push({ group: "main", path: b.path.replace(/^main\//, ""), size: b.size || 0 });
      }
    }
    tree = { ref: REF, files: list, totalBytes: list.reduce((n, f) => n + f.size, 0) };
    fs.writeFileSync(treeFile, JSON.stringify(tree));
    console.log("  listed " + list.length + " scripts (" + (tree.totalBytes / 1048576).toFixed(1) + " MB raw)");
  } else {
    console.log("[story] cached tree: " + tree.files.length + " scripts");
  }

  const todo = tree.files.filter((f) => {
    const dest = path.join(dir, f.group, f.path);
    return FORCE || !fs.existsSync(dest) || fs.statSync(dest).size === 0;
  });
  console.log("[story] downloading " + todo.length + " / " + tree.files.length + " scripts → tools/.cache/story/");
  let next = 0, done = 0, failed = 0;
  const worker = async () => {
    while (next < todo.length) {
      const f = todo[next++];
      const dest = path.join(dir, f.group, f.path);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const rel = "zh_CN/gamedata/story/" + (f.group === "main" ? "obt/main/" : "activities/") + f.path;
      // jsDelivr 对超大仓库会间歇性返回 403（Package size exceeded），优先走 raw 代理镜像，最后才回退 jsDelivr
      const urls = [
        "https://gh-proxy.com/https://raw.githubusercontent.com/Kengxxiao/ArknightsGameData/" + REF + "/" + rel,
        "https://ghfast.top/https://raw.githubusercontent.com/Kengxxiao/ArknightsGameData/" + REF + "/" + rel,
        "https://cdn.jsdelivr.net/gh/Kengxxiao/ArknightsGameData@" + REF + "/" + rel
      ];
      let ok = false;
      for (let attempt = 1; attempt <= 4 && !ok; attempt++) {
        try {
          const res = await fetch(urls[(attempt - 1) % urls.length], { headers: { "Accept-Encoding": "gzip, br" } });
          if (!res.ok) throw new Error("HTTP " + res.status);
          const buf = Buffer.from(await res.arrayBuffer());
          const text = buf.toString("utf8");
          if (!text.includes("[")) throw new Error("invalid body (" + buf.length + " bytes)");
          fs.writeFileSync(dest, buf);
          ok = true;
        } catch (e) {
          if (attempt === 4) { failed++; console.warn("\n  FAIL " + f.path + ": " + e.message); }
          else await sleep(600 * attempt);
        }
      }
      done++;
      if (done % 25 === 0 || done === todo.length) process.stdout.write("  " + done + "/" + todo.length + (failed ? " (failed " + failed + ")" : "") + "\r");
    }
  };
  await Promise.all(Array.from({ length: 8 }, () => worker()));
  console.log("\n  done: " + (todo.length - failed) + " downloaded, " + failed + " failed");
}

/* ---------- 入口 ---------- */
if (want("data")) await fetchGameData();
if (want("prts")) await fetchPrtsOps();
if (want("cc")) await fetchPrtsCC();
if (want("modes")) await fetchPrtsModes();
if (want("story")) await fetchStoryScripts();
console.log("fetch-upstream finished. 下一步：node tools/build-data.mjs");
