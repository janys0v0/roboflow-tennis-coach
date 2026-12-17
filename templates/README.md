# `templates/`

`coach_view.html` is a single page with no build step and no dependencies. `coach/view.py` replaces `/*DATA*/null` with the session data. The page shows:
- a swing list ranked by fault
- the reel, with the skeleton drawn over the frames
- the four measurements against their thresholds
- the tip and the drill
