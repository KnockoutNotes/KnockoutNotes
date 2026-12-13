# Dr. Knocky — System Architecture

## Overview
Dr. Knocky is KnockoutNotes' integrated AI Medical Learning and Clinical Reference Companion (`"Your Knowledge. Your Cases. Your Clinical Companion."`). It is built natively on KnockoutNotes' existing Vanilla JS + Cloudflare Worker + D1 architecture with zero paid dependencies.

## Components
1. **Cloudflare Worker Backend (`worker/dr-knocky.js`, `worker/dr-knocky-providers.js`, `worker/index.js`):**
   - Provider-independent inference proxy supporting OpenAI-compatible APIs, local Ollama, and zero-cost Local Knowledge Synthesis (`mock`) mode.
   - Endpoints: `/api/dr-knocky/status`, `/api/dr-knocky/chat`, `/api/dr-knocky/conversations`, `/api/dr-knocky/saved`, `/api/dr-knocky/feedback`, and `/api/admin/dr-knocky/*`.
   - Dedicated route: `/dr-knocky` -> `dr-knocky.html`.
2. **D1 Database Schema (`migrations/0012_dr_knocky_ai.sql`):**
   - `dr_knocky_settings`, `dr_knocky_conversations`, `dr_knocky_saved_answers`, `dr_knocky_usage_logs`, `dr_knocky_feedback`.
3. **Unified Knowledge Engine (`dr-knocky-knowledge.js`):**
   - Dynamically indexes `KN_STUDY`, `KN_ECHO_DATA`, `KN_GUIDELINES_ENGINE`, `KN_CONTENT_REGISTRY`, and `CALCULATOR_CATALOG` without duplicating medical databases.
4. **Frontend UI (`dr-knocky.css`, `dr-knocky.js`, `dr-knocky.html`, `script.js`, `sw.js`):**
   - Floating bottom-right assistant across all public pages + full-screen `/dr-knocky` workspace + mobile-first responsive drawer + text-selection "Ask Dr. Knocky" pill.
5. **Admin Control Panel (`admin/index.html`, `admin/admin.js`):**
   - Protected `/admin/dr-knocky` view for provider selection, rate limits, usage metrics, and medical feedback moderation.
