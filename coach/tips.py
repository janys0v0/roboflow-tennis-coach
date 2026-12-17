"""Step 3: turn faults into one coaching tip + drill per swing, and a session note. No LLM.

The code decides WHAT is wrong (checks.py) and WHICH drill fits (config/drills.json, a curated
bank), so nothing is invented. An LLM rewrite of the wording is roadmap; it may only pick
drills from the same bank.

Input:  results/swings.json
Output: results/tips.json

    python -m coach.tips
"""

import json
from collections import Counter

from .config import CONFIG, RESULTS

BANK = json.loads((CONFIG / "drills.json").read_text())


def what_happened(fault, s):
    """One sentence with the swing's own number for its first fault."""
    if fault == "late_contact":
        return f"Contact was {abs(s['contact_front']):.1f} torso lengths behind your hips."
    if fault == "straight_legs":
        return f"Your knees were almost straight at contact ({s['knee_angle']:.0f}°)."
    if fault == "contact_height":
        side = "below your waist" if s["contact_height"] < 0.5 else "above your chest"
        return f"You hit the ball {side}."
    if fault == "arm_only":
        return f"Swing speed was low ({s['arm_speed']:.0f}°/s on the watch), so the arm did the work alone."
    return ""


def tip_for(s):
    """Tip + drill for a swing with at least one fault (the first fault wins)."""
    f = s["faults"][0]
    d = BANK[f]["drills"][s["swing"] % 2]  # alternate the two drills across swings
    return {"swing": s["swing"], "fault": f, "label": BANK[f]["label"],
            "tip": f"{what_happened(f, s)} {BANK[f]['cue']}",
            "drill": d["name"], "how": d["how"], "url": d["url"]}


def session_note(swings):
    """Counts per fault plus what to practise next."""
    c = Counter(f for s in swings for f in s["faults"])
    clean = sum(not s["faults"] for s in swings)
    top = c.most_common(1)[0][0] if c else None
    note = (f"{len(swings)} forehands, {clean} clean. "
            + ", ".join(f"{BANK[f]['label'].lower()} on {k}" for f, k in c.most_common()) + ". "
            + (f"Next practice: {BANK[top]['cue']} Start with “{BANK[top]['drills'][0]['name']}”." if top else ""))
    return {"top_fault": top, "counts": dict(c), "clean": clean, "note": note}


def main():
    swings = json.loads((RESULTS / "swings.json").read_text())
    tips = [tip_for(s) for s in swings if s["faults"]]
    summary = session_note(swings)
    out = {"mode": "template", "tips": tips, "summary": summary}
    (RESULTS / "tips.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
    print(f"{len(tips)} tips | {summary['note']}")


if __name__ == "__main__":
    main()
