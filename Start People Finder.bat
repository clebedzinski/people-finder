@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed yet. Get it from https://nodejs.org and then run this again. & pause & exit /b)
start "" cmd /c "timeout /t 2 >nul & start http://localhost:3000"
echo People Finder is running. Close this window to stop it.
node server.js
