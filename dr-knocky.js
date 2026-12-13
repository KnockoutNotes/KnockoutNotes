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

  const DR_KNOCKY_SVG = `<svg viewBox="0 0 36 36" width="24" height="24" fill="none" aria-hidden="true">
    <circle cx="18" cy="18" r="16" fill="url(#dkGrad)" opacity="0.22"/>
    <path d="M11 14v5a7 7 0 0 0 14 0v-5" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="11" cy="12" r="2" fill="#2dd4bf"/>
    <circle cx="25" cy="12" r="2" fill="#2dd4bf"/>
    <path d="M18 26v3a3 3 0 0 0 6 0v-1" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
    <circle cx="24" cy="27" r="2.2" fill="#38bdf8"/>
    <path d="M14.5 16.5h7M18 13v7" stroke="#f8fafc" stroke-width="1.8" stroke-linecap="round"/>
    <defs><linearGradient id="dkGrad" x1="0" y1="0" x2="36" y2="36"><stop stop-color="#38bdf8"/><stop offset="1" stop-color="#2dd4bf"/></linearGradient></defs>
  </svg>`;

  const ANON_CONV_KEY = "kn_dk_conversations_anon_v1";
  const ANON_SAVED_KEY = "kn_dk_saved_anon_v1";

  const state = {
    isOpen: false,
    isFullWorkspace: false,
    status: { online: false, isMock: true, mode: "mock", providerName: "mock", modelId: "", userTier: "public", streamingSupported: false },
    currentMode: "tutor",
    level: "postgraduate",
    detail: "standard",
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
    const retrieval = knowledge
      ? knowledge.retrieveKnowledge(text, { mode: state.currentMode, categoryFilter: state.categoryFilter, limit: 7 })
      : { results: [], totalIndexed: 0 };

    const assistantMsg = {
      id: "msg_a_" + Date.now(),
      role: "assistant",
      mode: state.currentMode,
      content: "",
      citations: (retrieval.results || []).map(r => ({
        title: r.title,
        category: r.category,
        evidenceStatus: r.evidenceStatus,
        reference: r.reference,
        route: r.validRoute ? r.route : null
      })),
      isMock: Boolean(state.status.isMock),
      requestId: null,
      createdAt: new Date().toISOString()
    };
    conv.messages.push(assistantMsg);
    renderMessages();

    try {
      const payload = {
        mode: state.currentMode,
        level: state.level,
        detail: state.detail,
        stream: Boolean(state.status.streamingSupported),
        pageContext: state.pageContext,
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
      } else {
        const data = await res.json();
        if (!res.ok) {
          assistantMsg.content = `**Notice (${esc(data.code || res.status)}):** ${esc(data.error || "Unable to complete request.")}\n\nYour chat history is preserved. You can retry or switch to Local Knowledge Mode.`;
        } else if (data.isMock) {
          assistantMsg.isMock = true;
          assistantMsg.requestId = data.requestId;
          if (knowledge) {
            const synth = knowledge.synthesizeLocalResponse({
              query: text,
              mode: state.currentMode,
              level: state.level,
              retrieval,
              pageContext: state.pageContext
            });
            assistantMsg.content = synth.content;
            assistantMsg.citations = synth.citations;
          } else {
            assistantMsg.content = data.notice || "Local Knowledge Mode active.";
          }
        } else {
          assistantMsg.isMock = false;
          assistantMsg.requestId = data.requestId;
          assistantMsg.content = data.content || "";
        }
      }
    } catch (err) {
      if (err && err.name === "AbortError") {
        assistantMsg.content += (assistantMsg.content ? "\n\n" : "") + "*[Generation stopped by user]*";
      } else if (knowledge) {
        // Offline / network fallback to local knowledge engine
        const synth = knowledge.synthesizeLocalResponse({
          query: text,
          mode: state.currentMode,
          level: state.level,
          retrieval,
          pageContext: state.pageContext
        });
        assistantMsg.isMock = true;
        assistantMsg.content = synth.content;
        assistantMsg.citations = synth.citations;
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
    if (dot) {
      dot.classList.remove("online", "offline");
      if (state.status.mode === "offline") dot.classList.add("offline");
      else if (isLive) dot.classList.add("online");
    }
    if (label) {
      label.textContent = isLive
        ? `Live AI (${state.status.modelId || state.status.providerName})`
        : (state.status.mode === "offline" ? "Offline (Local Index)" : "Local Knowledge Mode");
    }
    if (noticeEl) {
      const syncText = isLoggedIn() ? "Cloud-synced" : "Local session only";
      noticeEl.innerHTML = isLive
        ? `<span>🟢 <strong>Live AI</strong> · ${esc(state.status.modelId)} · ${syncText}</span>`
        : `<span>🟡 <strong>Local Knowledge Mode</strong> (No LLM key configured) · ${syncText}</span>`;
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

  function renderMessages() {
    const { messagesEl, sendBtn, followupsEl } = getContainers();
    if (!messagesEl) return;
    const conv = getActiveConversation();

    messagesEl.innerHTML = conv.messages.map((m, idx) => {
      const isUser = m.role === "user";
      const citationsHtml = !isUser && Array.isArray(m.citations) && m.citations.length
        ? `<div class="dk-citations">${m.citations.map(c => {
            const badgeCls = c.evidenceStatus === "Outdated" ? "outdated" : (c.evidenceStatus === "Verified" ? "" : "unreviewed");
            const href = c.route || "#";
            return `<a class="dk-citation-chip" href="${esc(href)}" title="${esc(c.reference || "")}">
              <span>📄 ${esc(c.title)}</span>
              <span class="dk-badge ${badgeCls}">${esc(c.evidenceStatus)}</span>
            </a>`;
          }).join("")}</div>`
        : "";

      const actionsHtml = !isUser && idx > 0
        ? `<div class="dk-msg-actions">
            <button type="button" class="dk-mini-btn" data-dk-copy="${esc(m.id)}">Copy</button>
            <button type="button" class="dk-mini-btn" data-dk-save="${esc(m.id)}">Save</button>
            <button type="button" class="dk-mini-btn" data-dk-regen>Regenerate</button>
            <button type="button" class="dk-mini-btn" data-dk-fb="helpful" data-req="${esc(m.requestId || "")}">👍</button>
            <button type="button" class="dk-mini-btn" data-dk-fb="incorrect_medical" data-req="${esc(m.requestId || "")}" title="Report medical issue">⚠️ Flag</button>
          </div>`
        : "";

      return `<div class="dk-msg ${isUser ? "user" : "assistant"}" data-msg-id="${esc(m.id)}">
        <div class="dk-bubble">${isUser ? esc(m.content) : renderMarkdown(m.content || (state.isGenerating ? "Thinking…" : ""))}</div>
        ${citationsHtml}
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

    if (followupsEl && state.pageContext && Array.isArray(state.pageContext.suggestedPrompts)) {
      followupsEl.innerHTML = state.pageContext.suggestedPrompts.slice(0, 3).map(p =>
        `<button type="button" class="dk-chip-btn" data-dk-prompt="${esc(p)}">${esc(p)}</button>`
      ).join("");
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

  function buildFloatingUI() {
    if (document.getElementById("dkFab")) return;

    const fab = document.createElement("button");
    fab.id = "dkFab";
    fab.className = "dk-fab";
    fab.type = "button";
    fab.setAttribute("aria-label", "Open Dr. Knocky AI Medical Companion");
    fab.innerHTML = `
      <span class="dk-fab-avatar">${DR_KNOCKY_SVG}</span>
      <span>Dr. Knocky</span>
      <span id="dkFabDot" class="dk-status-dot" title="Assistant status"></span>
    `;
    document.body.appendChild(fab);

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
          <span class="dk-fab-avatar">${DR_KNOCKY_SVG}</span>
          <div style="min-width:0;">
            <div class="dk-brand-title">Dr. Knocky</div>
            <div class="dk-brand-sub" id="dkStatusLabel">Initializing…</div>
          </div>
        </div>
        <div class="dk-header-actions">
          <button type="button" class="dk-icon-btn" id="dkNewChatBtn" title="New conversation">＋</button>
          <button type="button" class="dk-icon-btn" id="dkExportBtn" title="Export Markdown">⤓</button>
          <button type="button" class="dk-icon-btn" id="dkClearBtn" title="Clear conversation">🗑</button>
          <a class="dk-icon-btn" href="/dr-knocky" title="Open full-screen workspace">⤢</a>
          <button type="button" class="dk-icon-btn" id="dkCloseBtn" aria-label="Close Dr. Knocky">✕</button>
        </div>
      </div>
      <div class="dk-toolbar">
        <select id="dkModeSelect" class="dk-select" aria-label="Select AI Mode">
          ${MODES.map(m => `<option value="${m.id}">${m.label}</option>`).join("")}
        </select>
        <select id="dkLevelSelect" class="dk-select" aria-label="Training Level">
          <option value="beginner">Beginner</option>
          <option value="undergraduate">UG</option>
          <option value="postgraduate" selected>PG / MD / DNB</option>
          <option value="fellowship">Fellowship</option>
        </select>
        <button type="button" class="dk-chip-btn" id="dkExplainPageBtn">Explain this page</button>
        <button type="button" class="dk-chip-btn" data-dk-prompt="Generate 3 high-yield MCQs on this topic">MCQs</button>
        <button type="button" class="dk-chip-btn" data-dk-prompt="Create revision flashcards on this topic">Flashcards</button>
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

    fab.addEventListener("click", () => toggleDrawer());
    document.getElementById("dkCloseBtn").addEventListener("click", () => toggleDrawer(false));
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
    const { inputEl, sendBtn, modeSelect, levelSelect } = getContainers();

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
      const saveBtn = e.target.closest("[data-dk-save]");
      if (saveBtn) {
        const conv = getActiveConversation();
        const msg = conv.messages.find(m => m.id === saveBtn.dataset.dkSave);
        if (msg) saveAnswer(msg);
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
              <span class="dk-fab-avatar">${DR_KNOCKY_SVG}</span>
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
