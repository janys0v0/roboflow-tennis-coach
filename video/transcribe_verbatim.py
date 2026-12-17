# Verbatim pass: a disfluent prompt makes Whisper keep "um", "uh" and repeats.
import json, sys
from faster_whisper import WhisperModel
S = sys.argv[1]
m = WhisperModel(".whisper/model-base.en", device="cpu", compute_type="int8")
PROMPT = "Umm, so, uh, I- I mean, like, the the, hmm... Okay, uh, here's what I'm, I'm thinking."
out = []
for i in range(1, 13):
    segs, _ = m.transcribe(f"{S}/wav/t{i:02d}.wav", word_timestamps=True, beam_size=5,
                           initial_prompt=PROMPT, condition_on_previous_text=False)
    words = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2), "p": round(w.probability, 2)}
             for s in segs for w in s.words]
    out.append({"i": i, "words": words})
    print(i, len(words), flush=True)
json.dump(out, open("takes/transcripts_verbatim.json", "w"), indent=1)
