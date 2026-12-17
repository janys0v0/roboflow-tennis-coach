// Swing data shown in scene 6: the real contact-point check for the 10/28 session
// (results/swings.json, contact_front in torso lengths; 45 of 51 swings measurable).
// y = value mapped from [-2.0, 2.0] torso lengths to 0..1; below the threshold = late contact (13 swings).

export const threshold = 0.350; // contact_front_min = -0.6 (config/thresholds.json)

export const swings: {x: number; y: number}[] = [
  {x: 0, y: 0.240},
  {x: 1, y: 0.121},
  {x: 2, y: 0.379},
  {x: 3, y: 0.259},
  {x: 4, y: 0.298},
  {x: 5, y: 0.351},
  {x: 6, y: 0.363},
  {x: 7, y: 0.386},
  {x: 8, y: 0.345},
  {x: 9, y: 0.435},
  {x: 10, y: 0.391},
  {x: 11, y: 0.402},
  {x: 12, y: 0.358},
  {x: 13, y: 0.390},
  {x: 14, y: 0.339},
  {x: 16, y: 0.294},
  {x: 17, y: 0.353},
  {x: 18, y: 0.607},
  {x: 19, y: 0.326},
  {x: 20, y: 0.565},
  {x: 21, y: 0.445},
  {x: 22, y: 0.500},
  {x: 23, y: 0.947},
  {x: 24, y: 0.379},
  {x: 25, y: 0.266},
  {x: 26, y: 0.401},
  {x: 27, y: 0.355},
  {x: 30, y: 0.344},
  {x: 32, y: 0.328},
  {x: 33, y: 0.415},
  {x: 35, y: 0.361},
  {x: 36, y: 0.859},
  {x: 37, y: 0.778},
  {x: 38, y: 0.395},
  {x: 39, y: 0.322},
  {x: 40, y: 0.706},
  {x: 41, y: 0.593},
  {x: 42, y: 0.579},
  {x: 43, y: 0.460},
  {x: 44, y: 0.731},
  {x: 45, y: 0.353},
  {x: 46, y: 0.467},
  {x: 48, y: 0.742},
  {x: 49, y: 0.218},
  {x: 50, y: 0.774},
];

// Coach labeling mockup (scene 6b). Hardcoded: a demo of the interaction,
// not real labels. Fault names match the 4 technique checks.
export const FAULTS = [
  {key: '1', name: 'Late contact', color: '#ef4444'},
  {key: '2', name: 'No knee bend', color: '#f97316'},
  {key: '3', name: 'Contact too low/high', color: '#eab308'},
  {key: '4', name: 'Arm-only swing', color: '#7c3aed'},
  {key: '5', name: 'Good swing', color: '#22c55e'},
];

// Which fault each of the four demo clicks applies (index into FAULTS).
export const DEMO_LABELS = [0, 4, 1, 0];

// Drill shown for each fault in the mapping panel: the first drill per fault in the drill bank.
export const DEMO_DRILLS = [
  "Short-backswing contact-point feeds",
  "Shadow forehands with leg load",
  "Strike-zone feeds",
  "Slow-motion shadow swing",
];
