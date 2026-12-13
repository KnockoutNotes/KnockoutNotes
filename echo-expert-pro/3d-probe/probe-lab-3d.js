import * as THREE from 'three';
import { OrbitControls } from '/vendor/three/examples/jsm/controls/OrbitControls.js';
import { ECHO_3D_PRESETS } from './probe-lab-presets.js';

const ANATOMY_INFO = {
  chest: 'Thoracic Wall — Translucent shell representing anterior chest wall & intercostal spaces',
  ribs: 'Rib Cage & Sternum — Key acoustic landmarks (2nd–5th ICS left parasternal, apex)',
  spine: 'Thoracic Spine — Posterior reference landmark',
  lungs: 'Lungs (L/R) — Air-filled parenchyma; left cardiac notch creates parasternal window',
  heart: 'Heart (LV/RV/LA/RA) — Tilted leftward & anteriorly in the middle mediastinum',
  aorta: 'Aorta — Ascending aorta, arch & descending thoracic aorta',
  pa: 'Pulmonary Artery — Main pulmonary trunk & bifurcation',
  ivc: 'Inferior Vena Cava (IVC) — Enters RA; assessed via Subcostal IVC window',
  diaphragm: 'Diaphragm — Muscular dome separating thorax from abdomen',
  liver: 'Liver — Acoustic window for Subcostal 4C & Subcostal IVC views',
  probe: 'Phased-Array Transducer — Drag on chest or use sliders to rotate & tilt'
};

class EchoProbeLab3D {
  constructor() {
    this.host = document.getElementById('plCanvasHost');
    this.tooltipEl = document.getElementById('plTooltip');
    this.fallbackEl = document.getElementById('plWebglFallback');

    this.mode = 'free'; // 'free' | 'guided'
    this.pointerMode = 'orbit'; // 'orbit' | 'probe'
    this.activePreset = ECHO_3D_PRESETS[0];
    this.guidedStepIndex = 0;
    this.qualityMode = 'auto';
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.probeState = {
      pos: new THREE.Vector3(...this.activePreset.pos),
      rotDeg: { ...this.activePreset.rotDeg },
      targetPos: new THREE.Vector3(...this.activePreset.pos),
      targetRot: { ...this.activePreset.rotDeg },
      animating: false
    };

    this.layerGroups = {};
    this.interactiveMeshes = [];
    this.highlightedKey = null;
    this.isDraggingProbe = false;
    this.isPaused = false;
    this.rafId = null;
    this.clock = new THREE.Clock();

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.initUI();
    this.initTheme();
    this.initThree();
    this.selectPreset(this.activePreset.id, { snapProbe: true });
    this.exposeDebugHook();
  }

  initTheme() {
    const saved = localStorage.getItem('kn_theme');
    if (saved === 'light') {
      document.body.classList.add('pl-light');
    }
    const themeBtn = document.getElementById('plThemeBtn');
    const syncLabel = () => {
      const isLight = document.body.classList.contains('pl-light');
      if (themeBtn) themeBtn.textContent = isLight ? 'Dark Mode' : 'Light Mode';
    };
    syncLabel();
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('pl-light');
        const isLight = document.body.classList.contains('pl-light');
        localStorage.setItem('kn_theme', isLight ? 'light' : 'dark');
        syncLabel();
        if (this.scene) {
          this.scene.background = null;
        }
      });
    }
  }

  initUI() {
    // Render preset buttons grouped by window
    const presetContainer = document.getElementById('plPresetGroups');
    if (presetContainer) {
      const groups = ['Parasternal', 'Apical', 'Subcostal', 'Suprasternal'];
      presetContainer.innerHTML = groups.map((g) => {
        const items = ECHO_3D_PRESETS.filter((p) => p.group === g);
        return `
          <div>
            <div class="pl-section-label">${g}</div>
            <div class="pl-preset-grid">
              ${items.map((p) => `
                <button type="button" class="pl-preset-btn" data-preset-id="${p.id}">
                  <span>${p.name}</span>
                  <small>${p.windowLabel}</small>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');

      presetContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-preset-id]');
        if (!btn) return;
        this.selectPreset(btn.dataset.presetId, { snapProbe: this.mode === 'free' });
      });
    }

    // Mode tabs (Free vs Guided)
    document.querySelectorAll('[data-mode-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setMode(btn.dataset.modeTab);
      });
    });

    // Pointer interaction mode (Orbit vs Move Probe)
    const pointerToggle = document.getElementById('plPointerModeBtn');
    if (pointerToggle) {
      pointerToggle.addEventListener('click', () => {
        this.setPointerMode(this.pointerMode === 'orbit' ? 'probe' : 'orbit');
      });
    }

    // Camera quick views
    document.querySelectorAll('[data-cam-view]').forEach((btn) => {
      btn.addEventListener('click', () => this.setCameraView(btn.dataset.camView));
    });

    // Layer toggles
    document.querySelectorAll('[data-layer-toggle]').forEach((chk) => {
      chk.addEventListener('change', () => {
        this.setLayerVisibility(chk.dataset.layerToggle, chk.checked);
      });
    });

    // Chest wall transparency slider
    const chestOpacity = document.getElementById('plChestOpacity');
    if (chestOpacity) {
      chestOpacity.addEventListener('input', () => {
        const val = parseFloat(chestOpacity.value);
        if (this.chestMaterial) {
          this.chestMaterial.opacity = val;
          this.chestMaterial.visible = val > 0.02;
        }
        const lbl = document.getElementById('plChestOpacityVal');
        if (lbl) lbl.textContent = `${Math.round(val * 100)}%`;
      });
    }

    // Probe sliders (Rotation, Tilt X, Tilt Z)
    const bindSlider = (id, key, valId) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        this.probeState.animating = false;
        this.probeState.rotDeg[key] = parseFloat(el.value);
        const vEl = document.getElementById(valId);
        if (vEl) vEl.textContent = `${Math.round(this.probeState.rotDeg[key])}°`;
        this.applyProbeTransform();
        this.updateGuidedScore();
      });
    };
    bindSlider('plProbeRot', 'rz', 'plProbeRotVal');
    bindSlider('plProbeTiltX', 'rx', 'plProbeTiltXVal');
    bindSlider('plProbeTiltY', 'ry', 'plProbeTiltYVal');

    // Reset Probe button
    const resetProbeBtn = document.getElementById('plResetProbeBtn');
    if (resetProbeBtn) {
      resetProbeBtn.addEventListener('click', () => {
        this.selectPreset(this.activePreset.id, { snapProbe: true });
      });
    }

    // Snap to target in Guided mode
    const snapBtn = document.getElementById('plSnapTargetBtn');
    if (snapBtn) {
      snapBtn.addEventListener('click', () => {
        this.animateProbeTo(this.activePreset.pos, this.activePreset.rotDeg);
      });
    }

    // Step navigation
    const prevStep = document.getElementById('plPrevStepBtn');
    const nextStep = document.getElementById('plNextStepBtn');
    if (prevStep) {
      prevStep.addEventListener('click', () => {
        this.guidedStepIndex = Math.max(0, this.guidedStepIndex - 1);
        this.renderSteps();
      });
    }
    if (nextStep) {
      nextStep.addEventListener('click', () => {
        const maxIdx = (this.activePreset.steps?.length || 1) - 1;
        this.guidedStepIndex = Math.min(maxIdx, this.guidedStepIndex + 1);
        this.renderSteps();
      });
    }

    // Fullscreen toggle
    const fsBtn = document.getElementById('plFullscreenBtn');
    const centerPanel = document.getElementById('plCenterPanel');
    if (fsBtn && centerPanel) {
      fsBtn.addEventListener('click', () => {
        const active = centerPanel.classList.toggle('is-fullscreen');
        fsBtn.textContent = active ? 'Exit Fullscreen' : 'Fullscreen 3D';
        this.handleResize();
      });
    }

    // Panel collapse toggles (desktop)
    const workspace = document.getElementById('plWorkspace');
    const toggleLeft = document.getElementById('plToggleLeft');
    const toggleRight = document.getElementById('plToggleRight');
    if (toggleLeft && workspace) {
      toggleLeft.addEventListener('click', () => {
        const leftPanel = document.getElementById('plLeftPanel');
        const collapsed = leftPanel.classList.toggle('is-collapsed');
        workspace.classList.toggle('left-collapsed', collapsed);
        this.handleResize();
      });
    }
    if (toggleRight && workspace) {
      toggleRight.addEventListener('click', () => {
        const rightPanel = document.getElementById('plRightPanel');
        const collapsed = rightPanel.classList.toggle('is-collapsed');
        workspace.classList.toggle('right-collapsed', collapsed);
        this.handleResize();
      });
    }

    // Quality selector
    const qualSel = document.getElementById('plQualitySelect');
    if (qualSel) {
      qualSel.addEventListener('change', () => {
        this.qualityMode = qualSel.value;
        this.applyQualitySettings();
      });
    }
  }

  initThree() {
    if (!this.host) return;
    try {
      const width = this.host.clientWidth || 640;
      const height = this.host.clientHeight || 480;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
      this.camera.position.set(0.35, 0.35, 3.15);

      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setSize(width, height);
      this.applyQualitySettings();
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.host.innerHTML = '';
      this.host.appendChild(this.renderer.domElement);

      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.07;
      this.controls.minDistance = 1.4;
      this.controls.maxDistance = 6.0;
      this.controls.target.set(0, 0.05, 0.1);

      this.buildLights();
      this.buildThoraxAnatomy();
      this.buildUltrasoundProbe();
      this.buildTargetRing();
      this.bindViewportEvents();

      window.addEventListener('resize', () => this.handleResize());
      document.addEventListener('visibilitychange', () => {
        this.isPaused = document.hidden;
      });

      this.startLoop();
    } catch (err) {
      console.error('WebGL initialization failed:', err);
      if (this.fallbackEl) this.fallbackEl.classList.add('visible');
    }
  }

  applyQualitySettings() {
    if (!this.renderer) return;
    const isMobile = window.innerWidth <= 768;
    let dpr = window.devicePixelRatio || 1;
    if (this.qualityMode === 'low') {
      dpr = 1;
    } else if (this.qualityMode === 'balanced' || (this.qualityMode === 'auto' && isMobile)) {
      dpr = Math.min(dpr, 1.5);
    } else {
      dpr = Math.min(dpr, 2);
    }
    this.renderer.setPixelRatio(dpr);
  }

  buildLights() {
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 1.05);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(2.5, 3.0, 3.5);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.75);
    rim.position.set(-2.5, 1.2, -2.0);
    this.scene.add(rim);

    const fill = new THREE.PointLight(0x22d3ee, 0.45, 8);
    fill.position.set(0, -1.0, 2.0);
    this.scene.add(fill);
  }

  registerAnatomy(mesh, key) {
    mesh.userData.anatomy = key;
    this.interactiveMeshes.push(mesh);
    return mesh;
  }

  buildThoraxAnatomy() {
    this.thoraxRoot = new THREE.Group();
    this.scene.add(this.thoraxRoot);

    // 1. Chest wall outer translucent shell & surface raycast proxy
    const chestGroup = new THREE.Group();
    this.chestMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.2,
      roughness: 0.45,
      metalness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const torsoGeo = new THREE.CylinderGeometry(0.76, 0.68, 1.75, 36, 12, false);
    torsoGeo.scale(1.08, 1.0, 0.66);
    const torsoMesh = this.registerAnatomy(new THREE.Mesh(torsoGeo, this.chestMaterial), 'chest');
    torsoMesh.position.set(0, -0.05, -0.02);
    chestGroup.add(torsoMesh);
    this.chestProxy = torsoMesh;

    // Neck base for suprasternal context
    const neckGeo = new THREE.CylinderGeometry(0.24, 0.29, 0.34, 24);
    neckGeo.scale(1.0, 1.0, 0.85);
    const neckMesh = this.registerAnatomy(new THREE.Mesh(neckGeo, this.chestMaterial), 'chest');
    neckMesh.position.set(0, 0.96, -0.05);
    chestGroup.add(neckMesh);

    this.layerGroups.chest = chestGroup;
    this.thoraxRoot.add(chestGroup);

    // 2. Skeletal Rib Cage, Sternum, Clavicles & Spine
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.42,
      metalness: 0.08
    });
    const ribsGroup = new THREE.Group();

    // Sternum (Manubrium + Body + Xiphoid)
    const manubrium = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.045), boneMat);
    manubrium.position.set(0, 0.62, 0.44);
    this.registerAnatomy(manubrium, 'ribs');
    ribsGroup.add(manubrium);

    const sternalBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.04), boneMat);
    sternalBody.position.set(0, 0.32, 0.47);
    this.registerAnatomy(sternalBody, 'ribs');
    ribsGroup.add(sternalBody);

    const xiphoid = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 8), boneMat);
    xiphoid.rotation.x = Math.PI;
    xiphoid.position.set(0, 0.06, 0.46);
    this.registerAnatomy(xiphoid, 'ribs');
    ribsGroup.add(xiphoid);

    // Clavicles (Left & Right)
    for (const side of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.07, 0.69, 0.43),
        new THREE.Vector3(side * 0.28, 0.74, 0.38),
        new THREE.Vector3(side * 0.56, 0.75, 0.18)
      ]);
      const clav = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.024, 8, false), boneMat);
      this.registerAnatomy(clav, 'ribs');
      ribsGroup.add(clav);
    }

    // 9 Pairs of Ribs
    for (let i = 0; i < 9; i++) {
      const y = 0.62 - i * 0.082;
      const rx = 0.52 + Math.sin((i / 8) * Math.PI) * 0.2;
      const rz = 0.34 + Math.sin((i / 8) * Math.PI) * 0.12;
      for (const side of [-1, 1]) {
        const ribCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.05, y - 0.04, rz + 0.06),
          new THREE.Vector3(side * (rx * 0.65), y - 0.02, rz * 0.88),
          new THREE.Vector3(side * rx, y + 0.02, 0.0),
          new THREE.Vector3(side * (rx * 0.62), y + 0.06, -rz * 0.85),
          new THREE.Vector3(side * 0.07, y + 0.07, -0.34)
        ]);
        const ribMesh = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 20, 0.015, 7, false), boneMat);
        this.registerAnatomy(ribMesh, 'ribs');
        ribsGroup.add(ribMesh);
      }
    }

    // Thoracic Spine
    const spineGroup = new THREE.Group();
    for (let i = 0; i < 11; i++) {
      const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.068, 0.075, 12), boneMat);
      vert.position.set(0, 0.72 - i * 0.11, -0.35);
      this.registerAnatomy(vert, 'spine');
      spineGroup.add(vert);
    }
    ribsGroup.add(spineGroup);

    this.layerGroups.ribs = ribsGroup;
    this.thoraxRoot.add(ribsGroup);

    // 3. Lungs (Translucent left & right)
    const lungsGroup = new THREE.Group();
    const lungMat = new THREE.MeshPhysicalMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.24,
      roughness: 0.5,
      depthWrite: false
    });

    const rLungGeo = new THREE.SphereGeometry(0.32, 20, 18);
    rLungGeo.scale(0.85, 1.55, 0.9);
    const rLung = this.registerAnatomy(new THREE.Mesh(rLungGeo, lungMat), 'lungs');
    rLung.position.set(-0.33, 0.26, 0.02); // Anatomical Right is screen-left (-X)
    lungsGroup.add(rLung);

    const lLungGeo = new THREE.SphereGeometry(0.3, 20, 18);
    lLungGeo.scale(0.82, 1.5, 0.88);
    const lLung = this.registerAnatomy(new THREE.Mesh(lLungGeo, lungMat), 'lungs');
    lLung.position.set(0.36, 0.28, -0.02); // Anatomical Left is screen-right (+X)
    lungsGroup.add(lLung);

    this.layerGroups.lungs = lungsGroup;
    this.thoraxRoot.add(lungsGroup);

    // 4. Heart & Great Vessels
    const heartGroup = new THREE.Group();
    this.heartBeatGroup = new THREE.Group();
    heartGroup.add(this.heartBeatGroup);

    const myoMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      roughness: 0.36,
      metalness: 0.08
    });
    const rvMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.4,
      metalness: 0.06
    });
    const aoMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.32
    });
    const veinMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      roughness: 0.38
    });

    // Ventricular cone (LV + RV tilted leftward +X and anteriorly +Z)
    const lvGeo = new THREE.ConeGeometry(0.14, 0.34, 20);
    const lvMesh = this.registerAnatomy(new THREE.Mesh(lvGeo, myoMat), 'heart');
    lvMesh.position.set(0.11, 0.15, 0.16);
    lvMesh.rotation.set(0.55, 0.1, -0.62);
    this.heartBeatGroup.add(lvMesh);

    const rvGeo = new THREE.SphereGeometry(0.13, 18, 16);
    rvGeo.scale(0.95, 1.2, 0.85);
    const rvMesh = this.registerAnatomy(new THREE.Mesh(rvGeo, rvMat), 'heart');
    rvMesh.position.set(0.02, 0.19, 0.22);
    this.heartBeatGroup.add(rvMesh);

    // Atria
    const raMesh = this.registerAnatomy(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 14), veinMat), 'heart');
    raMesh.position.set(-0.08, 0.27, 0.1);
    this.heartBeatGroup.add(raMesh);

    const laMesh = this.registerAnatomy(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 14), myoMat), 'heart');
    laMesh.position.set(0.06, 0.3, 0.04);
    this.heartBeatGroup.add(laMesh);

    // Aortic Arch
    const aoCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 0.3, 0.16),
      new THREE.Vector3(0.0, 0.52, 0.18),
      new THREE.Vector3(0.05, 0.62, 0.04),
      new THREE.Vector3(0.06, 0.48, -0.15),
      new THREE.Vector3(0.04, -0.15, -0.18)
    ]);
    const aoMesh = this.registerAnatomy(new THREE.Mesh(new THREE.TubeGeometry(aoCurve, 28, 0.042, 12, false), aoMat), 'aorta');
    heartGroup.add(aoMesh);

    // Pulmonary Artery Trunk
    const paCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.03, 0.28, 0.22),
      new THREE.Vector3(0.07, 0.44, 0.15),
      new THREE.Vector3(0.12, 0.47, 0.02)
    ]);
    const paMesh = this.registerAnatomy(new THREE.Mesh(new THREE.TubeGeometry(paCurve, 14, 0.036, 10, false), veinMat), 'pa');
    heartGroup.add(paMesh);

    // IVC
    const ivcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, 0.24, 0.09),
      new THREE.Vector3(-0.07, -0.04, 0.1),
      new THREE.Vector3(-0.06, -0.35, 0.06)
    ]);
    const ivcMesh = this.registerAnatomy(new THREE.Mesh(new THREE.TubeGeometry(ivcCurve, 14, 0.034, 10, false), veinMat), 'ivc');
    heartGroup.add(ivcMesh);

    this.layerGroups.heart = heartGroup;
    this.thoraxRoot.add(heartGroup);

    // 5. Diaphragm & Liver
    const abdomenGroup = new THREE.Group();
    const diaphMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.28,
      roughness: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const diaphGeo = new THREE.SphereGeometry(0.56, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45);
    diaphGeo.scale(1.12, 0.4, 0.65);
    const diaphMesh = this.registerAnatomy(new THREE.Mesh(diaphGeo, diaphMat), 'diaphragm');
    diaphMesh.position.set(0, -0.14, 0.02);
    abdomenGroup.add(diaphMesh);

    const liverMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      transparent: true,
      opacity: 0.68,
      roughness: 0.45
    });
    const liverGeo = new THREE.SphereGeometry(0.28, 20, 16);
    liverGeo.scale(1.35, 0.68, 0.85);
    const liverMesh = this.registerAnatomy(new THREE.Mesh(liverGeo, liverMat), 'liver');
    liverMesh.position.set(-0.22, -0.22, 0.16);
    abdomenGroup.add(liverMesh);

    this.layerGroups.abdomen = abdomenGroup;
    this.thoraxRoot.add(abdomenGroup);
  }

  buildUltrasoundProbe() {
    this.probeGroup = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.28,
      metalness: 0.35
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.5,
      roughness: 0.25
    });

    // Handle (points along +Z away from chest surface when at default anterior placement)
    const handleGeo = new THREE.CylinderGeometry(0.036, 0.048, 0.24, 16);
    handleGeo.rotateX(Math.PI / 2);
    const handle = this.registerAnatomy(new THREE.Mesh(handleGeo, bodyMat), 'probe');
    handle.position.set(0, 0, 0.14);
    this.probeGroup.add(handle);

    // Footprint / Acoustic Lens
    const headGeo = new THREE.BoxGeometry(0.09, 0.045, 0.05);
    const head = this.registerAnatomy(new THREE.Mesh(headGeo, bodyMat), 'probe');
    head.position.set(0, 0, 0.025);
    this.probeGroup.add(head);

    // Probe Orientation Marker (Glowing Cyan Dot on +X side of transducer head)
    const markerGeo = new THREE.BoxGeometry(0.022, 0.032, 0.028);
    const marker = this.registerAnatomy(new THREE.Mesh(markerGeo, accentMat), 'probe');
    marker.position.set(0.048, 0, 0.035);
    this.probeGroup.add(marker);

    // Translucent Scanning Fan emerging along -Z into the thorax
    const fanShape = new THREE.Shape();
    fanShape.moveTo(0, 0);
    fanShape.lineTo(-0.34, -0.78);
    fanShape.quadraticCurveTo(0, -0.88, 0.34, -0.78);
    fanShape.closePath();

    const fanGeo = new THREE.ShapeGeometry(fanShape, 16);
    // Rotate so fan lies in X-Z plane extending toward -Z (into chest)
    fanGeo.rotateX(Math.PI / 2);
    const fanMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.scanFan = new THREE.Mesh(fanGeo, fanMat);
    this.probeGroup.add(this.scanFan);

    // Fan border wireframe
    const edges = new THREE.EdgesGeometry(fanGeo);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.72 });
    this.probeGroup.add(new THREE.LineSegments(edges, lineMat));

    this.scene.add(this.probeGroup);
  }

  buildTargetRing() {
    const ringGeo = new THREE.RingGeometry(0.065, 0.088, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    this.targetRing = new THREE.Mesh(ringGeo, ringMat);
    this.targetRing.visible = false;
    this.scene.add(this.targetRing);
  }

  bindViewportEvents() {
    const dom = this.renderer.domElement;

    const getHitOnChest = (clientX, clientY) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      return this.raycaster.intersectObject(this.chestProxy, false);
    };

    const onPointerDown = (e) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      // Drag probe if in probe mode OR clicking directly on probe OR holding Shift
      const probeHits = this.raycaster.intersectObject(this.probeGroup, true);
      if (this.pointerMode === 'probe' || probeHits.length > 0 || e.shiftKey) {
        this.isDraggingProbe = true;
        this.controls.enabled = false;
        this.host.classList.add('probe-dragging');
        if (dom.setPointerCapture) {
          try { dom.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
    };

    const onPointerMove = (e) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.isDraggingProbe) {
        const hits = getHitOnChest(e.clientX, e.clientY);
        if (hits.length > 0) {
          const hit = hits[0];
          this.probeState.animating = false;
          this.probeState.pos.copy(hit.point).addScaledVector(hit.face.normal, 0.015);
          this.applyProbeTransform();
          this.updateGuidedScore();
        }
        return;
      }

      // Hover tooltip for anatomical structures
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
      if (hits.length > 0 && this.tooltipEl) {
        const key = hits[0].object.userData.anatomy;
        const text = ANATOMY_INFO[key];
        if (text) {
          this.tooltipEl.textContent = text;
          this.tooltipEl.style.left = `${e.clientX - rect.left}px`;
          this.tooltipEl.style.top = `${e.clientY - rect.top}px`;
          this.tooltipEl.style.display = 'block';
          return;
        }
      }
      if (this.tooltipEl) this.tooltipEl.style.display = 'none';
    };

    const onPointerUp = (e) => {
      if (this.isDraggingProbe) {
        this.isDraggingProbe = false;
        this.controls.enabled = true;
        this.host.classList.remove('probe-dragging');
        if (dom.releasePointerCapture) {
          try { dom.releasePointerCapture(e.pointerId); } catch (_) {}
        }
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  }

  applyProbeTransform() {
    if (!this.probeGroup) return;
    this.probeGroup.position.copy(this.probeState.pos);
    const rx = THREE.MathUtils.degToRad(this.probeState.rotDeg.rx);
    const ry = THREE.MathUtils.degToRad(this.probeState.rotDeg.ry);
    const rz = THREE.MathUtils.degToRad(this.probeState.rotDeg.rz);
    this.probeGroup.rotation.set(rx, ry, rz, 'YXZ');

    // Sync slider UI
    const syncSlider = (id, valId, val) => {
      const el = document.getElementById(id);
      const vEl = document.getElementById(valId);
      if (el) el.value = String(Math.round(val));
      if (vEl) vEl.textContent = `${Math.round(val)}°`;
    };
    syncSlider('plProbeRot', 'plProbeRotVal', this.probeState.rotDeg.rz);
    syncSlider('plProbeTiltX', 'plProbeTiltXVal', this.probeState.rotDeg.rx);
    syncSlider('plProbeTiltY', 'plProbeTiltYVal', this.probeState.rotDeg.ry);
  }

  animateProbeTo(posArr, rotObj) {
    this.probeState.targetPos.set(...posArr);
    this.probeState.targetRot = { ...rotObj };
    if (this.reducedMotion) {
      this.probeState.pos.copy(this.probeState.targetPos);
      this.probeState.rotDeg = { ...this.probeState.targetRot };
      this.applyProbeTransform();
      this.updateGuidedScore();
      return;
    }
    this.probeState.animating = true;
  }

  selectPreset(presetId, { snapProbe = true } = {}) {
    const preset = ECHO_3D_PRESETS.find((p) => p.id === presetId) || ECHO_3D_PRESETS[0];
    this.activePreset = preset;
    this.guidedStepIndex = 0;

    // Highlight active preset button
    document.querySelectorAll('[data-preset-id]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.presetId === preset.id);
    });

    // Update target ring
    if (this.targetRing) {
      this.targetRing.position.set(preset.pos[0], preset.pos[1], preset.pos[2] + 0.02);
      this.targetRing.visible = this.mode === 'guided';
    }

    if (snapProbe) {
      this.animateProbeTo(preset.pos, preset.rotDeg);
    }

    // Update UI details
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText('plSelectedViewName', preset.name);
    setText('plMobileViewName', preset.name);
    setText('plWindowBadge', preset.windowLabel);
    setText('plMarkerText', preset.markerText);
    setText('plUsTitle', preset.name);
    setText('plUsExplanation', preset.explanation);

    const usImg = document.getElementById('plUsImage');
    if (usImg) {
      usImg.src = `/echo-expert-pro/3d-probe/assets/ultrasound/${preset.id}.svg`;
      usImg.alt = `${preset.name} educational ultrasound schematic`;
    }

    const structBox = document.getElementById('plStructuresList');
    if (structBox) {
      structBox.innerHTML = preset.structures.map((s) => `<span class="pl-chip">${s}</span>`).join('');
    }

    this.renderSteps();
    this.updateGuidedScore();
  }

  renderSteps() {
    const list = document.getElementById('plStepList');
    if (!list) return;
    const steps = this.activePreset.steps || [];
    list.innerHTML = steps.map((st, idx) => `
      <li class="${idx === this.guidedStepIndex ? 'active-step' : ''}">${st}</li>
    `).join('');
  }

  setMode(newMode) {
    this.mode = newMode === 'guided' ? 'guided' : 'free';
    document.querySelectorAll('[data-mode-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.modeTab === this.mode);
    });
    const guidedPanel = document.getElementById('plGuidedBox');
    if (guidedPanel) guidedPanel.style.display = this.mode === 'guided' ? 'block' : 'none';
    if (this.targetRing) {
      this.targetRing.position.set(
        this.activePreset.pos[0],
        this.activePreset.pos[1],
        this.activePreset.pos[2] + 0.02
      );
      this.targetRing.visible = this.mode === 'guided';
    }
    if (this.mode === 'guided') {
      const targetPos = new THREE.Vector3(...this.activePreset.pos);
      if (this.probeState.pos.distanceTo(targetPos) < 0.14) {
        // Nudge probe to neutral starting spot so Guided Mode requires active acquisition
        this.probeState.pos.set(0.0, 0.38, 0.48);
        this.probeState.rotDeg = { rx: 0, ry: 0, rz: 0 };
        this.probeState.animating = false;
        this.applyProbeTransform();
      }
    }
    this.updateGuidedScore();
  }

  setPointerMode(mode) {
    this.pointerMode = mode === 'probe' ? 'probe' : 'orbit';
    const btn = document.getElementById('plPointerModeBtn');
    if (btn) {
      btn.textContent = this.pointerMode === 'probe' ? 'Mode: Drag Probe' : 'Mode: Rotate Torso';
      btn.classList.toggle('pl-btn-primary', this.pointerMode === 'probe');
    }
  }

  updateGuidedScore() {
    const scoreEl = document.getElementById('plMatchScore');
    const barEl = document.getElementById('plMatchBar');
    const statusEl = document.getElementById('plMatchStatus');
    if (!scoreEl || !barEl || !statusEl) return;

    const targetPos = new THREE.Vector3(...this.activePreset.pos);
    const dist = this.probeState.pos.distanceTo(targetPos);

    const angDiff = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
    const errRx = angDiff(this.probeState.rotDeg.rx, this.activePreset.rotDeg.rx);
    const errRy = angDiff(this.probeState.rotDeg.ry, this.activePreset.rotDeg.ry);
    const errRz = angDiff(this.probeState.rotDeg.rz, this.activePreset.rotDeg.rz);
    const meanAngleErr = (errRx + errRy + errRz) / 3;

    const posScore = Math.max(0, 1 - dist / 0.75);
    const angScore = Math.max(0, 1 - meanAngleErr / 75);
    const pct = Math.round((posScore * 0.65 + angScore * 0.35) * 100);

    scoreEl.textContent = `${pct}%`;
    barEl.style.width = `${pct}%`;

    if (dist < 0.14 && meanAngleErr < 25) {
      statusEl.textContent = 'Window Acquired — Probe aligned within anatomical target zone.';
      statusEl.style.color = 'var(--pl-success)';
    } else if (pct >= 65) {
      statusEl.textContent = 'Close — Fine-tune probe angulation and marker rotation.';
      statusEl.style.color = 'var(--pl-accent)';
    } else {
      statusEl.textContent = 'Move probe toward the green target ring on the thorax.';
      statusEl.style.color = 'var(--pl-text-muted)';
    }
  }

  setLayerVisibility(key, visible) {
    if (this.layerGroups[key]) {
      this.layerGroups[key].visible = visible;
    }
  }

  setCameraView(view) {
    if (!this.camera || !this.controls) return;
    const views = {
      anterior: [0.0, 0.2, 3.1],
      left: [2.7, 0.25, 1.4],
      right: [-2.7, 0.25, 1.4],
      superior: [0.0, 2.5, 1.8],
      reset: [0.35, 0.35, 3.15]
    };
    const pos = views[view] || views.reset;
    this.camera.position.set(...pos);
    this.controls.target.set(0, 0.08, 0.08);
    this.controls.update();
  }

  handleResize() {
    if (!this.host || !this.renderer || !this.camera) return;
    const w = this.host.clientWidth || 320;
    const h = this.host.clientHeight || 300;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.applyQualitySettings();
  }

  startLoop() {
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      if (this.isPaused) return;

      const dt = Math.min(this.clock.getDelta(), 0.05);

      // Subtle physiological cardiac motion
      if (this.heartBeatGroup && !this.reducedMotion) {
        const t = this.clock.elapsedTime * 2.4;
        const pulse = 1 + Math.sin(t) * 0.022;
        this.heartBeatGroup.scale.set(pulse, pulse, pulse);
      }

      // Smooth probe preset interpolation
      if (this.probeState.animating) {
        const alpha = Math.min(1, dt * 8);
        this.probeState.pos.lerp(this.probeState.targetPos, alpha);
        this.probeState.rotDeg.rx += (this.probeState.targetRot.rx - this.probeState.rotDeg.rx) * alpha;
        this.probeState.rotDeg.ry += (this.probeState.targetRot.ry - this.probeState.rotDeg.ry) * alpha;
        this.probeState.rotDeg.rz += (this.probeState.targetRot.rz - this.probeState.rotDeg.rz) * alpha;
        this.applyProbeTransform();
        if (this.probeState.pos.distanceTo(this.probeState.targetPos) < 0.004) {
          this.probeState.pos.copy(this.probeState.targetPos);
          this.probeState.rotDeg = { ...this.probeState.targetRot };
          this.probeState.animating = false;
          this.applyProbeTransform();
          this.updateGuidedScore();
        }
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  exposeDebugHook() {
    window.__ECHO_3D_LAB__ = {
      presetCount: ECHO_3D_PRESETS.length,
      getActivePreset: () => this.activePreset.id,
      selectPreset: (id, snap = true) => this.selectPreset(id, { snapProbe: snap }),
      setMode: (m) => this.setMode(m),
      getProbePos: () => this.probeState.pos.toArray(),
      hasWebGL: Boolean(this.renderer)
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new EchoProbeLab3D();
});
