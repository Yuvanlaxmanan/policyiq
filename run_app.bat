@echo off
echo ========================================================
echo Launching PolicyIQ Full-Stack Application
echo ========================================================
start "PolicyIQ Backend (FastAPI)" cmd /k "%~dp0run_backend.bat"
start "PolicyIQ Frontend (Vite)" cmd /k "%~dp0run_frontend.bat"
echo.
echo Backend running on:  http://localhost:8000
echo Frontend running on: http://localhost:5173
echo ========================================================
