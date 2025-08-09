@echo off
echo Starting Agency Master Application...
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd agency-master-backend && node server.js"

echo Waiting 3 seconds for backend to start...
timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd agency-master-frontend && npm start"

echo.
echo Both servers are starting...
echo Backend: http://localhost:3000
echo Frontend: http://localhost:4200
echo.
echo Press any key to close this window...
pause >nul
