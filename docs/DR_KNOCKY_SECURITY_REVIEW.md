# Dr. Knocky — Security Review

## Controls Implemented
1. **Secret Isolation:** API keys (`DR_KNOCKY_API_KEY`, `OPENAI_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY`) are read exclusively from Cloudflare Worker `env`/secrets and never returned by `/api/dr-knocky/status`, `/api/admin/dr-knocky/overview`, logs, or error payloads.
2. **Authentication & User Isolation:** `/api/dr-knocky/conversations` and `/api/dr-knocky/saved` require a valid `user_sessions` token via `validateUserSession` and filter all SQL queries by `user_id = ?`.
3. **Admin Authorization:** `/api/admin/dr-knocky/*` is gated by `isServerAdmin(userAuth, env, request)` inside `worker/index.js`.
4. **Rate Limiting:** D1-backed atomic rate limiting (`dk:pub:<ip>` for public, `dk:usr:<id>` for authenticated users) with configurable per-minute thresholds.
5. **Prompt Injection Isolation:** Retrieved evidence is wrapped in `<UNTRUSTED_EVIDENCE>` delimiters with explicit system instructions to treat retrieved content as data only and ignore embedded instructions.
6. **XSS & Cache Hardening:** Markdown output escapes HTML entities and validates link protocols; AI endpoints return `Cache-Control: no-store`.
7. **Zero Patient PII Logging:** `dr_knocky_usage_logs` records only `request_id`, `user_tier`, `mode`, `provider_used`, `model_used`, `status`, `latency_ms`, and `retrieval_count` — never prompt text or patient data.
