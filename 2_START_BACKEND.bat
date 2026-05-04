@echo off
echo ============================================
echo   CODEBOT - Starting Backend (Spring Boot)
echo ============================================
echo.
echo Backend will start on: http://localhost:8080
echo.
echo Make sure:
echo  [1] MySQL is running
echo  [2] Database setup was done (run 1_SETUP_DATABASE.bat)
echo  [3] Java 21+ is installed
echo.

cd /d "%~dp0backend"

echo Starting Spring Boot...
call mvnw.cmd spring-boot:run

pause
