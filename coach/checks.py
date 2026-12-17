"""Step 2: four technique features per swing, then rule-based fault tags.

Input:  results/predictions.jsonl (step 1) + data/session.json (Watch gyro)
Output: results/swings.json, one record per swing

Features (2D image, right-handed forehand, y grows downward):
    contact_front   wrist ahead of the hip centre along the swing direction, in torso lengths
    knee_angle      the more-bent knee at contact, degrees (180 = straight)
    contact_height  wrist height between hips (0) and shoulders (1)
    arm_speed       peak Watch gyro within 0.15 s of contact, deg/s (IMU, not camera)
Values at contact are the median over offsets -1..+1 (33 ms apart) to damp keypoint noise.
Faults = feature outside config/thresholds.json.

    python -m coach.checks
"""

import json
import math
from collections import Counter

import numpy as np

from .config import CONFIG, MIN_CONF, RESULTS
from .session import load_session

FEATURES = ["contact_front", "knee_angle", "contact_height", "arm_speed"]


def keypoints(person):
    """{joint: (x, y)} for keypoints above MIN_CONF."""
    return {k["class"]: (k["x"], k["y"]) for k in person["keypoints"] if k["confidence"] >= MIN_CONF}


def pick_player(people, prev_xy):
    """The hitting player: closest to the previous frame's pick, else the tallest box (nearest the camera)."""
    if not people:
        return None
    if prev_xy is not None:
        return min(people, key=lambda p: math.hypot(p["x"] - prev_xy[0], p["y"] - prev_xy[1]))
    return max(people, key=lambda p: p["height"])


def mid(a, b):
    return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) if a and b else None


def angle(a, b, c):
    """Angle at b, in degrees, between b->a and b->c."""
    if not (a and b and c):
        return np.nan
    v1, v2 = np.subtract(a, b), np.subtract(c, b)
    cos = np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2) + 1e-9)
    return float(np.degrees(np.arccos(np.clip(cos, -1, 1))))


def frame_features(k):
    """Per-frame raw measurements from one player's keypoints."""
    hip = mid(k.get("left_hip"), k.get("right_hip"))
    sh = mid(k.get("left_shoulder"), k.get("right_shoulder"))
    wr = k.get("right_wrist")
    out = {"wrist_x": np.nan, "hip_x": np.nan, "torso": np.nan, "height": np.nan, "knee": np.nan}
    if hip and sh:
        out.update(hip_x=hip[0], torso=math.hypot(sh[0] - hip[0], sh[1] - hip[1]))
        if wr:
            out.update(wrist_x=wr[0], height=(hip[1] - wr[1]) / max(hip[1] - sh[1], 1e-6))
    knees = [angle(k.get(f"{s}_hip"), k.get(f"{s}_knee"), k.get(f"{s}_ankle")) for s in ("left", "right")]
    knees = [x for x in knees if not np.isnan(x)]
    out["knee"] = min(knees) if knees else np.nan
    return out


def swing_features(frames, t_s, gyro):
    """Track the player through one swing's frames and reduce them to the four features."""
    prev, feats = None, {}
    for k in sorted(frames):
        p = pick_player(frames[k]["pose"], prev)
        if p is None:
            continue
        prev = (p["x"], p["y"])
        feats[k] = frame_features(keypoints(p))
    near = [feats[k] for k in (-1, 0, 1) if k in feats]

    def med(f):
        return float(np.nanmedian([x[f] for x in near])) if near else np.nan

    # swing direction: where the wrist travels from 0.2 s before to 0.1 s after contact
    a, b = feats.get(-6, {}).get("wrist_x", np.nan), feats.get(3, {}).get("wrist_x", np.nan)
    direction = np.sign(b - a) if not (np.isnan(a) or np.isnan(b)) else np.nan
    front = direction * (med("wrist_x") - med("hip_x")) / med("torso")

    def r(v, n):
        return None if v is None or np.isnan(v) else round(float(v), n)

    return {"t_s": t_s, "frames_ok": len(feats), "contact_front": r(front, 3),
            "knee_angle": r(med("knee"), 1), "contact_height": r(med("height"), 3), "arm_speed": gyro}


def faults(sw, T):
    """Fault tags for one swing from the thresholds."""
    f = []
    if sw["contact_front"] is not None and sw["contact_front"] < T["contact_front_min"]:
        f.append("late_contact")
    if sw["knee_angle"] is not None and sw["knee_angle"] > T["knee_angle_max"]:
        f.append("straight_legs")
    h = sw["contact_height"]
    if h is not None and not (T["height_min"] <= h <= T["height_max"]):
        f.append("contact_height")
    if sw["arm_speed"] is not None and sw["arm_speed"] < T["arm_speed_min"]:
        f.append("arm_only")
    return f


def main():
    ses = load_session()
    T = json.loads((CONFIG / "thresholds.json").read_text())
    by = {}
    for line in (RESULTS / "predictions.jsonl").read_text().splitlines():
        r = json.loads(line)
        if "error" not in r:
            by.setdefault(r["swing"], {})[r["k"]] = r

    swings = []
    for s, tc in enumerate(ses.contact_unix):
        sw = {"swing": s, **swing_features(by.get(s, {}), round(tc - ses.contact_unix[0], 2), ses.peak_gyro_dps[s])}
        sw["faults"] = faults(sw, T)
        swings.append(sw)
    (RESULTS / "swings.json").write_text(json.dumps(swings, indent=1))

    for key in FEATURES:
        v = np.array([s[key] for s in swings if s[key] is not None], float)
        print(f"{key:15s} n={len(v):2d}  p10={np.percentile(v, 10):7.2f}  "
              f"median={np.median(v):7.2f}  p90={np.percentile(v, 90):7.2f}")
    c = Counter(f for s in swings for f in s["faults"])
    print("faults:", dict(c), "| clean swings:", sum(not s["faults"] for s in swings))


if __name__ == "__main__":
    main()
