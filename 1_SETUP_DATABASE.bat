@echo off
echo ============================================
echo   CODEBOT - Database Setup
echo ============================================
echo.
echo This will create the MySQL database and tables.
echo Make sure MySQL is running before continuing.
echo.
echo Default credentials: root / kishan27
echo (Edit database\setup.sql if yours are different)
echo.
pause

echo Running database setup...
mysql -u root -pkishan27 < database\setup.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo [SUCCESS] Database setup complete!
    echo Database: chatbot2
    echo Tables: users, chat_messages, user_process
) else (
    echo.
    echo [ERROR] Database setup failed.
    echo - Make sure MySQL is installed and running
    echo - Check your MySQL username/password in database\setup.sql
    echo - Try running manually: mysql -u root -p < database\setup.sql
)
echo.
pause
