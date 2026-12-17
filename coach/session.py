"""Load one practice session: Watch contact times, peak gyro, and (optionally) the phone video."""

import json
import os
from dataclasses import dataclass
from pathlib import Path
from typing import List, Optional

from .config import DATA


@dataclass
class Session:
    contact_unix: List[float]           # Apple Watch impact time per forehand (unix s)
    peak_gyro_dps: List[Optional[float]]  # peak wrist rotation within +-0.15 s of contact
    clip_start_unix: float              # first video frame on the same clock
    clip_file: str                      # name of the phone video

    def clip_path(self) -> Path:
        """The phone video, only needed by pose.py and film.py. Set TENNIS_CLIP to its path."""
        p = os.environ.get("TENNIS_CLIP")
        if not p or not Path(p).exists():
            raise SystemExit(
                f"This step reads the raw video ({self.clip_file}). Set TENNIS_CLIP=/path/to/it. "
                "Steps 2-4 run without it from results/predictions.jsonl."
            )
        return Path(p)


def load_session(path: Path = DATA / "session.json") -> Session:
    d = json.loads(path.read_text())
    return Session(d["contact_unix"], d["peak_gyro_dps"], d["clip_start_unix"], d["clip_file"])
