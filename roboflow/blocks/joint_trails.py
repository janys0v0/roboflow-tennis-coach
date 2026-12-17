"""Custom Python block `Joint_Trails` (read-only copy of the code inside roboflow/workflow.json).

Draw recent confidence-filtered arm joint trails for each tracked player and output recent joint samples.
Inputs: image, history. Outputs: image, joint_samples.
In the Workflow runtime, np, cv2, sv (supervision) and WorkflowImageData are pre-imported.
"""

def run(self, image, history):
    arr = image.numpy_image.copy()
    samples = []
    colors = {'left_shoulder': (255,180,20), 'left_elbow': (255,180,20), 'left_wrist': (255,180,20), 'right_shoulder': (30,180,255), 'right_elbow': (30,180,255), 'right_wrist': (30,180,255)}
    if not isinstance(history, (list, tuple)):
        history = []
    prior = {}
    height, width = arr.shape[:2]
    for age, detections in enumerate(history):
        if not isinstance(detections, sv.Detections):
            prior = {}
            continue
        ids = detections.tracker_id
        xy = detections.data.get('keypoints_xy')
        conf = detections.data.get('keypoints_confidence')
        names = detections.data.get('keypoints_class_name')
        if ids is None or xy is None or conf is None or names is None:
            prior = {}
            continue
        names = np.asarray(names, dtype=object)
        current = {}
        for i in range(len(detections)):
            if i >= len(ids) or i >= len(xy) or i >= len(conf):
                continue
            tid = int(ids[i])
            if tid < 0:
                continue
            if names.ndim == 1:
                person_names = names
            elif names.ndim >= 2 and i < len(names):
                person_names = names[i]
            else:
                continue
            for j in range(min(len(xy[i]), len(conf[i]), len(person_names))):
                name = str(person_names[j]).lower().replace(' ', '_').replace('-', '_')
                if name not in colors:
                    continue
                score = float(conf[i][j])
                point = xy[i][j]
                if not np.isfinite(score) or score < 0.5 or len(point) < 2 or not np.isfinite(point[:2]).all():
                    continue
                x, y = int(round(float(point[0]))), int(round(float(point[1])))
                if not (0 <= x < width and 0 <= y < height):
                    continue
                key = (tid, name)
                current[key] = (x, y)
                samples.append({'frames_ago': age, 'tracker_id': tid, 'joint': name, 'x': x, 'y': y, 'confidence': score})
                if key in prior:
                    cv2.line(arr, prior[key], (x, y), colors[name], 2, cv2.LINE_AA)
        prior = current
    return {'image': WorkflowImageData.copy_and_replace(origin_image_data=image, numpy_image=arr), 'joint_samples': samples}
