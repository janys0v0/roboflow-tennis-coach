# Tennis swing coach: a Roboflow Workflow + Apple Watch MVP

An assistant coach for every court. One phone on a tripod films practice, and an Apple Watch marks the instant of each ball strike. A Roboflow Workflow finds the player's pose and racket in only the frames around each strike. Local code then turns those frames into four technique checks per swing, a fault tag, and a drill from a curated bank. A coach reviews all of it in one HTML page.

It was built and tested on one real practice: 51 forehands by the author, recorded on 10/28/2025. The video, sensor data and pipeline outputs from that session are kept out of this repo for privacy. The code, the Workflow definition and the results below are all here; the explainer video shows the outputs.

## How it fits together

```mermaid
flowchart LR
  W[Apple Watch<br/>contact times + gyro] --> S[data/session.json]
  V[Phone video<br/>1080p 60 fps] --> P
  S --> P[1 · coach.pose<br/>31 frames per swing]
  P -->|HTTPS, base64 frame| R[[Roboflow Workflow<br/>YOLO26 pose · RF-DETR racket<br/>ByteTrack · custom blocks]]
  R --> J[results/predictions.jsonl]
  J --> C[2 · coach.checks<br/>features + faults]
  S --> C
  C --> T[3 · coach.tips<br/>cue + drill from bank]
  T --> H[4 · coach.view<br/>coach_view.html]
```

| Folder | What's in it |
|---|---|
| [`roboflow/`](roboflow/) | The Workflow, exported from Roboflow (`workflow.json`), plus readable copies of its two custom Python blocks |
| [`coach/`](coach/) | The local pipeline: one module per step |
| [`config/`](config/) | Fault thresholds and the curated drill bank: the coach-editable part |
| [`data/`](data/) | Where your session input goes (format in its README; not committed) |
| [`results/`](results/) | Where the pipeline writes its outputs (not committed) |
| [`templates/`](templates/) | The coach-view page; `view.py` injects the data into it |
| [`video/`](video/) | Source for the 5-min explainer video (Remotion + Whisper edit tools) |
| [`tools/`](tools/) | How `data/session.json` was cut down from the private raw recording |

## Run it on your own session

You need: a phone video, the Watch's contact times in `data/session.json` (format in [`data/README.md`](data/README.md)), and a Roboflow API key.

```bash
python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
export ROBOFLOW_API_KEY=...   TENNIS_CLIP=/path/to/video.mov
python -m coach.pose --core           # 1 · Workflow on 5 frames per swing (drop --core for all 31)
python -m coach.checks                # 2 · features + faults
python -m coach.tips                  # 3 · tips + drills
python -m coach.view                  # 4 · results/coach_view.html (add ?demo=1 for the walkthrough)
```

## Results on the sample session

| | Count (of 51 swings) |
|---|---|
| Legs too straight at contact (knee > 160°) | 33 |
| Late contact (wrist behind the hips) | 13 |
| Low swing speed on the Watch (< 800°/s) | 11 |
| Contact outside the hip-to-shoulder zone | 7 |
| Clean | 12 |

Each count is the number of swings with that fault. One swing can have more than one fault, so the rows add up to more than 51.

## Design choices

- **The Watch decides when to look.** Its impact timestamp selects 31 frames per swing instead of the whole video: 1,581 frames vs about 12,700 for the 7-minute session at 30 fps. That cuts Workflow calls 8×, and swing detection becomes exact instead of inferred.
- **Features first, language second.** The fault logic is plain rules on keypoints, with thresholds in `config/thresholds.json`. Drill text comes only from `config/drills.json`, so nothing is invented. An LLM rewording the tip is roadmap.
- **Only claim what 2D holds up.** Contact point, knee bend and contact height are measured in the image plane from one camera. Arm speed comes from the Watch gyro, not the camera. Elbow angles in 3D need a second camera or the IMU.
- **Speed:** the hosted Workflow's median was 2.7 s per frame in an earlier 600-frame run, and 7.0 s in the 51-swing run (8 requests in parallel). That's fine for review after practice. Real-time feedback on court would need an edge deployment (Roboflow Inference on a Jetson or iPad) and a lighter model.

## Known limits and next steps

- The racket detector (RF-DETR nano, COCO "tennis racket") fires on only 31% of frames: the racket is small and motion-blurred. It is not used for faults yet. **Next:** fine-tune it on labeled court frames in Roboflow.
- 581 of 652 requests succeeded. The rest were transient API errors, retried with back-off; the resume logic skips frames already done.
- The thresholds are literature norms plus this player's own spread, not learned. **Next:** coaches tap a fault per swing (see the labeling mockup in the video). That labels data in Roboflow Annotate to train a fault classifier.
- **2D angles are projections, not true joint angles.** The phone films at a diagonal, so a knee bending toward the net partly points at the camera and looks straighter than it is. The straight-legs count (33) is likely inflated; contact-in-front is affected the same way; contact height and Watch arm speed are not. **Next:** fix the camera side-on in the pilot setup, compare each player with their own baseline, and add a learned 2D→3D lifter for the legs. The author's earlier research measured single-camera arm lifting at about 38° elbow error, so arm angles need the Watch or a second camera.
- **Shown in the video but not built yet:**
  - **LLM-written summaries:** tips are templates (`coach/tips.py`, `"mode": "template"`).
  - **Cross-session memory** ("remembers last session's drill and checks whether it worked"): the code handles one session at a time. The design: store each session's `swings.json` per player, and compare the fault rate on the drilled fault week over week.
- The coach labeling screen in the video is a mockup, not code.
- Data is one right-handed player, one session, one phone camera.
