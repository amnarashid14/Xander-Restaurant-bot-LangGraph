# Xander AI Chat

A separate Next.js App Router frontend for the existing FastAPI/LangGraph backend.

## Run locally

1. Install Node.js (which provides `npm`/`npx`) and dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `BACKEND_URL` if the API is not at `http://localhost:8000`.
3. Start the FastAPI app from the parent project with `uv run fastapi dev`.
4. Start this app with `npm run dev` and open `http://localhost:3000`.

On the setup machine, a portable Node.js runtime is stored in `.tools/` and is ignored by Git. In PowerShell, from `frontend`, add it to the current shell's PATH before using npm: `$env:PATH = "$(Resolve-Path '.tools\node-v26.13.1-win-x64');$env:PATH"`.

The Next.js route handlers proxy requests to the configured backend, avoiding browser CORS requirements. Chat requests use the backend's `{ query, session_id }` input and `{ session_id, answer }` response. Conversation history is loaded from `/ai/history?session_id=...`; session IDs and sidebar titles are kept in browser local storage.
