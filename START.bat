@echo off
echo.
echo  ██╗  ██╗██╗██████╗  █████╗ ███╗   ██╗ █████╗
echo  ██║ ██╔╝██║██╔══██╗██╔══██╗████╗  ██║██╔══██╗
echo  █████╔╝ ██║██████╔╝███████║██╔██╗ ██║███████║
echo  ██╔═██╗ ██║██╔══██╗██╔══██║██║╚██╗██║██╔══██║
echo  ██║  ██╗██║██║  ██║██║  ██║██║ ╚████║██║  ██║
echo  ╚═╝  ╚═╝╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝
echo.
echo  KiranaMitra AI - TenzorX 2026 Hackathon
echo  Agentic AI Credit Underwriting for Kirana Stores
echo  Powered by Poonawalla Fincorp Shopkeeper Loan
echo.
echo  Starting services...
echo.

:: Start Backend
echo [1/2] Starting FastAPI Backend (http://localhost:8000)...
start "KiranaMitra Backend" cmd /k "cd /d %~dp0backend && (if exist venv\Scripts\activate.bat (call venv\Scripts\activate.bat) else (python -m venv venv && call venv\Scripts\activate.bat && pip install -r requirements.txt)) && python -m uvicorn app.main:app --reload --port 8000"

:: Wait 3 seconds
timeout /t 3 /nobreak >nul

:: Start Frontend
echo [2/2] Starting Next.js Frontend (http://localhost:3000)...
start "KiranaMitra Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo  ✅ KiranaMitra AI is starting up!
echo.
echo  Frontend: http://localhost:3000
echo  Backend:  http://localhost:8000
echo  API Docs: http://localhost:8000/docs
echo.
echo  Opening browser in 5 seconds...
timeout /t 5 /nobreak >nul

start http://localhost:3000

echo.
echo  Press any key to stop all services...
pause >nul
