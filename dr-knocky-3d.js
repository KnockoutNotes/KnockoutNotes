/**
 * DR. KNOCKY 3D — Interactive Rigged GLB Character Engine
 * Loads assets/models/drknocky.glb once via vendored Three.js + GLTFLoader.
 * Provides an AnimationMixer + procedural skeletal state machine:
 *   LOADING | ENTRANCE | IDLE | WALK | RUN | CLIMB | WAVE | THINKING | TALKING | CELEBRATE | SLEEP | CONCERNED
 */
(function (root) {
  "use strict";

  const MODEL_URL = "/assets/models/drknocky.glb";
  const THREE_URL = "/vendor/three/build/three.module.js";
  const GLTF_LOADER_URL = "/vendor/three/examples/jsm/loaders/GLTFLoader.js";
  const DRACO_LOADER_URL = "/vendor/three/examples/jsm/loaders/DRACOLoader.js";
  const DRACO_PATH = "/vendor/three/examples/jsm/libs/draco/gltf/";

  const STATES = {
    LOADING: "LOADING",
    ENTRANCE: "ENTRANCE",
    IDLE: "IDLE",
    WALK: "WALK",
    RUN: "RUN",
    CLIMB: "CLIMB",
    WAVE: "WAVE",
    THINKING: "THINKING",
    TALKING: "TALKING",
    CELEBRATE: "CELEBRATE",
    SLEEP: "SLEEP",
    CONCERNED: "CONCERNED"
  };

  class DrKnocky3DEngine {
    constructor() {
      this.THREE = null;
      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.canvas = null;
      this.container = null;
      this.model = null;
      this.mixer = null;
      this.actions = {};
      this.activeClipAction = null;
      this.bones = {};
      this.restPose = {};
      this.lights = {};

      this.state = STATES.LOADING;
      this.stateTimer = 0;
      this.stateDuration = 0;
      this.totalTime = 0;
      this.lastFrameTime = 0;
      this.lastRenderTime = 0;
      this.rafId = null;
      this.isMounted = false;
      this.isLoaded = false;
      this.isPaused = false;
      this.isDisposed = false;
      this.reducedMotion = false;

      // Cursor & interaction tracking
      this.pointerNorm = { x: 0, y: 0 };
      this.pointerActive = false;
      this.lastPointerMove = 0;
      this.lastWaveCooldown = 0;
      this.lastRandomCooldown = 0;
      this.lastActivityTime = performance.now();
      this.entranceCallback = null;
    }

    async init(containerEl, opts = {}) {
      if (!containerEl || this.isDisposed) return false;
      this.container = containerEl;
      if (this.isMounted && this.canvas && this.canvas.parentElement === containerEl) {
        return true;
      }

      // If already loaded once, re-attach existing canvas without reloading GLB
      if (this.isLoaded && this.canvas) {
        this.mountCanvas(containerEl);
        this.startLoop();
        return true;
      }

      this.reducedMotion = Boolean(
        root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
      this.entranceCallback = typeof opts.onEntranceComplete === "function" ? opts.onEntranceComplete : null;

      // Graceful WebGL capability check before loading Three.js/GLB
      try {
        const probe = document.createElement("canvas");
        const gl = probe.getContext("webgl2") || probe.getContext("webgl") || probe.getContext("experimental-webgl");
        if (!gl) return false;
      } catch (_) {
        return false;
      }

      try {
        const [THREE, gltfMod, dracoMod] = await Promise.all([
          import(THREE_URL),
          import(GLTF_LOADER_URL),
          import(DRACO_LOADER_URL)
        ]);
        this.THREE = THREE;

        const isMobile = (root.innerWidth || 1024) <= 768;
        const size = this.getViewportCanvasSize(containerEl);

        this.renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: !isMobile,
          powerPreference: "default",
          preserveDrawingBuffer: false
        });
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        this.renderer.setSize(size.w, size.h, false);
        if ("outputColorSpace" in this.renderer && THREE.SRGBColorSpace) {
          this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        }

        this.canvas = this.renderer.domElement;
        this.canvas.className = "dk-3d-canvas";
        this.canvas.setAttribute("aria-hidden", "true");

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(32, size.w / size.h, 0.1, 20);
        this.camera.position.set(0, 1.05, 3.65);
        this.camera.lookAt(0, 0.96, 0);

        this.setupLights();
        this.applyThemeLighting();

        const loader = new gltfMod.GLTFLoader();
        const dracoLoader = new dracoMod.DRACOLoader();
        dracoLoader.setDecoderPath(DRACO_PATH);
        loader.setDRACOLoader(dracoLoader);

        const gltf = await new Promise((resolve, reject) => {
          loader.load(MODEL_URL, resolve, undefined, reject);
        });
        dracoLoader.dispose();

        this.setupModel(gltf);
        this.mountCanvas(containerEl);
        this.bindEvents();

        this.isLoaded = true;
        this.isMounted = true;
        this.lastFrameTime = performance.now();

        if (opts.playEntrance && !this.reducedMotion) {
          this.setState(STATES.ENTRANCE, 2.4);
        } else {
          this.setState(STATES.IDLE);
          if (this.entranceCallback) this.entranceCallback();
        }

        this.startLoop();
        return true;
      } catch (err) {
        if (root.console && root.console.warn) {
          root.console.warn("Dr. Knocky 3D fallback to SVG:", err && err.message ? err.message : err);
        }
        return false;
      }
    }

    getViewportCanvasSize(el) {
      const rect = el ? el.getBoundingClientRect() : null;
      const w = Math.max(72, Math.round((rect && rect.width) || 92));
      const h = Math.max(82, Math.round((rect && rect.height) || 104));
      return { w, h };
    }

    mountCanvas(containerEl) {
      const fallbackSvg = containerEl.querySelector(".dk-mascot-svg");
      if (fallbackSvg) fallbackSvg.style.display = "none";
      if (!containerEl.contains(this.canvas)) {
        containerEl.insertBefore(this.canvas, containerEl.firstChild);
      }
      this.handleResize();
    }

    setupLights() {
      const THREE = this.THREE;
      this.lights.hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.35);
      this.lights.key = new THREE.DirectionalLight(0xffffff, 1.65);
      this.lights.key.position.set(1.8, 3.2, 3.0);
      this.lights.rim = new THREE.DirectionalLight(0x38bdf8, 0.95);
      this.lights.rim.position.set(-2.2, 2.0, -1.8);
      this.lights.fill = new THREE.DirectionalLight(0x2dd4bf, 0.55);
      this.lights.fill.position.set(1.5, 0.6, 2.0);

      this.scene.add(this.lights.hemi, this.lights.key, this.lights.rim, this.lights.fill);
    }

    applyThemeLighting() {
      if (!this.lights.hemi) return;
      const isDark = document.body.classList.contains("dark") || document.documentElement.classList.contains("dark");
      if (isDark) {
        this.lights.hemi.intensity = 1.45;
        this.lights.key.intensity = 1.6;
        this.lights.rim.intensity = 1.15;
        this.lights.fill.intensity = 0.65;
      } else {
        this.lights.hemi.intensity = 1.65;
        this.lights.key.intensity = 1.45;
        this.lights.rim.intensity = 0.65;
        this.lights.fill.intensity = 0.45;
      }
    }

    setupModel(gltf) {
      const THREE = this.THREE;
      this.model = gltf.scene;
      this.model.position.set(0, 0, 0);
      this.model.rotation.set(0, 0, 0);

      // Normalize materials so they never render pitch black or overexposed
      this.model.traverse((obj) => {
        if (obj.isMesh) {
          obj.frustumCulled = false;
          if (obj.material) {
            obj.material.needsUpdate = true;
          }
        }
        if (obj.isBone || obj.type === "Bone" || obj.name) {
          const boneNames = [
            "Hips", "Spine", "Spine01", "Spine02", "neck", "Head",
            "LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand",
            "RightShoulder", "RightArm", "RightForeArm", "RightHand",
            "LeftUpLeg", "LeftLeg", "RightUpLeg", "RightLeg"
          ];
          if (boneNames.includes(obj.name) && !this.bones[obj.name]) {
            this.bones[obj.name] = obj;
            this.restPose[obj.name] = {
              q: obj.quaternion.clone(),
              p: obj.position.clone()
            };
          }
        }
      });

      this.scene.add(this.model);

      // Setup AnimationMixer for real GLB clips ("walk", "run")
      this.mixer = new THREE.AnimationMixer(this.model);
      if (Array.isArray(gltf.animations)) {
        gltf.animations.forEach((clip) => {
          if (clip && clip.name) {
            const action = this.mixer.clipAction(clip);
            this.actions[clip.name.toLowerCase()] = action;
          }
        });
      }
    }

    setState(nextState, durationSec = 0) {
      if (!STATES[nextState] || this.isDisposed) return;
      if (this.state === nextState && durationSec === 0) return;

      this.state = nextState;
      this.stateTimer = 0;
      this.stateDuration = durationSec;
      this.lastActivityTime = performance.now();

      // Handle GLB clip crossfading for WALK and RUN
      const targetClipName = nextState === STATES.RUN ? "run"
        : (nextState === STATES.WALK || nextState === STATES.CLIMB || nextState === STATES.ENTRANCE ? "walk" : null);

      const nextAction = targetClipName && this.actions[targetClipName] ? this.actions[targetClipName] : null;
      if (this.activeClipAction && this.activeClipAction !== nextAction) {
        this.activeClipAction.fadeOut(0.28);
        this.activeClipAction = null;
      }
      if (nextAction && this.activeClipAction !== nextAction) {
        nextAction.reset();
        nextAction.setEffectiveTimeScale(nextState === STATES.CLIMB || nextState === STATES.ENTRANCE ? 0.75 : 1.0);
        nextAction.setEffectiveWeight(1.0);
        nextAction.fadeIn(0.25).play();
        this.activeClipAction = nextAction;
      }
    }

    /**
     * Apply a bounded Euler delta relative to a bone's rest quaternion.
     */
    setBoneOffset(boneName, rx, ry, rz, lerpAlpha = 0.18) {
      const bone = this.bones[boneName];
      const rest = this.restPose[boneName];
      if (!bone || !rest || !this.THREE) return;
      const THREE = this.THREE;
      const delta = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "XYZ"));
      const target = rest.q.clone().multiply(delta);
      bone.quaternion.slerp(target, lerpAlpha);
    }

    resetBonesToRest(lerpAlpha = 0.15) {
      Object.keys(this.bones).forEach((name) => {
        const bone = this.bones[name];
        const rest = this.restPose[name];
        if (bone && rest) {
          bone.quaternion.slerp(rest.q, lerpAlpha);
          bone.position.lerp(rest.p, lerpAlpha);
        }
      });
    }

    updateProceduralAnimation(dt) {
      const t = this.totalTime;
      const st = this.stateTimer;

      // Auto-complete timed states (ENTRANCE, WAVE, TALKING, CELEBRATE, CONCERNED)
      if (this.stateDuration > 0 && st >= this.stateDuration) {
        const finishedState = this.state;
        this.setState(STATES.IDLE);
        if (finishedState === STATES.ENTRANCE && this.entranceCallback) {
          this.entranceCallback();
          this.entranceCallback = null;
        }
      }

      // Transition to SLEEP after 45s of inactivity in IDLE
      if (this.state === STATES.IDLE && (performance.now() - this.lastActivityTime) > 45000) {
        this.setState(STATES.SLEEP);
      }

      // Occasional natural wave/weight-shift in IDLE (every ~14s)
      if (this.state === STATES.IDLE && !this.reducedMotion && (performance.now() - this.lastRandomCooldown) > 14000 && st > 6) {
        this.lastRandomCooldown = performance.now();
        if (Math.random() < 0.45) {
          this.setState(STATES.WAVE, 2.2);
          return;
        }
      }

      if (this.reducedMotion) {
        this.resetBonesToRest(0.2);
        return;
      }

      // When a GLB clip (WALK / RUN) is driving the skeleton, only add subtle cursor head tracking
      if (this.state === STATES.WALK || this.state === STATES.RUN) {
        if (this.pointerActive) {
          this.setBoneOffset("Head", this.pointerNorm.y * 0.12, this.pointerNorm.x * 0.22, 0, 0.15);
        }
        return;
      }

      // Reset toward rest pose before applying procedural layer
      this.resetBonesToRest(0.16);

      if (this.state === STATES.ENTRANCE || this.state === STATES.CLIMB) {
        // Climb up from bottom edge (y: -1.35 -> 0) and settle
        const p = Math.min(1, st / 1.45);
        const ease = 1 - Math.pow(1 - p, 3);
        if (this.model) {
          this.model.position.y = (1 - ease) * -1.35;
          this.model.rotation.x = (1 - ease) * 0.2;
        }
        if (p >= 1) {
          // Final wave at top of climb
          this.setBoneOffset("RightArm", -1.1, 0, -0.45, 0.25);
          this.setBoneOffset("RightForeArm", -0.7, 0, Math.sin(st * 9) * 0.35, 0.35);
          this.setBoneOffset("Head", -0.06, Math.sin(st * 4) * 0.08, 0.06, 0.2);
        }
        return;
      }

      if (this.model) {
        this.model.position.y = 0;
        this.model.rotation.x = 0;
      }

      if (this.state === STATES.IDLE) {
        // Breathing + subtle weight shift + cursor look-around
        const breath = Math.sin(t * 2.1);
        const sway = Math.sin(t * 0.85);
        this.setBoneOffset("Spine", breath * 0.035, sway * 0.03, sway * 0.02, 0.14);
        this.setBoneOffset("Spine01", breath * 0.02, 0, 0, 0.14);
        // Subtle natural arm hang
        this.setBoneOffset("LeftArm", 0.06, 0, 0.08 + breath * 0.02, 0.12);
        this.setBoneOffset("RightArm", 0.06, 0, -0.08 - breath * 0.02, 0.12);

        // Head follows cursor if recently moved, otherwise subtle look-around
        const cursorRecent = this.pointerActive && (performance.now() - this.lastPointerMove) < 5000;
        const headYaw = cursorRecent ? this.pointerNorm.x * 0.32 : Math.sin(t * 0.65) * 0.14;
        const headPitch = cursorRecent ? this.pointerNorm.y * 0.18 : Math.sin(t * 1.1) * 0.05;
        this.setBoneOffset("Head", headPitch, headYaw, Math.sin(t * 0.5) * 0.04, 0.14);
        this.setBoneOffset("neck", headPitch * 0.35, headYaw * 0.35, 0, 0.14);
      } else if (this.state === STATES.WAVE) {
        // Friendly right-hand wave
        this.setBoneOffset("RightShoulder", 0, 0, -0.15, 0.22);
        this.setBoneOffset("RightArm", -1.15, 0.15, -0.42, 0.24);
        this.setBoneOffset("RightForeArm", -0.65, 0, Math.sin(st * 10) * 0.38, 0.36);
        this.setBoneOffset("RightHand", 0, 0, Math.sin(st * 10) * 0.22, 0.36);
        this.setBoneOffset("Head", -0.05, Math.sin(st * 4) * 0.08, 0.08, 0.2);
      } else if (this.state === STATES.THINKING) {
        // Thoughtful hand-near-chin + head tilt while Gemini generates
        this.setBoneOffset("Head", 0.12, -0.16 + Math.sin(t * 1.4) * 0.06, 0.12, 0.18);
        this.setBoneOffset("Spine", 0.05, 0, 0.03, 0.15);
        this.setBoneOffset("RightArm", -0.85, 0.35, 0.12, 0.2);
        this.setBoneOffset("RightForeArm", -1.25, 0, 0.25, 0.22);
      } else if (this.state === STATES.TALKING) {
        // Conversational head nods + open gesture when answer arrives
        this.setBoneOffset("Head", Math.sin(t * 5.5) * 0.08, Math.sin(t * 2.2) * 0.1, 0, 0.22);
        this.setBoneOffset("RightArm", -0.35, 0.2, -0.18 + Math.sin(t * 4) * 0.08, 0.2);
        this.setBoneOffset("RightForeArm", -0.55, 0, 0.1, 0.2);
        this.setBoneOffset("LeftArm", -0.25, -0.15, 0.15, 0.2);
      } else if (this.state === STATES.CELEBRATE) {
        // Cheerful dual-arm raise + gentle bounce on study plan completion
        const bounce = Math.abs(Math.sin(st * 6.5)) * 0.14;
        if (this.model) this.model.position.y = bounce;
        this.setBoneOffset("LeftArm", -1.25, 0, 0.45, 0.25);
        this.setBoneOffset("RightArm", -1.25, 0, -0.45, 0.25);
        this.setBoneOffset("LeftForeArm", -0.4, 0, 0.15, 0.25);
        this.setBoneOffset("RightForeArm", -0.4, 0, -0.15, 0.25);
        this.setBoneOffset("Head", -0.1, Math.sin(st * 5) * 0.12, 0, 0.22);
      } else if (this.state === STATES.CONCERNED) {
        // Sympathetic head tilt + subtle shoulder shrug on API error
        this.setBoneOffset("Head", 0.1, 0.12, -0.14, 0.2);
        this.setBoneOffset("LeftShoulder", 0, 0, 0.14, 0.2);
        this.setBoneOffset("RightShoulder", 0, 0, -0.14, 0.2);
        this.setBoneOffset("LeftArm", -0.2, 0, 0.22, 0.2);
        this.setBoneOffset("RightArm", -0.2, 0, -0.22, 0.2);
      } else if (this.state === STATES.SLEEP) {
        const slowBreath = Math.sin(t * 1.1);
        this.setBoneOffset("Head", 0.22 + slowBreath * 0.03, 0, 0.08, 0.08);
        this.setBoneOffset("Spine", 0.08 + slowBreath * 0.025, 0, 0, 0.08);
      }
    }

    startLoop() {
      if (this.rafId || this.isDisposed) return;
      const tick = (now) => {
        if (this.isDisposed) return;
        this.rafId = root.requestAnimationFrame(tick);

        if (this.isPaused || document.hidden || !this.renderer || !this.scene || !this.camera) {
          this.lastFrameTime = now;
          return;
        }

        // Throttle idle/sleep rendering to save GPU/battery
        const minInterval = this.state === STATES.SLEEP ? 90 : (this.state === STATES.IDLE ? 33 : 16);
        if (now - this.lastRenderTime < minInterval) return;
        this.lastRenderTime = now;

        const dt = Math.min(0.08, Math.max(0.001, (now - this.lastFrameTime) / 1000));
        this.lastFrameTime = now;
        this.totalTime += dt;
        this.stateTimer += dt;

        if (this.mixer && (this.state === STATES.WALK || this.state === STATES.RUN || this.state === STATES.CLIMB || this.state === STATES.ENTRANCE)) {
          this.mixer.update(dt);
        }
        this.updateProceduralAnimation(dt);
        this.renderer.render(this.scene, this.camera);
      };
      this.rafId = root.requestAnimationFrame(tick);
    }

    pause() {
      this.isPaused = true;
    }

    resume() {
      this.isPaused = false;
      this.lastFrameTime = performance.now();
    }

    handleResize() {
      if (!this.renderer || !this.camera || !this.container) return;
      const { w, h } = this.getViewportCanvasSize(this.container);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      const isMobile = (root.innerWidth || 1024) <= 768;
      this.renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      this.renderer.setSize(w, h, false);
    }

    bindEvents() {
      if (this._eventsBound) return;
      this._eventsBound = true;

      root.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const now = performance.now();
        if (now - this.lastPointerMove < 40) return;
        this.lastPointerMove = now;
        this.lastActivityTime = now;
        if (this.state === STATES.SLEEP) this.setState(STATES.IDLE);

        const vw = root.innerWidth || 1280;
        const vh = root.innerHeight || 800;
        this.pointerNorm.x = Math.max(-1, Math.min(1, ((e.clientX / vw) - 0.78) * 2.2));
        this.pointerNorm.y = Math.max(-1, Math.min(1, ((e.clientY / vh) - 0.78) * 2.0));
        this.pointerActive = true;

        // Occasional wave when cursor approaches bottom-right mascot
        if (this.container && this.state === STATES.IDLE && (now - this.lastWaveCooldown) > 12000) {
          const r = this.container.getBoundingClientRect();
          const dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          if (dist < 140) {
            this.lastWaveCooldown = now;
            this.setState(STATES.WAVE, 2.0);
          }
        }
      }, { passive: true });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) this.pause();
        else this.resume();
      });

      root.addEventListener("resize", () => this.handleResize(), { passive: true });

      // Watch Light/Dark theme toggles
      if (typeof MutationObserver !== "undefined") {
        this._themeObs = new MutationObserver(() => this.applyThemeLighting());
        this._themeObs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
        this._themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      }
    }

    reactToTap() {
      if (!this.isLoaded) return;
      this.lastActivityTime = performance.now();
      if (this.state === STATES.SLEEP) this.setState(STATES.IDLE);
      this.setState(Math.random() < 0.35 ? STATES.CELEBRATE : STATES.WAVE, 1.8);
    }

    onQuestionSubmitted() {
      if (this.isLoaded) this.setState(STATES.THINKING);
    }

    onAnswerReceived(intent) {
      if (!this.isLoaded) return;
      if (intent === "study_plan" || intent === "research_plan" || intent === "checklist") {
        this.setState(STATES.CELEBRATE, 2.4);
      } else {
        this.setState(STATES.TALKING, 2.2);
      }
    }

    onError() {
      if (this.isLoaded) this.setState(STATES.CONCERNED, 2.2);
    }

    dispose() {
      this.isDisposed = true;
      if (this.rafId) root.cancelAnimationFrame(this.rafId);
      if (this._themeObs) this._themeObs.disconnect();
      if (this.mixer) this.mixer.stopAllAction();
      if (this.model) {
        this.model.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (m.map) m.map.dispose();
              if (m.normalMap) m.normalMap.dispose();
              if (m.roughnessMap) m.roughnessMap.dispose();
              if (m.metalnessMap) m.metalnessMap.dispose();
              m.dispose();
            });
          }
        });
      }
      if (this.renderer) this.renderer.dispose();
    }
  }

  root.KN_DR_KNOCKY_3D = new DrKnocky3DEngine();
  root.KN_DR_KNOCKY_3D_STATES = STATES;
})(window);
