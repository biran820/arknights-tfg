#!/usr/bin/env node
/* ==========================================================================
 * 泰拉攻略站 · 干员头像与立绘资源映射抓取脚本
 * --------------------------------------------------------------------------
 * 从 arknights.wiki.gg（Arknights Terra Wiki）查询全部干员的图片资源：
 *   - <EN> icon.png           精英一阶段头像（180×180，用于人物卡 / 关系卡等小头像）
 *   - <EN> Elite 2 icon.png   精英二阶段头像（180×180，同上）
 *   - <EN>.png                精英一立绘（默认立绘，取 960px 高清缩略图用于干员档案列表卡片；
 *                             原图宽度不足 960 时接口返回原图，即该干员的最高清版本）
 *   - <EN> Elite 2.png        精英二立绘（取 960px 缩略图用于干员详情页主视觉）
 * 全部 441 位干员都有独立的精英一立绘；其中 34 位（联动 / 机械单位等）没有精英二立绘，
 * 仅收录存在的立绘，前端两处共用。结果写入 tools/.cache/portraits.json，由 tools/build-data.mjs 生成
 * assets/js/data/portraits.js（window.ARK_PORTRAITS，按干员 id 索引）。
 *
 * 用法：
 *   node tools/fetch-portraits.mjs            # 增量查询（已有缓存时只补缺失干员）
 *   node tools/fetch-portraits.mjs --force    # 强制重新查询全部干员
 * ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const CACHE_FILE = path.join(HERE, ".cache", "portraits.json");
const FORCE = process.argv.includes("--force");
const UA = "TerraFieldGuide/0.4 (+static fan site build; portrait metadata fetch)";
const API = "https://arknights.wiki.gg/api.php";
const THUMB_ICON = 180;        // 图标原图 180×180
const THUMB_ART1 = 960;        // 精英一立绘（列表卡片 1:1 取景 + 特写，高清 960px；原图更小则取原图）
const THUMB_ART2 = 960;        // 精英二立绘（详情页主视觉）
const BATCH_SIZE = 12;         // 每批 12 位干员（图标 + 英文名立绘 ≤ 50 标题上限）

/* 个别干员在官方/英文站使用的名字与站内 en 字段不一致，这里做映射 */
const EN_ALIAS = {
  "Тоска": "Toska",
  "Территория": "Territoriya",
  "Ольга": "Olga",
  "Вий": "Viy",
  "Ботани": "Botani",
  "Укусик": "Ukusik",
  "Веточки": "Vetochki",
  "Снегурочка": "Snegurochka",
  "Togawa Sakiko": "Sakiko Togawa",
  "Yahata Umiri": "Umiri Yahata",
  "Wakaba Mutsumi": "Mutsumi Wakaba",
  "Misumi Uika": "Uika Misumi",
  "Yūtenji Nyamu": "Nyamu Yūtenji",
  "Fang the Fire-sharpened": "Fang the Fire-Sharpened",
  "Лето": "Leto",
  "Reed The Flame Shadow": "Reed the Flame Shadow",
  "Позёмка": "Pozëmka",
  "\"Justice Knight\"": "Justice Knight",
  "Mr.Nothing": "Mr. Nothing",
  "Роса": "Rosa",
  "Thermal-EX": "THRM-EX",
  "Зима": "Zima",
  "Истина": "Istina",
  "ShiraYuki": "Shirayuki",
  "Гум": "Gummy",
  "Kal'tsit·Esperanta": "Kal'tsit Esperanta"
};

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/js/data/operators.js"), "utf8"), ctx);
const ops = ctx.window.ARK_OPERATORS || [];
if (!ops.length) { console.error("operators.js 为空，先生成干员数据"); process.exit(1); }

const cache = (!FORCE && fs.existsSync(CACHE_FILE))
  ? JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"))
  : { source: API, fetched: "", items: {} };
cache.items = cache.items || {};

const wikiName = (o) => EN_ALIAS[o.en] || o.en || o.name;
const clean = (u) => (u ? String(u).split("?")[0] : "");

// v0.5.1：精英一立绘改抓 960px 高清（cache.version 3），且必须命中 a1
const isComplete = (p) => !!(p && (p.e1 || p.e2) && p.a1 && !p.missing);
const todo = FORCE ? ops.slice() : ops.filter((o) => !isComplete(cache.items[o.id]));
console.log("portraits: operators=" + ops.length + " cached=" + (ops.length - todo.length) + " toFetch=" + todo.length);

async function queryTitles(titles, width) {
  const params = new URLSearchParams({
    action: "query",
    titles: titles.join("|"),
    prop: "imageinfo",
    iiprop: "url|size",
    iiurlwidth: String(width),
    format: "json"
    // 注意：不要加 redirects=1。File:Lemuen.png 在 wiki 上是「重定向到 File:Lemuen NPC.png」，
    // 但该标题本身存有干员精英一立绘（781×1192）；跟随重定向会拿到 NPC 立绘并因标题不匹配而丢失。
  });
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(API + "?" + params.toString(), { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } catch (err) {
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    }
  }
  return null;
}

function collect(info) {
  const pages = (info && info.query && info.query.pages) || {};
  const norm = {};
  ((info && info.query && info.query.normalized) || []).forEach((n) => { norm[n.to] = n.from; });
  const found = {};
  for (const k in pages) {
    const p = pages[k];
    let title = p.title;
    if (norm[title]) title = norm[title];
    if (p.imageinfo && p.imageinfo[0]) {
      const ii = p.imageinfo[0];
      found[title] = {
        url: clean(ii.url),
        thumb: clean(ii.thumburl || ""),
        width: ii.thumbwidth || ii.width || 0,
        height: ii.thumbheight || ii.height || 0
      };
    }
  }
  return found;
}

let ok = 0, failBatches = 0;
for (let i = 0; i < todo.length; i += BATCH_SIZE) {
  const chunk = todo.slice(i, i + BATCH_SIZE);
  const titles = [];
  const baseTitles = [];
  chunk.forEach((o) => {
    const n = wikiName(o);
    titles.push("File:" + n + " icon.png", "File:" + n + " Elite 2 icon.png", "File:" + n + " Elite 2.png");
    baseTitles.push("File:" + n + ".png");
  });
  const infoA = await queryTitles(titles, THUMB_ART2); // 图标（原图 180 不缩放）+ 精英二立绘（960）
  const infoB = await queryTitles(baseTitles, THUMB_ART1); // 精英一立绘（960 高清，原图不足则返回原图）
  if (!infoA || !infoA.query || !infoA.query.pages) {
    failBatches++;
    if (failBatches <= 2) console.log("  batch A failed at " + i + ": " + JSON.stringify(infoA).slice(0, 220));
    continue;
  }
  const foundA = collect(infoA);
  const foundB = collect(infoB);
  chunk.forEach((o) => {
    const n = wikiName(o);
    const base = "File:" + n + " ";
    const e1 = foundA[base + "icon.png"];
    const e2 = foundA[base + "Elite 2 icon.png"];
    const art2 = foundA[base + "Elite 2.png"];
    const art1 = foundB["File:" + n + ".png"];
    const entry = { c: o.charId || "", n };
    if (e1) entry.e1 = e1.url;
    if (e2) entry.e2 = e2.url;
    if (art1) { entry.a1 = art1.thumb || art1.url; entry.a1w = art1.width || 0; entry.a1h = art1.height || 0; }
    if (art2) { entry.a2 = art2.thumb || art2.url; entry.a2w = art2.width || 0; entry.a2h = art2.height || 0; }
    if (entry.e1 || entry.e2 || entry.a1 || entry.a2) {
      // 没有独立精英二头像时，退回使用基础头像，保证小头像始终可用
      if (!entry.e1 && entry.e2) entry.e1 = entry.e2;
      cache.items[o.id] = entry;
      ok++;
    } else {
      cache.items[o.id] = { c: o.charId || "", n, missing: true };
    }
  });
  if ((i / BATCH_SIZE) % 4 === 0) console.log("  progress " + Math.min(i + BATCH_SIZE, todo.length) + "/" + todo.length + " ok=" + ok + " fail=" + failBatches);
}

cache.version = 3;
cache.fetched = new Date().toISOString().slice(0, 10);
fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 1));

const items = cache.items;
let both = 0, one = 0, none = 0, art1 = 0, art2 = 0, singleArt = 0;
const missing = [];
ops.forEach((o) => {
  const p = items[o.id];
  if (!p || (!p.e1 && !p.e2 && !p.a1 && !p.a2)) { none++; missing.push(o.name + "(" + o.en + ")"); return; }
  if (p.e1 && p.e2 && p.e1 !== p.e2) both++; else one++;
  if (p.a1) art1++;
  if (p.a2) art2++;
  if (p.a1 && p.a2 && p.a1 !== p.a2) {} else if (p.a1 || p.a2) singleArt++;
});
console.log("portraits: fetched=" + ok + " failBatches=" + failBatches + " | e1+e2=" + both + " single=" + one + " | art1=" + art1 + " art2=" + art2 + " singleArt=" + singleArt + " | missing=" + none);
if (missing.length) console.log("portraits missing: " + missing.join(", "));
