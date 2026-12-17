# `video/`: the explainer video

The 5-min video is a [Remotion](https://remotion.dev) composition (React → MP4). The camera takes and the screen recording are not in the repo.

| File | Role |
|---|---|
| `src/scenes/*.tsx` | One animated scene each: hook, problem, solution, Roboflow pipeline, model choice, coach labeling mockup, pilot |
| `src/Final.tsx` | The full cut: narration bubble, cold-open reel, demo recording, subtitles |
| `transcribe.py`, `transcribe_verbatim.py` | Whisper word timestamps for each take; the verbatim pass keeps "um"s and repeats |
| `build_edit.py` | Transcripts → `src/edit.json`. It picks the kept words per scene, cuts stumbles, and snaps every cut to real silence in the audio. It also outputs scene cue times and subtitle lines |
| `find_stumbles.py` | Lists fillers, repeats and low-confidence words that are left in the edit |

```bash
pnpm install && npx remotion studio        # preview
npx remotion render Final out/final.mp4    # needs takes in public/
```
