-- KnockoutNotes D1 Database Schema Migration
-- Migration: 0012_dr_knocky_ai.sql
-- Adds Dr. Knocky AI settings (non-secret), user conversations, saved answers, anonymized usage logs, and feedback.

CREATE TABLE IF NOT EXISTS dr_knocky_settings (
    id TEXT PRIMARY KEY,
    provider_type TEXT NOT NULL DEFAULT 'auto',       -- 'auto' | 'mock' | 'ollama' | 'openai-compatible'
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
);

CREATE TABLE IF NOT EXISTS dr_knocky_conversations (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'tutor',
    is_pinned INTEGER NOT NULL DEFAULT 0,
    context_summary TEXT,
    messages_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_dk_conv_user ON dr_knocky_conversations(user_id, updated_at);

CREATE TABLE IF NOT EXISTS dr_knocky_saved_answers (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id TEXT,
    title TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'tutor',
    content TEXT NOT NULL,
    citations_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_dk_saved_user ON dr_knocky_saved_answers(user_id, created_at);

CREATE TABLE IF NOT EXISTS dr_knocky_usage_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id TEXT NOT NULL,
    user_tier TEXT NOT NULL,                          -- 'public' | 'user' | 'admin'
    mode TEXT NOT NULL,
    provider_used TEXT NOT NULL,                      -- 'mock' | 'ollama' | 'openai-compatible'
    model_used TEXT,
    status TEXT NOT NULL,                             -- 'ok' | 'error' | 'rate_limited' | 'timeout'
    latency_ms INTEGER NOT NULL DEFAULT 0,
    retrieval_count INTEGER NOT NULL DEFAULT 0,
    citation_count INTEGER NOT NULL DEFAULT 0,
    error_code TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_dk_usage_created ON dr_knocky_usage_logs(created_at);

CREATE TABLE IF NOT EXISTS dr_knocky_feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id TEXT,
    user_id INTEGER,
    mode TEXT,
    rating TEXT NOT NULL,                             -- 'helpful' | 'not_helpful' | 'incorrect_medical' | 'missing_refs' | 'broken_link' | 'other'
    category TEXT,
    comment TEXT,
    status TEXT NOT NULL DEFAULT 'open',              -- 'open' | 'reviewed' | 'resolved'
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_dk_feedback_status ON dr_knocky_feedback(status, created_at);
