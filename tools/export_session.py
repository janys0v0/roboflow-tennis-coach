"""Build data/session.json from the private ES224 recording (author's machine only).

The pipeline only needs, per forehand, the Apple Watch contact time and the peak wrist
gyro around it. This script reduces the 10/28 session to exactly that, so the repo runs
without the raw sensor data.

    ~/Developer/ES224_project/.venv/bin/python tools/export_session.py
"""

import json
import sys
from pathlib import Path

import numpy as np

ES224 = Path.home() / "Developer" / "ES224_project"
sys.path.insert(0, str(ES224))
from experiments.E07_pose_methods.data import load  # noqa: E402
from experiments.E09_roboflow_pose.common import clip_info  # noqa: E402

PLAYER = "janys"
WINDOW_S = 0.15  # gyro peak searched within +-0.15 s of each contact

d = load(PLAYER)
clip, clip_unix, _ = clip_info(PLAYER)
peaks = []
for tc in d["swing_t"]:
    w = (d["hf_t"] > tc - WINDOW_S) & (d["hf_t"] < tc + WINDOW_S)
    peaks.append(round(float(np.degrees(d["hf_w"][w].max())), 1) if w.any() else None)

out = {
    "_about": "Apple Watch forehand contacts (unix s) and peak wrist gyro (deg/s, +-0.15 s) for one practice session, 10/28/2025. Phone video starts at clip_start_unix.",
    "player": PLAYER,
    "clip_file": Path(clip).name,
    "clip_start_unix": float(clip_unix),
    "contact_unix": [float(t) for t in d["swing_t"]],
    "peak_gyro_dps": peaks,
}
p = Path(__file__).resolve().parent.parent / "data" / "session.json"
p.write_text(json.dumps(out, indent=1))
print(f"wrote {p}: {len(peaks)} swings")
