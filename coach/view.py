"""Step 4: the coach view, one self-contained HTML page.

Injects swings, tips, thresholds and per-frame player keypoints into templates/coach_view.html.
Open results/coach_view.html in a browser; the reel loads its frames from results/frames/.
Add ?demo=1 to the URL for the hands-free walkthrough used in the video.

Input:  results/swings.json, results/tips.json, results/predictions.jsonl
Output: results/coach_view.html

    python -m coach.view
"""

import json

from .checks import pick_player
from .config import CENTER, CONFIG, MIN_CONF, REEL_W, RESULTS, TEMPLATES


def reel_pose(rows):
    """{swing: {frame 0..30: {joint: [x, y]}}} for the tracked player, in REEL_W-wide pixels."""
    by = {}
    for r in rows:
        if "error" not in r:
            by.setdefault(r["swing"], {})[r["k"]] = r
    pose = {}
    for s, frames in by.items():
        prev, out = None, {}
        for k in sorted(frames):
            r = frames[k]
            p = pick_player(r["pose"], prev)
            if p is None:
                continue
            prev = (p["x"], p["y"])
            sc = REEL_W / r["img_w"]
            out[k + CENTER] = {j["class"]: [round(j["x"] * sc, 1), round(j["y"] * sc, 1)]
                               for j in p["keypoints"] if j["confidence"] >= MIN_CONF}
        pose[s] = out
    return pose


def main():
    swings = json.loads((RESULTS / "swings.json").read_text())
    tips = json.loads((RESULTS / "tips.json").read_text())
    bank = json.loads((CONFIG / "drills.json").read_text())
    rows = [json.loads(x) for x in (RESULTS / "predictions.jsonl").read_text().splitlines()]
    data = {
        "swings": swings,
        "tips": {t["swing"]: t for t in tips["tips"]},
        "summary": tips["summary"],
        "T": json.loads((CONFIG / "thresholds.json").read_text()),
        "labels": {k: v["label"] for k, v in bank.items() if not k.startswith("_")},
        "pose": reel_pose(rows),
    }
    html = (TEMPLATES / "coach_view.html").read_text().replace("/*DATA*/null", json.dumps(data))
    (RESULTS / "coach_view.html").write_text(html)
    print("wrote", RESULTS / "coach_view.html")


if __name__ == "__main__":
    main()
