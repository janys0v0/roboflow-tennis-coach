# Transcribe each take with word timestamps -> takes/transcripts.json
import glob, json, sys
from faster_whisper import WhisperModel
S = sys.argv[1]
m = WhisperModel(".whisper/model-base.en", device="cpu", compute_type="int8")
out = []
for i, f in enumerate(sorted(glob.glob("takes/*.mov"), key=lambda p: p), 1):
    wav = f"{S}/wav/t{i:02d}.wav"
    segs, _ = m.transcribe(wav, word_timestamps=True, vad_filter=False, beam_size=5)
    words = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]
    out.append({"i": i, "file": f, "words": words})
    print(f"\n### t{i:02d} {f}\n" + " ".join(w["w"] for w in words), flush=True)
json.dump(out, open("takes/transcripts.json", "w"), indent=1)
