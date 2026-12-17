/* 下载干员立绘与头像原图，供 build-portrait-local.py 压缩为本地 WebP。
   用法：node tools/fetch-portrait-local.mjs [--limit=N] [--only=id1,id2]
   原图缓存目录默认取系统临时目录（不进入仓库），已完成文件会自动跳过，可重复执行续传。 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RAW_DIR = process.env.PORTRAIT_RAW_DIR || path.join(os.tmpdir(), "tfg-portraits-raw");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const CONCURRENCY = Number(process.env.PORTRAIT_CONCURRENCY || 20);

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const m = a.match(/^--([^=]+)=?(.*)$/);
  return m ? [m[1], m[2] || "1"] : [a, "1"];
}));

function loadPortraits() {
  const src = fs.readFileSync(path.join(ROOT, "assets/js/data/portraits.js"), "utf8");
  const sandbox = {};
  new Function("window", src)(sandbox);
  return sandbox.ARK_PORTRAITS || {};
}

function thumbUrl(url, width) {
  if (!url) return "";
  if (url.includes("/thumb/")) return url.replace(/\/(\d+)px-/, "/" + width + "px-");
  const m = url.match(/^(https?:\/\/[^/]+\/images\/)(.+)$/);
  if (!m) return url;
  const file = m[2];
  return m[1] + "thumb/" + file + "/" + width + "px-" + file;
}

function safeId(id) { return String(id).replace(/[^a-zA-Z0-9_-]/g, "_"); }

async function fetchTo(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 800) return "skip";
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA, "Accept": "image/png,image/webp,image/*,*/*;q=0.8" },
        redirect: "follow",
        signal: AbortSignal.timeout(120000)
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const ct = res.headers.get("content-type") || "";
      if (!/^image\//i.test(ct)) throw new Error("not image: " + ct);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 500) throw new Error("too small " + buf.length);
      const tmp = dest + ".part";
      fs.writeFileSync(tmp, buf);
      fs.renameSync(tmp, dest);
      return "ok";
    } catch (err) {
      if (attempt === 4) return "fail:" + err.message;
      await new Promise((r) => setTimeout(r, 600 * attempt));
    }
  }
  return "fail:unknown";
}

const portraits = loadPortraits();
let ids = Object.keys(portraits);
if (args.only) {
  const set = new Set(args.only.split(","));
  ids = ids.filter((id) => set.has(id));
}
if (args.limit) ids = ids.slice(0, Number(args.limit));

fs.mkdirSync(RAW_DIR, { recursive: true });

const jobs = [];
for (const id of ids) {
  const p = portraits[id] || {};
  const sid = safeId(id);
  const e2 = p.a2 || p.a1;
  const a1 = p.a1 || p.a2;
  if (e2) jobs.push({ id: sid, kind: "e2", url: thumbUrl(e2, 800) });
  if (a1) jobs.push({ id: sid, kind: "a1", url: thumbUrl(a1, 640) });
  if (p.e1) jobs.push({ id: sid, kind: "icon", url: p.e1 });
  if (p.e2) jobs.push({ id: sid, kind: "icon2", url: p.e2 });
}

console.log(`raw dir: ${RAW_DIR} | ids: ${ids.length} | jobs: ${jobs.length} | concurrency: ${CONCURRENCY}`);
let cursor = 0, done = 0, ok = 0, skipped = 0;
const failures = [];
const t0 = Date.now();

async function worker() {
  while (cursor < jobs.length) {
    const job = jobs[cursor++];
    const dest = path.join(RAW_DIR, `${job.id}-${job.kind}.png`);
    const r = await fetchTo(job.url, dest);
    done++;
    if (r === "ok") ok++;
    else if (r === "skip") skipped++;
    else failures.push({ ...job, err: r });
    if (done % 50 === 0 || done === jobs.length) {
      const mb = (fs.readdirSync(RAW_DIR).reduce((n, f) => n + (f.endsWith(".png") ? fs.statSync(path.join(RAW_DIR, f)).size : 0), 0) / 1048576).toFixed(1);
      console.log(`[${done}/${jobs.length}] ok=${ok} skip=${skipped} fail=${failures.length} raw=${mb}MB elapsed=${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));
fs.writeFileSync(path.join(RAW_DIR, "failures.json"), JSON.stringify(failures, null, 1));
console.log(`done: ok=${ok} skip=${skipped} fail=${failures.length} elapsed=${((Date.now() - t0) / 1000).toFixed(0)}s`);
if (failures.length) console.log("failures sample:", failures.slice(0, 8).map((f) => f.id + ":" + f.kind + " " + f.err).join(" | "));
