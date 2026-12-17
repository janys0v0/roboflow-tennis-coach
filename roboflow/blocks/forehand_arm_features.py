"""Custom Python block `Forehand_Arm_Features` (read-only copy of the code inside roboflow/workflow.json).

Compute confidence-filtered per-frame 2D arm features for each tracked player without classifying swing quality.
Inputs: samples. Outputs: features, right_arm_features.
In the Workflow runtime, np, cv2, sv (supervision) and WorkflowImageData are pre-imported.
"""

def run(self, samples):
    players = {}
    if not isinstance(samples, (list, tuple)):
        return {'features': [], 'right_arm_features': []}
    for s in samples:
        if not isinstance(s, dict) or s.get('frames_ago') != 0:
            continue
        tid, name = s.get('tracker_id'), s.get('joint')
        if tid is None or not isinstance(name, str):
            continue
        x, y, c = s.get('x'), s.get('y'), s.get('confidence')
        if x is None or y is None or c is None:
            continue
        players.setdefault(int(tid), {})[name] = (float(x), float(y), float(c))
    output = []
    right_output = []
    for tid, joints in players.items():
        result = {'tracker_id': tid, 'coordinate_system': 'image_pixels_x_right_y_down', 'left': {}, 'right': {}}
        for side in ('left', 'right'):
            sh = joints.get(side + '_shoulder')
            el = joints.get(side + '_elbow')
            wr = joints.get(side + '_wrist')
            arm = {'elbow_angle_degrees_2d': None, 'wrist_relative_to_shoulder_pixels': None, 'minimum_joint_confidence': None}
            if sh is not None and wr is not None:
                arm['wrist_relative_to_shoulder_pixels'] = {'dx': wr[0] - sh[0], 'dy': wr[1] - sh[1]}
            if sh is not None and el is not None and wr is not None:
                a = np.array([sh[0] - el[0], sh[1] - el[1]], dtype=float)
                b = np.array([wr[0] - el[0], wr[1] - el[1]], dtype=float)
                denom = float(np.linalg.norm(a) * np.linalg.norm(b))
                if denom > 1e-6:
                    arm['elbow_angle_degrees_2d'] = float(np.degrees(np.arccos(np.clip(np.dot(a, b) / denom, -1.0, 1.0))))
                arm['minimum_joint_confidence'] = min(sh[2], el[2], wr[2])
            result[side] = arm
        output.append(result)
        right_output.append({'tracker_id': tid, 'arm': 'right', 'coordinate_system': 'image_pixels_x_right_y_down', 'elbow_angle_degrees_2d': result['right']['elbow_angle_degrees_2d'], 'wrist_relative_to_shoulder_pixels': result['right']['wrist_relative_to_shoulder_pixels'], 'minimum_joint_confidence': result['right']['minimum_joint_confidence']})
    return {'features': output, 'right_arm_features': right_output}
