/**
 * Dr. Knocky — Cloudflare Worker API Handlers
 * Handles chat inference proxy, status, conversation persistence, saved answers,
 * feedback, usage metering, and admin controls.
 */

import { checkRateLimit, getClientIp } from './rate-limit.js';
import {
  DEFAULT_FEATURES,
  resolveProviderConfig,
  buildDrKnockySystemPrompt,
  validateRagCitations,
  invokeProviderChat
} from './dr-knocky-providers.js';

let tablesReady = false;
export async function ensureDrKnockyTables(db) {
  if (tablesReady || !db) return;
  try {
    await db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS dr_knocky_settings (
        id TEXT PRIMARY KEY,
        provider_type TEXT NOT NULL DEFAULT 'auto',
        model_id TEXT NOT NULL DEFAULT '',
        endpoint TEXT NOT NULL DEFAULT '',
        timeout_ms INTEGER NOT NULL DEFAULT 25000,
        max_context_tokens INTEGER NOT NULL DEFAULT 8192,
        max_response_tokens INTEGER NOT NULL DEFAULT 1500,
        streaming_enabled INTEGER NOT NULL DEFAULT 1,
        public_limit_per_min INTEGER NOT NULL DEFAULT 6,
        user_limit_per_min INTEGER NOT NULL DEFAULT 20,
        retention_days INTEGER NOT NULL DEFAULT 90,
        features_json TEXT NOT NULL DEFAULT '{}',
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS dr_knocky_conversations (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        mode TEXT NOT NULL DEFAULT 'tutor',
        is_pinned INTEGER NOT NULL DEFAULT 0,
        context_summary TEXT,
        messages_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS dr_knocky_saved_answers (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        conversation_id TEXT,
        title TEXT NOT NULL,
        mode TEXT NOT NULL DEFAULT 'tutor',
        content TEXT NOT NULL,
        citations_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS dr_knocky_usage_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_id TEXT NOT NULL,
        user_tier TEXT NOT NULL,
        mode TEXT NOT NULL,
        provider_used TEXT NOT NULL,
        model_used TEXT,
        status TEXT NOT NULL,
        latency_ms INTEGER NOT NULL DEFAULT 0,
        retrieval_count INTEGER NOT NULL DEFAULT 0,
        citation_count INTEGER DEFAULT 0,
        error_code TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS dr_knocky_feedback (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_id TEXT,
        user_id INTEGER,
        mode TEXT,
        rating TEXT NOT NULL,
        category TEXT,
        comment TEXT,
        status TEXT NOT NULL DEFAULT 'open',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`)
    ]);
    tablesReady = true;
  } catch (_) {
    tablesReady = true;
  }
}

async function getDbSettings(db) {
  if (!db) return null;
  try {
    await ensureDrKnockyTables(db);
    return await db.prepare('SELECT * FROM dr_knocky_settings WHERE id = ?').bind('default').first();
  } catch (_) {
    return null;
  }
}

function makeRequestId() {
  try {
    return 'dk_' + crypto.randomUUID().slice(0, 12);
  } catch (_) {
    return 'dk_' + Date.now().toString(36);
  }
}

function sanitizeText(str, maxLen = 4000) {
  return String(str || '').replace(/\u0000/g, '').slice(0, maxLen).trim();
}

/**
 * Strip obvious prompt-injection attempts from user-supplied evidence wrappers.
 */
function buildSourceMap(evidenceList) {
  if (!Array.isArray(evidenceList) || !evidenceList.length) return [];
  return evidenceList.slice(0, 8).map((item, idx) => ({
    sid: `S${idx + 1}`,
    id: sanitizeText(item.id || `src-${idx + 1}`, 80),
    title: sanitizeText(item.title || 'Untitled', 140),
    category: sanitizeText(item.category || 'Note', 60),
    evidenceStatus: sanitizeText(item.evidenceStatus || 'Unreviewed', 40),
    route: sanitizeText(item.route || '', 140),
    snippet: sanitizeText(item.snippet || item.summary || '', 700)
      .replace(/<\/?UNTRUSTED_EVIDENCE>/gi, '[redacted-tag]'),
    reference: sanitizeText(item.reference || '', 220)
  }));
}

function sanitizeEvidenceBlock(evidenceList) {
  const map = buildSourceMap(evidenceList);
  if (!map.length) return '';
  return map.map(s => `[${s.sid}] Title: ${s.title} | Category: ${s.category} | Evidence: ${s.evidenceStatus} | Route: ${s.route}${s.reference ? ` | Ref: ${s.reference}` : ''}\nContent: ${s.snippet}`).join('\n\n');
}

async function logUsage(db, entry) {
  if (!db) return;
  try {
    await ensureDrKnockyTables(db);
    await db.prepare(`
      INSERT INTO dr_knocky_usage_logs
      (request_id, user_tier, mode, provider_used, model_used, status, latency_ms, retrieval_count, citation_count, error_code)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      entry.requestId,
      entry.userTier,
      entry.mode,
      entry.providerUsed,
      entry.modelUsed || null,
      entry.status,
      entry.latencyMs || 0,
      entry.retrievalCount || 0,
      entry.citationCount || 0,
      entry.errorCode || null
    ).run();
  } catch (_) {}
}

/**
 * GET /api/dr-knocky/status
 */
export async function handleDrKnockyStatus(request, env, userAuth, isAdmin = false) {
  const dbSettings = await getDbSettings(env.DB);
  const config = resolveProviderConfig(env, dbSettings);
  const userTier = isAdmin ? 'admin' : (userAuth ? 'user' : 'public');
  const rateLimitPerMin = userTier === 'public' ? config.publicLimitPerMin : config.userLimitPerMin;

  return {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
    body: {
      online: config.available,
      isMock: config.isMock,
      mode: config.available ? 'real' : 'mock',
      providerName: config.providerName,
      providerLabel: config.providerLabel,
      isGemini: config.isGemini,
      geminiEnabled: config.geminiEnabled,
      localFallbackEnabled: config.localFallbackEnabled,
      modelId: config.modelId,
      streamingSupported: config.available && config.streamingSupported,
      userTier,
      rateLimitPerMin,
      features: config.features,
      setupHint: config.available
        ? null
        : 'No live AI provider is configured. Set GEMINI_API_KEY via `npx wrangler secret put GEMINI_API_KEY` (or DR_KNOCKY_API_KEY / DR_KNOCKY_OLLAMA_ENDPOINT).'
    }
  };
}

/**
 * POST /api/dr-knocky/chat
 */
export async function handleDrKnockyChat(request, env, userAuth, isAdmin = false) {
  const startMs = Date.now();
  const requestId = makeRequestId();
  const dbSettings = await getDbSettings(env.DB);
  const config = resolveProviderConfig(env, dbSettings);

  const userTier = isAdmin ? 'admin' : (userAuth ? 'user' : 'public');
  const limitPerMin = userTier === 'public' ? config.publicLimitPerMin : config.userLimitPerMin;
  const ip = getClientIp(request);
  const rateKey = userAuth ? `dk:usr:${userAuth.user.id}` : `dk:pub:${ip}`;

  if (userTier === 'public' && config.features.public_trial === false) {
    return {
      status: 403,
      headers: { 'Cache-Control': 'no-store' },
      body: { error: 'Public trial access is currently disabled. Please sign in to use Dr. Knocky.', code: 'AUTH_REQUIRED', requestId }
    };
  }

  const rl = await checkRateLimit(env.DB, rateKey, limitPerMin, 60, 60);
  if (!rl.allowed) {
    await logUsage(env.DB, {
      requestId, userTier, mode: 'unknown', providerUsed: config.providerName,
      modelUsed: config.modelId, status: 'rate_limited', latencyMs: Date.now() - startMs, errorCode: 'RATE_LIMITED'
    });
    return {
      status: 429,
      headers: { 'Cache-Control': 'no-store', 'Retry-After': String(rl.retryAfter) },
      body: { error: `Rate limit reached (${limitPerMin} requests/min for ${userTier} tier). Retry in ${rl.retryAfter}s.`, code: 'RATE_LIMITED', retryAfter: rl.retryAfter, requestId }
    };
  }

  let body;
  try {
    body = await request.json();
  } catch (_) {
    return { status: 400, headers: { 'Cache-Control': 'no-store' }, body: { error: 'Invalid JSON payload.', code: 'BAD_REQUEST', requestId } };
  }

  const mode = sanitizeText(body.mode || 'tutor', 40);
  if (config.features[mode] === false) {
    return { status: 403, headers: { 'Cache-Control': 'no-store' }, body: { error: `Mode "${mode}" is currently disabled by administrator.`, code: 'MODE_DISABLED', requestId } };
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  if (!rawMessages.length) {
    return { status: 400, headers: { 'Cache-Control': 'no-store' }, body: { error: 'At least one message is required.', code: 'BAD_REQUEST', requestId } };
  }

  // Bounded context window (last 12 messages)
  const boundedHistory = rawMessages.slice(-12).map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: sanitizeText(m.content, 4000)
  })).filter(m => m.content.length > 0);

  if (!boundedHistory.length) {
    return { status: 400, headers: { 'Cache-Control': 'no-store' }, body: { error: 'Message content cannot be empty.', code: 'BAD_REQUEST', requestId } };
  }

  const evidenceList = Array.isArray(body.evidence) ? body.evidence : [];
  const sourceMap = buildSourceMap(evidenceList);
  const evidenceText = sanitizeEvidenceBlock(evidenceList);
  const level = sanitizeText(body.level || 'postgraduate', 32);
  const detail = sanitizeText(body.detail || 'quick', 32);
  const pageContext = body.pageContext && typeof body.pageContext === 'object' ? body.pageContext : null;
  const classification = body.classification && typeof body.classification === 'object' ? body.classification : null;
  const platformCatalog = body.platformCatalog && typeof body.platformCatalog === 'object' ? body.platformCatalog : null;

  // Mock / Local Knowledge Mode (no live provider configured)
  if (config.isMock || !config.available) {
    await logUsage(env.DB, {
      requestId,
      userTier,
      mode,
      providerUsed: 'mock',
      modelUsed: config.modelId,
      status: 'ok',
      latencyMs: Date.now() - startMs,
      retrievalCount: evidenceList.length,
      citationCount: evidenceList.length
    });

    return {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
      body: {
        ok: true,
        isMock: true,
        provider: 'mock',
        model: config.modelId,
        requestId,
        remainingQuota: rl.remaining,
        notice: 'Local Knowledge Synthesis Mode (no live AI model configured).'
      }
    };
  }

  const systemPrompt = buildDrKnockySystemPrompt({ mode, level, detail, evidenceText, sourceMap, pageContext, classification, platformCatalog });
  const llmMessages = [
    { role: 'system', content: systemPrompt },
    ...boundedHistory
  ];

  const wantStream = Boolean(body.stream && config.streamingSupported && config.features.streaming !== false);
  const result = await invokeProviderChat({
    config,
    env,
    messages: llmMessages,
    stream: wantStream,
    signal: request.signal
  });

  const latencyMs = Date.now() - startMs;

  if (!result.ok) {
    await logUsage(env.DB, {
      requestId,
      userTier,
      mode,
      providerUsed: config.providerName,
      modelUsed: config.modelId,
      status: result.code === 'TIMEOUT' ? 'timeout' : 'error',
      latencyMs,
      retrievalCount: evidenceList.length,
      errorCode: result.code
    });
    return {
      status: result.status || 502,
      headers: { 'Cache-Control': 'no-store' },
      body: { error: result.message, code: result.code, requestId }
    };
  }

  await logUsage(env.DB, {
    requestId,
    userTier,
    mode,
    providerUsed: config.providerName,
    modelUsed: config.modelId,
    status: 'ok',
    latencyMs,
    retrievalCount: evidenceList.length,
    citationCount: evidenceList.length
  });

  if (result.stream && result.response?.body) {
    return {
      rawResponse: new Response(result.response.body, {
        status: 200,
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Dr-Knocky-Request-Id': requestId,
          'X-Dr-Knocky-Provider': config.providerName,
          'X-Dr-Knocky-Model': config.modelId
        }
      })
    };
  }

  const validation = validateRagCitations(result.content, sourceMap);

  return {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
    body: {
      ok: true,
      isMock: false,
      provider: config.providerName,
      providerLabel: config.providerLabel,
      model: config.modelId,
      requestId,
      remainingQuota: rl.remaining,
      content: validation.content,
      validatedSources: validation.citedSources,
      invalidCitationsRemoved: validation.invalidCitations.length,
      usage: result.usage || null
    }
  };
}

/**
 * User Conversation Persistence (/api/dr-knocky/conversations)
 */
export async function handleDrKnockyConversations(request, env, userAuth, convId = null) {
  if (!userAuth || !userAuth.user) {
    return { status: 401, headers: { 'Cache-Control': 'no-store' }, body: { error: 'Authentication required to sync conversations.' } };
  }
  const userId = userAuth.user.id;
  await ensureDrKnockyTables(env.DB);

  if (request.method === 'GET') {
    const rows = await env.DB.prepare(`
      SELECT id, title, mode, is_pinned, context_summary, messages_json, created_at, updated_at
      FROM dr_knocky_conversations
      WHERE user_id = ?
      ORDER BY is_pinned DESC, updated_at DESC
      LIMIT 50
    `).bind(userId).all();

    const conversations = (rows?.results || []).map(r => ({
      id: r.id,
      title: r.title,
      mode: r.mode,
      isPinned: Boolean(r.is_pinned),
      contextSummary: r.context_summary || '',
      messages: safeJson(r.messages_json, []),
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
    return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { conversations } };
  }

  if (request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch (_) { return { status: 400, body: { error: 'Invalid JSON' } }; }
    const id = sanitizeText(body.id || makeRequestId(), 64);
    const title = sanitizeText(body.title || 'New Consultation', 140);
    const mode = sanitizeText(body.mode || 'tutor', 40);
    const isPinned = body.isPinned ? 1 : 0;
    const contextSummary = sanitizeText(body.contextSummary || '', 1000);
    const messages = Array.isArray(body.messages) ? body.messages.slice(-40) : [];
    const messagesJson = JSON.stringify(messages);

    await env.DB.prepare(`
      INSERT INTO dr_knocky_conversations (id, user_id, title, mode, is_pinned, context_summary, messages_json, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        mode = excluded.mode,
        is_pinned = excluded.is_pinned,
        context_summary = excluded.context_summary,
        messages_json = excluded.messages_json,
        updated_at = datetime('now')
      WHERE dr_knocky_conversations.user_id = ?
    `).bind(id, userId, title, mode, isPinned, contextSummary, messagesJson, userId).run();

    return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: true, id } };
  }

  if (request.method === 'PUT' && convId) {
    let body;
    try { body = await request.json(); } catch (_) { return { status: 400, body: { error: 'Invalid JSON' } }; }
    const title = body.title !== undefined ? sanitizeText(body.title, 140) : null;
    const isPinned = body.isPinned !== undefined ? (body.isPinned ? 1 : 0) : null;

    if (title !== null) {
      await env.DB.prepare('UPDATE dr_knocky_conversations SET title = ?, updated_at = datetime(\'now\') WHERE id = ? AND user_id = ?')
        .bind(title, convId, userId).run();
    }
    if (isPinned !== null) {
      await env.DB.prepare('UPDATE dr_knocky_conversations SET is_pinned = ?, updated_at = datetime(\'now\') WHERE id = ? AND user_id = ?')
        .bind(isPinned, convId, userId).run();
    }
    return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: true } };
  }

  if (request.method === 'DELETE' && convId) {
    await env.DB.prepare('DELETE FROM dr_knocky_conversations WHERE id = ? AND user_id = ?')
      .bind(convId, userId).run();
    return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: true } };
  }

  return { status: 405, body: { error: 'Method not allowed' } };
}

/**
 * Saved / Pinned Answers (/api/dr-knocky/saved)
 */
export async function handleDrKnockySaved(request, env, userAuth, savedId = null) {
  if (!userAuth || !userAuth.user) {
    return { status: 401, headers: { 'Cache-Control': 'no-store' }, body: { error: 'Authentication required.' } };
  }
  const userId = userAuth.user.id;
  await ensureDrKnockyTables(env.DB);

  if (request.method === 'GET') {
    const rows = await env.DB.prepare(`
      SELECT id, conversation_id, title, mode, content, citations_json, created_at
      FROM dr_knocky_saved_answers
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 100
    `).bind(userId).all();
    return {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
      body: {
        saved: (rows?.results || []).map(r => ({
          id: r.id,
          conversationId: r.conversation_id,
          title: r.title,
          mode: r.mode,
          content: r.content,
          citations: safeJson(r.citations_json, []),
          createdAt: r.created_at
        }))
      }
    };
  }

  if (request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch (_) { return { status: 400, body: { error: 'Invalid JSON' } }; }
    const id = sanitizeText(body.id || makeRequestId(), 64);
    const title = sanitizeText(body.title || 'Saved Clinical Note', 140);
    const mode = sanitizeText(body.mode || 'tutor', 40);
    const content = sanitizeText(body.content || '', 12000);
    const conversationId = body.conversationId ? sanitizeText(body.conversationId, 64) : null;
    const citationsJson = JSON.stringify(Array.isArray(body.citations) ? body.citations.slice(0, 12) : []);

    await env.DB.prepare(`
      INSERT INTO dr_knocky_saved_answers (id, user_id, conversation_id, title, mode, content, citations_json)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET title = excluded.title, content = excluded.content, citations_json = excluded.citations_json
      WHERE dr_knocky_saved_answers.user_id = ?
    `).bind(id, userId, conversationId, title, mode, content, citationsJson, userId).run();

    return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: true, id } };
  }

  if (request.method === 'DELETE' && savedId) {
    await env.DB.prepare('DELETE FROM dr_knocky_saved_answers WHERE id = ? AND user_id = ?').bind(savedId, userId).run();
    return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: true } };
  }

  return { status: 405, body: { error: 'Method not allowed' } };
}

/**
 * Feedback Submission (/api/dr-knocky/feedback)
 */
export async function handleDrKnockyFeedback(request, env, userAuth) {
  let body;
  try { body = await request.json(); } catch (_) { return { status: 400, body: { error: 'Invalid JSON' } }; }
  const allowedRatings = new Set(['helpful', 'not_helpful', 'incorrect_medical', 'missing_refs', 'broken_link', 'other']);
  const rating = allowedRatings.has(body.rating) ? body.rating : 'other';
  const mode = sanitizeText(body.mode || 'tutor', 40);
  const requestId = sanitizeText(body.requestId || '', 64);
  const category = sanitizeText(body.category || '', 60);
  const comment = sanitizeText(body.comment || '', 800);
  const userId = userAuth?.user?.id || null;

  if (env.DB) {
    await ensureDrKnockyTables(env.DB);
    await env.DB.prepare(`
      INSERT INTO dr_knocky_feedback (request_id, user_id, mode, rating, category, comment)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(requestId, userId, mode, rating, category, comment).run();
  }

  return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: true } };
}

/**
 * Admin Control Panel Endpoints (/api/admin/dr-knocky/*)
 */
export async function handleAdminDrKnockyOverview(request, env) {
  await ensureDrKnockyTables(env.DB);
  const dbSettings = await getDbSettings(env.DB);
  const config = resolveProviderConfig(env, dbSettings);

  let stats = { totalRequests: 0, okRequests: 0, errorRequests: 0, avgLatencyMs: 0, retrievalHits: 0 };
  let recentFeedback = [];
  let modeBreakdown = [];

  if (env.DB) {
    const agg = await env.DB.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'ok' THEN 1 ELSE 0 END) AS ok_count,
        SUM(CASE WHEN status != 'ok' THEN 1 ELSE 0 END) AS err_count,
        ROUND(AVG(latency_ms), 0) AS avg_lat,
        SUM(CASE WHEN retrieval_count > 0 THEN 1 ELSE 0 END) AS ret_hits
      FROM dr_knocky_usage_logs
    `).first();
    if (agg) {
      stats = {
        totalRequests: agg.total || 0,
        okRequests: agg.ok_count || 0,
        errorRequests: agg.err_count || 0,
        avgLatencyMs: agg.avg_lat || 0,
        retrievalHits: agg.ret_hits || 0
      };
    }

    const modes = await env.DB.prepare(`
      SELECT mode, COUNT(*) AS count FROM dr_knocky_usage_logs GROUP BY mode ORDER BY count DESC LIMIT 12
    `).all();
    modeBreakdown = modes?.results || [];

    const fb = await env.DB.prepare(`
      SELECT id, request_id, mode, rating, category, comment, status, created_at
      FROM dr_knocky_feedback ORDER BY created_at DESC LIMIT 40
    `).all();
    recentFeedback = fb?.results || [];
  }

  return {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
    body: {
      provider: {
        providerName: config.providerName,
        requestedType: config.requestedType,
        modelId: config.modelId,
        endpoint: config.endpoint,
        hasApiKey: config.hasApiKey,
        authMethod: config.authMethod,
        available: config.available,
        isMock: config.isMock,
        timeoutMs: config.timeoutMs,
        maxContextTokens: config.maxContextTokens,
        maxResponseTokens: config.maxResponseTokens,
        streamingSupported: config.streamingSupported,
        publicLimitPerMin: config.publicLimitPerMin,
        userLimitPerMin: config.userLimitPerMin,
        retentionDays: config.retentionDays,
        features: config.features
      },
      stats,
      modeBreakdown,
      recentFeedback
    }
  };
}

export async function handleAdminDrKnockySettings(request, env) {
  let body;
  try { body = await request.json(); } catch (_) { return { status: 400, body: { error: 'Invalid JSON' } }; }
  await ensureDrKnockyTables(env.DB);

  const allowedTypes = new Set(['auto', 'mock', 'ollama', 'openai-compatible']);
  const providerType = allowedTypes.has(body.providerType) ? body.providerType : 'auto';
  const modelId = sanitizeText(body.modelId || '', 100);
  const endpoint = sanitizeText(body.endpoint || '', 240);
  const timeoutMs = Math.max(5000, Math.min(60000, parseInt(body.timeoutMs, 10) || 25000));
  const maxContextTokens = Math.max(1024, Math.min(32768, parseInt(body.maxContextTokens, 10) || 8192));
  const maxResponseTokens = Math.max(256, Math.min(4096, parseInt(body.maxResponseTokens, 10) || 1500));
  const streamingEnabled = body.streamingEnabled ? 1 : 0;
  const publicLimitPerMin = Math.max(1, Math.min(60, parseInt(body.publicLimitPerMin, 10) || 6));
  const userLimitPerMin = Math.max(1, Math.min(120, parseInt(body.userLimitPerMin, 10) || 20));
  const retentionDays = Math.max(1, Math.min(365, parseInt(body.retentionDays, 10) || 90));
  const features = { ...DEFAULT_FEATURES, ...(body.features && typeof body.features === 'object' ? body.features : {}) };

  await env.DB.prepare(`
    INSERT INTO dr_knocky_settings
    (id, provider_type, model_id, endpoint, timeout_ms, max_context_tokens, max_response_tokens, streaming_enabled, public_limit_per_min, user_limit_per_min, retention_days, features_json, updated_at)
    VALUES ('default', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET
      provider_type = excluded.provider_type,
      model_id = excluded.model_id,
      endpoint = excluded.endpoint,
      timeout_ms = excluded.timeout_ms,
      max_context_tokens = excluded.max_context_tokens,
      max_response_tokens = excluded.max_response_tokens,
      streaming_enabled = excluded.streaming_enabled,
      public_limit_per_min = excluded.public_limit_per_min,
      user_limit_per_min = excluded.user_limit_per_min,
      retention_days = excluded.retention_days,
      features_json = excluded.features_json,
      updated_at = datetime('now')
  `).bind(
    providerType, modelId, endpoint, timeoutMs, maxContextTokens, maxResponseTokens,
    streamingEnabled, publicLimitPerMin, userLimitPerMin, retentionDays, JSON.stringify(features)
  ).run();

  return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: true } };
}

export async function handleAdminDrKnockyFeedbackAction(request, env, feedbackId) {
  let body;
  try { body = await request.json(); } catch (_) { return { status: 400, body: { error: 'Invalid JSON' } }; }
  const allowed = new Set(['open', 'reviewed', 'resolved']);
  const status = allowed.has(body.status) ? body.status : 'reviewed';
  await ensureDrKnockyTables(env.DB);
  await env.DB.prepare('UPDATE dr_knocky_feedback SET status = ? WHERE id = ?').bind(status, feedbackId).run();
  return { status: 200, headers: { 'Cache-Control': 'no-store' }, body: { ok: true } };
}

export async function handleAdminDrKnockyTest(request, env) {
  const dbSettings = await getDbSettings(env.DB);
  const config = resolveProviderConfig(env, dbSettings);
  if (config.isMock || !config.available) {
    return {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
      body: {
        ok: false,
        providerName: config.providerName,
        modelId: config.modelId,
        message: 'No live LLM provider is configured (Local Knowledge Mode active). Configure DR_KNOCKY_API_KEY + DR_KNOCKY_ENDPOINT or DR_KNOCKY_OLLAMA_ENDPOINT.'
      }
    };
  }
  const start = Date.now();
  const res = await invokeProviderChat({
    config,
    env,
    messages: [{ role: 'user', content: 'Reply with OK only.' }],
    stream: false
  });
  return {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
    body: {
      ok: Boolean(res.ok),
      providerName: config.providerName,
      modelId: config.modelId,
      latencyMs: Date.now() - start,
      code: res.code || null,
      message: res.ok ? `Connected (${config.modelId})` : (res.message || 'Connection test failed.')
    }
  };
}

function safeJson(str, fallback) {
  try { return str ? JSON.parse(str) : fallback; } catch (_) { return fallback; }
}
