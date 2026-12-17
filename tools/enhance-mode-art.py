#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
v0.25 · 玩法主题主视觉亮度调整（提亮暗部 / 增强主体可见度）
--------------------------------------------------------------------
v0.25：在 v0.24 参数基础上再次抬升暗部提亮强度（lift 约 ×1.32–1.44），保持同一提亮
曲线、黑场锚定、局部对比、锐化与防噪点策略；输入仍为 tools/source/mode-art/ 原始图，
不叠加处理，高光占比仅微增、保持构图 / 色相 / 饱和度与整体风格不变。
输入：tools/source/mode-art/<id>.jpg（v0.21 定稿的 8 张原始主题图，保留不动）
输出：assets/img/mode-art/<id>.jpg（同尺寸、同构图、同色彩风格的提亮版）

处理流程（全部在 sRGB 编码值上对亮度 Y 操作，再以 Y 比例回写 RGB，保持色相与饱和度）：
  1) 暗部提亮曲线：Y' = Y + lift * w(Y)，w(Y) = Y^0.8 * (1-Y)^2.4 归一化。
     - w(0)=w(1)=0：纯黑与高光端点不动（黑边不发灰、亮部不溢出）；
     - 峰值在 Y≈0.25，主要抬升暗部与中低亮度，对 0.8 以上几乎无影响；
     - 近黑处限制最大放大倍率 max_ratio（默认 2.2x），避免把 JPEG 暗部噪点一起放大。
  2) 主体可见度（局部对比）：在亮度上做大半径与中半径的非锐化遮罩（clarity / definition），
     按当前亮度加权（避开近黑噪点区与近白高光区），并做软限幅防止光晕。
  3) 轻微锐化：小半径非锐化遮罩，仅在中间调生效，弥补提亮后的通透度损失。
  4) 高光保护：输出前检查高光占比，不做任何硬裁剪；最终 clamp 到 [0,1]。
参数逐图可调（CONFIG）；亮度越低的主题 lift 越大，已很亮的主题（coop）只做极轻微处理。
"""
import argparse
import math
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "tools", "source", "mode-art")
DST_DIR = os.path.join(ROOT, "assets", "img", "mode-art")

# 逐图参数：lift 暗部提亮强度；clarity 大半径局部对比；definition 中半径局部对比；
# sharpen 细锐化；max_ratio 暗部最大放大倍率（噪声保护）
CONFIG = {
    "is":         {"lift": 0.156, "clarity": 0.34, "definition": 0.26, "sharpen": 0.32, "max_ratio": 2.20},
    "stronghold": {"lift": 0.148, "clarity": 0.32, "definition": 0.24, "sharpen": 0.30, "max_ratio": 2.15},
    "ra":         {"lift": 0.134, "clarity": 0.30, "definition": 0.24, "sharpen": 0.28, "max_ratio": 2.10},
    "cc":         {"lift": 0.118, "clarity": 0.30, "definition": 0.24, "sharpen": 0.28, "max_ratio": 2.10},
    "sss":        {"lift": 0.146, "clarity": 0.34, "definition": 0.26, "sharpen": 0.32, "max_ratio": 2.20},
    "coop":       {"lift": 0.025, "clarity": 0.16, "definition": 0.12, "sharpen": 0.14, "max_ratio": 1.25},
    "bossrush":   {"lift": 0.098, "clarity": 0.26, "definition": 0.20, "sharpen": 0.24, "max_ratio": 1.80},
    "vecbreak":   {"lift": 0.106, "clarity": 0.28, "definition": 0.22, "sharpen": 0.26, "max_ratio": 1.80},
}

CURVE_P = 0.8
CURVE_Q = 2.4


def gaussian_blur(a, sigma):
    """可分离高斯模糊（float32，反射边界）。"""
    r = max(1, int(math.ceil(sigma * 3)))
    x = np.arange(-r, r + 1, dtype=np.float32)
    k = np.exp(-(x * x) / (2.0 * sigma * sigma))
    k /= k.sum()
    h, w = a.shape
    pad = np.pad(a, ((0, 0), (r, r)), mode="reflect")
    tmp = np.zeros_like(a)
    for i, kw in enumerate(k):
        tmp += kw * pad[:, i:i + w]
    pad = np.pad(tmp, ((r, r), (0, 0)), mode="reflect")
    out = np.zeros_like(a)
    for i, kw in enumerate(k):
        out += kw * pad[i:i + h, :]
    return out


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def soft_limit(delta, limit):
    """tanh 软限幅：小信号近似线性，大信号收敛到 ±limit，避免光晕。"""
    return limit * np.tanh(delta / limit)


def enhance(img, cfg):
    rgb = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b

    # 1) 暗部提亮曲线（端点固定，阴影主抬升，高光保护）
    yn = np.clip(y, 0.0, 1.0)
    w = np.power(yn, CURVE_P) * np.power(1.0 - yn, CURVE_Q)
    w = w / w.max()
    # 黑场锚定：极暗处（片头黑边 / 纯黑背景）平滑淡出提亮，避免黑边发灰或出现噪点
    anchor = smoothstep(0.010, 0.055, y)
    y_lift = y + cfg["lift"] * w * anchor
    # 近黑处最大放大倍率（噪声保护）：深暗处按比例回退，不影响正常影调
    y_lift = np.where(y > 1e-4, np.minimum(y_lift, y * cfg["max_ratio"]), y)
    y1 = y_lift

    # 2) 主体可见度：大半径 + 中半径局部对比（按亮度加权，避开近黑与高光）
    h, wd = y1.shape
    sigma_large = max(10.0, 0.018 * wd)
    sigma_mid = max(4.0, 0.0065 * wd)
    mask = smoothstep(0.025, 0.14, y1) * (1.0 - smoothstep(0.80, 0.96, y1))
    d_large = y1 - gaussian_blur(y1, sigma_large)
    d_mid = y1 - gaussian_blur(y1, sigma_mid)
    delta = cfg["clarity"] * mask * soft_limit(d_large, 0.085)
    delta += cfg["definition"] * mask * soft_limit(d_mid, 0.055)

    # 3) 细锐化（仅中间调）
    d_fine = y1 - gaussian_blur(y1, 1.15)
    mask_fine = smoothstep(0.03, 0.16, y1) * (1.0 - smoothstep(0.72, 0.94, y1))
    delta += cfg["sharpen"] * mask_fine * soft_limit(d_fine, 0.040)

    y2 = np.clip(y1 + delta, 0.0, 1.0)

    # 4) 以亮度比例回写 RGB：保持色相与饱和度不变
    ratio = np.where(y > 1e-4, y2 / np.maximum(y, 1e-4), 1.0)
    out = rgb * ratio[..., None]
    out = np.clip(out, 0.0, 1.0)
    res = Image.fromarray(np.rint(out * 255.0).astype(np.uint8), "RGB")
    stats = {
        "y_mean": (float(y2.mean()), float(y.mean())),
        "clip": (float((y2 >= 254 / 255).mean()), float((y >= 254 / 255).mean())),
        "black": (float((y2 <= 4 / 255).mean()), float((y <= 4 / 255).mean())),
    }
    return res, stats


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=SRC_DIR)
    ap.add_argument("--dst", default=DST_DIR)
    ap.add_argument("--only", default="")
    ap.add_argument("--quality", type=int, default=88)
    ap.add_argument("--preview", action="store_true", help="只写 PNG 预览到 dst（不写 JPEG 正式文件）")
    args = ap.parse_args()
    os.makedirs(args.dst, exist_ok=True)
    ids = [x.strip() for x in args.only.split(",") if x.strip()] or list(CONFIG.keys())
    for mid in ids:
        if mid not in CONFIG:
            print("skip unknown", mid)
            continue
        src = os.path.join(args.src, mid + ".jpg")
        if not os.path.exists(src):
            # 首次使用时，若 source 目录还没有原图，则用当前 assets 图作为输入
            src = os.path.join(DST_DIR, mid + ".jpg")
        img = Image.open(src)
        res, stats = enhance(img, CONFIG[mid])
        if args.preview:
            dst = os.path.join(args.dst, mid + ".png")
            res.save(dst)
        else:
            dst = os.path.join(args.dst, mid + ".jpg")
            res.save(dst, "JPEG", quality=args.quality, optimize=True, progressive=True, subsampling=2)
        print("%-10s %dx%d  Y mean %.1f -> %.1f  clip>=254 %.3f%% -> %.3f%%  black<=4 %.2f%% -> %.2f%%  %d KB -> %d KB" % (
            mid, img.width, img.height, stats["y_mean"][1] * 255, stats["y_mean"][0] * 255,
            stats["clip"][1] * 100, stats["clip"][0] * 100, stats["black"][1] * 100, stats["black"][0] * 100,
            os.path.getsize(src) // 1024, os.path.getsize(dst) // 1024))


if __name__ == "__main__":
    main()
