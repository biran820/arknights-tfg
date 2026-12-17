"""卫戍协议图标抓取与整理（v0.26）

数据口径与站点一致：《卫戍协议·规程》当前版本（activity_table.json →
activity.AUTOCHESS.act3autochess.<最新「规程」版本>，当前 V3_1_1）与全局 autoChessData。

从 PRTS Wiki 的媒体服务器（media.prts.wiki）下载三组图标（按 MediaWiki 文件名的 MD5
分目录规则拼接直链，User-Agent + Referer 伪装为常规浏览器请求）：

  羁绊图标  卫戍协议_盟约_<盟约名>.png             → assets/img/stronghold/bonds/<bondId>.png（132×132）
  策略图标  卫戍协议：盟约_策略发起人_<发起人>.png  → assets/img/stronghold/strategies/<bandId>.png（≤112×112）
  首领头像  头像_敌人_<首领名>.png                 → assets/img/stronghold/bosses/<enemyId>.png（≤220×220）

原始下载保存到 tools/source/stronghold-icons/raw/<id>.png（回滚与复核用，不随站点发布），
并写出 manifest.json 记录每个图标的 PRTS 源文件名与直链。已有文件会重新下载覆盖，
可重复运行。仅依赖 Pillow 与 Python 标准库。

用法：
  python tools/fetch-stronghold-icons.py            # 抓取全部
  python tools/fetch-stronghold-icons.py --only=bonds,strategies
"""
import argparse
import hashlib
import json
import os
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "tools", ".cache")
SRC_RAW = os.path.join(ROOT, "tools", "source", "stronghold-icons", "raw")
IMG_OUT = os.path.join(ROOT, "assets", "img", "stronghold")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"


def read_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def prts_url(filename):
    """MediaWiki 媒体直链：/a/ab/<urlencoded filename>，a/ab 为文件名 md5 前 1 / 2 位。"""
    h = hashlib.md5(filename.encode("utf-8")).hexdigest()
    return "https://media.prts.wiki/%s/%s/%s" % (h[0], h[:2], urllib.parse.quote(filename))


def download(filename, dst, retries=3):
    url = prts_url(filename)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": "https://prts.wiki/"})
    last = None
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                data = r.read()
            if not data.startswith(b"\x89PNG"):
                raise ValueError("not a PNG: " + url)
            with open(dst, "wb") as f:
                f.write(data)
            return url, len(data)
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(0.8 * (attempt + 1))
    raise RuntimeError("download failed: %s (%s)" % (url, last))


def clean_name(s):
    return str(s or "").strip()


def collect():
    A = read_json(os.path.join(CACHE, "activity_table.json"))
    ed = (read_json(os.path.join(CACHE, "enemy_handbook_table.json")) or {}).get("enemyData", {})
    auto = A.get("autoChessData", {})
    act = (A.get("activity") or {}).get("AUTOCHESS", {}).get("act3autochess", {})
    versions = [
        v for v in (auto.get("versionInfoDict") or {}).values()
        if v and v.get("seasonName") == "规程" and v.get("versionId") in act
    ]
    versions.sort(key=lambda v: v.get("startTime") or 0)
    if not versions:
        raise SystemExit("未找到「规程」版本数据")
    ver = versions[-1]
    V = act[ver["versionId"]]
    print("规程版本:", ver["versionId"])

    bonds = []
    for b in sorted((V.get("bondInfoDict") or {}).values(), key=lambda x: x.get("identifier") or 0):
        bid = b.get("bondId")
        nm = clean_name(b.get("name"))
        if bid and nm:
            bonds.append({"id": bid, "name": nm, "file": "卫戍协议_盟约_%s.png" % nm})

    strategies = []
    global_bands = auto.get("bandDataDict") or {}
    for b in sorted((V.get("bandDataListDict") or {}).values(), key=lambda x: x.get("sortId") or 0):
        bid = b.get("bandId")
        g = global_bands.get(bid) or {}
        initiator = clean_name(g.get("bandName"))
        if bid and initiator:
            strategies.append({"id": bid, "name": initiator, "file": "卫戍协议：盟约_策略发起人_%s.png" % initiator})

    bosses = []
    seen = set()
    for b in sorted((V.get("bossInfoDict") or {}).values(), key=lambda x: x.get("sortId") or 0):
        g = (auto.get("bossInfoDict") or {}).get(b.get("bossId")) or {}
        eid = b.get("enemyId") or g.get("enemyId") or ""
        nm = clean_name((ed.get(eid) or {}).get("name"))
        if not eid or not nm or nm in seen:
            continue
        seen.add(nm)
        bosses.append({"id": eid, "name": nm, "file": "头像_敌人_%s.png" % nm})

    return {"version": ver["versionId"], "bonds": bonds, "strategies": strategies, "bosses": bosses}


def process(group, item, max_side, keep_raw):
    raw = os.path.join(SRC_RAW, item["id"] + ".png")
    url, nbytes = download(item["file"], raw)
    out_dir = os.path.join(IMG_OUT, group)
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, item["id"] + ".png")
    im = Image.open(raw).convert("RGBA")
    w, h = im.size
    if max(w, h) > max_side:
        scale = max_side / float(max(w, h))
        im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    im.save(out, "PNG", optimize=True)
    if not keep_raw:
        os.remove(raw)
    return {
        "group": group,
        "id": item["id"],
        "name": item["name"],
        "sourceFile": item["file"],
        "sourceUrl": url,
        "rawSize": [w, h],
        "outSize": list(im.size),
        "rawBytes": nbytes,
        "outBytes": os.path.getsize(out),
        "out": os.path.relpath(out, ROOT).replace(os.sep, "/"),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="", help="bonds,strategies,bosses 的子集，默认全部")
    ap.add_argument("--max-strategy", type=int, default=112)
    ap.add_argument("--max-boss", type=int, default=220)
    ap.add_argument("--keep-raw", action="store_true", help="保留原尺寸下载文件（默认保留，供回滚）")
    args = ap.parse_args()
    only = [x.strip() for x in args.only.split(",") if x.strip()] or ["bonds", "strategies", "bosses"]
    os.makedirs(SRC_RAW, exist_ok=True)
    os.makedirs(IMG_OUT, exist_ok=True)

    data = collect()
    limits = {"bonds": 132, "strategies": args.max_strategy, "bosses": args.max_boss}
    manifest_path = os.path.join(ROOT, "tools", "source", "stronghold-icons", "manifest.json")
    manifest = {"source": "PRTS Wiki (media.prts.wiki)", "version": data["version"], "items": []}
    if os.path.exists(manifest_path):
        try:
            manifest = read_json(manifest_path)
            manifest["version"] = data["version"]
        except Exception:  # noqa: BLE001
            pass
    old = {it["out"]: it for it in manifest.get("items", [])}
    missing = []
    total_out = 0
    for group in ["bonds", "strategies", "bosses"]:
        if group not in only:
            continue
        items = data[group]
        print("== %s: %d" % (group, len(items)))
        for it in items:
            try:
                info = process(group, it, limits[group], True)
            except Exception as e:  # noqa: BLE001
                missing.append((group, it["id"], it["name"], str(e)))
                print("  FAIL", it["id"], it["name"], e)
                continue
            old[info["out"]] = info
            total_out += info["outBytes"]
            print("  %-22s %-14s %dx%d -> %s (%d KB)" % (it["id"], it["name"], info["rawSize"][0], info["rawSize"][1], "x".join(map(str, info["outSize"])), info["outBytes"] // 1024))
    manifest["items"] = list(old.values())
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
    print("output bytes: %d (%.1f MB)" % (total_out, total_out / 1048576.0))
    if missing:
        print("MISSING:", missing)
        sys.exit(1)


if __name__ == "__main__":
    main()
