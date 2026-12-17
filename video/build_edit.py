"""Build the edit decision list from the Whisper transcripts.

takes/transcripts.json (word timestamps per take) -> src/edit.json:
  segments: [{scene, take, from, to}]   (seconds in the take; pauses trimmed)
  scenes:   {scene: duration_s}
  cues:     {scene: {cue: seconds from scene start}}

Retakes: where a take ends in a stumble, the next take restarts from an
overlapping sentence. Each scene below lists which words of which take to keep.
"""
import json
import re

T = json.load(open("takes/transcripts.json"))
WORDS = {t["i"]: t["words"] for t in T}

# Removed audio (take: [(from_s, to_s)]), placed by hand on the loudness trace.
CUTS = {
    5: [(0.0, 2.08),      # "The player from the," (restart)
        (6.16, 6.95),     # "20th," -> "October 28th"
        (24.88, 25.30),   # "30," -> "on 13 of 51"
        (27.06, 27.78)],  # "swings. wings."
    6: [(24.90, 25.42)],  # "tennis-" (false start)
    9: [(17.32, 17.68)],  # "um"
}

MAX_GAP = 1.2    # only pauses longer than this are shortened
MIN_SAVE = 0.8   # ...and only if the cut removes at least this much
PAD_IN = 0.08    # lead-in before the detected speech onset
PAD_OUT = 0.08   # tail after the detected end of speech


import wave
import numpy as np

_DB = {}


def loudness(take):
    """High-passed loudness (dB above the take's noise floor), 10 ms frames."""
    if take not in _DB:
        w = wave.open(f"takes/wav/t{take:02d}.wav")
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
        x = np.diff(x)
        n = len(x) // 160
        db = 20 * np.log10(np.sqrt((x[: n * 160].reshape(n, 160) ** 2).mean(1)) + 1)
        _DB[take] = db - np.percentile(db, 10)
    return _DB[take]


def silent(take):
    return loudness(take) < 7


def speech_end(take, t, limit, hold=15):
    """First moment at/after word end t where >=150 ms of silence starts (<= limit)."""
    sil = silent(take)
    i, lim = max(0, int((t - 0.1) * 100)), min(len(sil) - hold, int(limit * 100))
    while i < lim:
        if sil[i : i + hold].all():
            return min(i / 100 + PAD_OUT, limit)
        i += 1
    return limit


def speech_start(take, t_from, t_word_end, hold=15):
    """Onset of the first speech after >=150 ms of silence, searching t_from..word end."""
    sil = silent(take)
    for j in range(max(hold, int(t_from * 100)), int(t_word_end * 100)):
        if not sil[j] and sil[j - hold : j].all():
            return max(t_from, j / 100 - PAD_IN)
    return None


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def find(take, phrase, after=0):
    """Index of the first word of `phrase` in `take`, searching from `after`."""
    ws = [norm(w["w"]) for w in WORDS[take]]
    ps = [norm(p) for p in phrase.split()]
    ps = [p for p in ps if p]
    for i in range(after, len(ws) - len(ps) + 1):
        if ws[i : i + len(ps)] == ps:
            return i
    raise SystemExit(f"not found in t{take:02d}: {phrase!r}")


def span(take, start=None, end=None):
    """Word index range [a, b] (inclusive). end phrase: keep through its last word."""
    a = find(take, start) if start else 0
    if end:
        b = find(take, end, a) + len(end.split()) - 1
    else:
        b = len(WORDS[take]) - 1
    return take, a, b


def end_before(take, phrase, start=None):
    a = find(take, start) if start else 0
    return take, a, find(take, phrase, a) - 1


# scene -> list of (take, first_word, last_word)
SCENES = {
    "S1": [span(1, None, "system that does")],
    "S2": [end_before(1, "The group that needs more coaching", "This isn't just"), span(2)],
    "S3": [span(3), span(4)],
    "S4": [end_before(5, "Having a language model")],
    "S5": [
        end_before(6, "The features are computed first", "Under the hood"),
        span(7, None, "review after practice"),
        span(8),
    ],
    "S6": [span(9), span(10, None, "with the students")],
    "S6b": [span(10, "Here's what it looks like")],
    "S7": [end_before(11, "And the first question"), span(12)],
}

# Cue words: scene -> {cue: (segment index in scene, phrase)}
CUES = {
    "S1": {
        "reelEnd": (0, "tell her", "end"),
        "fiveCourts": (0, "five courts"),
        "courtsTwoToFive": (0, "two through five"),
        "nobodySees": (0, "Nobody sees them"),
        "iBuilt": (0, "build a system"),
    },
    "S2": {
        "coachesToday": (0, "25 to 30"),
        "coachesNeeded": (0, "75 to 100"),
        "firstTimers": (0, "million people"),
        "faster": (0, "growing much faster"),
        "hs": (1, "high school teams"),
        "college": (1, "college programs"),
        "price": (1, "a year per program"),
        "market": (1, "22 million market"),
    },
    "S3": {
        "assistant": (0, "assistant coach"),
        "watch": (0, "tracks every"),
        "faults": (0, "identifies mistakes"),
        "drill": (0, "recommends drills"),
        "notFeed": (0, "remembers the drill"),
        "swingvision": (1, "swing vision"),
        "why": (1, "we explain why"),
        "hudl": (1, "Huddle record"),
        "watchesForThem": (1, "watches it for them"),
    },
    "S4": {"coachView": (0, "This is the coach view")},
    "S5": {
        "recordingEnd": (0, "Under the hood"),
        "watch": (0, "The watch tells"),
        "window": (0, "30 frames"),
        "checks": (0, "4 checks"),
        "inFront": (0, "contact in front"),
        "knees": (0, "knees bent"),
        "height": (0, "good height"),
        "arm": (0, "watch gyroscope"),
        "llm": (1, "The features are first"),
        "latency": (1, "On the speed"),
        "cloud": (1, "a median of"),
        "edge": (2, "real -time feedback"),
    },
    "S6": {
        "noLabels": (0, "didn't have labeled"),
        "pretrained": (0, "pre -trained"),
        "rules": (0, "simple rules"),
        "threshold": (0, "good or not"),
        "limits": (0, "good or not", "end"),
        "labels": (0, "label some good"),
        "annotate": (0, "annotate"),
        "train": (0, "fault classifier"),
    },
    "S6b": {
        "uiIn": (0, "Here's what it looks"),
        "click0": (0, "taps the fault"),
        "fastForward": (0, "51 swings"),
        "mapping": (0, "link each fault"),
        "footer": (0, "every tap"),
    },
    "S7": {
        "pilot": (0, "four -week pilot"),
        "cameraOnly": (0, "cameras and Apple"),
        "matchCoach": (0, "top faults"),
        "minutes": (0, "how many minutes"),
        "repeatDrop": (0, "repeated faults"),
        "question": (1, "when you're on court"),
        "courts": (1, "what's happening"),
        "thanks": (1, "Thank you"),
    },
}

# Whisper mishearings, fixed for the subtitles only: (heard words) -> (shown words)
FIXES = [
    (["huddles"], ["Hudl's"]), (["huddle"], ["Hudl"]), (["swing", "vision"], ["SwingVision"]),
    (["roboflum"], ["Roboflow"]), (["post's", "coordinates"], ["pose", "coordinates"]),
    (["a", "role"], ["a", "row"]), (["bat", "swing"], ["bad", "swing"]),
    (["have", "a", "second"], ["half", "a", "second"]), (["heading"], ["hitting"]),
    (["apple", "watch"], ["Apple", "Watch"]), (["apple", "watches"], ["Apple", "Watches"]),
    (["watch", "tells"], ["Watch", "tells"]), (["workflow"], ["Workflow"]),
]


def clean_words(words):
    # glue "4 .9", "pre -trained", "30 ,000" onto the previous word
    out = []
    for w in words:
        if out and re.match(r"^[,.\-%]", w["w"]):
            out[-1] = {**out[-1], "w": out[-1]["w"] + w["w"], "e": w["e"]}
        else:
            out.append(dict(w))
    key = lambda t: re.sub(r"[^a-z']", "", t.lower())
    i = 0
    while i < len(out):
        for src, dst in FIXES:
            seg = out[i : i + len(src)]
            if len(seg) == len(src) and [key(x["w"]) for x in seg] == src:
                punct = re.sub(r"^.*?([,.?!]*)$", r"\1", seg[-1]["w"])
                new = [{"w": d, "s": seg[0]["s"], "e": seg[-1]["e"]} for d in dst]
                for k, d in enumerate(new):
                    if k < len(seg):
                        d["s"], d["e"] = seg[k]["s"], seg[k]["e"]
                new[-1]["w"] += punct
                out[i : i + len(src)] = new
                break
        i += 1
    return out


def make_captions(words, max_chars=44):
    """Split into clauses (sentence ends, commas in long runs, pauses), then
    split each long clause into evenly sized lines, so no line is a lone word."""
    words = clean_words(words)
    clauses, cur = [], []
    for w in words:
        if cur:
            gap = w["s"] - cur[-1]["e"]
            prev = cur[-1]["w"]
            n = len(" ".join(x["w"] for x in cur))
            if gap > 0.5 or prev[-1:] in ".?!" or (prev[-1:] == "," and n > 18):
                clauses.append(cur)
                cur = []
        cur.append(w)
    if cur:
        clauses.append(cur)
    out = []
    for cl in clauses:
        total = len(" ".join(x["w"] for x in cl))
        k = max(1, -(-total // max_chars))
        target = total / k
        line, acc = [], 0
        for w in cl:
            if line and acc + len(w["w"]) > target * 1.08 and len(out) >= 0 and k > 1:
                out.append(line)
                line, acc = [], 0
                k -= 1
            line.append(w)
            acc += len(w["w"]) + 1
        out.append(line)
    caps = [{"t": " ".join(x["w"] for x in l), "s": round(l[0]["s"], 2), "e": round(l[-1]["e"] + 0.3, 2)} for l in out]
    for a, b in zip(caps, caps[1:]):
        a["e"] = min(a["e"], b["s"])
    return caps


segments, scene_len, cues, captions, kept = [], {}, {}, {}, {}
for scene, parts in SCENES.items():
    t_scene = 0.0
    word_out = {}  # (part, word index) -> output time from scene start
    cap_words = []
    part_subs = []
    for pi, (take, a, b) in enumerate(parts):
        ws = WORDS[take]
        # split at long pauses, then snap every edge to where speech really starts/stops
        dur = len(loudness(take)) / 100
        runs, cur = [], [a]
        for i in range(a + 1, b + 1):
            if ws[i]["s"] - ws[i - 1]["e"] > MAX_GAP:
                cur.append(i - 1)
                runs.append(cur)
                cur = [i]
        cur.append(b)
        runs.append(cur)
        ivs = []
        for ra, rb in runs:
            prev_e = ws[ra - 1]["e"] if ra > 0 else 0.0
            frm = speech_start(take, prev_e, ws[ra]["e"])
            if frm is None:
                frm = max(prev_e, ws[ra]["s"] - 0.1)
            if rb + 1 < len(ws):
                nxt = min(speech_start(take, ws[rb]["e"], ws[rb + 1]["e"]) or 1e9, ws[rb + 1]["s"] + 0.1)
            else:
                nxt = dur
            to = speech_end(take, ws[rb]["e"], min(nxt, dur - 0.02))
            ivs.append([frm, max(to, ws[rb]["e"])])
        merged = [ivs[0]]
        for f, t in ivs[1:]:
            if f - merged[-1][1] < MIN_SAVE:  # tiny pause: keep it, no cut
                merged[-1][1] = t
            else:
                merged.append([f, t])
        ivs = [tuple(v) for v in merged]
        # remove stumbles
        for ca, cb in CUTS.get(take, []):
            nv = []
            for f, t in ivs:
                if cb <= f or ca >= t:
                    nv.append((f, t))
                    continue
                if ca > f:
                    nv.append((f, ca))
                if cb < t:
                    nv.append((cb, t))
            ivs = nv
        subs = []
        for f, t in ivs:
            if t - f < 0.05:
                continue
            subs.append((f, t, t_scene))
            segments.append({"scene": scene, "take": take, "from": round(f, 3), "to": round(t, 3)})
            t_scene += t - f

        def map_t(x, subs=subs):
            for f, t, off in subs:
                if x < f:
                    return off
                if x <= t:
                    return off + (x - f)
            f, t, off = subs[-1]
            return off + (t - f)

        for i in range(a, b + 1):
            cap_words.append({"w": ws[i]["w"], "s": map_t(ws[i]["s"]), "e": map_t(ws[i]["e"])})
            word_out[(pi, i)] = map_t(ws[i]["s"])
            word_out[(pi, i, "e")] = map_t(ws[i]["e"])
        part_subs.append((take, subs))
    tail = {"S7": 2.5, "S6b": 1.8}.get(scene, 0.4)  # hold end card / labeler footer
    scene_len[scene] = round(t_scene + tail, 3)
    c = {}
    for name, spec in CUES[scene].items():
        pi, phrase = spec[0], spec[1]
        take, a, b = parts[pi]
        i = find(take, phrase, a)
        if len(spec) > 2:  # cue at the end of the phrase
            i += len(phrase.split()) - 1
            c[name] = round(word_out[(pi, i, "e")] + 0.1, 2)
        else:
            c[name] = round(max(0.0, word_out[(pi, i)] - 0.15), 2)
    c["end"] = scene_len[scene]
    cues[scene] = c
    captions[scene] = make_captions(cap_words)
    kept[scene] = part_subs

# Labeler: four demo taps, ~1.1 s apart from "taps the fault"; drill links after "link each fault".
L = cues["S6b"]
L["clicks"] = [round(L["click0"] + k * 0.9, 2) for k in range(4)]
L["fastForward"] = round(L["clicks"][-1] + 0.5, 2)
L["mapClicks"] = [round(L["mapping"] + 1.0 + k * 0.9, 2) for k in range(4)]
L["footer"] = max(L["footer"], L["mapClicks"][-1] + 0.5)

for p_, n_ in zip(segments, segments[1:]):
    if p_["take"] == n_["take"] and p_["scene"] != n_["scene"] and n_["from"] - p_["to"] < MIN_SAVE:
        n_["from"] = p_["to"]
json.dump({"segments": segments, "scenes": scene_len, "cues": cues, "captions": captions}, open("src/edit.json", "w"), indent=1)
total = sum(scene_len.values())
for s, d in scene_len.items():
    print(f"{s:4} {d:6.1f} s")
print(f"TOTAL {total:.1f} s = {int(total // 60)}:{total % 60:04.1f}  ({len(segments)} segments)")
