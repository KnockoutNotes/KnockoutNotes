# Echo Expert Pro — 3D Probe Simulator Asset Credits & Licenses

All dependencies, 3D anatomical models, and clinical ultrasound cine loops used in Echo Expert Pro 3D Probe Lab are **100% free** with documented licenses and zero paid APIs or third-party subscriptions.

## 1. 3D Rendering Engine & Libraries
| Component | Source | License | Location |
|---|---|---|---|
| **Three.js** (`three.module.js`) | mrdoob/three.js | **MIT License** | `vendor/three/build/three.module.js` |
| **OrbitControls** | Three.js Examples | **MIT License** | `vendor/three/examples/jsm/controls/OrbitControls.js` |
| **GLTFLoader / DRACOLoader** | Three.js Examples | **MIT License** | `vendor/three/examples/jsm/loaders/` |

## 2. Integrated 3D GLB Anatomical Assets (`assets/models/`)
| Asset | Mesh Name | Triangles | Integration | Notes |
|---|---|---|---|---|
| `heart.glb` | `human-heart` | 399,999 | Priority 1 load | Unified exterior heart surface |
| `ribcage.glb` | `human-rib-cage` | 399,999 | Priority 1 load | Unified rib cage, sternum & thoracic spine |
| `lungs.glb` | `human-lungs` | 410,556 | Deferred load | Bilateral translucent lungs |
| `liver.glb` | `human-liver` | 215,932 | On-demand (Subcostal/Abdominal) | Right upper quadrant hepatic window |
| `kidney.glb` | `human-kidney` | 541,782 | On-demand (Abdominal/Renal) | Single unilateral right kidney model |
| `ventilatormodel.glb` | `node_0` | 1,478,870 | **Excluded / Reserved** | Reserved for future ICU ventilator module |

## 3. Genuine Clinical Ultrasound Media (`echo-expert-pro/3d-probe/assets/clinical-ultrasound/`)
| View ID | Local File | Author / Source | License |
|---|---|---|---|
| `plax` | `plax.webm` | CardioNetworks ECHOpedia (User: Vdbilt) via Wikimedia Commons | **CC BY-SA 3.0** |
| `psax-pm` | `psax-pm.webm` | CardioNetworks ECHOpedia (User: Vdbilt) via Wikimedia Commons | **CC BY-SA 3.0** |
| `psax-apical` | `psax-apical.webm` | CardioNetworks ECHOpedia (User: Vdbilt) via Wikimedia Commons | **CC BY-SA 3.0** |
| `a4c` | `a4c.webm` | CardioNetworks ECHOpedia (User: Vdbilt) via Wikimedia Commons | **CC BY-SA 3.0** |
| `a2c` | `a2c.webm` | CardioNetworks ECGpedia / ECHOpedia (User: Vdbilt) via Wikimedia Commons | **CC BY-SA 3.0** |
| `a3c` | `a3c.webm` | CardioNetworks ECGpedia / ECHOpedia (User: Vdbilt) via Wikimedia Commons | **CC BY-SA 3.0** |
| `a5c` | `a5c.webm` | CardioNetworks ECHOpedia (User: Vdbilt) via Wikimedia Commons | **CC BY-SA 3.0** |
| `subcostal-4c` | `subcostal-4c.webm` | CardioNetworks ECHOpedia (User: Vdbilt) via Wikimedia Commons | **CC BY-SA 3.0** |
| `subcostal-ivc` | `subcostal-ivc.gif` | Tinss via Wikimedia Commons | **CC BY-SA 4.0** |
| `suprasternal-arch` | `suprasternal-arch.webm` | CardioNetworks ECHOpedia (User: Vdbilt) via Wikimedia Commons | **CC BY-SA 3.0** |

*Views pending verified permissively licensed clinical cine loops (`psax-av`, `psax-mv`) explicitly display `"Clinical ultrasound cine loop not yet available."`.*

## 4. Educational Anatomical Schematics (`echo-expert-pro/3d-probe/assets/ultrasound/*.svg`)
- **Source**: KnockoutNotes Original Vector Schematics (**CC0**), housed in a separate collapsible drawer explicitly labelled `"Anatomical illustration – not a clinical ultrasound image."`.
