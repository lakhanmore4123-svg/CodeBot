@echo off
title CODEBOT 2.0 - Startup
color 0A

echo.
echo  =====================================================
echo   CODEBOT 2.0  ^|  Full Stack Launcher
echo  =====================================================
echo.

:: ── Step 1: Database ───────────────────────────────────────
echo [1/3] Setting up MySQL database...
echo       Make sure MySQL is running and credentials match:
echo       DB: chatbot2   User: root   Password: root
echo.
set /p RUN_DB="Run database schema now? (y/n): "
if /i "%RUN_DB%"=="y" (
    mysql -u root -proot < database\schema.sql
    if %errorlevel% neq 0 (
        echo ERROR: Could not run schema. Check MySQL is running.
        pause & exit /b 1
    )
    echo Database ready!
)

echo.
:: ── Step 2: Backend ────────────────────────────────────────
echo [2/3] Starting Spring Boot backend on port 8080...
start "CODEBOT Backend" cmd /k "cd backend && mvnw.cmd spring-boot:run"
echo       Waiting 20 seconds for backend to boot...
timeout /t 20 /nobreak >nul

:: ── Step 3: Frontend ───────────────────────────────────────
echo [3/3] Starting Vite frontend on port 5173...
start "CODEBOT Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo.
echo  =====================================================
echo   CODEBOT is starting up!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8080
echo  =====================================================
echo.
pause
