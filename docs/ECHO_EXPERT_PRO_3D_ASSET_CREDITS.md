# Echo Expert Pro — 3D Probe Simulator Asset Credits & Licenses

All dependencies and assets used in the 3D Ultrasound Probe Simulator are **100% free** with clear licensing and zero paid APIs or third-party subscriptions.

## 1. 3D Rendering Engine & Libraries
| Component | Source | License | Redistribution / Commercial Use | Location |
|---|---|---|---|---|
| **Three.js** (`three.module.js`) | Three.js Authors (mrdoob/three.js) | **MIT License** | Permitted | `vendor/three/build/three.module.js` |
| **OrbitControls** | Three.js Examples (`jsm/controls`) | **MIT License** | Permitted | `vendor/three/examples/jsm/controls/OrbitControls.js` |
| **GLTFLoader / DRACOLoader** | Three.js Examples (`jsm/loaders`) | **MIT License** | Available for future external `.glb` models | `vendor/three/examples/jsm/loaders/` |

## 2. 3D Anatomical Thorax & Ultrasound Probe Model
- **Source**: KnockoutNotes Original Procedural 3D Anatomical Model (`echo-expert-pro/3d-probe/probe-lab-3d.js`).
- **Structures**: Upper torso shell, sternum (manubrium, body, xiphoid), clavicles, 9-pair rib cage, thoracic spine, translucent left/right lungs, 4-chamber heart with ascending aorta/arch/descending aorta, pulmonary artery trunk, IVC, diaphragm dome, liver wedge, and phased-array transducer with orientation marker and dynamic scanning plane.
- **License**: **CC0 / KnockoutNotes Original** — zero external asset licensing restrictions.
- **Clinical Distinction**: Procedurally constructed educational 3D anatomical model; not a patient-specific CT/MRI reconstruction.

## 3. Local Educational Ultrasound Schematic Library
- **Source**: KnockoutNotes Original Vector Schematics (`echo-expert-pro/3d-probe/assets/ultrasound/*.svg`, indexed in `ultrasound-manifest.json`).
- **Views Covered (12)**: `plax`, `psax-av`, `psax-mv`, `psax-pm`, `psax-apical`, `a4c`, `a2c`, `a3c`, `a5c`, `subcostal-4c`, `subcostal-ivc`, `suprasternal-arch`.
- **License**: **CC0 / KnockoutNotes Original**.
- **Clinical Distinction**: Explicitly labelled `"EDUCATIONAL SCHEMATIC — NOT A REAL PATIENT SCAN"`.
