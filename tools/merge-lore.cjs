/* 合并剧情底稿：tools/curated/lore.json（优先）+ tools/curated/batches/*.js（补充）
 * 批次里 plot/spoilers/characters/relations/appearances 为数组写法，统一转成对象写法后写回 lore.json。
 * 用法：node tools/merge-lore.cjs
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const CUR = path.join(ROOT, "tools", "curated");
const LORE_PATH = path.join(CUR, "lore.json");
const BATCH_DIR = path.join(CUR, "batches");

const lore = JSON.parse(fs.readFileSync(LORE_PATH, "utf8"));
lore.items = lore.items || {};
lore.operators = lore.operators || {};

const asPair = (v) => {
  if (Array.isArray(v)) return { t: v[0], x: v[1] };
  return v;
};
const asChar = (v) => {
  if (Array.isArray(v)) {
    const o = { name: v[0], role: v[1] || "登场人物", note: v[2] || "" };
    return o;
  }
  return v;
};
const asRel = (v) => {
  if (Array.isArray(v)) {
    const o = { name: v[0] };
    if (v[1]) o.id = v[1];
    o.note = v[2] || "";
    return o;
  }
  if (v && v.id === null) { const o = Object.assign({}, v); delete o.id; return o; }
  return v;
};
const asApp = (v) => {
  if (Array.isArray(v)) return { ref: v[0], note: v[1] || "" };
  return v;
};

const normItem = (it) => ({
  subtitle: it.subtitle || "",
  world: it.world || [],
  plot: (it.plot || []).map(asPair),
  characters: (it.characters || []).map(asChar),
  spoilers: (it.spoilers || []).map(asPair),
  themes: it.themes || []
});
const normOp = (op) => ({
  life: op.life || [],
  background: op.background || [],
  personality: op.personality || [],
  relations: (op.relations || []).map(asRel),
  appearances: (op.appearances || []).map(asApp)
});

// 先归一化 lore.json 里已有内容，保证格式一致
const baseItems = {}, baseOps = {};
Object.keys(lore.items).forEach((k) => { baseItems[k] = normItem(lore.items[k]); });
Object.keys(lore.operators).forEach((k) => { baseOps[k] = normOp(lore.operators[k]); });

const mergedItems = Object.assign({}, baseItems);
const mergedOps = Object.assign({}, baseOps);

const files = fs.readdirSync(BATCH_DIR).filter((f) => f.endsWith(".js")).sort();
let addedItems = 0, addedOps = 0, dupItems = 0, dupOps = 0;
files.forEach((f) => {
  // 把 .js 当 CommonJS 读取（覆盖 require 缓存）
  const full = path.join(BATCH_DIR, f);
  delete require.cache[require.resolve(full)];
  const mod = require(full);
  Object.keys(mod.items || {}).forEach((k) => {
    if (mergedItems[k]) { dupItems++; return; }
    mergedItems[k] = normItem(mod.items[k]);
    addedItems++;
  });
  Object.keys(mod.operators || {}).forEach((k) => {
    if (mergedOps[k]) { dupOps++; return; }
    mergedOps[k] = normOp(mod.operators[k]);
    addedOps++;
  });
});

const out = { _meta: {}, items: {}, operators: {} };
const oldMeta = lore._meta || {};
out._meta = Object.assign({}, oldMeta, {
  updatedAt: new Date().toISOString().slice(0, 10),
  source: "人工撰写底稿，由 tools/merge-lore.cjs 合并 batches/*.js 后写入；build-data.mjs 读取"
});
Object.keys(mergedItems).sort().forEach((k) => { out.items[k] = mergedItems[k]; });
Object.keys(mergedOps).sort().forEach((k) => { out.operators[k] = mergedOps[k]; });

fs.writeFileSync(LORE_PATH, JSON.stringify(out, null, 1) + "\n", "utf8");
console.log("lore.json updated: items=" + Object.keys(out.items).length + " (+" + addedItems + ", dup " + dupItems + ") operators=" + Object.keys(out.operators).length + " (+" + addedOps + ", dup " + dupOps + ")");

// 质量自检
const bad = [];
Object.keys(out.items).forEach((k) => {
  const it = out.items[k];
  if (!it.subtitle) bad.push(k + " subtitle empty");
  if (!it.world.length) bad.push(k + " world empty");
  if (!it.plot.length) bad.push(k + " plot empty");
  if (!it.spoilers.length) bad.push(k + " spoilers empty");
  if (!it.themes.length) bad.push(k + " themes empty");
  it.characters.forEach((c) => { if (!c.name || !c.note) bad.push(k + " bad char " + JSON.stringify(c)); });
  it.plot.concat(it.spoilers).forEach((p) => { if (!p.t || !p.x) bad.push(k + " bad pair " + JSON.stringify(p)); });
});
Object.keys(out.operators).forEach((k) => {
  const op = out.operators[k];
  ["life", "background", "personality"].forEach((f) => { if (!op[f] || !op[f].length) bad.push(k + " " + f + " empty"); });
  if (!op.relations.length) bad.push(k + " relations empty");
  if (!op.appearances.length) bad.push(k + " appearances empty");
  op.background.forEach((b) => { if (b && typeof b === "object" && (!b.t || !b.x)) bad.push(k + " bad background " + JSON.stringify(b)); });
  op.relations.forEach((r) => { if (!r.name || !r.note) bad.push(k + " bad rel " + JSON.stringify(r)); });
  op.appearances.forEach((a) => { if (!a.ref || !a.note) bad.push(k + " bad app " + JSON.stringify(a)); });
});
const placeholder = [];
Object.keys(out.items).forEach((k) => {
  const blob = JSON.stringify(out.items[k]);
  if (/整理中|此处不展开|待补充|TODO|占位/.test(blob)) placeholder.push(k);
});
Object.keys(out.operators).forEach((k) => {
  const blob = JSON.stringify(out.operators[k]);
  if (/整理中|此处不展开|待补充|TODO|占位/.test(blob)) placeholder.push(k);
});
console.log("checks: issues=" + bad.length + (bad.length ? "\n  " + bad.slice(0, 30).join("\n  ") : "") + "; placeholder-like=" + placeholder.length + (placeholder.length ? " -> " + placeholder.join(", ") : ""));
