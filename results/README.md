# `results/`: pipeline outputs (not committed)

| File | From | What it is |
|---|---|---|
| `predictions.jsonl` | step 1 | Raw Workflow output, one line per frame: `swing`, `k` (frame offset from contact, ±15), pose, racket, latency |
| `frames/sNN/fKK.jpg` | step 1 | 31 reel frames per swing at 640 px; `f15` is contact |
| `swings.json` | step 2 | 4 features + fault tags per swing |
| `tips.json` | step 3 | Tip + drill per faulty swing, and the session summary |
| `coach_view.html` | step 4 | Open it in a browser. Append `?demo=1` for the hands-free walkthrough |

Everything here is git-ignored, because it contains a player's footage and keypoints.
