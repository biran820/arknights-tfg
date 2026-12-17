#!/usr/bin/env node
/* ==========================================================================
   剧情篇章专属立绘映射校验（tools/check-chapter-art.mjs）
   --------------------------------------------------------------------------
   用法：node tools/check-chapter-art.mjs
   检查项：
     1. 映射表 window.ARK_CHAPTER_ART 存在 main / story / event 三组；
     2. 主线、支线、活动条目与数据文件一一对应：无缺失、无多余 key、无错误引用；
     3. src 命名规范 <kind>-<id>.jpg 且位于 assets/img/chapter-art/，文件存在且非空；
     4. 同一张图片不得被多个条目重复引用（src 唯一）；
     5. assets/img/chapter-art/ 下不存在未被映射引用的孤儿文件；
     6. 主线条目可选 card 取景配置（height / right / top）字段类型与取值合法。
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "assets/js/data");
const artDir = path.join(root, "assets/img/chapter-art");

function loadWindow(file, expr) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(dataDir, file), "utf8"), ctx, { filename: file });
  return ctx.window[expr];
}

const ART = loadWindow("chapter-art.js", "ARK_CHAPTER_ART");
const data = {
  main: loadWindow("main.js", "ARK_MAIN"),
  story: loadWindow("stories.js", "ARK_STORIES"),
  event: loadWindow("events.js", "ARK_EVENTS")
};
const required = { main: true, story: true, event: true };

const errors = [];
const warnings = [];
if (!ART || typeof ART !== "object") {
  console.error("FAIL 未找到 window.ARK_CHAPTER_ART");
  process.exit(1);
}
for (const kind of ["main", "story", "event"]) {
  if (!ART[kind] || typeof ART[kind] !== "object") {
    errors.push(`映射表缺少分组：${kind}`);
    ART[kind] = {};
  }
}

const seenSrc = new Map();
const referenced = new Set();
const summary = [];

for (const kind of ["main", "story", "event"]) {
  const ids = new Set((data[kind] || []).map((it) => it.id));
  const map = ART[kind];
  const keys = Object.keys(map);
  for (const id of ids) {
    if (!Object.prototype.hasOwnProperty.call(map, id)) {
      if (required[kind]) errors.push(`缺失映射：${kind}:${id}`);
    }
  }
  for (const [id, cfg] of Object.entries(map)) {
    if (!ids.has(id)) errors.push(`错误引用：${kind}:${id} 不存在于数据文件`);
    if (!cfg || typeof cfg !== "object") {
      errors.push(`配置无效：${kind}:${id}`);
      continue;
    }
    const expected = `assets/img/chapter-art/${kind}-${id}.jpg`;
    if (typeof cfg.src !== "string" || cfg.src !== expected) {
      errors.push(`命名/路径不规范：${kind}:${id} → ${cfg.src}（应为 ${expected}）`);
    }
    if (!Array.isArray(cfg.focus) || cfg.focus.length !== 2 || cfg.focus.some((n) => typeof n !== "number" || n < 0 || n > 100)) {
      errors.push(`focus 无效：${kind}:${id}`);
    }
    if (cfg.zoom != null && (typeof cfg.zoom !== "number" || cfg.zoom <= 0)) errors.push(`zoom 无效：${kind}:${id}`);
    if (cfg.tone != null && !/^#[0-9a-f]{6}$/i.test(String(cfg.tone))) errors.push(`tone 无效：${kind}:${id}`);
    if (cfg.card != null) {
      const c = cfg.card;
      if (typeof c !== "object" || Array.isArray(c)) {
        errors.push(`card 无效：${kind}:${id}`);
      } else {
        if (kind !== "main") warnings.push(`card 仅用于主线卡片：${kind}:${id}`);
        if (typeof c.height !== "number" || c.height <= 0 || c.height > 400) errors.push(`card.height 无效：${kind}:${id}`);
        if (typeof c.right !== "number" || c.right < -100 || c.right > 100) errors.push(`card.right 无效：${kind}:${id}`);
        if (typeof c.top !== "number" || c.top < -100 || c.top > 100) errors.push(`card.top 无效：${kind}:${id}`);
      }
    }
    const abs = path.join(root, String(cfg.src || ""));
    if (cfg.src && !fs.existsSync(abs)) errors.push(`图片缺失：${kind}:${id} → ${cfg.src}`);
    else if (cfg.src && fs.statSync(abs).size === 0) errors.push(`图片为空：${kind}:${id} → ${cfg.src}`);
    if (cfg.src) {
      referenced.add(path.resolve(abs));
      if (seenSrc.has(cfg.src)) errors.push(`重复引用：${cfg.src}（${seenSrc.get(cfg.src)} 与 ${kind}:${id}）`);
      else seenSrc.set(cfg.src, `${kind}:${id}`);
    }
  }
  summary.push(`${kind}: ${keys.length}/${ids.size}`);
}

if (fs.existsSync(artDir)) {
  for (const name of fs.readdirSync(artDir)) {
    if (name.startsWith(".")) continue;
    const abs = path.resolve(artDir, name);
    if (fs.statSync(abs).isFile() && !referenced.has(abs)) errors.push(`孤儿文件（未被任何映射引用）：assets/img/chapter-art/${name}`);
  }
}

for (const w of warnings) console.log("WARN", w);
console.log("映射覆盖：" + summary.join(" · "));
if (errors.length) {
  for (const e of errors) console.error("ERROR", e);
  console.error(`FAIL 共 ${errors.length} 项问题`);
  process.exit(1);
}
console.log(`PASS 映射 ${seenSrc.size} 条，图片引用唯一、文件齐全、命名规范、无孤儿文件`);
