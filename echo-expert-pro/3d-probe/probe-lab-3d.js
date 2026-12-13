import * as THREE from 'three';
import { OrbitControls } from '/vendor/three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from '/vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { ECHO_3D_PRESETS } from './probe-lab-presets.js';

const MODEL_SPECS = {
  ribcage: {
    url: '/assets/models/ribcage.glb',
    scale: 4.0,
    pos: [0, -0.53, 0],
    label: 'Rib Cage, Sternum & Thoracic Spine (ribcage.glb)',
    defaultOpacity: 1.0
  },
  heart: {
    url: '/assets/models/heart.glb',
    scale: 3.9,
    pos: [0.10, -0.05, 0.08],
    label: 'Heart — Unified Exterior Mesh (heart.glb)',
    defaultOpacity: 1.0
  },
  lungs: {
    url: '/assets/models/lungs.glb',
    scale: 3.45,
    pos: [0, -0.36, -0.02],
    label: 'Lungs — Bilateral Translucent Parenchyma (lungs.glb)',
    defaultOpacity: 0.40,
    transparent: true
  },
  liver: {
    url: '/assets/models/liver.glb',
    scale: 2.65,
    pos: [-0.14, -0.68, 0.06],
    label: 'Liver — Right Upper Quadrant Acoustic Window (liver.glb)',
    defaultOpacity: 1.0
  },
  kidney: {
    url: '/assets/models/kidney.glb',
    scale: 3.2,
    pos: [-0.24, -0.82, -0.14],
    label: 'Right Kidney — Single Unilateral Retroperitoneal Model (kidney.glb)',
    defaultOpacity: 1.0
  }
};

const ANATOMY_INFO = {
  chest: 'Chest Wall Contact Envelope — Translucent external surface guiding probe contact',
  ribcage: MODEL_SPECS.ribcage.label,
  heart: MODEL_SPECS.heart.label,
  lungs: MODEL_SPECS.lungs.label,
  liver: MODEL_SPECS.liver.label,
  kidney: MODEL_SPECS.kidney.label,
  probe: 'Phased-Array Transducer — Drag on chest surface or use orientation sliders'
};

class EchoProbeLab3D {
  constructor() {
    this.host = document.getElementById('plCanvasHost');
    this.tooltipEl = document.getElementById('plTooltip');
    this.fallbackEl = document.getElementById('plWebglFallback');
    this.loadingEl = document.getElementById('plLoadingPill');

    this.mode = 'free'; // 'free' | 'guided'
    this.pointerMode = 'probe'; // 'probe' | 'orbit'
    this.activePreset = ECHO_3D_PRESETS[0];
    this.isFreeExploration = false;
    this.guidedStepIndex = 0;
    this.qualityMode = 'auto';
    this.selectedLayer = 'heart';
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.probeState = {
      pos: new THREE.Vector3(...this.activePreset.pos),
      rotDeg: { ...this.activePreset.rotDeg },
      targetPos: new THREE.Vector3(...this.activePreset.pos),
      targetRot: { ...this.activePreset.rotDeg },
      animating: false
    };

    this.layerGroups = {};
    this.layerMaterials = {};
    this.layerOpacities = {
      chest: 0.14,
      ribcage: 1.0,
      heart: 1.0,
      lungs: 0.40,
      liver: 1.0,
      kidney: 1.0,
      probe: 1.0
    };
    this.loadedModels = new Set();
    this.loadingPromises = new Map();
    this.interactiveMeshes = [];
    this.clinicalManifest = { media: {} };

    this.isDraggingProbe = false;
    this.isPaused = false;
    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.initTheme();
    this.initUI();
    this.loadClinicalManifest();
    this.initThree();
    this.selectPreset(this.activePreset.id, { snapProbe: true });
    this.exposeDebugHook();
  }

  initTheme() {
    const saved = localStorage.getItem('kn_theme');
    if (saved === 'light') document.body.classList.add('pl-light');
    const themeBtn = document.getElementById('plThemeBtn');
    const syncLabel = () => {
      const isLight = document.body.classList.contains('pl-light');
      if (themeBtn) themeBtn.textContent = isLight ? 'Dark Mode' : 'Light Mode';
    };
    syncLabel();
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('pl-light');
        localStorage.setItem('kn_theme', document.body.classList.contains('pl-light') ? 'light' : 'dark');
        syncLabel();
      });
    }
  }

  async loadClinicalManifest() {
    try {
      const res = await fetch('/echo-expert-pro/3d-probe/assets/clinical-ultrasound/clinical-manifest.json');
      if (res.ok) {
        this.clinicalManifest = await res.json();
        this.renderUltrasoundMonitor();
      }
    } catch (e) {
      console.warn('Could not load clinical ultrasound manifest:', e);
    }
  }

  initUI() {
    // 12 Presets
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

    // Visual Mode selector (7 modes)
    const visSelect = document.getElementById('plVisualModeSelect');
    if (visSelect) {
      visSelect.addEventListener('change', () => this.applyVisualMode(visSelect.value));
    }

    // Mode tabs (Free vs Guided)
    document.querySelectorAll('[data-mode-tab]').forEach((btn) => {
      btn.addEventListener('click', () => this.setMode(btn.dataset.modeTab));
    });

    // Camera vs Probe interaction mode buttons
    document.querySelectorAll('[data-pointer-mode]').forEach((btn) => {
      btn.addEventListener('click', () => this.setPointerMode(btn.dataset.pointerMode));
    });

    // Camera quick views
    document.querySelectorAll('[data-cam-view]').forEach((btn) => {
      btn.addEventListener('click', () => this.setCameraView(btn.dataset.camView));
    });

    // Layer selection + show/hide
    document.querySelectorAll('[data-layer-toggle]').forEach((chk) => {
      chk.addEventListener('change', () => {
        this.setLayerVisibility(chk.dataset.layerToggle, chk.checked);
      });
    });

    document.querySelectorAll('[data-layer-select]').forEach((el) => {
      el.addEventListener('click', () => this.selectLayer(el.dataset.layerSelect));
    });

    // Selected Layer Opacity slider
    const opSlider = document.getElementById('plLayerOpacitySlider');
    if (opSlider) {
      opSlider.addEventListener('input', () => {
        const val = parseFloat(opSlider.value);
        this.setLayerOpacity(this.selectedLayer, val);
        const lbl = document.getElementById('plLayerOpacityVal');
        if (lbl) lbl.textContent = `${Math.round(val * 100)}%`;
      });
    }

    // Isolate / Restore / Reset Layers
    document.getElementById('plIsolateBtn')?.addEventListener('click', () => this.isolateSelectedLayer());
    document.getElementById('plRestoreLayersBtn')?.addEventListener('click', () => this.applyVisualMode('complete'));
    document.getElementById('plResetLayersBtn')?.addEventListener('click', () => this.applyVisualMode('complete'));

    // Probe sliders
    const bindSlider = (id, key, valId) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        this.probeState.animating = false;
        this.probeState.rotDeg[key] = parseFloat(el.value);
        const vEl = document.getElementById(valId);
        if (vEl) vEl.textContent = `${Math.round(this.probeState.rotDeg[key])}°`;
        this.applyProbeTransform();
        this.checkPresetProximity();
      });
    };
    bindSlider('plProbeRot', 'rz', 'plProbeRotVal');
    bindSlider('plProbeTiltX', 'rx', 'plProbeTiltXVal');
    bindSlider('plProbeTiltY', 'ry', 'plProbeTiltYVal');

    // Reset Probe
    document.getElementById('plResetProbeBtn')?.addEventListener('click', () => {
      this.selectPreset(this.activePreset.id, { snapProbe: true });
    });

    // Snap to target in Guided mode
    document.getElementById('plSnapTargetBtn')?.addEventListener('click', () => {
      this.isFreeExploration = false;
      this.animateProbeTo(this.activePreset.pos, this.activePreset.rotDeg);
    });

    // Step navigation
    document.getElementById('plPrevStepBtn')?.addEventListener('click', () => {
      this.guidedStepIndex = Math.max(0, this.guidedStepIndex - 1);
      this.renderSteps();
    });
    document.getElementById('plNextStepBtn')?.addEventListener('click', () => {
      const maxIdx = (this.activePreset.steps?.length || 1) - 1;
      this.guidedStepIndex = Math.min(maxIdx, this.guidedStepIndex + 1);
      this.renderSteps();
    });

    // Fullscreen 3D
    const fsBtn = document.getElementById('plFullscreenBtn');
    const centerPanel = document.getElementById('plCenterPanel');
    if (fsBtn && centerPanel) {
      fsBtn.addEventListener('click', () => {
        const active = centerPanel.classList.toggle('is-fullscreen');
        fsBtn.textContent = active ? 'Exit 3D Fullscreen' : 'Fullscreen 3D';
        this.handleResize();
      });
    }

    // Ultrasound Monitor controls
    const usPlayBtn = document.getElementById('plUsPlayBtn');
    const usLoopChk = document.getElementById('plUsLoopChk');
    const usSeek = document.getElementById('plUsSeek');
    const usFsBtn = document.getElementById('plUsFsBtn');
    const usMonitor = document.getElementById('plUsMonitor');

    usPlayBtn?.addEventListener('click', () => {
      const vid = document.getElementById('plUsVideo');
      if (!vid) return;
      if (vid.paused) {
        vid.play().catch(() => {});
        usPlayBtn.textContent = '❚❚ Pause';
      } else {
        vid.pause();
        usPlayBtn.textContent = '▶ Play';
      }
    });

    usLoopChk?.addEventListener('change', () => {
      const vid = document.getElementById('plUsVideo');
      if (vid) vid.loop = usLoopChk.checked;
    });

    usSeek?.addEventListener('input', () => {
      const vid = document.getElementById('plUsVideo');
      if (vid && vid.duration) {
        vid.currentTime = (parseFloat(usSeek.value) / 100) * vid.duration;
      }
    });

    usFsBtn?.addEventListener('click', () => {
      if (!usMonitor) return;
      const active = usMonitor.classList.toggle('is-fullscreen');
      usFsBtn.textContent = active ? 'Exit' : '⛶ Fullscreen';
    });

    // Desktop Panel collapse
    const workspace = document.getElementById('plWorkspace');
    document.getElementById('plToggleLeft')?.addEventListener('click', () => {
      const collapsed = document.getElementById('plLeftPanel').classList.toggle('is-collapsed');
      workspace.classList.toggle('left-collapsed', collapsed);
      this.handleResize();
    });
    document.getElementById('plToggleRight')?.addEventListener('click', () => {
      const collapsed = document.getElementById('plRightPanel').classList.toggle('is-collapsed');
      workspace.classList.toggle('right-collapsed', collapsed);
      this.handleResize();
    });

    // Quality selector
    document.getElementById('plQualitySelect')?.addEventListener('change', (e) => {
      this.qualityMode = e.target.value;
      this.applyQualitySettings();
    });
  }

  initThree() {
    if (!this.host) return;
    try {
      const width = this.host.clientWidth || 640;
      const height = this.host.clientHeight || 480;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(42, width / height, 0.08, 40);
      this.camera.position.set(0.25, 0.28, 2.75);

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
      this.controls.minDistance = 1.1;
      this.controls.maxDistance = 5.5;
      this.controls.target.set(0, 0.05, 0.05);

      this.gltfLoader = new GLTFLoader();

      this.buildLights();
      this.buildChestContactEnvelope();
      this.buildUltrasoundProbe();
      this.buildTargetRing();
      this.setPointerMode('probe');
      this.bindViewportEvents();

      window.addEventListener('resize', () => this.handleResize());
      document.addEventListener('visibilitychange', () => {
        this.isPaused = document.hidden;
      });

      this.startLoop();
      this.loadInitialAnatomy();
    } catch (err) {
      console.error('WebGL initialization failed:', err);
      if (this.fallbackEl) this.fallbackEl.classList.add('visible');
    }
  }

  async loadInitialAnatomy() {
    this.setLoadingStatus('Loading ribcage.glb & heart.glb...');
    await Promise.all([
      this.loadGlbModel('ribcage'),
      this.loadGlbModel('heart')
    ]);
    // Deferred load for lungs after primary cardiac models render
    this.setLoadingStatus('Loading lungs.glb...');
    await this.loadGlbModel('lungs');
    this.setLoadingStatus('');
  }

  setLoadingStatus(msg) {
    if (!this.loadingEl) return;
    if (msg) {
      this.loadingEl.textContent = msg;
      this.loadingEl.style.display = 'inline-flex';
    } else {
      this.loadingEl.style.display = 'none';
    }
  }

  loadGlbModel(key) {
    if (this.loadedModels.has(key)) return Promise.resolve(this.layerGroups[key]);
    if (this.loadingPromises.has(key)) return this.loadingPromises.get(key);

    const spec = MODEL_SPECS[key];
    if (!spec || !this.gltfLoader) return Promise.resolve(null);

    const statusBadge = document.getElementById(`plStatus-${key}`);
    if (statusBadge) statusBadge.textContent = 'Loading...';

    const p = new Promise((resolve) => {
      this.gltfLoader.load(
        spec.url,
        (gltf) => {
          const root = gltf.scene;
          root.scale.setScalar(spec.scale);
          root.position.set(...spec.pos);

          const mats = [];
          root.traverse((obj) => {
            if (obj.isMesh) {
              obj.frustumCulled = true;
              obj.userData.anatomy = key;
              this.interactiveMeshes.push(obj);
              if (obj.material) {
                const mat = obj.material.clone();
                mat.transparent = true;
                mat.opacity = spec.defaultOpacity;
                if (spec.transparent) {
                  mat.depthWrite = false;
                }
                obj.material = mat;
                mats.push(mat);
              }
            }
          });

          this.layerGroups[key] = root;
          this.layerMaterials[key] = mats;
          this.loadedModels.add(key);
          this.scene.add(root);

          // Apply current checkbox visibility
          const chk = document.querySelector(`[data-layer-toggle="${key}"]`);
          if (chk) root.visible = chk.checked;
          if (statusBadge) statusBadge.textContent = 'Loaded';
          resolve(root);
        },
        undefined,
        (err) => {
          console.error(`Failed to load ${spec.url}:`, err);
          if (statusBadge) statusBadge.textContent = 'Load error';
          resolve(null);
        }
      );
    });

    this.loadingPromises.set(key, p);
    return p;
  }

  applyQualitySettings() {
    if (!this.renderer) return;
    const isMobile = window.innerWidth <= 768;
    let dpr = window.devicePixelRatio || 1;
    if (this.qualityMode === 'low') dpr = 1;
    else if (this.qualityMode === 'balanced' || (this.qualityMode === 'auto' && isMobile)) dpr = Math.min(dpr, 1.5);
    else dpr = Math.min(dpr, 2);
    this.renderer.setPixelRatio(dpr);
  }

  buildLights() {
    this.scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.25));

    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(2.4, 3.0, 3.4);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.8);
    rim.position.set(-2.5, 1.4, -2.0);
    this.scene.add(rim);

    const fill = new THREE.PointLight(0x22d3ee, 0.55, 8);
    fill.position.set(0, -0.8, 2.2);
    this.scene.add(fill);
  }

  buildChestContactEnvelope() {
    const chestGroup = new THREE.Group();
    const chestMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: this.layerOpacities.chest,
      roughness: 0.48,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const torsoGeo = new THREE.CylinderGeometry(0.45, 0.41, 1.48, 36, 12, false);
    torsoGeo.scale(1.06, 1.0, 0.72);
    const torsoMesh = new THREE.Mesh(torsoGeo, chestMat);
    torsoMesh.position.set(0, 0.08, 0.02);
    torsoMesh.userData.anatomy = 'chest';
    chestGroup.add(torsoMesh);

    this.chestProxy = torsoMesh;
    this.layerGroups.chest = chestGroup;
    this.layerMaterials.chest = [chestMat];
    this.interactiveMeshes.push(torsoMesh);
    this.scene.add(chestGroup);
  }

  buildUltrasoundProbe() {
    this.probeGroup = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.35 });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.55,
      roughness: 0.25
    });

    const handleGeo = new THREE.CylinderGeometry(0.032, 0.044, 0.21, 16);
    handleGeo.rotateX(Math.PI / 2);
    const handle = new THREE.Mesh(handleGeo, bodyMat);
    handle.position.set(0, 0, 0.125);
    handle.userData.anatomy = 'probe';
    this.probeGroup.add(handle);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.045), bodyMat);
    head.position.set(0, 0, 0.022);
    head.userData.anatomy = 'probe';
    this.probeGroup.add(head);

    // Orientation Marker
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.028, 0.026), accentMat);
    marker.position.set(0.042, 0, 0.032);
    marker.userData.anatomy = 'probe';
    this.probeGroup.add(marker);

    // Contact point ring
    const contactDot = new THREE.Mesh(
      new THREE.RingGeometry(0.014, 0.024, 20),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
    );
    contactDot.position.set(0, 0, 0.002);
    this.probeGroup.add(contactDot);

    // Scanning Plane Fan
    const fanShape = new THREE.Shape();
    fanShape.moveTo(0, 0);
    fanShape.lineTo(-0.30, -0.68);
    fanShape.quadraticCurveTo(0, -0.76, 0.30, -0.68);
    fanShape.closePath();

    const fanGeo = new THREE.ShapeGeometry(fanShape, 16);
    fanGeo.rotateX(Math.PI / 2);
    const fanMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.probeGroup.add(new THREE.Mesh(fanGeo, fanMat));
    this.probeGroup.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(fanGeo),
      new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.72 })
    ));

    this.layerGroups.probe = this.probeGroup;
    this.interactiveMeshes.push(handle, head, marker);
    this.scene.add(this.probeGroup);
  }

  buildTargetRing() {
    this.targetRing = new THREE.Mesh(
      new THREE.RingGeometry(0.055, 0.078, 28),
      new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    this.targetRing.visible = false;
    this.scene.add(this.targetRing);
  }

  setPointerMode(mode) {
    this.pointerMode = mode === 'orbit' ? 'orbit' : 'probe';
    document.querySelectorAll('[data-pointer-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pointerMode === this.pointerMode);
    });
    if (this.host) {
      this.host.classList.toggle('mode-probe', this.pointerMode === 'probe');
    }
    if (this.controls) {
      if (this.pointerMode === 'probe') {
        // Desktop: Right-click rotates camera, wheel zooms; Mobile: 2-finger pinch/orbit
        this.controls.mouseButtons = {
          LEFT: null,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.ROTATE
        };
        this.controls.touches = {
          ONE: null,
          TWO: THREE.TOUCH.DOLLY_ROTATE
        };
      } else {
        this.controls.mouseButtons = {
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN
        };
        this.controls.touches = {
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_PAN
        };
      }
    }
  }

  bindViewportEvents() {
    const dom = this.renderer.domElement;

    const hitChestSurface = (clientX, clientY) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      // Temporarily ensure chestProxy is raycastable even if visually hidden
      const prevVis = this.layerGroups.chest.visible;
      this.layerGroups.chest.visible = true;
      const hits = this.raycaster.intersectObject(this.chestProxy, false);
      this.layerGroups.chest.visible = prevVis;
      return hits;
    };

    const onPointerDown = (e) => {
      if (e.button === 2) return; // Right-click reserved for camera orbit/pan
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      const probeHits = this.raycaster.intersectObject(this.probeGroup, true);
      if (this.pointerMode === 'probe' || probeHits.length > 0 || e.shiftKey) {
        this.isDraggingProbe = true;
        this.controls.enabled = false;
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
        const hits = hitChestSurface(e.clientX, e.clientY);
        if (hits.length > 0) {
          const hit = hits[0];
          this.probeState.animating = false;
          this.probeState.pos.copy(hit.point).addScaledVector(hit.face.normal, 0.01);
          this.applyProbeTransform();
          this.checkPresetProximity();
        }
        return;
      }

      // Hover tooltip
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
        if (dom.releasePointerCapture) {
          try { dom.releasePointerCapture(e.pointerId); } catch (_) {}
        }
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  applyProbeTransform() {
    if (!this.probeGroup) return;
    this.probeGroup.position.copy(this.probeState.pos);
    const rx = THREE.MathUtils.degToRad(this.probeState.rotDeg.rx);
    const ry = THREE.MathUtils.degToRad(this.probeState.rotDeg.ry);
    const rz = THREE.MathUtils.degToRad(this.probeState.rotDeg.rz);
    this.probeGroup.rotation.set(rx, ry, rz, 'YXZ');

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
      this.checkPresetProximity();
      return;
    }
    this.probeState.animating = true;
  }

  async selectPreset(presetId, { snapProbe = true } = {}) {
    const preset = ECHO_3D_PRESETS.find((p) => p.id === presetId) || ECHO_3D_PRESETS[0];
    this.activePreset = preset;
    this.guidedStepIndex = 0;

    // On-demand load liver if Subcostal preset selected
    if (preset.group === 'Subcostal' && !this.loadedModels.has('liver')) {
      this.setLoadingStatus('Loading liver.glb for Subcostal window...');
      await this.loadGlbModel('liver');
      this.setLoadingStatus('');
      const liverChk = document.querySelector('[data-layer-toggle="liver"]');
      if (liverChk) {
        liverChk.checked = true;
        this.setLayerVisibility('liver', true);
      }
    }

    document.querySelectorAll('[data-preset-id]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.presetId === preset.id);
    });

    if (this.targetRing) {
      this.targetRing.position.set(preset.pos[0], preset.pos[1], preset.pos[2] + 0.02);
      this.targetRing.visible = this.mode === 'guided';
    }

    if (snapProbe) {
      this.isFreeExploration = false;
      this.animateProbeTo(preset.pos, preset.rotDeg);
    }

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText('plSelectedViewName', preset.name);
    setText('plMobileViewName', preset.name);
    setText('plWindowBadge', preset.windowLabel);
    setText('plMarkerText', preset.markerText);

    const structBox = document.getElementById('plStructuresList');
    if (structBox) {
      structBox.innerHTML = preset.structures.map((s) => `<span class="pl-chip">${s}</span>`).join('');
    }

    // Update educational schematic drawer (explicitly separated from clinical display)
    const schemImg = document.getElementById('plSchematicImg');
    if (schemImg) {
      schemImg.src = `/echo-expert-pro/3d-probe/assets/ultrasound/${preset.id}.svg`;
      schemImg.alt = `${preset.name} anatomical schematic illustration`;
    }

    this.renderSteps();
    this.checkPresetProximity();
    this.renderUltrasoundMonitor();
  }

  checkPresetProximity() {
    const targetPos = new THREE.Vector3(...this.activePreset.pos);
    const dist = this.probeState.pos.distanceTo(targetPos);

    const angDiff = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
    const errRx = angDiff(this.probeState.rotDeg.rx, this.activePreset.rotDeg.rx);
    const errRy = angDiff(this.probeState.rotDeg.ry, this.activePreset.rotDeg.ry);
    const errRz = angDiff(this.probeState.rotDeg.rz, this.activePreset.rotDeg.rz);
    const meanAngleErr = (errRx + errRy + errRz) / 3;

    const wasFree = this.isFreeExploration;
    this.isFreeExploration = dist > 0.16 && !this.probeState.animating;
    if (wasFree !== this.isFreeExploration) {
      this.renderUltrasoundMonitor();
    }

    const scoreEl = document.getElementById('plMatchScore');
    const barEl = document.getElementById('plMatchBar');
    const statusEl = document.getElementById('plMatchStatus');
    if (scoreEl && barEl && statusEl) {
      const posScore = Math.max(0, 1 - dist / 0.7);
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
  }

  renderUltrasoundMonitor() {
    const titleEl = document.getElementById('plUsMonitorTitle');
    const stageEl = document.getElementById('plUsStage');
    const attrEl = document.getElementById('plUsAttribution');
    const controlsEl = document.getElementById('plUsControls');
    if (!stageEl || !titleEl) return;

    if (this.isFreeExploration) {
      titleEl.textContent = 'Free Exploration Mode';
      stageEl.innerHTML = `<div class="pl-us-empty"><strong>Free exploration – no clinical ultrasound view mapped.</strong><br>Select a standard echocardiographic preset or align the probe to a target window to inspect its curated clinical cine loop.</div>`;
      if (attrEl) attrEl.textContent = 'Arbitrary probe positions do not synthesize acoustic ultrasound images.';
      if (controlsEl) controlsEl.style.display = 'none';
      return;
    }

    const media = this.clinicalManifest.media?.[this.activePreset.id];
    titleEl.textContent = this.activePreset.name;

    if (!media) {
      stageEl.innerHTML = `<div class="pl-us-empty"><strong>Clinical ultrasound cine loop not yet available.</strong><br>No verified permissively licensed clinical scan is stored for ${this.activePreset.name} yet.</div>`;
      if (attrEl) attrEl.textContent = 'Verified clinical acquisition pending. Educational anatomical schematic available below.';
      if (controlsEl) controlsEl.style.display = 'none';
      return;
    }

    const overlayHtml = `
      <div class="pl-us-overlay">
        ${this.activePreset.structures.slice(0, 4).map((s) => `<span class="pl-us-tag">${s}</span>`).join('')}
      </div>
    `;

    if (media.mimeType === 'video/webm') {
      stageEl.innerHTML = `
        <video id="plUsVideo" src="${media.file}" autoplay loop muted playsinline preload="metadata"></video>
        ${overlayHtml}
      `;
      if (controlsEl) controlsEl.style.display = 'flex';
      const vid = document.getElementById('plUsVideo');
      const seek = document.getElementById('plUsSeek');
      const playBtn = document.getElementById('plUsPlayBtn');
      if (playBtn) playBtn.textContent = '❚❚ Pause';
      if (vid && seek) {
        vid.addEventListener('timeupdate', () => {
          if (vid.duration) seek.value = String((vid.currentTime / vid.duration) * 100);
        });
      }
    } else {
      stageEl.innerHTML = `
        <img src="${media.file}" alt="${media.title}" loading="lazy">
        ${overlayHtml}
      `;
      if (controlsEl) controlsEl.style.display = 'none';
    }

    if (attrEl) {
      attrEl.innerHTML = `<span>Source: ${media.source}</span><span>License: ${media.license}</span>`;
    }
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
      this.targetRing.position.set(this.activePreset.pos[0], this.activePreset.pos[1], this.activePreset.pos[2] + 0.02);
      this.targetRing.visible = this.mode === 'guided';
    }
    if (this.mode === 'guided') {
      const targetPos = new THREE.Vector3(...this.activePreset.pos);
      if (this.probeState.pos.distanceTo(targetPos) < 0.14) {
        this.probeState.pos.set(0.0, 0.36, 0.33);
        this.probeState.rotDeg = { rx: 0, ry: 0, rz: 0 };
        this.probeState.animating = false;
        this.applyProbeTransform();
      }
    }
    this.checkPresetProximity();
  }

  async setLayerVisibility(key, visible) {
    if (visible && MODEL_SPECS[key] && !this.loadedModels.has(key)) {
      this.setLoadingStatus(`Loading ${key}.glb...`);
      await this.loadGlbModel(key);
      this.setLoadingStatus('');
    }
    if (this.layerGroups[key]) {
      this.layerGroups[key].visible = visible;
    }
    const chk = document.querySelector(`[data-layer-toggle="${key}"]`);
    if (chk) chk.checked = visible;
  }

  setLayerOpacity(key, opacity) {
    this.layerOpacities[key] = opacity;
    const mats = this.layerMaterials[key];
    if (!mats) return;
    for (const m of mats) {
      m.transparent = true;
      m.opacity = opacity;
      m.depthWrite = opacity > 0.95 && key !== 'lungs' && key !== 'chest';
    }
    if (this.layerGroups[key]) {
      this.layerGroups[key].visible = opacity > 0.02;
    }
  }

  selectLayer(key) {
    this.selectedLayer = key;
    document.querySelectorAll('[data-layer-item]').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.layerItem === key);
    });
    // Subtle emissive highlight on selected layer
    for (const [k, mats] of Object.entries(this.layerMaterials)) {
      for (const m of mats) {
        if (m.emissive) {
          m.emissive.setHex(k === key ? 0x0e7490 : 0x000000);
          m.emissiveIntensity = k === key ? 0.32 : 0;
        }
      }
    }
    const slider = document.getElementById('plLayerOpacitySlider');
    const valLbl = document.getElementById('plLayerOpacityVal');
    const op = this.layerOpacities[key] ?? 1.0;
    if (slider) slider.value = String(op);
    if (valLbl) valLbl.textContent = `${Math.round(op * 100)}%`;
  }

  async isolateSelectedLayer() {
    for (const k of ['chest', 'ribcage', 'heart', 'lungs', 'liver', 'kidney']) {
      await this.setLayerVisibility(k, k === this.selectedLayer);
    }
  }

  async applyVisualMode(presetName) {
    const configs = {
      complete: { chest: 0.14, ribcage: 1.0, heart: 1.0, lungs: 0.40, liver: 0, kidney: 0 },
      skeleton: { chest: 0, ribcage: 1.0, heart: 0, lungs: 0, liver: 0, kidney: 0 },
      'heart-vessels': { chest: 0, ribcage: 0.18, heart: 1.0, lungs: 0, liver: 0, kidney: 0 },
      'heart-lungs': { chest: 0, ribcage: 0, heart: 1.0, lungs: 0.45, liver: 0, kidney: 0 },
      subcostal: { chest: 0.08, ribcage: 0.65, heart: 1.0, lungs: 0, liver: 1.0, kidney: 0 },
      'transparent-chest': { chest: 0.22, ribcage: 0.50, heart: 1.0, lungs: 0.32, liver: 0, kidney: 0 },
      abdominal: { chest: 0.08, ribcage: 0.40, heart: 0.35, lungs: 0, liver: 1.0, kidney: 1.0 }
    };
    const cfg = configs[presetName] || configs.complete;
    for (const [k, op] of Object.entries(cfg)) {
      const vis = op > 0.01;
      await this.setLayerVisibility(k, vis);
      if (vis) this.setLayerOpacity(k, op);
    }
    const visSel = document.getElementById('plVisualModeSelect');
    if (visSel) visSel.value = presetName;
  }

  setCameraView(view) {
    if (!this.camera || !this.controls) return;
    const views = {
      anterior: [0.0, 0.16, 2.75],
      left: [2.5, 0.2, 1.2],
      right: [-2.5, 0.2, 1.2],
      superior: [0.0, 2.3, 1.6],
      reset: [0.25, 0.28, 2.75]
    };
    const pos = views[view] || views.reset;
    this.camera.position.set(...pos);
    this.controls.target.set(0, 0.05, 0.05);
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
      requestAnimationFrame(tick);
      if (this.isPaused) return;
      const dt = Math.min(this.clock.getDelta(), 0.05);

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
          this.checkPresetProximity();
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
      getLoadedModels: () => Array.from(this.loadedModels),
      getActivePreset: () => this.activePreset.id,
      selectPreset: (id, snap = true) => this.selectPreset(id, { snapProbe: snap }),
      applyVisualMode: (m) => this.applyVisualMode(m),
      setMode: (m) => this.setMode(m),
      setPointerMode: (m) => this.setPointerMode(m),
      getProbePos: () => this.probeState.pos.toArray(),
      hasWebGL: Boolean(this.renderer)
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new EchoProbeLab3D();
});
