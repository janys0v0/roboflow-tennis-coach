"""Optional: slow-motion fault reel from the source footage (1080p, 60 fps), used as the video's cold open.

Needs the raw video (TENNIS_CLIP) and results/predictions.jsonl.

    python -m coach.film                          # cold open: three late-contact swings
    python -m coach.film --swings 1 49 0 3 --slow 0.5

Each swing: +-0.5 s around the Watch contact, cropped on the player, played in slow motion,
with a short freeze at contact and a red ring on the hitting wrist. No text (cold open).
Output: results/video/cold_open_late_contact.mp4 (1920x1080, H.264).
"""

import argparse
import json

import cv2
import numpy as np

from .checks import pick_player
from .config import MIN_CONF, RESULTS
from .session import load_session


OUT_W, OUT_H, OUT_FPS = 1920, 1080, 30
CROP_W, CROP_H = 768, 432  # 2.5x zoom on a 1920x1080 source


def contact_pose(rows, s):
    """Full-res keypoints of the player at contact (k=0, else nearest core frame)."""
    for k in (0, 1, -1, 3, -6):
        r = rows.get((s, k))
        if r and r["pose"]:
            p = pick_player(r["pose"], None)
            return {j["class"]: (j["x"], j["y"]) for j in p["keypoints"] if j["confidence"] >= MIN_CONF}, (p["x"], p["y"])
    return {}, None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--swings", type=int, nargs="+", default=[1, 49, 0])
    ap.add_argument("--slow", type=float, default=0.5, help="playback speed (0.5 = half speed)")
    ap.add_argument("--freeze", type=float, default=0.6, help="seconds held at contact")
    ap.add_argument("--name", default="cold_open_late_contact")
    a = ap.parse_args()

    ses = load_session()
    clip, clip_unix = ses.clip_path(), ses.clip_start_unix
    rows = {}
    for line in (RESULTS / "predictions.jsonl").read_text().splitlines():
        r = json.loads(line)
        if "error" not in r:
            rows[(r["swing"], r["k"])] = r
    cap = cv2.VideoCapture(str(clip))
    fps = cap.get(cv2.CAP_PROP_FPS)
    (RESULTS / "video").mkdir(exist_ok=True)
    path = RESULTS / "video" / f"{a.name}.mp4"
    vw = cv2.VideoWriter(str(path), cv2.VideoWriter_fourcc(*"avc1"), OUT_FPS, (OUT_W, OUT_H))
    step = fps * a.slow / OUT_FPS  # source frames per output frame

    for s in a.swings:
        tc = ses.contact_unix[s]
        kps, centre = contact_pose(rows, s)
        cx, cy = centre if centre else (OUT_W / 2, OUT_H / 2)
        x0 = int(np.clip(cx - CROP_W / 2, 0, 1920 - CROP_W))
        y0 = int(np.clip(cy - CROP_H / 2, 0, 1080 - CROP_H))
        f_contact = (tc - clip_unix) * fps
        f0, f1 = int(f_contact - 0.5 * fps), int(f_contact + 0.5 * fps)
        cap.set(cv2.CAP_PROP_POS_FRAMES, f0)
        src = []
        for _ in range(f1 - f0 + 1):
            ok, img = cap.read()
            if not ok:
                break
            src.append(img)
        sc = OUT_W / CROP_W

        def crop(img):
            return cv2.resize(img[y0:y0 + CROP_H, x0:x0 + CROP_W], (OUT_W, OUT_H), interpolation=cv2.INTER_CUBIC)

        t, contact_i = 0.0, int(round(f_contact - f0))
        frozen = False
        while t < len(src):
            i = int(t)
            vw.write(crop(src[i]))
            if not frozen and i >= contact_i:
                frozen = True
                still = crop(src[contact_i])
                if "right_wrist" in kps:
                    wx, wy = kps["right_wrist"]
                    c = (int((wx - x0) * sc), int((wy - y0) * sc))
                    for n in range(int(a.freeze * OUT_FPS)):
                        fr = still.copy()
                        r = 34 + int(10 * min(1, n / 6))  # ring grows in, then holds
                        cv2.circle(fr, c, r, (60, 60, 235), 6, cv2.LINE_AA)
                        vw.write(fr)
            t += step
    vw.release()
    print(f"wrote {path} ({len(a.swings)} swings, {a.slow}x speed)")


if __name__ == "__main__":
    main()
