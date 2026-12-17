# Roboflow Workflow: `tennis-swing-motion-baseline`

One frame in, the player's pose and the racket out. It is hosted on Roboflow serverless and called by [`coach/pose.py`](../coach/pose.py).

`workflow.json` is the full definition, exported from the Roboflow API: steps, outputs, UI layout and the custom block code. To recreate it, open Workflows in Roboflow → Create → Import JSON.

## Steps

| Step | Block | What it does |
|---|---|---|
| `body_pose` | Keypoint detection · `yolo26n-pose-640` | 17 COCO keypoints per person |
| `player_tracker` | ByteTrack | Keeps a stable ID on each player across frames |
| `racket_detection` | Object detection · `rfdetr-nano`, class filter `tennis racket` | Racket box |
| `racket_tracker` | ByteTrack | Racket ID across frames |
| `pose_history` | Buffer (20) | The last 20 frames of tracked poses |
| `joint_trails` | **Custom Python**: [`blocks/joint_trails.py`](blocks/joint_trails.py) | Draws shoulder, elbow and wrist trails; outputs joint samples above 0.5 confidence |
| `arm_motion_features` | **Custom Python**: [`blocks/forehand_arm_features.py`](blocks/forehand_arm_features.py) | 2D elbow angle and wrist-vs-shoulder offset per tracked player |
| `draw_skeleton`, `draw_joints`, `draw_racket`, `label_racket` | Visualization | The annotated `output_image`, for demos |

## Outputs

| Output | Used by |
|---|---|
| `body_pose` | `coach/checks.py` (all four technique checks) and the coach-view skeleton |
| `racket_predictions` | Saved; not used for faults yet (the detector fires on 31% of frames) |
| `tracked_body_pose`, `tracked_rackets` | Live or video use, where tracking across calls matters |
| `arm_motion_features`, `right_forehand_arm_features` | Live arm metrics; offline, `checks.py` computes its own from the keypoints |
| `output_image` | Annotated frame for the demo |

## Calling it

```bash
curl -X POST https://serverless.roboflow.com/janyss-workspace/workflows/tennis-swing-motion-baseline-1794547375163 \
  -H "Authorization: Bearer $ROBOFLOW_API_KEY" -H "Content-Type: application/json" \
  -d '{"inputs": {"image": {"type": "base64", "value": "<jpeg base64>"}}}'
```

The response is `outputs[0]`, with one key per output above. `pose.py` keeps only `body_pose` and `racket_predictions`, plus the request latency.

The same JSON runs unchanged on a local Roboflow Inference server (`inference server start`), the path to courtside edge use.
