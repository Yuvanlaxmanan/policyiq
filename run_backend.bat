@echo off
echo ========================================================
echo Starting PolicyIQ Backend (FastAPI + Uvicorn on :8000)...
echo ========================================================
python -m uvicorn policyiq.backend.app.main:app --host 127.0.0.1 --port 8000 --reload
