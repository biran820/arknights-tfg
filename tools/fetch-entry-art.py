#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
资料分区「干员档案」卡片背景轮播素材 · 10 位热门干员精英二立绘
--------------------------------------------------------------------
从 arknights.wiki.gg 拉取 640px 精英二立绘缩略图（RGBA 透明底 PNG），
保存到 tools/source/entry-art/<id>.png，并转换为 WebP 输出到
assets/img/entry-art/<id>.webp（宽 640，quality 78），供首页入口卡片轮播使用。
用法：python tools/fetch-entry-art.py
"""
import os
import re
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "tools", "source", "entry-art")
DST_DIR = os.path.join(ROOT, "assets", "img", "entry-art")
PORTRAITS_JS = os.path.join(ROOT, "assets", "js", "data", "portraits.js")
UA = "TerraFieldGuide/1.0 (+static fan site build; entry art fetch)"

# 10 位热门干员（按展示顺序）：经典人气角色 + 近年高人气角色
HOT = ["amiya", "chen", "silverash", "exusiai", "hsguma",
       "surtr", "mudrock", "skadi2", "wisdel", "oblvns"]


def portrait_url(js, op_id):
    m = re.search(r'"%s":\{[^}]*"a2":"([^"]+)"' % re.escape(op_id), js)
    if not m:
        raise SystemExit("portrait a2 not found for " + op_id)
    return m.group(1)


def main():
    os.makedirs(SRC_DIR, exist_ok=True)
    os.makedirs(DST_DIR, exist_ok=True)
    js = open(PORTRAITS_JS, encoding="utf-8").read()
    for op_id in HOT:
        src = os.path.join(SRC_DIR, op_id + ".png")
        if not os.path.exists(src):
            url = portrait_url(js, op_id).replace("/960px-", "/640px-")
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
            with open(src, "wb") as f:
                f.write(data)
            print("downloaded", op_id, len(data))
        im = Image.open(src).convert("RGBA")
        dst = os.path.join(DST_DIR, op_id + ".webp")
        im.save(dst, "WEBP", quality=78, method=6)
        print("saved", os.path.relpath(dst, ROOT), im.size, os.path.getsize(dst) // 1024, "KB")


if __name__ == "__main__":
    main()
