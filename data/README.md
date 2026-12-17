# `data/`: the session input (not committed)

Put one file here, `session.json`, with the Apple Watch side of one practice:

```json
{
  "clip_file": "IMG_0032.MOV",
  "clip_start_unix": 1793199581.04,
  "contact_unix": [1793199747.86, 1793199756.28],
  "peak_gyro_dps": [1153.3, 1695.0]
}
```

| Field | Meaning |
|---|---|
| `contact_unix` | Impact time of each forehand, detected by the Watch (unix s) |
| `peak_gyro_dps` | Peak wrist rotation speed within ±0.15 s of each impact (deg/s) |
| `clip_start_unix`, `clip_file` | When the phone video starts on the same clock, and its name |

The author's session file was produced from a private research recording by [`tools/export_session.py`](../tools/export_session.py). Session files are git-ignored, because they hold a player's sensor data.
