"""Step 1: send the frames around each Watch contact to the hosted Roboflow Workflow.

The Watch says exactly when each ball was hit, so only 31 frames per swing (-0.5..+0.5 s)
go to the Workflow instead of the whole video: 51 swings -> 1,581 frames, not ~20,000.

Writes
    results/predictions.jsonl   one line per frame: swing, offset k, clip frame, pose, racket, latency
    results/frames/sNN/fKK.jpg  small copies of every frame for the coach-view reel

Needs the raw video (TENNIS_CLIP) and ROBOFLOW_API_KEY. Resumable: frames already saved
without an error are skipped.

    python -m coach.pose --core      # only the 5 frames per swing that checks.py uses
    python -m coach.pose             # all 31 frames per swing
    python -m coach.pose --dry-run   # write reel frames only, no API calls
"""

import argparse
import base64
import json
import os
import subprocess
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import cv2

from .config import CENTER, CORE_OFFSETS, FRAME_W, HALF_WINDOW_S, RESULTS, STEP_S, WORKFLOW_URL
from .session import load_session


def api_key() -> str:
    """ROBOFLOW_API_KEY from the environment (macOS Keychain item 'roboflow_api_key' as a fallback).
    The key is never printed or written to disk."""
    key = os.environ.get("ROBOFLOW_API_KEY", "").strip()
    if not key:
        r = subprocess.run(["security", "find-generic-password", "-s", "roboflow_api_key", "-w"],
                           capture_output=True, text=True)
        key = r.stdout.strip()
    if not key:
        raise SystemExit("Set ROBOFLOW_API_KEY first.")
    return key


def infer(jpg_b64: str, key: str, tries: int = 4) -> dict:
    """One frame -> Workflow -> {pose, racket, latency_s}, retrying with back-off on errors."""
    body = json.dumps({"inputs": {"image": {"type": "base64", "value": jpg_b64}}}).encode()
    headers = {"Content-Type": "application/json", "Authorization": f"Bearer {key}"}
    err = ""
    for k in range(tries):
        try:
            t = time.time()
            req = urllib.request.Request(WORKFLOW_URL, data=body, headers=headers)
            out = json.load(urllib.request.urlopen(req, timeout=120))["outputs"][0]
            return {
                "pose": out["body_pose"]["predictions"],
                "racket": out["racket_predictions"]["predictions"],
                "latency_s": round(time.time() - t, 3),
            }
        except Exception as e:  # network or server error
            err = str(e)
            time.sleep(2 * (k + 1))
    return {"error": err}


def frame_plan(contacts, clip_start, fps):
    """[(swing, offset k, video frame)] for every frame in every contact window."""
    n = int(round(HALF_WINDOW_S / STEP_S))
    return [(s, k, int(round((tc + k * STEP_S - clip_start) * fps)))
            for s, tc in enumerate(contacts) for k in range(-n, n + 1)]


def done_frames(path):
    """(swing, k) pairs already in predictions.jsonl without an error."""
    if not path.exists():
        return set()
    rows = (json.loads(x) for x in path.read_text().splitlines())
    return {(r["swing"], r["k"]) for r in rows if "error" not in r}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--workers", type=int, default=8)
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--core", action="store_true", help=f"only offsets {CORE_OFFSETS}")
    a = p.parse_args()

    ses = load_session()
    key = None if a.dry_run else api_key()
    cap = cv2.VideoCapture(str(ses.clip_path()))
    fps = cap.get(cv2.CAP_PROP_FPS)
    plan = frame_plan(ses.contact_unix, ses.clip_start_unix, fps)
    out = RESULTS / "predictions.jsonl"
    done = done_frames(out)

    jobs, pos, ok, img = [], None, False, None
    for s, k, f in sorted(plan, key=lambda x: x[2]):
        if pos is None or f < pos or f - pos > 120:  # seek once per swing window, then read forward
            cap.set(cv2.CAP_PROP_POS_FRAMES, f)
            pos = f - 1
        while pos < f:
            ok, img = cap.read()
            pos += 1
            if not ok:
                break
        if not ok:
            continue
        h, w = img.shape[:2]
        reel = RESULTS / "frames" / f"s{s:02d}"
        reel.mkdir(parents=True, exist_ok=True)
        small = cv2.resize(img, (FRAME_W, int(h * FRAME_W / w)))
        cv2.imwrite(str(reel / f"f{k + CENTER:02d}.jpg"), small, [cv2.IMWRITE_JPEG_QUALITY, 70])
        if (s, k) not in done and (not a.core or k in CORE_OFFSETS):
            jpg = base64.b64encode(cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 90])[1]).decode()
            jobs.append((s, k, f, w, h, jpg))
    print(f"{len(plan)} frames planned ({len(ses.contact_unix)} swings); {len(jobs)} to send; {fps:.2f} fps")
    if a.dry_run:
        return

    t0 = time.time()
    with ThreadPoolExecutor(a.workers) as ex, open(out, "a") as fh:
        for (s, k, f, w, h, _), r in zip(jobs, ex.map(lambda j: infer(j[5], key), jobs)):
            fh.write(json.dumps({"swing": s, "k": k, "clip_frame": f, "img_w": w, "img_h": h, **r}) + "\n")
            fh.flush()
    rows = [json.loads(x) for x in out.read_text().splitlines()]
    print(f"done in {time.time() - t0:.0f} s; {len(rows)} rows, {sum('error' in r for r in rows)} errors")


if __name__ == "__main__":
    main()
