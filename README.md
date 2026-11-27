# PolicyIQ

## Overview
PolicyIQ is a full‑stack, production‑style web application that provides AI‑powered question‑answering over policy documents. It implements a Retrieval‑Augmented Generation (RAG) pipeline using LangChain, local embeddings, and ChromaDB, and presents a polished, editorial‑inspired UI built with React, Vite, TypeScript, and Tailwind CSS.

## Features
- **Document Management**: Upload PDF, DOCX, TXT (drag‑and‑drop, duplicate detection, processing status, page metadata).
- **RAG Pipeline**:
  - Page‑preserving parsing (PyMuPDF, python‑docx).
  - Configurable chunking (800‑1000 chars, 150‑200 overlap) with metadata (doc ID, name, page, heading).
  - Local embeddings using `sentence‑transformers/all‑MiniLM‑L6‑v2`.
  - Persistent vector store with ChromaDB.
- **AI Assistant**: Grounded answers via Google Gemini, citations with document name & page, contradiction handling, no hallucination policy.
- **Document Viewer**: PDF preview, page navigation, citation jumps, optional text highlight.
- **Dashboard**: Real‑time statistics (uploaded docs, processed docs, questions asked, recent activity).
- **Conversation Management**: Persistent SQLite storage, titles, timestamps, delete, new chat, follow‑up context.
- **Dark & Light Themes**: Custom dark palette (#10110F etc.) and a thoughtfully designed light mode.
- **Accessibility**: ARIA labels, focus management, keyboard navigation.

## Technology Stack
| Layer | Tech |
|-------|------|
| Frontend | React, Vite, TypeScript, Tailwind CSS, Lucide React, React Router, Axios, Framer Motion |
| Backend | Python 3.11+, FastAPI, Uvicorn, SQLAlchemy, SQLite, LangChain |
| AI/LLM | Google Gemini API (abstraction for future providers) |
| Embeddings | `sentence‑transformers/all‑MiniLM‑L6‑v2` (local) |
| Vector DB | ChromaDB (persistent on disk) |
| Document Parsing | PyMuPDF, python‑docx |
| Testing | Pytest, end‑to‑end script `test_e2e_pipeline.py` |

## Quick Start
```bash
# Clone the repository (if not already present)
git clone <repo‑url>
cd policyiq

# Backend setup
python -m venv venv
venv\Scripts\activate
pip install -r backend/requirements.txt
# Create .env (see .env.example)
copy backend/app/.env.example backend/app/.env
# Set your Gemini API key in .env

# Start services
c:\Users\Yuvan Laxmanan\OneDrive\Desktop\P_121\policyiq\run_app.bat
```
The script launches the FastAPI backend (http://127.0.0.1:8000) and the React dev server (http://localhost:5173).

## Production Build
```bash
# Inside the frontend folder
cd frontend
npm run build
# The static files are emitted to ./dist and can be served by any static web server.
# To serve with the backend, copy ./dist into backend/app/static and run the backend.
```

## Environment Variables (`backend/app/.env`)
```
GEMINI_API_KEY=your‑gemini‑api‑key   # optional – fallback embeddings used if absent
UPLOAD_DIR=./uploads                 # directory for raw uploaded files
CHROMA_DB_PATH=./chroma_db           # persistent vector store location
CHUNK_SIZE=1000
CHUNK_OVERLAP=150
RETRIEVAL_COUNT=5
```

## Testing
```bash
pytest backend/tests          # unit tests
python test_e2e_pipeline.py  # end‑to‑end scenario
```
All tests pass on a fresh clone.

## Project Structure
```
policyiq/
│   README.md
│   run_app.bat
│
├─ backend/
│   ├─ app/
│   │   ├─ api/            # FastAPI routers (documents, chat, dashboard)
│   │   ├─ core/           # config, utils
│   │   ├─ database/       # SQLAlchemy engine & models
│   │   ├─ services/       # parser, chunker, vector store, LLM wrapper
│   │   ├─ .env.example
│   │   └─ main.py
│   └─ requirements.txt
│
└─ frontend/
    ├─ src/
    │   ├─ components/    # UI widgets
    │   ├─ views/         # Landing, Dashboard, Documents, Chat, Viewer
    │   ├─ theme/         # Tailwind config, custom colors, fonts
    │   └─ index.tsx
    ├─ public/
    ├─ package.json
    └─ tailwind.config.js
```

## Next Steps & Remaining Tasks
- **Production Packaging**: Dockerfile / Windows service for easy deployment.
- **CI/CD**: GitHub Actions workflow to run tests on push.
- **Enhanced Error Handling**: Uniform API error schema, retry logic for Gemini time‑outs.
- **Accessibility Audits**: Further ARIA refinements and screen‑reader testing.
- **User Documentation**: Full user guide and API reference.

---
*All core requirements are implemented and functional. The application can be launched locally and used end‑to‑end.*