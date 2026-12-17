"""Paths and constants shared by every step."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"          # inputs: session.json (Watch contacts)
CONFIG = ROOT / "config"      # thresholds.json, drills.json
RESULTS = ROOT / "results"    # everything the pipeline writes
TEMPLATES = ROOT / "templates"

# Hosted Roboflow Workflow (definition: roboflow/workflow.json)
WORKFLOW_URL = (
    "https://serverless.roboflow.com/janyss-workspace/workflows/"
    "tennis-swing-motion-baseline-1794547375163"
)

HALF_WINDOW_S = 0.5   # frames sent per contact: -0.5 s .. +0.5 s
STEP_S = 1 / 30       # at 30 fps -> 31 frames per swing
CENTER = 15           # index of the contact frame within those 31
CORE_OFFSETS = (-6, -1, 0, 1, 3)  # the only frames checks.py needs
MIN_CONF = 0.3        # keypoints below this confidence count as missing
REEL_W = 960          # coach-view reel coordinates (pose is scaled to this width)
FRAME_W = 640         # width of the reel JPEGs actually stored
