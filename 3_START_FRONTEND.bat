@echo off
echo ============================================
echo   CODEBOT - Starting Frontend (React + Vite)
echo ============================================
echo.
echo Frontend will start on: http://localhost:5173
echo.
echo Make sure:
echo  [1] Node.js 18+ is installed
echo  [2] Backend is already running (run 2_START_BACKEND.bat first)
echo.

cd /d "%~dp0frontend"

echo Checking for node_modules...
if not exist "node_modules" (
    echo node_modules not found. Installing dependencies...
    echo This may take 1-2 minutes on first run.
    echo.
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] npm install failed. Make sure Node.js is installed.
        pause
        exit /b 1
    )
    echo [SUCCESS] Dependencies installed!
    echo.
)

echo Starting Vite dev server...
call npm run dev

pause
