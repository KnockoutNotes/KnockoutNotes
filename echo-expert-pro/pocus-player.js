/* ==========================================================================
   ECHO EXPERT PRO — Unified POCUS Video & Educational Animation Player
   Supports lazy-loaded clinical videos (.webm/.ogv), clinical stills (.gif/.jpg),
   and labelled educational canvas animations when clinical video is unavailable.
   ========================================================================== */
(function () {
  "use strict";

  const animLoops = new WeakMap();

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stopCanvasAnim(canvas) {
    const id = animLoops.get(canvas);
    if (id) {
      cancelAnimationFrame(id);
      animLoops.delete(canvas);
    }
  }

  function startEducationalAnimation(canvas, kind, caption) {
    stopCanvasAnim(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let phase = 0;

    function draw() {
      const W = canvas.width;
      const H = canvas.height;
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, H);

      // Sector frame
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(W / 2, 16);
      ctx.lineTo(30, H - 18);
      ctx.quadraticCurveTo(W / 2, H + 4, W - 30, H - 18);
      ctx.closePath();
      ctx.fillStyle = "#030b16";
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.clip();

      const t = reduced ? 0.5 : phase;

      if (kind === "lung-sliding" || kind === "lung-pneumothorax") {
        // Pleural line + A-lines + sliding shimmer or lung point
        const yPleura = 76;
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(40, yPleura);
        ctx.lineTo(W - 40, yPleura);
        ctx.stroke();

        // Shimmering ants along pleural line when sliding
        if (kind === "lung-sliding") {
          for (let x = 60; x < W - 60; x += 16) {
            const ox = Math.sin(t * 4 + x * 0.1) * 4;
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(x + ox, yPleura - 2, 6, 4);
          }
        } else {
          // Lung point boundary moving across screen
          const splitX = W * (0.45 + 0.14 * Math.sin(t * 1.8));
          for (let x = 60; x < splitX; x += 16) {
            const ox = Math.sin(t * 4 + x * 0.1) * 4;
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(x + ox, yPleura - 2, 6, 4);
          }
          ctx.strokeStyle = "#f43f5e";
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(splitX, yPleura - 14);
          ctx.lineTo(splitX, H - 20);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#fda4af";
          ctx.font = "700 10px sans-serif";
          ctx.fillText("LUNG POINT", splitX + 6, yPleura + 18);
        }

        // Reverberation A-lines
        [124, 172].forEach((ya, idx) => {
          ctx.strokeStyle = `rgba(226,232,240,${0.45 - idx * 0.15})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(55, ya);
          ctx.lineTo(W - 55, ya);
          ctx.stroke();
        });
      } else if (kind === "lung-blines") {
        // Vertical laser-like B-lines fanning from pleural line
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(40, 74);
        ctx.lineTo(W - 40, 74);
        ctx.stroke();

        [-52, -18, 16, 48].forEach((dx, i) => {
          const sway = Math.sin(t * 2.5 + i) * 6;
          const grad = ctx.createLinearGradient(0, 74, 0, H - 20);
          grad.addColorStop(0, "rgba(248, 250, 252, 0.9)");
          grad.addColorStop(1, "rgba(56, 189, 248, 0.25)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(W / 2 + dx, 74);
          ctx.lineTo(W / 2 + dx * 1.45 + sway, H - 20);
          ctx.stroke();
        });
      } else if (kind === "morison-fluid" || kind === "pelvic-fluid") {
        // Organ echogenic interface + expanding anechoic free fluid stripe
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.ellipse(W * 0.36, 128, 66, 42, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#94a3b8";
        ctx.stroke();

        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.ellipse(W * 0.65, 142, 50, 34, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Anechoic black fluid pocket pulsing gently
        const pulse = 5 + Math.sin(t * 2) * 2;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = pulse;
        ctx.beginPath();
        ctx.moveTo(W * 0.44, 96);
        ctx.quadraticCurveTo(W * 0.51, 134, W * 0.46, 174);
        ctx.stroke();

        ctx.fillStyle = "#7dd3fc";
        ctx.font = "700 10px sans-serif";
        ctx.fillText("ANECHOIC FREE FLUID", W * 0.48, 86);
      } else if (kind === "renal-hydro") {
        // Kidney outline with dilating anechoic calyces
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.ellipse(W / 2, 132, 82, 46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.stroke();

        const dil = 10 + Math.sin(t * 2) * 5;
        ctx.fillStyle = "#020617";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(W / 2, 132, 34 + dil * 0.4, dil, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#7dd3fc";
        ctx.font = "700 10px sans-serif";
        ctx.fillText("DILATED COLLECTING SYSTEM", W / 2 - 72, 198);
      } else {
        // Diaphragm M-mode excursion sine wave
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(35, 132);
        ctx.lineTo(W - 35, 132);
        ctx.stroke();

        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let x = 42; x < W - 42; x += 3) {
          const y = 132 + Math.sin((x * 0.055) - t * 3.2) * 28;
          if (x === 42) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = "#7dd3fc";
        ctx.font = "700 10px sans-serif";
        ctx.fillText("DIAPHRAGM M-MODE EXCURSION", W / 2 - 80, 82);
      }

      ctx.restore();

      ctx.fillStyle = "#fbbf24";
      ctx.font = "700 9.5px sans-serif";
      ctx.fillText("EDUCATIONAL ANIMATION – NOT A CLINICAL ULTRASOUND RECORDING", 14, H - 6);
      if (caption) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 9.5px sans-serif";
        ctx.fillText(caption.slice(0, 56), 14, 14);
      }

      if (!reduced) {
        phase += 0.03;
        animLoops.set(canvas, requestAnimationFrame(draw));
      }
    }

    draw();
  }

  function renderPlayerHTML(cfg) {
    const id = esc(cfg.id || "pocusPlayer");
    const title = esc(cfg.title || "Ultrasound View");
    const hasVideo = cfg.media && cfg.media.mimeType && cfg.media.mimeType.startsWith("video/");
    const hasImg = cfg.media && cfg.media.mimeType && cfg.media.mimeType.startsWith("image/");
    const isAnim = !hasVideo && !hasImg;
    const badgeText = isAnim
      ? "EDUCATIONAL ANIMATION – NOT A CLINICAL RECORDING"
      : "VERIFIED CLINICAL ACQUISITION";

    return `
      <div class="eep-player-shell" id="${id}" data-anim-kind="${esc(cfg.animKind || "diaphragm")}" data-anim-caption="${esc(title)}">
        <div class="eep-player-top">
          <div>
            <strong>${title}</strong>
            <span class="eep-player-badge ${isAnim ? "is-sim" : "is-clin"}">${badgeText}</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${cfg.compareLabel ? `<button type="button" class="eep-btn-ghost eep-btn-xs" data-player-compare="${id}">${esc(cfg.compareLabel)}</button>` : ""}
            <button type="button" class="eep-btn-ghost eep-btn-xs" data-player-fs="${id}">⛶ Fullscreen</button>
          </div>
        </div>
        <div class="eep-player-stage">
          ${hasVideo ? `
            <video class="eep-player-video" src="${esc(cfg.media.file)}" autoplay loop muted playsinline preload="metadata"></video>
          ` : hasImg ? `
            <img class="eep-player-img" src="${esc(cfg.media.file)}" alt="${title}" loading="lazy">
          ` : `
            <canvas class="eep-player-canvas" width="380" height="230" aria-label="${title} educational animation"></canvas>
          `}
          ${Array.isArray(cfg.labels) && cfg.labels.length ? `
            <div class="eep-player-overlays">
              ${cfg.labels.map(l => `<span class="eep-player-tag">${esc(l)}</span>`).join("")}
            </div>
          ` : ""}
        </div>
        ${hasVideo ? `
          <div class="eep-player-controls">
            <button type="button" class="eep-btn-ghost eep-btn-xs" data-player-play="${id}">❚❚ Pause</button>
            <input type="range" class="eep-player-seek" data-player-seek="${id}" min="0" max="100" step="0.5" value="0" aria-label="Seek video">
            <select class="eep-player-speed" data-player-speed="${id}" aria-label="Playback speed">
              <option value="0.5">0.5×</option>
              <option value="1" selected>1.0×</option>
              <option value="1.5">1.5×</option>
            </select>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;color:#cbd5e1;">
              <input type="checkbox" data-player-loop="${id}" checked> Loop
            </label>
          </div>
        ` : ""}
        <div class="eep-player-meta">
          ${cfg.media ? `
            <span>Source: ${esc(cfg.media.source)}</span>
            <span>License: ${esc(cfg.media.license)}</span>
          ` : `
            <span>Educational schematic animation illustrating probe/organ mechanics.</span>
            <span>CC0 / KnockoutNotes</span>
          `}
        </div>
      </div>
    `;
  }

  function hydratePlayers(rootEl) {
    const scope = rootEl || document;
    scope.querySelectorAll(".eep-player-shell").forEach((shell) => {
      const id = shell.id;
      const vid = shell.querySelector("video.eep-player-video");
      const canvas = shell.querySelector("canvas.eep-player-canvas");
      const playBtn = shell.querySelector(`[data-player-play="${id}"]`);
      const seek = shell.querySelector(`[data-player-seek="${id}"]`);
      const speed = shell.querySelector(`[data-player-speed="${id}"]`);
      const loopChk = shell.querySelector(`[data-player-loop="${id}"]`);
      const fsBtn = shell.querySelector(`[data-player-fs="${id}"]`);

      if (canvas) {
        startEducationalAnimation(canvas, shell.dataset.animKind, shell.dataset.animCaption);
      }

      if (vid && playBtn) {
        playBtn.addEventListener("click", () => {
          if (vid.paused) {
            vid.play().catch(() => {});
            playBtn.textContent = "❚❚ Pause";
          } else {
            vid.pause();
            playBtn.textContent = "▶ Play";
          }
        });
      }
      if (vid && seek) {
        vid.addEventListener("timeupdate", () => {
          if (vid.duration) seek.value = String((vid.currentTime / vid.duration) * 100);
        });
        seek.addEventListener("input", () => {
          if (vid.duration) vid.currentTime = (parseFloat(seek.value) / 100) * vid.duration;
        });
      }
      if (vid && speed) {
        speed.addEventListener("change", () => {
          vid.playbackRate = parseFloat(speed.value) || 1;
        });
      }
      if (vid && loopChk) {
        loopChk.addEventListener("change", () => {
          vid.loop = loopChk.checked;
        });
      }
      if (fsBtn) {
        fsBtn.addEventListener("click", () => {
          const active = shell.classList.toggle("is-fullscreen");
          fsBtn.textContent = active ? "✕ Exit" : "⛶ Fullscreen";
        });
      }
    });
  }

  window.KNPocusPlayer = {
    renderPlayerHTML,
    hydratePlayers,
    stopAllAnimations: function (rootEl) {
      (rootEl || document).querySelectorAll("canvas.eep-player-canvas").forEach(stopCanvasAnim);
    }
  };
})();
