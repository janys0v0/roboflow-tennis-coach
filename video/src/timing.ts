import edit from './edit.json';
// Cue times in seconds, relative to the start of each scene.
// Defaults; the real times come from the recorded narration (bottom of this file).
export const hookCues = {
  reelEnd: 0, // end of the cold-open lines (from the narration)
  titleCardEnd: 1.2, // after "Nobody on court told her." (cold-open reel is real footage, cut in later)
  fiveCourts: 6.5, // "...five courts..."
  courtsTwoToFive: 12.0, // "...courts two through five..."
  nobodySees: 17.0, // "Nobody sees them."
  iBuilt: 19.0, // "I built a system that does."
  end: 22.0,
};

export const sec = (s: number, fps = 30) => Math.round(s * fps);

// Scene 2 · Problem + market (40 s slot)
export const problemCues = {
  coachesToday: 4.5, // "25 to 30 thousand"
  coachesNeeded: 9, // "75 to 100 thousand"
  firstTimers: 12.5, // "4.9 million"
  faster: 16.5, // "growing faster than coaches"
  hs: 21.5, // "22,500 high school"
  college: 24, // "1,500 college"
  price: 27, // "900 dollars a year"
  market: 32.5, // "22 million dollar"
  end: 40,
};

// Scene 3 · Solution (35 s slot)
export const solutionCues = {
  assistant: 1.5, // "an assistant coach on every court"
  watch: 8, // "watch"
  teach: 11, // "teach"
  faults: 15, // "top one or two technique faults"
  drill: 18, // "a cue and a drill"
  notFeed: 20, // "won't feed balls or run practice"
  swingvision: 22, // "SwingVision"
  why: 25.5, // "why"
  hudl: 29, // "Hudl"
  watchesForThem: 33, // "watches it for them"
  end: 35,
};

// Scene 5 · How it runs on Roboflow (55 s slot)
export const roboflowCues = {
  recordingEnd: 10, // 0-10 s: real screen recording of the Workflow editor goes here
  watch: 11, // "The Watch"
  window: 15, // "60 frames"
  checks: 20, // "four checks"
  inFront: 22,
  knees: 23.5,
  height: 25.5,
  arm: 28,
  llm: 32, // "turns those numbers into words"
  latency: 37, // "On speed"
  cloud: 39, // "2.7 seconds per frame"
  edge: 46, // "on the device"
  end: 55,
};

// Scene 6 · Model choice (30 s slot)
export const modelCues = {
  noLabels: 4.5, // "didn't have labeled data"
  pretrained: 7, // "pretrained pose"
  rules: 9, // "rules"
  threshold: 11.5, // "my own best swings"
  limits: 14, // "measured the limits"
  arms: 18, // "17 to 27 pixels"
  only2d: 21.5, // "hold up in 2D"
  labels: 24, // "30 to 50 swings"
  annotate: 26, // "Roboflow Annotate"
  train: 28, // "train"
  end: 30,
};

// Scene 7 · Pilot + ask (40 s slot)
export const pilotCues = {
  pilot: 3, // "four-week pilot"
  cameraOnly: 7, // "camera only"
  matchCoach: 11, // "match what the coach"
  minutes: 15, // "minutes a week"
  repeatDrop: 18, // "repeat faults drop"
  question: 22, // "the first question I'd ask"
  courts: 26, // "courts two through five"
  thanks: 29, // "Thanks for watching"
  end: 40,
};

// Scene 6b · Coach labeling mockup (18 s slot, new; see script)
export const labelerCues = {
  uiIn: 0.3,
  clicks: [1.8, 3.1, 4.4, 5.7], // four quick fault labels
  fastForward: 7.2, // counter races to 51/51
  mapping: 9.5, // fault -> drill panel
  mapClicks: [10.8, 11.9, 13.0, 14.1],
  footer: 15.3, // "every label = training data"
  end: 18,
};

// ---------------------------------------------------------------------------
// Real cue times from the recorded narration (build_edit.py -> edit.json).
// These override the defaults above.
const E = edit.cues as Record<string, Record<string, number | number[]>>;
Object.assign(hookCues, E.S1, {titleCardEnd: (E.S1.fiveCourts as number) - 0.3});
Object.assign(problemCues, E.S2);
Object.assign(solutionCues, E.S3);
Object.assign(roboflowCues, E.S5);
Object.assign(modelCues, E.S6, {
  arms: E.S6.limits as number,
  only2d: (E.S6.limits as number) + 1.5,
});
Object.assign(labelerCues, E.S6b);
Object.assign(pilotCues, E.S7);
