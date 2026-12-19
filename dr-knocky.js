/**
 * DR. KNOCKY — Integrated AI Medical Learning & Clinical Reference Companion
 * Tagline: "Your Knowledge. Your Cases. Your Clinical Companion."
 *
 * Powers both:
 *  - Site-wide floating assistant (bottom-right FAB + expandable drawer)
 *  - Full-screen /dr-knocky AI workspace
 */
(function (root) {
  "use strict";

  const MODES = [
    { id: "tutor", label: "🎓 Medical Tutor", desc: "Structured explanations from Beginner to Fellowship" },
    { id: "exam_attack", label: "🎯 Exam Attack", desc: "PYQs, MCQs & distractor analysis" },
    { id: "drug_assistant", label: "💊 Drug Assistant", desc: "Monographs, PK/PD & safe infusions" },
    { id: "calculator_assistant", label: "🧮 Calculator Assistant", desc: "Formulas, units & deterministic engines" },
    { id: "night_duty", label: "🌙 Night Duty Mode", desc: "Interactive ICU & OR case simulator" },
    { id: "echo_companion", label: "🫀 Echo Companion", desc: "Echo Expert Pro views & Doppler" },
    { id: "research_assistant", label: "🔬 Research Assistant", desc: "PICO, study design & biostatistics" },
    { id: "knowledge_navigator", label: "🧭 Knowledge Navigator", desc: "Discover KnockoutNotes resources" },
    { id: "guideline_assistant", label: "📋 Guideline Assistant", desc: "Guidelines, versions & evidence" },
    { id: "study_planner", label: "📅 Study Planner", desc: "Revision queue & weak-topic coaching" }
  ];

  const DR_KNOCKY_SVG = `<svg class="dk-mascot-svg" viewBox="0 0 90 96" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="dkSkin" cx="42%" cy="35%" r="60%">
        <stop offset="0%" stop-color="#fde2c8"/>
        <stop offset="70%" stop-color="#f4c49c"/>
        <stop offset="100%" stop-color="#dea378"/>
      </radialGradient>
      <linearGradient id="dkCoat" x1="20" y1="48" x2="70" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="65%" stop-color="#e2e8f0"/>
        <stop offset="100%" stop-color="#cbd5e1"/>
      </linearGradient>
      <linearGradient id="dkScrubs" x1="35" y1="52" x2="55" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#0d9488"/>
      </linearGradient>
      <linearGradient id="dkHair" x1="25" y1="10" x2="65" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <!-- Soft ground shadow -->
    <ellipse cx="45" cy="91" rx="24" ry="4" fill="#0284c7" opacity="0.22"/>
    <!-- Body & White Coat -->
    <g class="dk-mascot-body">
      <path d="M22 64c0-9 10-14 23-14s23 5 23 14v19c0 4-3 6-7 6H29c-4 0-7-2-7-6V64z" fill="url(#dkCoat)" stroke="#94a3b8" stroke-width="1.2"/>
      <!-- Cyan/Teal Scrubs V-neck -->
      <path d="M36 50l9 18 9-18H36z" fill="url(#dkScrubs)"/>
      <!-- Coat lapels -->
      <path d="M35 50l10 20-7 2-6-16 3-6z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.9"/>
      <path d="M55 50L45 70l7 2 6-16-3-6z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.9"/>
      <!-- Coat pocket & cyan badge -->
      <rect x="52" y="69" width="9" height="8" rx="1.5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.8"/>
      <rect x="53.5" y="67.5" width="6" height="3" rx="1" fill="#0d9488"/>
      <!-- Stethoscope -->
      <path d="M33 50c-3 8-2 17 4 21 5 3 11 3 16 0 6-4 7-13 4-21" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M33 50c-3 8-2 17 4 21 5 3 11 3 16 0 6-4 7-13 4-21" stroke="#38bdf8" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
      <circle cx="45" cy="74" r="4.2" fill="#2dd4bf" stroke="#0f172a" stroke-width="1.4"/>
      <circle cx="45" cy="74" r="1.8" fill="#f8fafc"/>
      <!-- Waving Hand -->
      <g class="dk-mascot-hand">
        <path d="M67 60c5-4 10-7 12-4 2 2-1 8-6 11" fill="url(#dkCoat)" stroke="#94a3b8" stroke-width="1"/>
        <circle cx="78" cy="56" r="4.5" fill="url(#dkSkin)" stroke="#d99b6c" stroke-width="0.8"/>
      </g>
    </g>
    <!-- Head -->
    <ellipse cx="25" cy="34" rx="3.2" ry="4.5" fill="#eab38c"/>
    <ellipse cx="65" cy="34" rx="3.2" ry="4.5" fill="#eab38c"/>
    <rect x="26" y="14" width="38" height="36" rx="18" fill="url(#dkSkin)" stroke="#d99b6c" stroke-width="0.9"/>
    <!-- Hair -->
    <path d="M25 28c0-11 9-17 20-17s20 6 20 17c-4-5-10-7-20-7s-16 2-20 7z" fill="url(#dkHair)"/>
    <!-- Head mirror / Cyan accent headband -->
    <circle cx="45" cy="17" r="4.8" fill="#38bdf8" stroke="#0f172a" stroke-width="1.2"/>
    <circle cx="45" cy="17" r="2" fill="#e0f2fe"/>
    <!-- Expressive Eyes -->
    <g class="dk-mascot-eye">
      <ellipse cx="37" cy="33" rx="3.1" ry="3.8" fill="#0f172a"/>
      <circle cx="38" cy="31.8" r="1.2" fill="#ffffff"/>
      <ellipse cx="53" cy="33" rx="3.1" ry="3.8" fill="#0f172a"/>
      <circle cx="54" cy="31.8" r="1.2" fill="#ffffff"/>
    </g>
    <!-- Eyebrows & Friendly Smile -->
    <path d="M33 27.5c2.2-1.5 5.2-1.5 7.2 0" stroke="#1e293b" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M49.8 27.5c2-1.5 5-1.5 7.2 0" stroke="#1e293b" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="32" cy="38.5" r="2.6" fill="#fb7185" opacity="0.32"/>
    <circle cx="58" cy="38.5" r="2.6" fill="#fb7185" opacity="0.32"/>
    <path d="M39.5 40.5c3 3.2 8 3.2 11 0" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`;

  const DR_KNOCKY_HEADER_ICON = `<svg viewBox="0 0 36 36" width="22" height="22" fill="none" aria-hidden="true">
    <circle cx="18" cy="18" r="16" fill="#38bdf8" fill-opacity="0.16" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="1.4"/>
    <path d="M12 11v6a6 6 0 0 0 12 0v-6" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
    <path d="M18 23v3a3 3 0 0 0 6 0v-2" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round"/>
    <circle cx="24" cy="22" r="2.2" fill="#2dd4bf"/>
  </svg>`;

  const ANON_CONV_KEY = "kn_dk_conversations_anon_v1";
  const ANON_SAVED_KEY = "kn_dk_saved_anon_v1";
  const MASCOT_DISMISS_KEY = "kn_dk_mascot_dismissed_v1";
  const MASCOT_GREETING_KEY = "kn_dk_last_greeting_v1";
  const MASCOT_ENTRANCE_SESSION_KEY = "kn_dk_entrance_done_v1";
  const MASCOT_ANIM_DISABLED_KEY = "kn_dk_disable_anim_v1";

  const state = {
    isOpen: false,
    isFullWorkspace: false,
    status: { online: false, isMock: true, mode: "mock", providerName: "mock", modelId: "", userTier: "public", streamingSupported: false },
    currentMode: "tutor",
    level: "postgraduate",
    detail: "quick",
    categoryFilter: "all",
    conversations: [],
    activeConvId: null,
    savedAnswers: [],
    isGenerating: false,
    abortController: null,
    pageContext: null,
    searchQuery: ""
  };

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[c]));
  }

  function safeParse(str, fallback) {
    try { return str ? JSON.parse(str) : fallback; } catch (_) { return fallback; }
  }

  function isLoggedIn() {
    return Boolean(root.KN_WORKSPACE && typeof root.KN_WORKSPACE.isLoggedIn === "function" && root.KN_WORKSPACE.isLoggedIn());
  }

  function getAuthHeaders() {
    const h = { "Content-Type": "application/json" };
    if (root.KN_WORKSPACE && typeof root.KN_WORKSPACE.getToken === "function") {
      const t = root.KN_WORKSPACE.getToken();
      if (t) h["Authorization"] = "Bearer " + t;
    }
    return h;
  }

  function getKnowledge() {
    return root.KN_DR_KNOCKY_KNOWLEDGE || null;
  }

  /**
   * Lightweight, XSS-safe Markdown renderer supporting headings, tables, lists, blockquotes, code, and links.
   */
  function renderMarkdown(md) {
    const raw = String(md || "");
    const lines = raw.split(/\r?\n/);
    let html = "";
    let inList = false;
    let inTable = false;

    const closeList = () => { if (inList) { html += "</ul>"; inList = false; } };
    const closeTable = () => { if (inTable) { html += "</tbody></table>"; inTable = false; } };

    const inlineFormat = (text) => {
      let s = esc(text);
      s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
        const cleanUrl = String(url || "").trim();
        const safeHref = /^(https?:\/\/|\/|[a-z0-9\-_]+\.html)/i.test(cleanUrl) ? cleanUrl : "#";
        return `<a href="${esc(safeHref)}">${label}</a>`;
      });
      return s;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        closeList();
        closeTable();
        continue;
      }

      // Table row
      if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
        closeList();
        const cells = trimmed.slice(1, -1).split("|").map(c => c.trim());
        if (cells.every(c => /^[-:]+$/.test(c))) continue; // separator row
        if (!inTable) {
          inTable = true;
          html += `<table><thead><tr>${cells.map(c => `<th>${inlineFormat(c)}</th>`).join("")}</tr></thead><tbody>`;
        } else {
          if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.onAnswerReceived === "function") {
            root.KN_DR_KNOCKY_3D.onAnswerReceived(retrieval?.classification?.intent);
          }
          html += `<tr>${cells.map(c => `<td>${inlineFormat(c)}</td>`).join("")}</tr>`;
        }
        continue;
      } else {
        closeTable();
      }

      if (trimmed.startsWith("### ")) {
        closeList();
        html += `<h3>${inlineFormat(trimmed.slice(4))}</h3>`;
      } else if (trimmed.startsWith("#### ")) {
        closeList();
        html += `<h4>${inlineFormat(trimmed.slice(5))}</h4>`;
      } else if (trimmed.startsWith("> ")) {
        closeList();
        html += `<blockquote>${inlineFormat(trimmed.slice(2))}</blockquote>`;
      } else if (/^[-*•]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
        if (!inList) { html += "<ul>"; inList = true; }
        const content = trimmed.replace(/^([-*•]|\d+\.)\s+/, "");
        html += `<li>${inlineFormat(content)}</li>`;
      } else if (trimmed === "---") {
        closeList();
        html += `<hr style="border:none;border-top:1px solid var(--dk-border);margin:8px 0;">`;
      } else {
        closeList();
        html += `<p>${inlineFormat(trimmed)}</p>`;
      }
    }
    closeList();
    closeTable();
    return html;
  }

  function createGreetingMessage() {
    const ctx = state.pageContext;
    const contextHint = ctx && ctx.title && ctx.type !== "general"
      ? `\n\nI see you're currently on **${ctx.title}**. Ask me anything about it, or pick a mode above!`
      : "";
    return {
      id: "msg_welcome_" + Date.now(),
      role: "assistant",
      mode: state.currentMode,
      content: `Hey, doctor! I'm **Dr. Knocky** — *Your Knowledge. Your Cases. Your Clinical Companion.*\n\nWhat are we tackling today? ARDS, vasopressors, an echo finding, an ABG, or something that decided to go wrong during night duty?${contextHint}`,
      citations: [],
      createdAt: new Date().toISOString()
    };
  }

  function getActiveConversation() {
    let conv = state.conversations.find(c => c.id === state.activeConvId);
    if (!conv) {
      conv = {
        id: "conv_" + Date.now().toString(36),
        title: "New Consultation",
        mode: state.currentMode,
        isPinned: false,
        messages: [createGreetingMessage()],
        updatedAt: new Date().toISOString()
      };
      state.conversations.unshift(conv);
      state.activeConvId = conv.id;
    }
    return conv;
  }

  async function fetchStatus() {
    try {
      const res = await fetch("/api/dr-knocky/status", { headers: getAuthHeaders(), credentials: "include" });
      if (res.ok) {
        state.status = await res.json();
      }
    } catch (_) {
      state.status = { online: false, isMock: true, mode: "offline", providerName: "offline", modelId: "" };
    }
    updateStatusUI();
  }

  async function loadConversations() {
    if (isLoggedIn()) {
      try {
        const res = await fetch("/api/dr-knocky/conversations", { headers: getAuthHeaders(), credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.conversations) && data.conversations.length) {
            state.conversations = data.conversations;
            state.activeConvId = data.conversations[0].id;
            return;
          }
        }
      } catch (_) {}
    }
    const local = safeParse(localStorage.getItem(ANON_CONV_KEY), []);
    if (Array.isArray(local) && local.length) {
      state.conversations = local;
      state.activeConvId = local[0].id;
    } else {
      getActiveConversation();
    }
  }

  async function saveConversations(conv) {
    try {
      localStorage.setItem(ANON_CONV_KEY, JSON.stringify(state.conversations.slice(0, 25)));
    } catch (_) {}
    if (isLoggedIn() && conv) {
      try {
        await fetch("/api/dr-knocky/conversations", {
          method: "POST",
          headers: getAuthHeaders(),
          credentials: "include",
          body: JSON.stringify(conv)
        });
      } catch (_) {}
    }
  }

  async function sendMessage(userText) {
    const text = String(userText || "").trim();
    if (!text || state.isGenerating) return;

    const conv = getActiveConversation();
    if (conv.title === "New Consultation") {
      conv.title = text.slice(0, 48) + (text.length > 48 ? "…" : "");
    }
    conv.mode = state.currentMode;

    const userMsg = {
      id: "msg_u_" + Date.now(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString()
    };
    conv.messages.push(userMsg);
    conv.updatedAt = new Date().toISOString();

    state.isGenerating = true;
    state.abortController = new AbortController();
    renderAll();

    const knowledge = getKnowledge();
    if (knowledge && typeof knowledge.ensureKnowledgeLoaded === "function") {
      try { await knowledge.ensureKnowledgeLoaded(); } catch (_) {}
    }
    const resolved = (knowledge && typeof knowledge.resolveFollowUpQuery === "function")
      ? knowledge.resolveFollowUpQuery(text, conv.messages.filter(m => m.id !== userMsg.id && !m.id.startsWith("msg_welcome_")))
      : { effectiveQuery: text, inheritedTopic: "" };
    const effectiveQuery = resolved.effectiveQuery || text;

    const retrieval = knowledge
      ? knowledge.retrieveKnowledge(effectiveQuery, { mode: state.currentMode, categoryFilter: state.categoryFilter, limit: 7 })
      : { results: [], totalIndexed: 0 };

    const extRefs = knowledge && typeof knowledge.extractExternalReferences === "function"
      ? knowledge.extractExternalReferences(effectiveQuery, retrieval.results || [])
      : [];
    const intRes = knowledge && typeof knowledge.validateInternalResources === "function"
      ? knowledge.validateInternalResources(retrieval.results || [])
      : [];

    const assistantMsg = {
      id: "msg_a_" + Date.now(),
      role: "assistant",
      mode: state.currentMode,
      content: "",
      internalResources: intRes,
      externalReferences: extRefs,
      citations: intRes,
      isMock: Boolean(state.status.isMock),
      requestId: null,
      createdAt: new Date().toISOString()
    };
    conv.messages.push(assistantMsg);
    renderMessages();
    if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.onQuestionSubmitted === "function") {
      root.KN_DR_KNOCKY_3D.onQuestionSubmitted();
    }

    try {
      const payload = {
        mode: state.currentMode,
        level: state.level,
        detail: state.detail,
        stream: Boolean(state.status.streamingSupported),
        pageContext: state.pageContext,
        classification: retrieval.classification || null,
        platformCatalog: (knowledge && typeof knowledge.getPlatformCatalogSummary === "function")
          ? knowledge.getPlatformCatalogSummary()
          : null,
        evidence: retrieval.results || [],
        messages: conv.messages.filter(m => m.id !== assistantMsg.id && !m.id.startsWith("msg_welcome_")).slice(-12).map(m => ({
          role: m.role,
          content: m.content
        }))
      };

      const res = await fetch("/api/dr-knocky/chat", {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
        signal: state.abortController.signal
      });

      const contentType = res.headers.get("Content-Type") || "";
      if (contentType.includes("text/event-stream") && res.body) {
        assistantMsg.isMock = false;
        assistantMsg.requestId = res.headers.get("X-Dr-Knocky-Request-Id");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split("\n");
          buffer = parts.pop() || "";
          for (const line of parts) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const dataStr = trimmed.slice(5).trim();
            if (dataStr === "[DONE]") continue;
            try {
              const json = JSON.parse(dataStr);
              const delta = json?.choices?.[0]?.delta?.content || "";
              if (delta) {
                assistantMsg.content += delta;
                updateLastAssistantBubble(assistantMsg.content);
              }
            } catch (_) {}
          }
        }
        if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.onAnswerReceived === "function") {
          root.KN_DR_KNOCKY_3D.onAnswerReceived(retrieval?.classification?.intent);
        }
      } else {
        const data = await res.json();
        if (!res.ok) {
          if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.onError === "function") {
            root.KN_DR_KNOCKY_3D.onError();
          }
          state.lastErrorState = (data.code === "QUOTA_EXHAUSTED" || res.status === 429) ? "quota_exhausted" : "unavailable";
          if (knowledge && state.status.localFallbackEnabled !== false) {
            const fallbackSynth = knowledge.synthesizeLocalResponse({
              query: effectiveQuery,
              mode: state.currentMode,
              level: state.level,
              detail: state.detail,
              retrieval,
              pageContext: state.pageContext
            });
            assistantMsg.isMock = true;
            assistantMsg.content = `> *Provider unavailable (${esc(data.code || res.status)}) — falling back to Local Knowledge Mode.*\n\n` + fallbackSynth.content;
            assistantMsg.internalResources = fallbackSynth.internalResources || [];
            assistantMsg.externalReferences = fallbackSynth.externalReferences || [];
            assistantMsg.sourceDetails = fallbackSynth.sourceDetails || [];
          } else {
          if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.onAnswerReceived === "function") {
            root.KN_DR_KNOCKY_3D.onAnswerReceived(retrieval?.classification?.intent);
          }
            assistantMsg.content = `**Notice (${esc(data.code || res.status)}):** ${esc(data.error || "Unable to complete request.")}`;
          }
        } else if (data.isMock) {
          if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.onAnswerReceived === "function") {
            root.KN_DR_KNOCKY_3D.onAnswerReceived(retrieval?.classification?.intent);
          }
          state.lastErrorState = null;
          assistantMsg.isMock = true;
          assistantMsg.requestId = data.requestId;
          if (knowledge) {
            const synth = knowledge.synthesizeLocalResponse({
              query: effectiveQuery,
              mode: state.currentMode,
              level: state.level,
              detail: state.detail,
              retrieval,
              pageContext: state.pageContext
            });
            assistantMsg.content = synth.content;
            assistantMsg.internalResources = synth.internalResources || [];
            assistantMsg.externalReferences = synth.externalReferences || [];
            assistantMsg.sourceDetails = synth.sourceDetails || [];
            assistantMsg.citations = synth.internalResources || [];
          } else {
          if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.onAnswerReceived === "function") {
            root.KN_DR_KNOCKY_3D.onAnswerReceived(retrieval?.classification?.intent);
          }
            assistantMsg.content = data.notice || "Local Knowledge Mode active.";
          }
        } else {
          if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.onAnswerReceived === "function") {
            root.KN_DR_KNOCKY_3D.onAnswerReceived(retrieval?.classification?.intent);
          }
          state.lastErrorState = null;
          assistantMsg.isMock = false;
          assistantMsg.requestId = data.requestId;
          assistantMsg.content = data.content || "";
          if (knowledge && retrieval && Array.isArray(retrieval.results)) {
            assistantMsg.internalResources = knowledge.validateInternalResources(retrieval.results).slice(0, 5);
            assistantMsg.externalReferences = knowledge.extractExternalReferences(effectiveQuery, retrieval.results);
            assistantMsg.citations = assistantMsg.internalResources;
          }
        }
      }
    } catch (err) {
      if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.onError === "function") {
        root.KN_DR_KNOCKY_3D.onError();
      }
      if (err && err.name === "AbortError") {
        assistantMsg.content += (assistantMsg.content ? "\n\n" : "") + "*[Generation stopped by user]*";
      } else if (knowledge) {
        // Offline / network fallback to local knowledge engine
        const synth = knowledge.synthesizeLocalResponse({
          query: effectiveQuery,
          mode: state.currentMode,
          level: state.level,
          detail: state.detail,
          retrieval,
          pageContext: state.pageContext
        });
        assistantMsg.isMock = true;
        assistantMsg.content = synth.content;
        assistantMsg.internalResources = synth.internalResources || [];
        assistantMsg.externalReferences = synth.externalReferences || [];
        assistantMsg.citations = synth.internalResources || [];
      } else {
        assistantMsg.content = "Network error while contacting Dr. Knocky. Your conversation is preserved.";
      }
    } finally {
      state.isGenerating = false;
      state.abortController = null;
      await saveConversations(conv);
      renderAll();
    }
  }

  function stopGeneration() {
    if (state.abortController) {
      state.abortController.abort();
    }
  }

  function regenerateLast() {
    const conv = getActiveConversation();
    const lastUser = [...conv.messages].reverse().find(m => m.role === "user");
    if (!lastUser) return;
    if (conv.messages[conv.messages.length - 1]?.role === "assistant") {
      conv.messages.pop();
    }
    sendMessage(lastUser.content);
  }

  async function submitFeedback(requestId, rating, mode) {
    try {
      await fetch("/api/dr-knocky/feedback", {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({ requestId, rating, mode })
      });
      if (root.KN_WORKSPACE && root.KN_WORKSPACE.showToast) {
        root.KN_WORKSPACE.showToast("Feedback recorded. Thank you!", "success");
      }
    } catch (_) {}
  }

  async function saveAnswer(msg) {
    const item = {
      id: "sav_" + Date.now().toString(36),
      conversationId: state.activeConvId,
      title: (msg.content || "Saved Answer").replace(/[#*`>]/g, "").slice(0, 60),
      mode: msg.mode || state.currentMode,
      content: msg.content,
      citations: msg.citations || [],
      createdAt: new Date().toISOString()
    };
    state.savedAnswers.unshift(item);
    try { localStorage.setItem(ANON_SAVED_KEY, JSON.stringify(state.savedAnswers.slice(0, 50))); } catch (_) {}
    if (isLoggedIn()) {
      try {
        await fetch("/api/dr-knocky/saved", {
          method: "POST",
          headers: getAuthHeaders(),
          credentials: "include",
          body: JSON.stringify(item)
        });
      } catch (_) {}
    }
    if (root.KN_WORKSPACE && root.KN_WORKSPACE.showToast) {
      root.KN_WORKSPACE.showToast("Answer saved to your Dr. Knocky library", "success");
    }
  }

  function exportActiveConversation() {
    const conv = getActiveConversation();
    const md = conv.messages.map(m => `## ${m.role === "user" ? "Doctor" : "Dr. Knocky"}\n\n${m.content}\n`).join("\n---\n\n");
    const blob = new Blob([`# ${conv.title}\n\n` + md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dr-knocky-${conv.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function getContainers() {
    if (state.isFullWorkspace) {
      return {
        messagesEl: document.getElementById("dkWsMessages"),
        inputEl: document.getElementById("dkWsInput"),
        sendBtn: document.getElementById("dkWsSendBtn"),
        modeSelect: document.getElementById("dkWsModeSelect"),
        levelSelect: document.getElementById("dkWsLevelSelect"),
        detailSelect: document.getElementById("dkWsDetailSelect"),
        followupsEl: document.getElementById("dkWsFollowups"),
        convListEl: document.getElementById("dkWsConvList"),
        noticeEl: document.getElementById("dkWsNotice")
      };
    }
    return {
      messagesEl: document.getElementById("dkMessages"),
      inputEl: document.getElementById("dkInput"),
      sendBtn: document.getElementById("dkSendBtn"),
      modeSelect: document.getElementById("dkModeSelect"),
      levelSelect: document.getElementById("dkLevelSelect"),
      detailSelect: document.getElementById("dkDetailSelect"),
      followupsEl: document.getElementById("dkFollowups"),
      convListEl: null,
      noticeEl: document.getElementById("dkNotice")
    };
  }

  function updateStatusUI() {
    const dot = document.getElementById("dkFabDot");
    const label = document.getElementById("dkStatusLabel");
    const { noticeEl } = getContainers();

    const isLive = Boolean(state.status.online && !state.status.isMock);
    const isOffline = state.status.mode === "offline" || (typeof navigator !== "undefined" && navigator.onLine === false);
    if (dot) {
      dot.classList.remove("online", "offline");
      if (isOffline) dot.classList.add("offline");
      else if (isLive && !state.lastErrorState) dot.classList.add("online");
    }
    if (label) {
      if (isOffline) label.textContent = "Offline Mode";
      else if (state.lastErrorState === "quota_exhausted") label.textContent = "API Quota Exhausted";
      else if (state.lastErrorState === "unavailable") label.textContent = "AI Temporarily Unavailable";
      else if (isLive && state.status.isGemini) label.textContent = `Gemini Connected (${state.status.modelId || "gemini-3.5-flash-lite"})`;
      else if (isLive) label.textContent = `Live AI (${state.status.modelId || state.status.providerName})`;
      else label.textContent = "Local Knowledge Mode";
    }
    if (noticeEl) {
      if (state.noticeDismissed) {
        noticeEl.style.display = "none";
      } else {
        noticeEl.style.display = "flex";
        const syncText = isLoggedIn() ? "Cloud-synced" : "Local session";
        const piiNote = " · Avoid patient-identifiable data";
        noticeEl.innerHTML = isOffline
          ? `<span>🔴 <strong>Offline Mode</strong> · Local index active${piiNote}</span><button type="button" class="dk-mini-btn" id="dkNoticeDismissBtn" aria-label="Dismiss status">✕</button>`
          : (state.lastErrorState === "quota_exhausted"
            ? `<span>🟠 <strong>API Quota Exhausted</strong> · Using Local Knowledge fallback${piiNote}</span><button type="button" class="dk-mini-btn" id="dkNoticeDismissBtn" aria-label="Dismiss status">✕</button>`
            : (isLive
              ? `<span>🟢 <strong>${state.status.isGemini ? "Gemini Connected" : "AI connected"}</strong> · ${esc(state.status.modelId)} · ${syncText}${piiNote}</span><button type="button" class="dk-mini-btn" id="dkNoticeDismissBtn" aria-label="Dismiss status">✕</button>`
              : `<span>🟡 <strong>Local knowledge only</strong> · ${syncText}${piiNote}</span><button type="button" class="dk-mini-btn" id="dkNoticeDismissBtn" aria-label="Dismiss status">✕</button>`));
        const dBtn = noticeEl.querySelector("#dkNoticeDismissBtn");
        if (dBtn) dBtn.addEventListener("click", () => { state.noticeDismissed = true; noticeEl.style.display = "none"; });
      }
    }
  }

  function updateLastAssistantBubble(markdownContent) {
    const { messagesEl } = getContainers();
    if (!messagesEl) return;
    const bubbles = messagesEl.querySelectorAll(".dk-msg.assistant .dk-bubble");
    const last = bubbles[bubbles.length - 1];
    if (last) {
      last.innerHTML = renderMarkdown(markdownContent);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  }

  function pillIconForType(type) {
    if (type === "drug") return "💊";
    if (type === "calculator") return "🧮";
    if (type === "echo" || type === "echo_case") return "🫀";
    if (type === "guideline" || type === "protocol") return "📋";
    return "📘";
  }

  function renderMessages() {
    const { messagesEl, sendBtn, followupsEl } = getContainers();
    if (!messagesEl) return;
    const conv = getActiveConversation();

    messagesEl.innerHTML = conv.messages.map((m, idx) => {
      const isUser = m.role === "user";

      // 1. Animated Internal KnockoutNotes Resource Pills (only if relevant resources exist)
      const allPills = (!isUser && Array.isArray(m.internalResources))
        ? m.internalResources
        : ((!isUser && Array.isArray(m.citations)) ? m.citations : []);
      const showAllPills = Boolean(m._showAllPills);
      const visiblePills = showAllPills ? allPills : allPills.slice(0, 4);
      const pillsHtml = visiblePills.length
        ? `<div class="dk-resource-pills" aria-label="Related KnockoutNotes resources">${visiblePills.map((p, pIdx) => `
            <a class="dk-resource-pill" style="--i:${pIdx}" href="${esc(p.route || "#")}">
              <span>${pillIconForType(p.type)}</span>
              <span>${esc(p.title)}</span>
            </a>`).join("")}${allPills.length > 4 ? `<button type="button" class="dk-resource-pill dk-resource-pill-more" style="--i:${visiblePills.length}" data-dk-toggle-pills="${esc(m.id)}">${showAllPills ? "Less" : `+ More (${allPills.length - 4})`}</button>` : ""}</div>`
        : "";

      // 2. Compact External References Section (max 3 by default, real external publications only)
      const allExt = (!isUser && Array.isArray(m.externalReferences)) ? m.externalReferences : [];
      const showAllRefs = Boolean(m._showAllRefs);
      const visibleExt = showAllRefs ? allExt : allExt.slice(0, 3);
      const extRefsHtml = (!isUser && idx > 0 && !state.isGenerating)
        ? `<div class="dk-ext-refs">
            <div class="dk-ext-refs-title">REFERENCES</div>
            ${visibleExt.length
              ? `<ul class="dk-ext-ref-list">${visibleExt.map(r => `
                  <li><a class="dk-ext-ref-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.citation)} ↗</a></li>`).join("")}</ul>
                 ${allExt.length > 3 ? `<button type="button" class="dk-mini-btn" style="margin-top:5px;" data-dk-toggle-refs="${esc(m.id)}">${showAllRefs ? "Hide extra references" : `View all references (${allExt.length})`}</button>` : ""}`
              : `<div>No verified external reference available for this answer.</div>`}
          </div>`
        : "";

      const srcDetails = (!isUser && Array.isArray(m.sourceDetails)) ? m.sourceDetails : [];
      const showSrc = Boolean(m._showSourceDetails);
      const srcHtml = (showSrc && srcDetails.length)
        ? `<div class="dk-ext-refs" style="margin-top:4px;"><div class="dk-ext-refs-title">SOURCE DETAILS</div><ul class="dk-ext-ref-list">${srcDetails.map(s => `<li>${esc(s.title)} · <em>${esc(s.category)}</em> (${esc(s.evidenceStatus)}, score ${s.score})</li>`).join("")}</ul></div>`
        : "";

      const hasRefs = allExt.length > 0;
      const actionsHtml = !isUser && idx > 0
        ? `<div class="dk-msg-actions">
            <button type="button" class="dk-mini-btn" data-dk-copy="${esc(m.id)}">Copy</button>
            ${hasRefs ? `<button type="button" class="dk-mini-btn" data-dk-copy-refs="${esc(m.id)}">Copy Refs</button>` : ""}
            <button type="button" class="dk-mini-btn" data-dk-expand-detail="${esc(m.id)}">Detailed</button>
            ${srcDetails.length ? `<button type="button" class="dk-mini-btn" data-dk-toggle-sources="${esc(m.id)}">${showSrc ? "Hide sources" : "View source details"}</button>` : ""}
            <button type="button" class="dk-mini-btn" data-dk-save="${esc(m.id)}">Save</button>
            <button type="button" class="dk-mini-btn" data-dk-fb="helpful" data-req="${esc(m.requestId || "")}">👍</button>
            <button type="button" class="dk-mini-btn" data-dk-fb="incorrect_medical" data-req="${esc(m.requestId || "")}" title="Report medical issue">⚠️</button>
          </div>`
        : "";

      return `<div class="dk-msg ${isUser ? "user" : "assistant"}" data-msg-id="${esc(m.id)}">
        <div class="dk-bubble">${isUser ? esc(m.content) : renderMarkdown(m.content || (state.isGenerating ? "Thinking…" : ""))}</div>
        ${pillsHtml}
        ${extRefsHtml}
        ${srcHtml}
        ${actionsHtml}
      </div>`;
    }).join("");

    if (state.isGenerating) {
      messagesEl.insertAdjacentHTML("beforeend", `<div class="dk-typing"><div class="dk-dots"><span></span><span></span><span></span></div><span>Dr. Knocky is analysing…</span></div>`);
    }

    messagesEl.scrollTop = messagesEl.scrollHeight;

    if (sendBtn) {
      sendBtn.textContent = state.isGenerating ? "Stop" : "Send";
      sendBtn.classList.toggle("stop", state.isGenerating);
    }

    const hasUserMessage = conv.messages.some(m => m.role === "user");
    if (followupsEl) {
      if (hasUserMessage || !state.pageContext || !Array.isArray(state.pageContext.suggestedPrompts)) {
        followupsEl.innerHTML = "";
        followupsEl.style.display = "none";
      } else {
        followupsEl.style.display = "";
        followupsEl.innerHTML = state.pageContext.suggestedPrompts.slice(0, 3).map(p =>
          `<button type="button" class="dk-chip-btn" data-dk-prompt="${esc(p)}">${esc(p)}</button>`
        ).join("");
      }
    }
  }

  function renderConversationList() {
    const { convListEl } = getContainers();
    if (!convListEl) return;
    const q = state.searchQuery.toLowerCase();
    const list = state.conversations.filter(c => !q || (c.title || "").toLowerCase().includes(q));
    convListEl.innerHTML = list.map(c => `
      <div class="dk-conv-item ${c.id === state.activeConvId ? "active" : ""}" data-conv-id="${esc(c.id)}">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${c.isPinned ? "📌 " : ""}${esc(c.title)}</span>
        <button type="button" class="dk-mini-btn" data-del-conv="${esc(c.id)}" title="Delete">✕</button>
      </div>
    `).join("");
  }

  function renderAll() {
    updateStatusUI();
    renderMessages();
    renderConversationList();
  }

  function isMascotDismissed() {
    try { return sessionStorage.getItem(MASCOT_DISMISS_KEY) === "1"; } catch (_) { return false; }
  }

  function setMascotDismissed(dismissed) {
    try {
      if (dismissed) sessionStorage.setItem(MASCOT_DISMISS_KEY, "1");
      else sessionStorage.removeItem(MASCOT_DISMISS_KEY);
    } catch (_) {}
    const wrap = document.getElementById("dkMascotWrap");
    const reopen = document.getElementById("dkReopenTab");
    const speech = document.getElementById("dkMascotSpeech");
    if (wrap) wrap.classList.toggle("hidden", dismissed);
    if (reopen) reopen.classList.toggle("visible", dismissed);
    if (speech && dismissed) speech.classList.remove("visible");
    if (root.KN_DR_KNOCKY_3D) {
      if (dismissed && typeof root.KN_DR_KNOCKY_3D.pause === "function") root.KN_DR_KNOCKY_3D.pause();
      else if (!dismissed && typeof root.KN_DR_KNOCKY_3D.resume === "function") root.KN_DR_KNOCKY_3D.resume();
    }
  }

  function mount3DMascot(playEntrance) {
    const fab = document.getElementById("dkFab");
    if (!fab) return;
    const startInit = () => {
      if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.init === "function") {
        root.KN_DR_KNOCKY_3D.init(fab, {
          playEntrance: Boolean(playEntrance),
          onEntranceComplete: () => {
            const speech = document.getElementById("dkMascotSpeech");
            if (speech && !isMascotDismissed() && !state.isOpen) {
              speech.classList.add("visible");
              setTimeout(() => speech.classList.remove("visible"), 8000);
            }
          }
        });
        return;
      }
      if (!document.querySelector('script[data-dk-3d="1"]')) {
        const s = document.createElement("script");
        s.src = "/dr-knocky-3d.js?v=20261219b";
        s.async = true;
        s.dataset.dk3d = "1";
        s.onload = () => {
          if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.init === "function") {
            root.KN_DR_KNOCKY_3D.init(fab, { playEntrance: Boolean(playEntrance) });
          }
        };
        document.head.appendChild(s);
      }
    };
    setTimeout(startInit, 120);
  }

  function runHomepageEntrance() {
    if (isMascotDismissed() || state.isOpen) return;
    const wrap = document.getElementById("dkMascotWrap");
    const speech = document.getElementById("dkMascotSpeech");
    const updatesPill = document.querySelector(".kn-updates-pill");
    if (!wrap || !speech) return;

    const prefersReduced = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let animDisabled = false;
    let alreadyRan = false;
    try {
      animDisabled = localStorage.getItem(MASCOT_ANIM_DISABLED_KEY) === "1";
      alreadyRan = sessionStorage.getItem(MASCOT_ENTRANCE_SESSION_KEY) === "1";
    } catch (_) {}

    if (!updatesPill || alreadyRan || animDisabled) {
      maybeShowGreetingBubble();
      return;
    }

    try { sessionStorage.setItem(MASCOT_ENTRANCE_SESSION_KEY, "1"); } catch (_) {}

    if (prefersReduced) {
      speech.classList.add("visible");
      setTimeout(() => speech.classList.remove("visible"), 9000);
      return;
    }

    // 1-4: Briefly climb toward Recent Updates bar, wave, greet, then return to fixed bottom-right corner
    wrap.classList.add("dk-climbing");
    wrap.style.transform = "translate(-78px, -24px)";
    setTimeout(() => {
      wrap.classList.remove("dk-climbing");
      wrap.classList.add("dk-waving");
      if (!isMascotDismissed() && !state.isOpen) {
        speech.classList.add("visible");
      }
      setTimeout(() => {
        wrap.classList.remove("dk-waving");
        wrap.style.transform = "";
      }, 2200);
      setTimeout(() => {
        speech.classList.remove("visible");
      }, 9500);
    }, 1150);
  }

  function maybeShowGreetingBubble() {
    if (isMascotDismissed() || state.isOpen) return;
    try {
      if (localStorage.getItem(MASCOT_ANIM_DISABLED_KEY) === "1") return;
      const last = parseInt(localStorage.getItem(MASCOT_GREETING_KEY) || "0", 10);
      const twelveHours = 12 * 60 * 60 * 1000;
      if (Date.now() - last < twelveHours) return;
      localStorage.setItem(MASCOT_GREETING_KEY, String(Date.now()));
    } catch (_) {}
    const speech = document.getElementById("dkMascotSpeech");
    if (!speech) return;
    setTimeout(() => {
      if (isMascotDismissed() || state.isOpen) return;
      speech.classList.add("visible");
      setTimeout(() => speech.classList.remove("visible"), 7000);
    }, 1800);
  }

  function buildFloatingUI() {
    if (document.getElementById("dkFab")) return;

    const mascotWrap = document.createElement("div");
    mascotWrap.id = "dkMascotWrap";
    mascotWrap.className = "dk-mascot-wrap";
    mascotWrap.innerHTML = `
      <div id="dkMascotSpeech" class="dk-mascot-speech" role="status" aria-live="polite">
        <div>Hi! I'm Dr. Knocky. 👋 Need a hand?</div>
        <div class="dk-speech-actions">
          <button type="button" id="dkGreetingAskBtn" class="dk-ask-me-btn">Ask me</button>
          <button type="button" id="dkDisableAnimBtn" class="dk-mini-btn" style="font-size:10px;padding:2px 6px;" title="Disable greeting animations">Mute</button>
        </div>
      </div>
      <div class="dk-mascot-stage">
        <button type="button" id="dkMascotClose" class="dk-mascot-close" aria-label="Hide Dr. Knocky" title="Hide Dr. Knocky">✕</button>
        <button type="button" id="dkFab" class="dk-fab" aria-label="Open Dr. Knocky AI Medical Companion" title="Ask Dr. Knocky">
          ${DR_KNOCKY_SVG}
          <span class="dk-mascot-status-badge">
            <span id="dkFabDot" class="dk-status-dot"></span>
            <span>Knocky</span>
          </span>
        </button>
      </div>
    `;
    document.body.appendChild(mascotWrap);

    const reopenTab = document.createElement("button");
    reopenTab.id = "dkReopenTab";
    reopenTab.className = "dk-reopen-tab";
    reopenTab.type = "button";
    reopenTab.setAttribute("aria-label", "Restore Dr. Knocky");
    reopenTab.innerHTML = `<span>🩺</span><span>Dr. Knocky</span>`;
    document.body.appendChild(reopenTab);

    if (isMascotDismissed()) {
      setMascotDismissed(true);
      mount3DMascot(false);
    } else {
      let alreadyRan = false;
      try { alreadyRan = sessionStorage.getItem(MASCOT_ENTRANCE_SESSION_KEY) === "1"; } catch (_) {}
      runHomepageEntrance();
      mount3DMascot(!alreadyRan);
    }

    const pill = document.createElement("button");
    pill.id = "dkSelectionPill";
    pill.className = "dk-selection-pill";
    pill.type = "button";
    pill.textContent = "✦ Ask Dr. Knocky";
    document.body.appendChild(pill);

    const drawer = document.createElement("aside");
    drawer.id = "dkDrawer";
    drawer.className = "dk-drawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-label", "Dr. Knocky AI Medical Companion");
    drawer.innerHTML = `
      <div class="dk-header">
        <div class="dk-brand">
          <span class="dk-fab-avatar">${DR_KNOCKY_HEADER_ICON}</span>
          <div style="min-width:0;">
            <div class="dk-brand-title">Dr. Knocky</div>
            <div class="dk-brand-sub" id="dkStatusLabel">Initializing…</div>
          </div>
        </div>
        <div class="dk-header-actions" style="position:relative;">
          <button type="button" class="dk-icon-btn" id="dkNewChatBtn" title="New conversation" aria-label="New conversation">＋</button>
          <button type="button" class="dk-icon-btn" id="dkOverflowBtn" title="More options" aria-label="More options" aria-expanded="false">⋯</button>
          <div id="dkOverflowMenu" class="dk-overflow-menu" hidden>
            <button type="button" class="dk-overflow-item" id="dkExportBtn">⤓ Export Markdown</button>
            <button type="button" class="dk-overflow-item" id="dkClearBtn">🗑 Clear conversation</button>
            <button type="button" class="dk-overflow-item" id="dkExpandBtn">⇔ Resize panel</button>
            <a class="dk-overflow-item" href="/dr-knocky">⤢ Full workspace</a>
          </div>
          <button type="button" class="dk-icon-btn" id="dkCloseBtn" aria-label="Close Dr. Knocky">✕</button>
        </div>
      </div>
      <div class="dk-toolbar">
        <select id="dkModeSelect" class="dk-select" aria-label="Select AI Mode">
          ${MODES.map(m => `<option value="${m.id}">${m.label}</option>`).join("")}
        </select>
        <select id="dkDetailSelect" class="dk-select" aria-label="Response Length">
          <option value="quick" selected>⚡ Quick</option>
          <option value="detailed">📖 Detailed</option>
          <option value="exam">🎯 Exam</option>
        </select>
        <button type="button" class="dk-chip-btn" id="dkExplainPageBtn">Explain page</button>
      </div>
      <div id="dkNotice" class="dk-notice"></div>
      <div id="dkMessages" class="dk-messages"></div>
      <div id="dkFollowups" class="dk-followups"></div>
      <div class="dk-composer">
        <div class="dk-input-row">
          <textarea id="dkInput" class="dk-textarea" rows="1" placeholder="Ask Dr. Knocky (e.g. 'Explain mechanical power in ventilation')…"></textarea>
          <button type="button" id="dkSendBtn" class="dk-send-btn">Send</button>
        </div>
      </div>
    `;
    document.body.appendChild(drawer);

    const fab = document.getElementById("dkFab");
    fab.addEventListener("click", () => {
      if (root.KN_DR_KNOCKY_3D && typeof root.KN_DR_KNOCKY_3D.reactToTap === "function") {
        root.KN_DR_KNOCKY_3D.reactToTap();
      }
      toggleDrawer();
    });
    const askMeBtn = document.getElementById("dkGreetingAskBtn");
    if (askMeBtn) {
      askMeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleDrawer(true);
      });
    }
    const disableAnimBtn = document.getElementById("dkDisableAnimBtn");
    if (disableAnimBtn) {
      disableAnimBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        try { localStorage.setItem(MASCOT_ANIM_DISABLED_KEY, "1"); } catch (_) {}
        const sp = document.getElementById("dkMascotSpeech");
        if (sp) sp.classList.remove("visible");
      });
    }
    document.getElementById("dkMascotClose").addEventListener("click", (e) => {
      e.stopPropagation();
      setMascotDismissed(true);
    });
    reopenTab.addEventListener("click", () => {
      setMascotDismissed(false);
    });
    const overflowBtn = document.getElementById("dkOverflowBtn");
    const overflowMenu = document.getElementById("dkOverflowMenu");
    if (overflowBtn && overflowMenu) {
      overflowBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isHidden = overflowMenu.hasAttribute("hidden");
        if (isHidden) overflowMenu.removeAttribute("hidden");
        else overflowMenu.setAttribute("hidden", "");
        overflowBtn.setAttribute("aria-expanded", String(isHidden));
      });
      document.addEventListener("click", () => {
        if (!overflowMenu.hasAttribute("hidden")) {
          overflowMenu.setAttribute("hidden", "");
          overflowBtn.setAttribute("aria-expanded", "false");
        }
      });
    }
    document.getElementById("dkExpandBtn").addEventListener("click", () => {
      drawer.classList.toggle("expanded");
    });
    document.getElementById("dkCloseBtn").addEventListener("click", () => toggleDrawer(false));

    // Mobile virtual keyboard handling via visualViewport
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", () => {
        if (window.innerWidth <= 768 && state.isOpen) {
          drawer.style.height = window.visualViewport.height + "px";
          const msgs = document.getElementById("dkMessages");
          if (msgs) msgs.scrollTop = msgs.scrollHeight;
        } else {
          drawer.style.height = "";
        }
      });
    }
    document.getElementById("dkNewChatBtn").addEventListener("click", startNewConversation);
    document.getElementById("dkExportBtn").addEventListener("click", exportActiveConversation);
    document.getElementById("dkClearBtn").addEventListener("click", clearActiveConversation);
    document.getElementById("dkExplainPageBtn").addEventListener("click", () => {
      const ctx = state.pageContext;
      sendMessage(`Explain "${ctx?.title || "this page"}" clearly with key clinical pearls and references.`);
    });

    bindSharedInteractions(drawer);

    // Selection "Ask Dr. Knocky" pill
    document.addEventListener("mouseup", () => {
      const sel = window.getSelection();
      const txt = sel ? sel.toString().trim() : "";
      if (txt.length >= 12 && txt.length <= 600 && !drawer.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        pill.style.left = Math.min(window.innerWidth - 150, Math.max(12, rect.left)) + "px";
        pill.style.top = Math.max(12, rect.top - 40) + "px";
        pill.style.display = "inline-flex";
        pill.dataset.selectedText = txt;
      } else {
        pill.style.display = "none";
      }
    });

    pill.addEventListener("click", () => {
      const txt = pill.dataset.selectedText || "";
      pill.style.display = "none";
      if (txt) {
        toggleDrawer(true);
        sendMessage(`Explain this clinical excerpt:\n"${txt}"`);
      }
    });
  }

  function bindSharedInteractions(container) {
    const { inputEl, sendBtn, modeSelect, levelSelect, detailSelect } = getContainers();

    if (modeSelect) {
      modeSelect.value = state.currentMode;
      modeSelect.addEventListener("change", () => {
        state.currentMode = modeSelect.value;
        if (state.currentMode === "night_duty") {
          sendMessage("Start a new Night Duty ICU/anaesthesia educational case simulation.");
        }
      });
    }
    if (levelSelect) {
      levelSelect.value = state.level;
      levelSelect.addEventListener("change", () => { state.level = levelSelect.value; });
    }
    if (detailSelect) {
      detailSelect.value = state.detail;
      detailSelect.addEventListener("change", () => { state.detail = detailSelect.value; });
    }
    if (sendBtn && inputEl) {
      sendBtn.addEventListener("click", () => {
        if (state.isGenerating) stopGeneration();
        else {
          const val = inputEl.value;
          inputEl.value = "";
          sendMessage(val);
        }
      });
      inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          if (!state.isGenerating) {
            const val = inputEl.value;
            inputEl.value = "";
            sendMessage(val);
          }
        }
      });
    }

    container.addEventListener("click", (e) => {
      const promptBtn = e.target.closest("[data-dk-prompt]");
      if (promptBtn) {
        sendMessage(promptBtn.dataset.dkPrompt);
        return;
      }
      const copyBtn = e.target.closest("[data-dk-copy]");
      if (copyBtn) {
        const conv = getActiveConversation();
        const msg = conv.messages.find(m => m.id === copyBtn.dataset.dkCopy);
        if (msg && navigator.clipboard) {
          navigator.clipboard.writeText(msg.content || "");
          copyBtn.textContent = "Copied!";
          setTimeout(() => { copyBtn.textContent = "Copy"; }, 1200);
        }
        return;
      }
      const copyRefsBtn = e.target.closest("[data-dk-copy-refs]");
      if (copyRefsBtn) {
        const conv = getActiveConversation();
        const msg = conv.messages.find(m => m.id === copyRefsBtn.dataset.dkCopyRefs);
        const ext = msg && Array.isArray(msg.externalReferences) ? msg.externalReferences : [];
        if (msg && navigator.clipboard) {
          const refText = ext.length
            ? ext.map((r, idx) => `${idx + 1}. ${r.citation} ${r.url}`).join("\n")
            : "No verified external reference available for this answer.";
          navigator.clipboard.writeText(refText);
          copyRefsBtn.textContent = "Refs Copied!";
          setTimeout(() => { copyRefsBtn.textContent = "Copy Refs"; }, 1200);
        }
        return;
      }
      const togglePillsBtn = e.target.closest("[data-dk-toggle-pills]");
      if (togglePillsBtn) {
        const conv = getActiveConversation();
        const msg = conv.messages.find(m => m.id === togglePillsBtn.dataset.dkTogglePills);
        if (msg) {
          msg._showAllPills = !msg._showAllPills;
          renderMessages();
        }
        return;
      }
      const saveBtn = e.target.closest("[data-dk-save]");
      if (saveBtn) {
        const conv = getActiveConversation();
        const msg = conv.messages.find(m => m.id === saveBtn.dataset.dkSave);
        if (msg) saveAnswer(msg);
        return;
      }
      const toggleSrcBtn = e.target.closest("[data-dk-toggle-sources]");
      if (toggleSrcBtn) {
        const conv = getActiveConversation();
        const msg = conv.messages.find(m => m.id === toggleSrcBtn.dataset.dkToggleSources);
        if (msg) {
          msg._showSourceDetails = !msg._showSourceDetails;
          renderMessages();
        }
        return;
      }
      const toggleRefsBtn = e.target.closest("[data-dk-toggle-refs]");
      if (toggleRefsBtn) {
        const conv = getActiveConversation();
        const msg = conv.messages.find(m => m.id === toggleRefsBtn.dataset.dkToggleRefs);
        if (msg) {
          msg._showAllRefs = !msg._showAllRefs;
          renderMessages();
        }
        return;
      }
      const expandDetailBtn = e.target.closest("[data-dk-expand-detail]");
      if (expandDetailBtn) {
        const conv = getActiveConversation();
        const msgIdx = conv.messages.findIndex(m => m.id === expandDetailBtn.dataset.dkExpandDetail);
        const prevUser = msgIdx > 0 ? [...conv.messages.slice(0, msgIdx)].reverse().find(m => m.role === "user") : null;
        if (prevUser) {
          state.detail = "detailed";
          if (detailSelect) detailSelect.value = "detailed";
          sendMessage(prevUser.content);
        }
        return;
      }
      if (e.target.closest("[data-dk-regen]")) {
        regenerateLast();
        return;
      }
      const fbBtn = e.target.closest("[data-dk-fb]");
      if (fbBtn) {
        submitFeedback(fbBtn.dataset.req || "", fbBtn.dataset.dkFb, state.currentMode);
        fbBtn.textContent = "✓";
      }
    });
  }

  function startNewConversation() {
    if (state.isGenerating) stopGeneration();
    const conv = {
      id: "conv_" + Date.now().toString(36),
      title: "New Consultation",
      mode: state.currentMode,
      isPinned: false,
      messages: [createGreetingMessage()],
      updatedAt: new Date().toISOString()
    };
    state.conversations.unshift(conv);
    state.activeConvId = conv.id;
    saveConversations(conv);
    renderAll();
  }

  function clearActiveConversation() {
    if (!window.confirm("Clear this conversation?")) return;
    const conv = getActiveConversation();
    conv.messages = [createGreetingMessage()];
    conv.title = "New Consultation";
    saveConversations(conv);
    renderAll();
  }

  function toggleDrawer(force) {
    const drawer = document.getElementById("dkDrawer");
    if (!drawer) return;
    state.isOpen = typeof force === "boolean" ? force : !state.isOpen;
    drawer.classList.toggle("open", state.isOpen);
    const fab = document.getElementById("dkFab");
    const speech = document.getElementById("dkMascotSpeech");
    if (speech && state.isOpen) speech.classList.remove("visible");
    if (fab && state.isOpen) {
      fab.classList.add("dk-react");
      setTimeout(() => fab.classList.remove("dk-react"), 320);
    }
    if (state.isOpen) {
      const inp = document.getElementById("dkInput");
      if (inp) setTimeout(() => inp.focus(), 60);
    }
  }

  function initWorkspacePage() {
    const rootEl = document.getElementById("dkWorkspaceApp");
    if (!rootEl) return;
    state.isFullWorkspace = true;
    rootEl.innerHTML = `
      <div class="dk-workspace-shell">
        <aside class="dk-sidebar" id="dkWsSidebar">
          <div class="dk-sidebar-head">
            <button type="button" class="dk-send-btn" style="width:100%;" id="dkWsNewChatBtn">＋ New Consultation</button>
            <input type="search" id="dkWsSearch" class="dk-textarea" style="min-height:36px;padding:6px 10px;" placeholder="Search history…">
          </div>
          <div class="dk-conv-list" id="dkWsConvList"></div>
        </aside>
        <section class="dk-workspace-main">
          <div class="dk-header">
            <div class="dk-brand">
              <button type="button" class="dk-icon-btn" id="dkWsMenuBtn" aria-label="Toggle history">☰</button>
              <span class="dk-fab-avatar">${DR_KNOCKY_HEADER_ICON}</span>
              <div>
                <div class="dk-brand-title">Dr. Knocky — AI Medical Workspace</div>
                <div class="dk-brand-sub" id="dkStatusLabel">Initializing…</div>
              </div>
            </div>
            <div class="dk-header-actions">
              <button type="button" class="dk-icon-btn" id="dkWsExportBtn" title="Export Markdown">⤓</button>
              <button type="button" class="dk-icon-btn" id="dkWsClearBtn" title="Clear chat">🗑</button>
            </div>
          </div>
          <div class="dk-toolbar">
            <select id="dkWsModeSelect" class="dk-select" aria-label="AI Mode">
              ${MODES.map(m => `<option value="${m.id}">${m.label}</option>`).join("")}
            </select>
            <select id="dkWsDetailSelect" class="dk-select" aria-label="Response Length">
              <option value="quick" selected>⚡ Quick Answer</option>
              <option value="detailed">📖 Detailed</option>
              <option value="exam">🎯 Exam Mode</option>
            </select>
            <select id="dkWsLevelSelect" class="dk-select" aria-label="Level">
              <option value="beginner">Beginner</option>
              <option value="undergraduate">Undergraduate</option>
              <option value="postgraduate" selected>Postgraduate (MD/DNB)</option>
              <option value="fellowship">Fellowship (DM/DrNB)</option>
            </select>
            <button type="button" class="dk-chip-btn" data-dk-prompt="Compare norepinephrine and vasopressin in septic shock">Compare Drugs</button>
            <button type="button" class="dk-chip-btn" data-dk-prompt="Explain mechanical power in ventilation">Mechanical Power</button>
            <button type="button" class="dk-chip-btn" data-dk-prompt="Create an educational clinical algorithm for septic shock">Algorithm</button>
          </div>
          <div id="dkWsNotice" class="dk-notice"></div>
          <div id="dkWsMessages" class="dk-messages"></div>
          <div id="dkWsFollowups" class="dk-followups"></div>
          <div class="dk-composer">
            <div class="dk-input-row">
              <textarea id="dkWsInput" class="dk-textarea" rows="2" placeholder="Ask Dr. Knocky anything across anaesthesia, critical care, echo, drugs, calculators, or PYQs…"></textarea>
              <button type="button" id="dkWsSendBtn" class="dk-send-btn">Send</button>
            </div>
          </div>
        </section>
      </div>
    `;

    bindSharedInteractions(rootEl);
    document.getElementById("dkWsNewChatBtn").addEventListener("click", startNewConversation);
    document.getElementById("dkWsExportBtn").addEventListener("click", exportActiveConversation);
    document.getElementById("dkWsClearBtn").addEventListener("click", clearActiveConversation);
    document.getElementById("dkWsMenuBtn").addEventListener("click", () => {
      document.getElementById("dkWsSidebar").classList.toggle("open");
    });
    document.getElementById("dkWsSearch").addEventListener("input", (e) => {
      state.searchQuery = e.target.value || "";
      renderConversationList();
    });
    document.getElementById("dkWsConvList").addEventListener("click", (e) => {
      const del = e.target.closest("[data-del-conv]");
      if (del) {
        const id = del.dataset.delConv;
        state.conversations = state.conversations.filter(c => c.id !== id);
        if (state.activeConvId === id) state.activeConvId = state.conversations[0]?.id || null;
        if (isLoggedIn()) {
          fetch(`/api/dr-knocky/conversations/${encodeURIComponent(id)}`, { method: "DELETE", headers: getAuthHeaders(), credentials: "include" }).catch(() => {});
        }
        renderAll();
        return;
      }
      const item = e.target.closest("[data-conv-id]");
      if (item) {
        state.activeConvId = item.dataset.convId;
        renderAll();
      }
    });
  }

  async function init() {
    const knowledge = getKnowledge();
    state.pageContext = knowledge ? knowledge.extractPageContext() : { title: document.title, type: "general", route: location.pathname, suggestedPrompts: [] };

    if (document.getElementById("dkWorkspaceApp")) {
      initWorkspacePage();
    } else {
      buildFloatingUI();
    }

    await Promise.all([fetchStatus(), loadConversations()]);
    renderAll();
  }

  root.KN_DR_KNOCKY = {
    init,
    open: () => toggleDrawer(true),
    close: () => toggleDrawer(false),
    sendMessage,
    MODES,
    getState: () => ({ ...state })
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : globalThis);
