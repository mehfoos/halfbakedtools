# Third-party components shipped with the passport photo tool

| Component | Licence | What we ship |
|---|---|---|
| @mediapipe/tasks-vision 0.10.35 (npm) | Apache-2.0 (package.json; the package ships no licence file, so `public/licenses/mediapipe-LICENSE.txt` is the LICENSE from github.com/google-ai-edge/mediapipe at tag v0.10.35, fetched 2026-12-13) | Its JavaScript bundled (loaded on first use); its engine in `vendor/mediapipe/wasm/` (`tool.json` "vendor"). The unchanged npm package is kept in `packages/`, with the same licence text beside it; SHA-256 84597a25e13d123b5f4cbe768bb72e97a2c28c7a465f0ace287d8cbe5246bff0, fetched from registry.npmjs.org 2026-12-27 |
| Face Landmarker model `face_landmarker.task` (float16, version 1) | Apache-2.0 (model card) | `public/models/face_landmarker.task`, from storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task, SHA-256 64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff, fetched 2026-12-13 |
| Multi-class selfie segmentation model `selfie_multiclass_256x256.tflite` (float32, version 1) | Apache-2.0 (model card) | `public/models/selfie_multiclass_256x256.tflite` (16 MB), from storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite, SHA-256 c6748b1253a99067ef71f7e26ca71096cd449baefa8f101900ea23016507e0e0, fetched 2026-12-13 |
| @cantoo/pdf-lib (already a site dependency) | MIT | Bundled (loaded on first PDF download) |

Why 0.10.35 and not the newest: versions 1.0.0 to 1.4.0 send usage reports to a Google address
(`odml.pa.googleapis.com/v1/log`) every minute; 0.10.35 has no such code (checked 13 Dec 2026, `privacy.test.ts`).
