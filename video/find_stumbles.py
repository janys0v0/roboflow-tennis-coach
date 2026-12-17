# List stumbles inside the kept parts of the edit, with their time in the final video.
import json, re
E = json.load(open("src/edit.json"))
V = {t["i"]: t["words"] for t in json.load(open("takes/transcripts_verbatim.json"))}
ORDER = ["S1", "S2", "S3", "S4", "S5", "S6", "S6b", "S7"]
FILL = {"um", "umm", "uh", "uhm", "hmm", "er", "ah", "mm"}
n = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
scene_start, t = {}, 0.0
for s in ORDER:
    scene_start[s] = t
    t += E["scenes"][s]
pos = {s: 0.0 for s in ORDER}
hits = []
for seg in E["segments"]:
    sc, tk, a, b = seg["scene"], seg["take"], seg["from"], seg["to"]
    ws = [w for w in V[tk] if w["s"] >= a - 0.05 and w["e"] <= b + 0.05]
    base = scene_start[sc] + pos[sc]
    for i, w in enumerate(ws):
        g = base + (w["s"] - a)
        ctx = " ".join(x["w"] for x in ws[max(0, i - 4): i + 5])
        why = []
        if n(w["w"]) in FILL: why.append("filler")
        for k in (1, 2, 3):
            if i >= 2 * k - 1 and [n(x["w"]) for x in ws[i - 2 * k + 1: i - k + 1]] == [n(x["w"]) for x in ws[i - k + 1: i + 1]] and n(w["w"]):
                why.append(f"repeat{k}")
        if w["w"].endswith("-"): why.append("cut-off")
        if w["p"] < 0.3: why.append(f"p={w['p']}")
        if why:
            hits.append((g, sc, tk, w["s"], ",".join(why), ctx))
    pos[sc] += b - a
for g, sc, tk, ts, why, ctx in hits:
    print(f"{int(g // 60)}:{g % 60:05.2f} {sc:4} t{tk:02d}@{ts:6.2f} {why:16} | {ctx}")
