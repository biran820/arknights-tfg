#!/usr/bin/env python3
"""把 tools/fetch-portrait-local.mjs 下载的原图压缩为本地 WebP 立绘，并生成资源清单。

用法：
  python tools/build-portrait-local.py            # 增量转换（已是最新的跳过）
  python tools/build-portrait-local.py --force    # 全量重转

输出：
  assets/img/portraits/<id>-e2.webp    精英二 / 单立绘（详情页主视觉，最大宽 800，质量 72）
  assets/img/portraits/<id>-a1.webp    精英一 / 默认立绘（档案卡片，最大宽 640，质量 68）
  assets/img/portraits/<id>-icon.webp  精英一 180px 头像（质量 82）
  assets/img/portraits/<id>-icon2.webp 精英二 180px 头像（质量 82）
  assets/js/data/portrait-local.js     window.ARK_PORTRAITS_LOCAL 资源清单（按干员 id 索引）
"""
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.environ.get("PORTRAIT_RAW_DIR") or os.path.join(
    os.path.expanduser("~"), "AppData", "Local", "Temp", "tfg-portraits-raw"
)
OUT_DIR = os.path.join(ROOT, "assets", "img", "portraits")
MANIFEST = os.path.join(ROOT, "assets", "js", "data", "portrait-local.js")
FORCE = "--force" in sys.argv

# kind -> (后缀, 原图后缀, 最大宽度, webp 质量, alpha 质量)
SPECS = {
    "e2": ("-e2.webp", "-e2.png", 800, 72, 85),
    "a1": ("-a1.webp", "-a1.png", 640, 68, 85),
    "icon": ("-icon.webp", "-icon.png", 0, 82, 90),
    "icon2": ("-icon2.webp", "-icon2.png", 0, 82, 90),
}


def load_ids():
    src = open(os.path.join(ROOT, "assets", "js", "data", "portraits.js"), encoding="utf-8").read()
    body = src.split("window.ARK_PORTRAITS", 1)[1].split("=", 1)[1].strip().rstrip(";")
    data = json.loads(body)
    return list(data.keys())


def safe_id(i):
    return re.sub(r"[^a-zA-Z0-9_-]", "_", i)


def convert_one(task):
    raw, out, max_w, q, aq = task
    if not os.path.exists(raw):
        return (out, "missing", 0)
    if not FORCE and os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(raw):
        return (out, "skip", os.path.getsize(out))
    try:
        im = Image.open(raw).convert("RGBA")
        if max_w and im.width > max_w:
            h = max(1, round(im.height * max_w / im.width))
            im = im.resize((max_w, h), Image.LANCZOS)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        tmp = out + ".part"
        im.save(tmp, "WEBP", quality=q, alpha_quality=aq, method=6)
        os.replace(tmp, out)
        return (out, "ok", os.path.getsize(out))
    except Exception as e:  # noqa: BLE001
        return (out, "error:" + str(e), 0)


def main():
    ids = load_ids()
    os.makedirs(OUT_DIR, exist_ok=True)
    tasks = []
    for i in ids:
        sid = safe_id(i)
        for kind, (suffix, raw_suffix, max_w, q, aq) in SPECS.items():
            raw = os.path.join(RAW_DIR, sid + raw_suffix)
            out = os.path.join(OUT_DIR, sid + suffix)
            tasks.append((raw, out, max_w, q, aq))

    stats = {"ok": 0, "skip": 0, "missing": 0, "error": []}
    total = 0
    with ProcessPoolExecutor(max_workers=min(8, os.cpu_count() or 4)) as ex:
        for out, status, size in ex.map(convert_one, tasks, chunksize=8):
            if status in ("ok", "skip"):
                stats[status] += 1
                total += size
            elif status == "missing":
                stats["missing"] += 1
            else:
                stats["error"].append(out + " -> " + status)

    # 生成清单：只登记实际存在的文件
    manifest = {}
    for i in ids:
        sid = safe_id(i)
        ent = {}
        mapping = {"a1": sid + "-a1.webp", "a2": sid + "-e2.webp", "e1": sid + "-icon.webp", "e2": sid + "-icon2.webp"}
        for key, fn in mapping.items():
            if os.path.exists(os.path.join(OUT_DIR, fn)):
                ent[key] = "assets/img/portraits/" + fn
        if ent:
            manifest[i] = ent
    js = (
        "/* 干员立绘 / 头像本地优化版资源清单（WebP），由 tools/build-portrait-local.py 生成，请勿手工编辑。\n"
        "   优先加载本地 WebP（详情页精英二宽 800 / 档案卡片精英一宽 640 / 头像 180），缺失时回退 portraits.js 的远程原图。 */\n"
        "window.ARK_PORTRAITS_LOCAL = " + json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )
    with open(MANIFEST, "w", encoding="utf-8", newline="\n") as f:
        f.write(js)

    print(f"ids={len(ids)} files={len(tasks)} ok={stats['ok']} skip={stats['skip']} missing={stats['missing']} errors={len(stats['error'])}")
    print(f"total local size: {total / 1048576:.1f} MB | manifest entries: {len(manifest)}")
    for e in stats["error"][:10]:
        print("ERR", e)


if __name__ == "__main__":
    main()
