# `coach/`: the local pipeline

Run each step as a module from the repo root: `python -m coach.<step>`. Every step reads files and writes files, so any step can be re-run alone.

| Step | Module | Reads | Writes |
|---|---|---|---|
| 1 | `pose.py` | video, `data/session.json` | `results/predictions.jsonl`, `results/frames/` |
| 2 | `checks.py` | `predictions.jsonl`, `session.json`, `config/thresholds.json` | `results/swings.json` |
| 3 | `tips.py` | `swings.json`, `config/drills.json` | `results/tips.json` |
| 4 | `view.py` | all of the above, `templates/coach_view.html` | `results/coach_view.html` |
| extra | `film.py` | video, `predictions.jsonl` | `results/video/*.mp4` (slow-motion fault reel) |

## Functions

**`config.py`** holds paths and constants: the Workflow URL, the frame window (±0.5 s at 30 fps), and `MIN_CONF = 0.3`.

**`session.py`**
- `load_session()` reads the Watch contacts and peak gyro.
- `Session.clip_path()` returns the video path from `TENNIS_CLIP`.

**`pose.py`**
- `api_key()` reads the key from the env var, with Keychain as a fallback; the key is never printed.
- `frame_plan()` gives the (swing, offset, video frame) for every frame to send.
- `infer()` makes one Workflow call, with retry and back-off.
- `done_frames()` returns the frames already saved, so a run can resume.

**`checks.py`**
- `pick_player()` tracks the hitter: the nearest box to the previous frame, else the tallest.
- `frame_features()` returns wrist, hip and torso positions, height and knee angle for one frame.
- `swing_features()` reduces one swing to its 4 features, using the median of the frames at −1, 0 and +1 around contact.
- `faults()` compares the features with the thresholds.

**`tips.py`**
- `tip_for()` returns a sentence with the swing's own number, the coaching cue and one drill from the bank.
- `session_note()` returns the fault counts and what to practise next.

**`view.py`**
- `reel_pose()` returns the tracked keypoints for every reel frame.
- `main()` injects the data into the page template.

**`film.py`** crops on the player, slows to 0.5×, freezes at contact and rings the wrist. It is used for the video's cold open.
