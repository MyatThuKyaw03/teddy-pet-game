#!/usr/bin/env python3
"""
Flood-fill removes the solid light-blue outer background from bear-raw.jpg
with smooth anti-aliased edges and foreground color decontamination, then saves:
  - public/assets/bear.png
  - public/icons/icon-512.png
  - public/icons/apple-touch-icon.png
"""

from collections import deque
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent


def find_source_image() -> Path:
    candidates = [
        ROOT / "bear-raw.jpg",
        ROOT / "bear-raw.jpeg",
    ]
    for path in candidates:
        if path.exists():
            return path
    for ext in ("*.jpg", "*.jpeg"):
        found = sorted(ROOT.glob(ext))
        if found:
            return found[0]
    raise FileNotFoundError("Could not find bear-raw.jpg in project root.")


def sample_row_bg(pixels, w: int, h: int):
    """Estimate smooth per-row background color from left & right image margins."""
    row_bg = []
    margin = max(8, min(40, w // 40))
    for y in range(h):
        sr = sg = sb = cnt = 0
        for x in range(0, margin, 2):
            r, g, b = pixels[x, y]
            sr += r
            sg += g
            sb += b
            cnt += 1
        for x in range(w - margin, w, 2):
            r, g, b = pixels[x, y]
            sr += r
            sg += g
            sb += b
            cnt += 1
        row_bg.append((sr / cnt, sg / cnt, sb / cnt))
    return row_bg


def color_dist(r: float, g: float, b: float, br: float, bg: float, bb: float) -> float:
    dr = r - br
    dg = g - bg
    db = b - bb
    return math.sqrt(dr * dr + dg * dg + db * db)


def remove_background(src: Image.Image) -> Image.Image:
    rgb = src.convert("RGB")
    full_w, full_h = rgb.size
    full_px = rgb.load()
    full_row_bg = sample_row_bg(full_px, full_w, full_h)

    # 1. Fast coarse scan to locate the bear ROI with generous pure-background padding
    step = 4
    min_x, min_y = full_w, full_h
    max_x, max_y = 0, 0
    for y in range(0, full_h, step):
        br, bg, bb = full_row_bg[y]
        for x in range(0, full_w, step):
            r, g, b = full_px[x, y]
            if color_dist(r, g, b, br, bg, bb) > 32:
                if x < min_x:
                    min_x = x
                if x > max_x:
                    max_x = x
                if y < min_y:
                    min_y = y
                if y > max_y:
                    max_y = y

    pad = 48
    roi_x0 = max(0, min_x - pad)
    roi_y0 = max(0, min_y - pad)
    roi_x1 = min(full_w, max_x + pad)
    roi_y1 = min(full_h, max_y + pad)

    roi = rgb.crop((roi_x0, roi_y0, roi_x1, roi_y1))
    w, h = roi.size
    px = roi.load()
    row_bg = full_row_bg[roi_y0:roi_y1]

    # 2. Outer BFS flood-fill from ROI borders for solid light-blue outer background
    BG_STRICT_DIST = 42.0
    bg_mask = bytearray(w * h)
    queue = deque()

    def try_seed(x: int, y: int):
        idx = y * w + x
        if bg_mask[idx]:
            return
        r, g, b = px[x, y]
        br, bg, bb = row_bg[y]
        if color_dist(r, g, b, br, bg, bb) <= BG_STRICT_DIST:
            bg_mask[idx] = 1
            queue.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while queue:
        x, y = queue.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not bg_mask[nidx]:
                    r, g, b = px[nx, ny]
                    br, bg, bb = row_bg[ny]
                    d = color_dist(r, g, b, br, bg, bb)
                    if d <= BG_STRICT_DIST and (b - r) >= 12:
                        bg_mask[nidx] = 1
                        queue.append((nx, ny))

    # 3. Distance transform from outer background into foreground (up to 6px)
    MAX_BAND = 6
    dist_in = bytearray([MAX_BAND + 1] * (w * h))
    dq = deque()
    for y in range(h):
        row_off = y * w
        for x in range(w):
            idx = row_off + x
            if bg_mask[idx]:
                dist_in[idx] = 0
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and not bg_mask[ny * w + nx]:
                        dq.append((x, y))
                        break

    while dq:
        x, y = dq.popleft()
        cur_d = dist_in[y * w + x]
        if cur_d >= MAX_BAND:
            continue
        nd = cur_d + 1
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if dist_in[nidx] > nd:
                    dist_in[nidx] = nd
                    dq.append((nx, ny))

    # 4. Local closed-form alpha matting & color decontamination in boundary band
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out_px = out.load()

    def local_fg_color(cx: int, cy: int):
        sr = sg = sb = cnt = 0
        for dy in range(-5, 6):
            ny = cy + dy
            if ny < 0 or ny >= h:
                continue
            row_off = ny * w
            for dx in range(-5, 6):
                nx = cx + dx
                if nx < 0 or nx >= w:
                    continue
                if dist_in[row_off + nx] >= 4:
                    r, g, b = px[nx, ny]
                    sr += r
                    sg += g
                    sb += b
                    cnt += 1
        if cnt > 0:
            return (sr / cnt, sg / cnt, sb / cnt)
        return (92.0, 56.0, 42.0)

    for y in range(h):
        br, bg, bb = row_bg[y]
        row_off = y * w
        for x in range(w):
            d_edge = dist_in[row_off + x]
            if d_edge == 0:
                continue
            r, g, b = px[x, y]
            if d_edge >= 5:
                out_px[x, y] = (r, g, b, 255)
                continue

            fr, fg, fb = local_fg_color(x, y)
            vr, vg, vb = fr - br, fg - bg, fb - bb
            denom = vr * vr + vg * vg + vb * vb
            if denom < 1.0:
                alpha = 1.0
            else:
                alpha = ((r - br) * vr + (g - bg) * vg + (b - bb) * vb) / denom

            if d_edge == 1:
                alpha = (alpha - 0.14) / 0.80
            elif d_edge == 2:
                alpha = (alpha - 0.08) / 0.86
            else:
                alpha = (alpha - 0.03) / 0.90

            alpha = max(0.0, min(1.0, alpha))

            if alpha <= 0.01:
                continue

            if alpha < 0.98:
                inv_a = max(alpha, 0.35)
                ur = (r - (1.0 - alpha) * br) / inv_a
                ug = (g - (1.0 - alpha) * bg) / inv_a
                ub = (b - (1.0 - alpha) * bb) / inv_a
                mix_f = max(0.0, min(1.0, (0.75 - alpha) / 0.75))
                cr = ur * (1.0 - mix_f) + fr * mix_f
                cg = ug * (1.0 - mix_f) + fg * mix_f
                cb = ub * (1.0 - mix_f) + fb * mix_f
                if cb > cr and fr > fb:
                    cb = min(cb, cr * 0.92 + fb * 0.08)
                out_px[x, y] = (
                    int(max(0, min(255, round(cr)))),
                    int(max(0, min(255, round(cg)))),
                    int(max(0, min(255, round(cb)))),
                    int(round(alpha * 255)),
                )
            else:
                if b > r and fr > fb and d_edge <= 3:
                    b = int(round(b * 0.65 + fb * 0.35))
                out_px[x, y] = (r, g, b, 255)

    # 5. Subtle alpha-only smoothing pass for silky anti-aliased edges
    r_ch, g_ch, b_ch, a_ch = out.split()
    a_smooth = a_ch.filter(ImageFilter.GaussianBlur(radius=0.6))
    a_orig_px = a_ch.load()
    a_sm_px = a_smooth.load()
    for y in range(h):
        row_off = y * w
        for x in range(w):
            d_edge = dist_in[row_off + x]
            if d_edge >= 4:
                a_sm_px[x, y] = 255
            elif d_edge == 0 and a_sm_px[x, y] < 14:
                a_sm_px[x, y] = 0
            elif d_edge <= 3:
                a_sm_px[x, y] = int(round(a_orig_px[x, y] * 0.65 + a_sm_px[x, y] * 0.35))

    out = Image.merge("RGBA", (r_ch, g_ch, b_ch, a_smooth))

    # 6. Trim transparent borders with balanced breathing margin
    bbox = out.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        margin = 16
        x0 = max(0, x0 - margin)
        y0 = max(0, y0 - margin)
        x1 = min(w, x1 + margin)
        y1 = min(h, y1 + margin)
        out = out.crop((x0, y0, x1, y1))

    return out


def make_app_icon(bear_rgba: Image.Image, size: int) -> Image.Image:
    """Create a cozy opaque square icon with a pastel cream/blush radial backdrop."""
    bg = Image.new("RGBA", (size, size), (255, 246, 234, 255))
    px = bg.load()
    cx, cy = size * 0.5, size * 0.46
    max_r = size * 0.72
    c_inner = (255, 250, 241)
    c_outer = (252, 228, 220)
    for y in range(size):
        dy = y - cy
        for x in range(size):
            dx = x - cx
            t = min(1.0, math.sqrt(dx * dx + dy * dy) / max_r)
            t = t * t * (3 - 2 * t)
            r = int(round(c_inner[0] * (1 - t) + c_outer[0] * t))
            g = int(round(c_inner[1] * (1 - t) + c_outer[1] * t))
            b = int(round(c_inner[2] * (1 - t) + c_outer[2] * t))
            px[x, y] = (r, g, b, 255)

    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow)
    sdraw.ellipse(
        (size * 0.24, size * 0.77, size * 0.76, size * 0.87),
        fill=(186, 140, 120, 62),
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=size * 0.025))
    bg.alpha_composite(shadow)

    target_dim = int(round(size * 0.80))
    bw, bh = bear_rgba.size
    scale = min(target_dim / bw, target_dim / bh)
    nw = max(1, int(round(bw * scale)))
    nh = max(1, int(round(bh * scale)))
    bear_resized = bear_rgba.resize((nw, nh), Image.Resampling.LANCZOS)

    ox = (size - nw) // 2
    oy = int(round((size - nh) * 0.48))
    bg.alpha_composite(bear_resized, (ox, oy))
    return bg.convert("RGB")


def main():
    src_path = find_source_image()
    print(f"Processing source image: {src_path.name}")
    src = Image.open(src_path)

    bear_full = remove_background(src)
    bw, bh = bear_full.size
    max_web = 800
    if max(bw, bh) > max_web:
        scale = max_web / max(bw, bh)
        bear_web = bear_full.resize(
            (int(round(bw * scale)), int(round(bh * scale))),
            Image.Resampling.LANCZOS,
        )
    else:
        bear_web = bear_full

    assets_dir = ROOT / "public" / "assets"
    icons_dir = ROOT / "public" / "icons"
    assets_dir.mkdir(parents=True, exist_ok=True)
    icons_dir.mkdir(parents=True, exist_ok=True)

    bear_out = assets_dir / "bear.png"
    bear_web.save(bear_out, "PNG", optimize=True)
    print(f"Saved {bear_out.relative_to(ROOT)} ({bear_web.size[0]}x{bear_web.size[1]})")

    icon_512 = make_app_icon(bear_full, 512)
    icon_512_out = icons_dir / "icon-512.png"
    icon_512.save(icon_512_out, "PNG", optimize=True)
    print(f"Saved {icon_512_out.relative_to(ROOT)} (512x512)")

    icon_180 = make_app_icon(bear_full, 180)
    icon_180_out = icons_dir / "apple-touch-icon.png"
    icon_180.save(icon_180_out, "PNG", optimize=True)
    print(f"Saved {icon_180_out.relative_to(ROOT)} (180x180)")


if __name__ == "__main__":
    main()
