#!/usr/bin/env python3
"""
Extract true medial-axis centerline strokes directly from rendered Noto Sans Gujarati (700) glyphs.
Outputs:
  1. /workspace/apps/morli/scripts/extracted-strokes.json (normalized 0..1 inside each glyph's tight ink bbox)
  2. /workspace/apps/dec19-live/morli-v52-all-42-strokes-sheet.png (visual verification contact sheet)
"""
import base64, io, json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

LETTERS = [
    "અ", "આ", "ઇ", "ઈ", "ઉ", "ઊ", "એ", "ઐ", "ઓ", "ઔ",
    "ક", "ખ", "ગ", "ઘ", "ચ", "છ", "જ", "ઝ",
    "ટ", "ઠ", "ડ", "ઢ", "ણ",
    "ત", "થ", "દ", "ધ", "ન",
    "પ", "ફ", "બ", "ભ", "મ",
    "ય", "ર", "લ", "વ", "શ", "ષ", "સ", "હ", "ળ",
    "ક્ષ", "જ્ઞ",
]

# 1. Render all 44 glyphs with exact Noto Sans Gujarati 700 in headless Chromium
HTML = """<!doctype html>
<html>
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@700&display=swap" rel="stylesheet">
<style>body { margin: 0; background: transparent; }</style>
</head>
<body>
<canvas id="c" width="360" height="360"></canvas>
<script>
window.renderGlyph = async (ch) => {
  await document.fonts.load('700 220px "Noto Sans Gujarati"');
  await document.fonts.ready;
  const c = document.getElementById('c');
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#000000';
  ctx.font = '700 220px "Noto Sans Gujarati"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ch, c.width / 2, c.height / 2 + 10);
  return c.toDataURL('image/png');
};
</script>
</body>
</html>
"""

def zhang_suen_thinning(binary: np.ndarray) -> np.ndarray:
    """Fast vectorized Zhang-Suen morphological skeletonization."""
    img = binary.astype(np.uint8).copy()
    while True:
        changed = False
        for step in (0, 1):
            P2 = img[0:-2, 1:-1]
            P3 = img[0:-2, 2:]
            P4 = img[1:-1, 2:]
            P5 = img[2:,   2:]
            P6 = img[2:,   1:-1]
            P7 = img[2:,   0:-2]
            P8 = img[1:-1, 0:-2]
            P9 = img[0:-2, 0:-2]
            C = img[1:-1, 1:-1]

            N = P2 + P3 + P4 + P5 + P6 + P7 + P8 + P9
            S = (
                ((P2 == 0) & (P3 == 1)).astype(np.uint8) +
                ((P3 == 0) & (P4 == 1)).astype(np.uint8) +
                ((P4 == 0) & (P5 == 1)).astype(np.uint8) +
                ((P5 == 0) & (P6 == 1)).astype(np.uint8) +
                ((P6 == 0) & (P7 == 1)).astype(np.uint8) +
                ((P7 == 0) & (P8 == 1)).astype(np.uint8) +
                ((P8 == 0) & (P9 == 1)).astype(np.uint8) +
                ((P9 == 0) & (P2 == 1)).astype(np.uint8)
            )
            if step == 0:
                cond3 = (P2 * P4 * P6 == 0)
                cond4 = (P4 * P6 * P8 == 0)
            else:
                cond3 = (P2 * P4 * P8 == 0)
                cond4 = (P2 * P6 * P8 == 0)

            remove = (C == 1) & (N >= 2) & (N <= 6) & (S == 1) & cond3 & cond4
            if np.any(remove):
                img[1:-1, 1:-1][remove] = 0
                changed = True
        if not changed:
            break
    return img

def neighbors8(y, x, skel_set):
    out = []
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy == 0 and dx == 0:
                continue
            p = (y + dy, x + dx)
            if p in skel_set:
                out.append(p)
    return out

def prune_spurs(skel: np.ndarray, max_spur_len: int = 14) -> np.ndarray:
    """Remove tiny dead-end spurs from rounded font stroke corners."""
    pts = set(map(tuple, np.argwhere(skel > 0)))
    for _ in range(3):
        adj = {p: neighbors8(p[0], p[1], pts) for p in pts}
        endpoints = [p for p, nb in adj.items() if len(nb) == 1]
        to_remove = set()
        for ep in endpoints:
            path = [ep]
            curr = ep
            prev = None
            while len(path) <= max_spur_len:
                nbs = [n for n in adj[curr] if n != prev]
                if len(nbs) != 1:
                    break
                nxt = nbs[0]
                if len(adj[nxt]) >= 3:
                    # Hit a junction within max_spur_len -> prune this spur!
                    to_remove.update(path)
                    break
                path.append(nxt)
                prev, curr = curr, nxt
        if not to_remove:
            break
        pts -= to_remove
    out = np.zeros_like(skel)
    for y, x in pts:
        out[y, x] = 1
    return out

def extract_branches(skel: np.ndarray):
    """Decompose a 1px skeleton into maximal pixel chains (branches & closed loops)."""
    pts = set(map(tuple, np.argwhere(skel > 0)))
    if not pts:
        return []
    adj = {p: neighbors8(p[0], p[1], pts) for p in pts}

    # Collapse tight 2x2 junction clusters into single junction regions
    junctions = {p for p, nb in adj.items() if len(nb) >= 3}
    endpoints = {p for p, nb in adj.items() if len(nb) == 1}
    special = junctions | endpoints

    visited_edges = set()
    branches = []

    def edge_key(a, b):
        return (a, b) if a < b else (b, a)

    # Trace from all special nodes (endpoints and junctions)
    for start in sorted(special):
        for nb in adj[start]:
            ek = edge_key(start, nb)
            if ek in visited_edges:
                continue
            path = [start, nb]
            visited_edges.add(ek)
            prev, curr = start, nb
            while curr not in special:
                nexts = [n for n in adj[curr] if n != prev]
                if not nexts:
                    break
                nxt = nexts[0]
                ek2 = edge_key(curr, nxt)
                if ek2 in visited_edges:
                    break
                visited_edges.add(ek2)
                path.append(nxt)
                prev, curr = curr, nxt
            if len(path) >= 4:
                branches.append(path)

    # Trace any remaining pure closed loops (e.g. round 'ઠ' or inner loops)
    for p in sorted(pts):
        for nb in adj[p]:
            ek = edge_key(p, nb)
            if ek in visited_edges:
                continue
            path = [p, nb]
            visited_edges.add(ek)
            prev, curr = p, nb
            while True:
                nexts = [n for n in adj[curr] if n != prev]
                if not nexts:
                    break
                nxt = nexts[0]
                ek2 = edge_key(curr, nxt)
                if ek2 in visited_edges:
                    if nxt == p:
                        path.append(p)
                    break
                visited_edges.add(ek2)
                path.append(nxt)
                prev, curr = curr, nxt
            if len(path) >= 8:
                # Re-index closed loop to start at topmost-leftmost pixel
                min_i = min(range(len(path) - 1), key=lambda i: (path[i][0] * 1.2 + path[i][1]))
                loop = path[:-1]
                reordered = loop[min_i:] + loop[:min_i] + [loop[min_i]]
                branches.append(reordered)

    return branches

def unit_vec(p0, p1):
    dy = p1[0] - p0[0]
    dx = p1[1] - p0[1]
    n = math.hypot(dx, dy)
    return (dy / n, dx / n) if n > 1e-6 else (0.0, 0.0)

def is_vertical_stem_px(chain, gw, gh):
    ys = [p[0] for p in chain]
    xs = [p[1] for p in chain]
    h = (max(ys) - min(ys)) / max(1, gh)
    w = (max(xs) - min(xs)) / max(1, gw)
    return h > 0.48 and w < 0.22

def merge_continuous_branches(branches, gw, gh, join_dist=10.0):
    """
    Two-pass continuity merger:
    Pass 1: Smooth collinear merges (cos >= 0.40) so vertical stems & straight bars stay intact.
    Pass 2: Merge connected non-stem curve segments (even through cusps, cos >= -0.70) so
            letters like અ, ક, ટ, ડ, પ, ખ, ચ, બ, વ become natural 1-to-3 stroke curves!
    """
    strokes = [list(b) for b in branches if len(b) >= 6]

    def run_pass(min_cos, protect_stems):
        while True:
            best_pair = None
            best_score = -2.0
            for i in range(len(strokes)):
                if protect_stems and is_vertical_stem_px(strokes[i], gw, gh):
                    continue
                for j in range(i + 1, len(strokes)):
                    if protect_stems and is_vertical_stem_px(strokes[j], gw, gh):
                        continue
                    si, sj = strokes[i], strokes[j]
                    if len(si) < 4 or len(sj) < 4:
                        continue
                    # Don't merge closed loops with themselves or other strokes unless small
                    combos = [
                        (si[-1], sj[0], unit_vec(si[max(0, len(si)-8)], si[-1]), unit_vec(sj[0], sj[min(len(sj)-1, 7)]), False, False),
                        (si[-1], sj[-1], unit_vec(si[max(0, len(si)-8)], si[-1]), unit_vec(sj[-1], sj[max(0, len(sj)-8)]), False, True),
                        (si[0], sj[0], unit_vec(si[min(len(si)-1, 7)], si[0]), unit_vec(sj[0], sj[min(len(sj)-1, 7)]), True, False),
                        (si[0], sj[-1], unit_vec(si[min(len(si)-1, 7)], si[0]), unit_vec(sj[-1], sj[max(0, len(sj)-8)]), True, True),
                    ]
                    for pA, pB, vA, vB, revA, revB in combos:
                        d = math.hypot(pA[0] - pB[0], pA[1] - pB[1])
                        if d <= join_dist:
                            cos_sim = vA[0] * vB[0] + vA[1] * vB[1]
                            if cos_sim >= min_cos:
                                # Prefer closer & smoother joins
                                score = cos_sim - d * 0.03
                                if score > best_score:
                                    best_score = score
                                    best_pair = (i, j, revA, revB)
            if best_pair is None:
                break
            i, j, revA, revB = best_pair
            a = list(reversed(strokes[i])) if revA else strokes[i]
            b = list(reversed(strokes[j])) if revB else strokes[j]
            strokes[i] = a + b[1:]
            strokes.pop(j)

    # Pass 1: collinear merges across all branches (assembles full vertical stems first!)
    run_pass(min_cos=0.45, protect_stems=False)
    # Pass 2: curve/cusp merges among non-stem strokes (keeps vertical stems & top matras separate & clean!)
    run_pass(min_cos=-0.95, protect_stems=True)

    # Filter out tiny noise fragments (< 20 px)
    strokes = [s for s in strokes if len(s) >= 20]
    return strokes

def chaikin_smooth(pts, iterations=3):
    """Smooth polyline while keeping exact start & end points pinned."""
    cur = list(pts)
    for _ in range(iterations):
        if len(cur) < 3:
            break
        nxt = [cur[0]]
        for i in range(len(cur) - 1):
            x0, y0 = cur[i]
            x1, y1 = cur[i + 1]
            nxt.append((0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1))
            nxt.append((0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1))
        nxt.append(cur[-1])
        cur = nxt
    return cur

def resample_polyline(pts, n_points):
    if len(pts) <= 1:
        return pts
    dists = [0.0]
    for i in range(1, len(pts)):
        dists.append(dists[-1] + math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]))
    total = dists[-1]
    if total < 1e-6:
        return [pts[0]] * n_points
    out = []
    idx = 0
    for k in range(n_points):
        target = (k / (n_points - 1)) * total
        while idx < len(dists) - 2 and dists[idx + 1] < target:
            idx += 1
        seg = dists[idx + 1] - dists[idx]
        t = (target - dists[idx]) / seg if seg > 1e-6 else 0.0
        x = pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * t
        y = pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * t
        out.append((x, y))
    return out

def orient_and_order_strokes(norm_strokes, ch):
    """Apply authentic Gujarati handwriting direction & stroke ordering."""
    oriented = []
    for pts in norm_strokes:
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        w = max(xs) - min(xs)
        h = max(ys) - min(ys)
        cx = sum(xs) / len(xs)
        cy = sum(ys) / len(ys)
        p0, p1 = pts[0], pts[-1]

        is_vertical_stem = (h > 0.45 and w < 0.24)
        is_top_matra = (cy < 0.28 and max(ys) < 0.42 and h < 0.42 and cx > 0.45)

        if is_vertical_stem:
            # Vertical stems ALWAYS go top-to-bottom
            if p0[1] > p1[1]:
                pts = list(reversed(pts))
        elif is_top_matra:
            # Top matras go top-left -> down-right (toward stem)
            if p0[0] > p1[0]:
                pts = list(reversed(pts))
        else:
            # Curves / main body: prefer starting at the highest endpoint (top-to-bottom handwriting!)
            # Tie-break left-to-right only when endpoints are at similar heights
            score0 = p0[1] * 1.8 + p0[0] * 0.45
            score1 = p1[1] * 1.8 + p1[0] * 0.45
            if score1 < score0:
                pts = list(reversed(pts))

        oriented.append({
            "points": pts,
            "is_stem": is_vertical_stem,
            "is_matra": is_top_matra,
            "cx": cx,
            "cy": cy,
            "min_x": min(xs),
        })

    # Order strokes:
    # 0 = main body curves (left to right)
    # 1 = vertical stems (left to right, e.g. આ has base stem then કાનો stem)
    # 2 = top matras (left to right, e.g. એ, ઐ, ઓ, ઔ, ઈ)
    def sort_key(s):
        if s["is_matra"]:
            return (2, s["cx"], s["cy"])
        if s["is_stem"] and s["cx"] > 0.55:
            return (1, s["cx"], s["cy"])
        # For body strokes: bucket left-vs-right (0.28 wide) and prefer top-to-bottom within the same column!
        col_bucket = 0 if s["cx"] < 0.55 else 1
        return (0, col_bucket, s["cy"], s["min_x"])

    oriented.sort(key=sort_key)
    return [s["points"] for s in oriented]

def main():
    os.makedirs("/workspace/apps/dec19-live", exist_ok=True)
    glyph_images = {}

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
        page = browser.new_page()
        page.set_content(HTML, wait_until="networkidle")
        for ch in LETTERS:
            data_url = page.evaluate("async (c) => await window.renderGlyph(c)", ch)
            b64 = data_url.split(",", 1)[1]
            img = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGBA")
            glyph_images[ch] = img
        browser.close()

    extracted = {}
    alignment_stats = []

    for ch in LETTERS:
        img = glyph_images[ch]
        alpha = np.array(img)[:, :, 3]
        ys, xs = np.where(alpha > 20)
        min_x, max_x = int(xs.min()), int(xs.max())
        min_y, max_y = int(ys.min()), int(ys.max())
        gw = max(1, max_x - min_x)
        gh = max(1, max_y - min_y)

        # Pad binary mask by 4px so border thinning works cleanly
        pad = 4
        crop = (alpha[min_y:max_y+1, min_x:max_x+1] > 40).astype(np.uint8)
        mask = np.pad(crop, pad, mode="constant", constant_values=0)

        # Dilated ink mask (r=3px) for alignment verification
        H, W = mask.shape
        dilated = mask.copy()
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                if dy*dy + dx*dx <= 9:
                    shifted = np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
                    dilated = np.maximum(dilated, shifted)

        skel = zhang_suen_thinning(mask)
        skel = prune_spurs(skel, max_spur_len=20)
        branches = extract_branches(skel)
        merged = merge_continuous_branches(branches, gw, gh, join_dist=14.0)

        # Convert to normalized 0..1 inside tight glyph bbox, smooth & resample
        norm_strokes = []
        for chain in merged:
            # chain is [(y, x), ...] in padded mask coords
            raw_xy = [((x - pad) / gw, (y - pad) / gh) for (y, x) in chain]
            # Decimate slightly before Chaikin to remove pixel staircase jitter
            step = max(1, len(raw_xy) // 28)
            decimated = raw_xy[::step]
            if decimated[-1] != raw_xy[-1]:
                decimated.append(raw_xy[-1])
            smoothed = chaikin_smooth(decimated, iterations=3)
            arc_len = sum(math.hypot(smoothed[i][0]-smoothed[i-1][0], smoothed[i][1]-smoothed[i-1][1]) for i in range(1, len(smoothed)))
            n_pts = max(22, min(48, int(round(arc_len * 30))))
            resampled = resample_polyline(smoothed, n_pts)
            # Clamp cleanly to [0, 1]
            clamped = [(round(max(0.0, min(1.0, x)), 4), round(max(0.0, min(1.0, y)), 4)) for (x, y) in resampled]
            norm_strokes.append(clamped)

        ordered = orient_and_order_strokes(norm_strokes, ch)

        # Check ink alignment
        total_pts = 0
        on_ink = 0
        for s in ordered:
            for (nx, ny) in s:
                px = int(round(nx * gw)) + pad
                py = int(round(ny * gh)) + pad
                px = max(0, min(W - 1, px))
                py = max(0, min(H - 1, py))
                total_pts += 1
                if dilated[py, px] > 0:
                    on_ink += 1
        pct = (on_ink / total_pts * 100.0) if total_pts else 0.0
        alignment_stats.append((ch, len(ordered), total_pts, pct))

        extracted[ch] = {
            "letter": ch,
            "strokes": [
                {"points": [{"x": x, "y": y} for (x, y) in s]}
                for s in ordered
            ],
        }

    with open("/workspace/apps/morli/scripts/extracted-strokes.json", "w", encoding="utf-8") as f:
        json.dump(extracted, f, ensure_ascii=False, indent=2)

    # Print alignment summary
    min_pct = min(a[3] for a in alignment_stats)
    avg_pct = sum(a[3] for a in alignment_stats) / len(alignment_stats)
    print(f"Extracted {len(extracted)} letters. Avg ink alignment: {avg_pct:.1f}%, Min: {min_pct:.1f}%")
    for ch, ns, tp, pct in alignment_stats:
        if pct < 96.0 or ns > 4 or ns == 0:
            print(f"  [CHECK] {ch}: strokes={ns}, pts={tp}, on_ink={pct:.1f}%")

    # 2. Render 6x8 contact sheet PNG showing every letter with light-gray glyph + smooth colored strokes + start dots!
    cols, rows = 6, 8
    cell = 180
    sheet = Image.new("RGB", (cols * cell, rows * cell), (255, 255, 255))
    draw = ImageDraw.Draw(sheet)
    colors = [(28, 176, 246), (88, 204, 2), (255, 150, 0), (206, 130, 255), (255, 75, 139)]

    for idx, ch in enumerate(LETTERS):
        r, c = divmod(idx, cols)
        ox, oy = c * cell, r * cell
        draw.rectangle([ox, oy, ox + cell - 1, oy + cell - 1], outline=(230, 234, 240), width=1)

        # Paste scaled light-gray glyph centered in cell
        img = glyph_images[ch]
        alpha = np.array(img)[:, :, 3]
        ys, xs = np.where(alpha > 20)
        min_x, max_x = int(xs.min()), int(xs.max())
        min_y, max_y = int(ys.min()), int(ys.max())
        gw, gh = max(1, max_x - min_x), max(1, max_y - min_y)

        scale = min((cell - 48) / gw, (cell - 48) / gh)
        rw, rh = max(1, int(round(gw * scale))), max(1, int(round(gh * scale)))
        crop_rgba = img.crop((min_x, min_y, max_x + 1, max_y + 1)).resize((rw, rh), Image.Resampling.LANCZOS)
        # Convert glyph to soft gray
        gray_glyph = Image.new("RGBA", (rw, rh), (210, 215, 224, 255))
        gray_glyph.putalpha(crop_rgba.split()[3])
        gx = ox + (cell - rw) // 2
        gy = oy + (cell - rh) // 2 + 6
        sheet.paste(gray_glyph, (gx, gy), gray_glyph)

        # Draw strokes + start dots + midpoint direction arrows
        for si, st in enumerate(extracted[ch]["strokes"]):
            col = colors[si % len(colors)]
            pts = [(gx + p["x"] * rw, gy + p["y"] * rh) for p in st["points"]]
            if len(pts) >= 2:
                draw.line(pts, fill=col, width=4, joint="curve")
                # Direction arrow near 45%
                mi = max(1, int(len(pts) * 0.45))
                x0, y0 = pts[mi - 1]
                x1, y1 = pts[mi]
                ang = math.atan2(y1 - y0, x1 - x0)
                for da in (2.5, -2.5):
                    ax = x1 + math.cos(ang + da) * 8
                    ay = y1 + math.sin(ang + da) * 8
                    draw.line([(x1, y1), (ax, ay)], fill=col, width=3)
            # Numbered Start Dot
            sx, sy = pts[0]
            draw.ellipse([sx - 8, sy - 8, sx + 8, sy + 8], fill=(88, 204, 2), outline=(255, 255, 255), width=2)
            draw.text((sx - 3, sy - 6), str(si + 1), fill=(255, 255, 255))

        draw.text((ox + 6, oy + 4), f"{idx+1}", fill=(120, 130, 145))

    sheet_path = "/workspace/apps/dec19-live/morli-v52-all-42-strokes-sheet.png"
    sheet.save(sheet_path)
    print(f"Saved contact sheet: {sheet_path}")

if __name__ == "__main__":
    main()
