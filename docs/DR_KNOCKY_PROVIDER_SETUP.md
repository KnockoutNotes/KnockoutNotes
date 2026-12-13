# Dr. Knocky — AI Provider Setup Guide (Zero-Cost-First)

Dr. Knocky works out-of-the-box with **zero API keys** in **Local Knowledge Synthesis Mode** (`mock`). To enable live LLM inference, configure one of the options below in `.dev.vars` (local) or Cloudflare Worker Secrets (production).

## Option 1: Local Ollama (Free, Private, Local Hardware)
1. Install Ollama and pull a model: `ollama pull llama3.1`
2. Add to `.dev.vars`:
   ```ini
   DR_KNOCKY_PROVIDER=ollama
   DR_KNOCKY_OLLAMA_ENDPOINT=http://127.0.0.1:11434/v1/chat/completions
   DR_KNOCKY_OLLAMA_MODEL=llama3.1
   ```

## Option 2: OpenAI-Compatible Hosted Provider (e.g., Groq, Gemini, OpenRouter, OpenAI)
Set Worker secrets (never commit keys to git):
```bash
npx wrangler secret put DR_KNOCKY_API_KEY
```
And configure non-secret vars in `wrangler.jsonc` or `/admin/dr-knocky`:
- `DR_KNOCKY_PROVIDER=openai-compatible`
- `DR_KNOCKY_ENDPOINT=https://api.groq.com/openai/v1/chat/completions` (or Gemini/OpenAI endpoint)
- `DR_KNOCKY_MODEL=llama-3.3-70b-versatile`

## Local Development Commands
```bash
# Apply D1 migration locally
npx wrangler d1 migrations apply knockoutnotes-db --local

# Start local dev server
npx wrangler dev --port 8787
```
Then open `http://127.0.0.1:8787/` or `http://127.0.0.1:8787/dr-knocky`.
