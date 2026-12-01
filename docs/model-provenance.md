# Model Provenance & Privacy Notice

## MediaPipe Face Landmarker

- **Package:** `@mediapipe/tasks-vision` (installed in `package.json`)
- **Model Asset:** `public/models/mediapipe/face_landmarker.task` (float16)
- **WASM Runtime:** `public/models/mediapipe/wasm/` (copied from `node_modules/@mediapipe/tasks-vision/wasm/`)
- **Origin:** Google MediaPipe Solutions (`https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`)
- **License:** Apache License 2.0

## Privacy & Asset Guarantees

- All nine portrait photographs remain strictly local under `public/assets/portrait/`.
- All landmark inference runs locally in the user's browser via WebAssembly/WebGL.
- No webcam permissions are requested.
- No photographs or landmark coordinates are uploaded to external servers.
- No face recognition or identity matching is performed; landmarks are used solely to constrain interactive eye, blink, and eyebrow motion.

