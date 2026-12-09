#!/usr/bin/env python3
"""Home hero media: turns real app captures into the files in img/hero/ and keeps img/hero/manifest.json current.

Every picture in the hero is a real capture. This script only resizes and encodes it, and replaces the
charging battery in the status bar with a full one (a formatting fix, the screen's content never changes).

  python3 .src/hero/media.py still <slot> <capture.png>          one picture for a slot
  python3 .src/hero/media.py clip  <slot> <capture.mov> <in> <out> [speed]
                                                                  one real-speed recording for a slot
  python3 .src/hero/media.py swap  <folder>                       the Wednesday captures: every store-NN-*.mov
                                                                  (or .png) the folder holds, by swap-map.json
Then rebuild the site: python3 .src/build.py <repo> <fontsource dir>.

A slot that gets a recording plays it as is: its action is the app's own, so the still-picture actions
(press, tick, toggle, draw) for that slot are dropped from the manifest.
Needs Pillow with WebP and AVIF, and ffmpeg with libx264 and libvpx-vp9.
"""
import json, os, re, subprocess, sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(REPO, "img", "hero")
MANIFEST = os.path.join(OUT, "manifest.json")
CAP_W, CAP_H = 1170, 2532          # every capture is an iPhone at 3x, 390 x 844 points
WIDTHS = (585, 1170)               # 1x and 2x for a screen shown about 290 px wide and pushed in up to 2x
SLOT_SECONDS = 1.3333              # every app moment is two beats at 90 BPM


def load():
    return json.load(open(MANIFEST, encoding="utf-8"))


def save(m):
    with open(MANIFEST, "w", encoding="utf-8") as f:
        json.dump(m, f, indent=1)
        f.write("\n")


def slot(m, sid):
    for s in m["slots"]:
        if s["id"] == sid:
            return s
    sys.exit(f"no slot {sid} in manifest")


def full_battery(im):
    """Replace the green charging battery (if any) with a full, not charging one in the same place."""
    px = im.load()
    box = (950, 40, 1120, 120)
    green = [(x, y) for x in range(box[0], box[2]) for y in range(box[1], box[3])
             if px[x, y][1] > 150 and px[x, y][0] < 120 and px[x, y][2] < 140]
    if len(green) < 200:
        return im
    x0, x1 = min(p[0] for p in green), max(p[0] for p in green)
    y0, y1 = min(p[1] for p in green), max(p[1] for p in green)
    bg = px[x0 - 12, y0 - 6]
    s = 4
    w, h = (x1 - x0 + 9) * s, (y1 - y0 + 9) * s
    layer = Image.new("RGBA", (w, h), bg + (255,))
    d = ImageDraw.Draw(layer)
    body_r = x1 - 9                                        # the nub is the last 9 px
    d.rounded_rectangle((4 * s, 4 * s, (body_r - x0 + 4) * s, (y1 - y0 + 4) * s), radius=12 * s,
                        fill=(255, 255, 255, 255))
    nub = tuple(int(bg[i] * 0.6 + 255 * 0.4) for i in range(3)) + (255,)
    cy = (y1 - y0) / 2 + 4
    d.rounded_rectangle(((body_r - x0 + 6) * s, int((cy - 7) * s), (x1 - x0 + 4) * s, int((cy + 7) * s)),
                        radius=3 * s, fill=nub)
    layer = layer.resize((w // s, h // s), Image.LANCZOS)
    im.paste(layer.convert("RGB"), (x0 - 4, y0 - 4))
    return im


def before_patch(base, im, act):
    """For a still whose action is a tick: the row as it looked before the tap. It is the next row's own
    pixels (same values, not yet ticked); only the set number is carried over from the ticked row, its
    anti-aliased glyph re-set on the untinted background. Saved as <base>-before at 1x and 2x."""
    import numpy as np
    fx0, fy0, fx1, fy1 = act["from"]
    tx, ty = act["to"]
    a = np.array(im).astype(float)
    patch = a[fy0:fy1, fx0:fx1].copy()
    g = act.get("glyph")
    if g:
        gx0, gy0, gx1, gy1 = g                         # the set number in the ticked row
        dy = fy0 - ty
        src = a[gy0:gy1, gx0:gx1]
        bg_src = a[gy0 - 4, gx0 - 4]
        bg_dst = a[gy0 + dy - 4, gx0 - 4]
        fg = src.reshape(-1, 3)[src.sum(2).argmax()]
        lum = lambda c: c[..., 0] * 0.299 + c[..., 1] * 0.587 + c[..., 2] * 0.114
        alpha = np.clip((lum(src) - lum(bg_src)) / max(1, lum(fg) - lum(bg_src)), 0, 1)[..., None]
        px0, py0 = gx0 - fx0, gy0 + dy - fy0
        old = (slice(py0 - 6, py0 + (gy1 - gy0) + 6), slice(px0 - 6, px0 + (gx1 - gx0) + 6))
        patch[old] = bg_dst                            # clear the next row's own number
        patch[py0:py0 + gy1 - gy0, px0:px0 + gx1 - gx0] = alpha * fg + (1 - alpha) * bg_dst
    out = Image.fromarray(patch.clip(0, 255).astype("uint8"))
    for w in WIDTHS:
        f = w / CAP_W
        r = out.resize((max(1, round(out.width * f)), max(1, round(out.height * f))), Image.LANCZOS)
        r.save(os.path.join(OUT, f"{base}-before-{w}.webp"), quality=90, method=6)


def encode_still(base, im):
    files = []
    for w in WIDTHS:
        r = im.resize((w, round(CAP_H * w / CAP_W)), Image.LANCZOS)
        for ext, kw in (("avif", {"quality": 62, "speed": 4}), ("webp", {"quality": 80, "method": 6})):
            p = os.path.join(OUT, f"{base}-{w}.{ext}")
            r.save(p, **kw)
            files.append(os.path.basename(p))
    return files


def do_still(sid, src, keep_acts=True):
    m = load()
    s = slot(m, sid)
    im = Image.open(src).convert("RGB")
    if im.size != (CAP_W, CAP_H):
        sys.exit(f"{src} is {im.size}, expected {CAP_W} x {CAP_H}")
    im = full_battery(im)
    encode_still(s["bases"][0], im)
    for act in s.get("acts", []) if keep_acts else []:
        if act["type"] == "tick" and act.get("glyph"):
            before_patch(s["bases"][0], im, act)
            act["img"] = s["bases"][0] + "-before"
    s["kind"] = "still"
    if not keep_acts:
        s["acts"] = []
    save(m)
    print(sid, "still from", src)


def do_still_pair(sid, src_a, src_b):
    """A slot whose action is a dissolve between two pictures of the same screen (body map filling in)."""
    m = load()
    s = slot(m, sid)
    for base, src in zip(s["bases"], (src_a, src_b)):
        im = full_battery(Image.open(src).convert("RGB"))
        encode_still(base, im)
    s["kind"] = "still"
    save(m)
    print(sid, "pair from", src_a, src_b)


def do_clip(sid, src, t_in, t_out, speed=1.0):
    m = load()
    s = slot(m, sid)
    base = s["bases"][0]
    t_in, t_out, speed = float(t_in), float(t_out), float(speed)
    if abs((t_out - t_in) / speed - SLOT_SECONDS) > 0.05:
        print(f"note: {t_out - t_in:.2f} s at {speed}x lasts {(t_out - t_in) / speed:.2f} s; the slot is "
              f"{SLOT_SECONDS:.2f} s, so the clip holds its last frame or ends early")
    vf = f"setpts=(PTS-STARTPTS)/{speed},fps=30,scale=780:-2"
    common = ["ffmpeg", "-v", "error", "-y", "-ss", str(t_in), "-t", str(t_out - t_in), "-i", src, "-an",
              "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:v", "+bitexact",
              "-metadata", "encoder=", "-metadata:s:v:0", "encoder="]   # no encoder tags
    mp4 = os.path.join(OUT, f"{base}.mp4")
    webm = os.path.join(OUT, f"{base}.webm")
    subprocess.run(common + ["-vf", vf, "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt",
                             "yuv420p", "-bsf:v", "filter_units=remove_types=6", "-movflags", "+faststart", mp4], check=True)
    subprocess.run(common + ["-vf", vf, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "38", "-row-mt", "1",
                             "-pix_fmt", "yuv420p", webm], check=True)
    for f in (mp4, webm):                   # remux once more so no encoder name is left in the file
        tmp = f + ".tmp" + os.path.splitext(f)[1]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-c", "copy", "-map_metadata", "-1",
                        "-fflags", "+bitexact", "-metadata:s:v:0", "encoder=", "-metadata", "encoder="]
                       + (["-movflags", "+faststart"] if f.endswith(".mp4") else []) + [tmp], check=True)
        os.replace(tmp, f)
    poster = os.path.join(OUT, f"{base}-poster.png")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t_in), "-i", src, "-frames:v", "1", poster],
                   check=True)
    im = Image.open(poster).convert("RGB").resize((CAP_W, CAP_H), Image.LANCZOS)
    os.remove(poster)
    im = full_battery(im)
    encode_still(base + "-poster", im)
    s["kind"] = "clip"
    s["acts"] = []
    save(m)
    print(sid, "clip from", src, t_in, t_out, speed)


def do_swap(folder):
    smap = json.load(open(os.path.join(HERE, "swap-map.json"), encoding="utf-8"))
    names = os.listdir(folder)
    for sid, rule in smap["slots"].items():
        pat = re.compile(rule["match"])
        hits = sorted(n for n in names if pat.search(n))
        movs = [n for n in hits if n.lower().endswith((".mov", ".mp4"))]
        pngs = [n for n in hits if n.lower().endswith(".png")]
        if movs:
            do_clip(sid, os.path.join(folder, movs[0]), rule["in"], rule["out"], rule.get("speed", 1.0))
        elif pngs:
            do_still(sid, os.path.join(folder, pngs[0]), keep_acts=False)
        else:
            print(sid, "no capture in", folder, "- keeps its current file")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "still":
        do_still(sys.argv[2], sys.argv[3])
    elif cmd == "pair":
        do_still_pair(sys.argv[2], sys.argv[3], sys.argv[4])
    elif cmd == "clip":
        do_clip(*sys.argv[2:])
    elif cmd == "swap":
        do_swap(sys.argv[2])
    else:
        sys.exit(__doc__)
