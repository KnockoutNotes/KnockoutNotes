# ECHO EXPERT PRO 3D — Asset & Dependency Credits

**Licence Compliance:** 100% Free / Open-Source Dependencies & Project-Original Assets. Zero paid packages, zero paid APIs, zero unverified third-party patient scans.

## 1. Software Dependencies
| Package / Asset | Version | Source | Licence | Redistribution |
|---|---|---|---|---|
| **Three.js** (`vendor/three/build/three.module.js`, `OrbitControls.js`, `GLTFLoader.js`, `DRACOLoader.js`) | Vendored MIT build | `vendor/three/LICENSE` (mrdoob/three.js) | **MIT License** | Permitted |

## 2. 3D Anatomical Models
| Structure | Implementation | Source & Licence | Notes |
|---|---|---|---|
| **Human Upper Torso, Rib Cage (12 pairs), Sternum, Clavicles, Thoracic Spine, Heart (LV/RV/LA/RA/Ao/PA/IVC), Lungs, Diaphragm, Liver, 3D Phased-Array Probe & Scanning Fan** | Procedural 3D Three.js Geometry (`TubeGeometry`, `LatheGeometry`, `SphereGeometry`, `ExtrudeGeometry`, PBR materials) | KnockoutNotes Original Procedural 3D Educational Model (**CC0 / Project Original**) | Explicitly labeled as an educational 3D anatomical model, not a patient-specific CT/MRI reconstruction. |

## 3. Ultrasound View Library (`assets/ultrasound/`)
| View IDs | File Path | Source & Licence | Clinical Provenance |
|---|---|---|---|
| `plax`, `psax-av`, `psax-mv`, `psax-pm`, `psax-apical`, `a4c`, `a2c`, `a3c`, `a5c`, `subcostal-4c`, `subcostal-ivc`, `suprasternal-arch` | `echo-expert-pro/3d-probe/assets/ultrasound/<id>.svg` + `ultrasound-manifest.json` | KnockoutNotes Original Educational Schematics (**CC0 / Project Original**) | Explicitly labeled *"Educational Ultrasound Schematic — Not a Real Clinical Scan"*. Real patient cine loops are intentionally omitted pending verified CC-BY/institutional clinical media curation. |
