# Echo Expert Pro — GLB Anatomical Model Inspection Report

**Inspected Directory**: `F:\KnockoutNotes\assets\models\`  
**Inspection Method**: Binary glTF 2.0 (`GLB`) header/JSON chunk inspection + Three.js `GLTFLoader` compatibility audit  
**Date**: 2026-12-13

## 1. Summary Inventory

| File | Size | glTF Generator | Compression | Nodes / Meshes / Materials | Vertices | Triangles | Raw Bounds (`X × Y × Z` m) | Integration Decision |
|---|---|---|---|---|---|---|---|---|
| `heart.glb` | 11.64 MB | Khronos glTF Blender I/O v5.2.39 | None | 1 (`human-heart`) / 1 / 1 | 225,249 | 399,999 | `0.0983 × 0.1211 × 0.0687` | **Integrated (Priority 1)** |
| `ribcage.glb` | 12.53 MB | Khronos glTF Blender I/O v5.2.39 | None | 1 (`human-rib-cage`) / 1 / 1 | 252,789 | 399,999 | `0.2131 × 0.3400 × 0.1482` | **Integrated (Priority 1)** |
| `lungs.glb` | 14.87 MB | glTF-Transform v4.5.1 | None | 1 (`human-lungs`) / 1 / 1 | 222,027 | 410,556 | `0.2350 × 0.3000 × 0.1468` | **Integrated (Deferred Load)** |
| `liver.glb` | 8.53 MB | glTF-Transform v4.5.1 | None | 1 (`human-liver`) / 1 / 1 | 121,330 | 215,932 | `0.2500 × 0.1762 × 0.1241` | **Integrated (On-Demand / Subcostal)** |
| `kidney.glb` | 18.83 MB | glTF-Transform v4.5.1 | None | 1 (`human-kidney`) / 1 / 1 | 291,111 | 541,782 | `0.0888 × 0.1200 × 0.0227` | **Integrated (On-Demand / Retroperitoneal)** |
| `ventilatormodel.glb` | 11.38 MB | Khronos glTF Blender I/O v5.2.40 | `KHR_draco_mesh_compression` | 1 (`node_0`) / 1 / 1 | 916,466 | 1,478,870 | `0.6247 × 0.5969 × 0.9391` | **Reserved — Excluded from Thoracic Scene** |

## 2. Detailed Per-Model Findings & Limitations

### `heart.glb` (`human-heart`)
- **Materials & Textures**: 1 PBR material (`Material_0`, `OPAQUE`, `doubleSided: true`), 2 JPEG textures (`162 KB`, `30 KB`).
- **Clinical Morphology & Limitations**:
  - Single unified exterior surface mesh (`human-heart`); **does not** contain separately selectable internal chambers (LV, RV, LA, RA), valves (MV, AV, TV, PV), or separate coronary/great-vessel sub-meshes.
  - Because sub-meshes do not exist, highlighting and visibility operate on the whole heart object; internal cardiac chambers are not fabricated with primitive geometry.

### `ribcage.glb` (`human-rib-cage`)
- **Materials & Textures**: 1 PBR material (`Material_0`, `OPAQUE`, `doubleSided: true`), 2 JPEG textures (`173 KB`, `70 KB`).
- **Clinical Morphology & Limitations**:
  - Single unified skeletal mesh (`human-rib-cage`) combining ribs, sternum, and thoracic spine. Individual ribs cannot be toggled independently; instead, whole-ribcage opacity/visibility and preset visual modes (`Heart and great vessels`, `Transparent chest wall`) prevent the skeleton from obscuring internal cardiac views.

### `lungs.glb` (`human-lungs`)
- **Materials & Textures**: 1 PBR material (`Material_0`, `OPAQUE`, `doubleSided: true`), 3 JPEG textures including normal map (`1.85 MB`, `1.42 MB`, `286 KB`).
- **Clinical Morphology & Limitations**:
  - Single unified bilateral lung mesh (`human-lungs`); left and right lungs are not separate sub-nodes.
  - Raw width (`0.2350 m`) slightly exceeds `ribcage.glb` width (`0.2131 m`), so `lungs.glb` requires a slight relative scale factor (~`0.85×` relative to ribcage) and adjustable transparency (`transparent: true`, `depthWrite: false`) so it sits anatomically inside the thoracic cage without obscuring the heart.

### `liver.glb` (`human-liver`)
- **Materials & Textures**: 1 PBR material (`Material_0`, `OPAQUE`, `doubleSided: true`), 3 JPEG textures (`1.13 MB`, `916 KB`, `419 KB`).
- **Clinical Role**: Positioned in the right upper quadrant inferior to the right hemidiaphragm to demonstrate the hepatic acoustic window for Subcostal 4-Chamber and Subcostal IVC views.

### `kidney.glb` (`human-kidney`)
- **Materials & Textures**: 1 PBR material (`Material_0`, `OPAQUE`, `doubleSided: true`), 3 JPEG textures (`2.00 MB`, `1.58 MB`, `353 KB`).
- **Clinical Morphology & Limitations**:
  - Single unilateral kidney mesh (`541,782` triangles, largest file at `18.83 MB`).
  - Positioned retroperitoneally (right flank) and loaded on-demand for the Abdominal / Renal view; explicitly labelled as a single unilateral kidney model (never misrepresented as bilateral renal anatomy).

### `ventilatormodel.glb` (`node_0`)
- **Materials & Textures**: 1 PBR material (`Material.001`) with `KHR_draco_mesh_compression`, `KHR_materials_specular`, and 3 PNG textures (`5.45 MB`, `1.18 MB`, `663 KB`).
- **Disposition**: Confirmed ICU mechanical ventilator model (`1.48M` triangles). Left untouched and excluded from the Echo Expert Pro thoracic scene, reserved for a future ICU ventilator education module.

## 3. Missing Anatomical Structures (Documented)
- **Soft-tissue Chest Wall / Skin Envelope**: Not present in `assets/models/`. Represented as an optional translucent thoracic surface shell (`Chest Wall` layer) solely to provide a continuous external contact surface for probe placement and raycast constraint.
- **Dedicated Diaphragm & Isolated IVC Mesh**: Not present as separate GLB files; the subcostal hepatic acoustic window uses `liver.glb` positioned inferior to the lower rib margin (`ribcage.glb`) and inferior to `heart.glb`.

## 4. Performance Optimisation Strategy
- All 5 thoracic/abdominal GLBs total **66.40 MB** (~1.97M triangles) uncompressed.
- To protect mobile/Android WebView performance:
  1. **Progressive / On-Demand Loading**: `ribcage.glb` + `heart.glb` load first; `lungs.glb` loads asynchronously after initial render; `liver.glb` and `kidney.glb` load on demand when Subcostal/Abdominal presets or layer toggles are selected.
  2. **Adaptive DPR & Render Pause**: Pixel ratio capped (`<= 2` desktop, `<= 1.5` mobile, `1.0` low); render loop pauses on `document.hidden`.
