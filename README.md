# Free AI Agent — Full-Stack Starter

A responsive, cross-platform AI assistant web app with a Python backend and a lightweight browser frontend.

## What is included
- Responsive chat UI (desktop, tablet, and mobile browsers)
- FastAPI backend with streaming-friendly chat endpoint (regular JSON response)
- Local AI through **Ollama** (free; runs on your computer)
- Optional Google Gemini API provider (use its free tier subject to Google's current limits/terms)
- Built-in safe tools: calculator, current date/time, and basic web search via DuckDuckGo HTML
- Conversation history stored in browser localStorage
- Environment-based configuration; no paid service is required for local Ollama mode

## Quick start (Windows / macOS / Linux)

### 1. Install Python
Python 3.10+ is recommended.

### 2. Install and start Ollama (free local model)
Install Ollama from https://ollama.com/download, then in a terminal:

```bash
ollama pull llama3.2
ollama serve
```

If Ollama is already running as a background service, `ollama serve` may say the port is in use; that is okay.

### 3. Start the backend
Open a second terminal in the project folder:

**Windows**
```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**macOS / Linux**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Open the frontend
Open `frontend/index.html` in a browser. If your browser blocks local API requests from a `file://` page, serve it with:

```bash
cd frontend
python -m http.server 5500
```

Then visit http://localhost:5500.

The backend runs at http://localhost:8000. API docs: http://localhost:8000/docs.

## Optional: Gemini provider
1. Create an API key in Google AI Studio: https://aistudio.google.com/app/apikey
2. Edit `backend/.env`:
```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.0-flash
```
3. Restart the backend.

Free-tier availability, model names, and quotas can change; check Google's current terms and AI Studio limits. Never publish your API key in frontend code.

## Configuration
See `backend/.env.example`.

- `AI_PROVIDER=ollama` (default) or `gemini`
- `OLLAMA_BASE_URL=http://localhost:11434`
- `OLLAMA_MODEL=llama3.2`
- `BACKEND_HOST=0.0.0.0`
- `CORS_ORIGINS=*` for local development. Restrict this before public deployment.

## Run on another device on the same Wi-Fi
Start backend with `--host 0.0.0.0`, serve frontend with `python -m http.server 5500 --bind 0.0.0.0`, and set the frontend API URL in the Settings panel to `http://YOUR-COMPUTER-LAN-IP:8000`. Both devices must be on the same trusted network.

## Deploying online
The frontend is static and can be hosted on any static host. The FastAPI backend can be deployed to a Python host. For a truly zero-cost setup, use the local Ollama backend on your own computer; free cloud hosting and free API quotas may have limits or sleep policies. For public deployment:
- Set a specific `CORS_ORIGINS` value.
- Add authentication/rate limiting before exposing the API.
- Use HTTPS.
- Keep API keys only in backend environment variables.
- Do not expose an unauthenticated Ollama endpoint to the public internet.

## Notes / limitations
- “Works on any platform” means the UI works in modern browsers on Windows, macOS, Linux, Android, and iOS. It is not a native executable for every operating system.
- Local Ollama requires a computer capable of running the selected model. Smaller models are more practical on modest hardware.
- The included web search tool is best-effort and depends on DuckDuckGo's public HTML endpoint; it may be rate-limited or change.
- This is a complete runnable starter, not a managed hosted service. You run the backend yourself.
