@echo off
cd /d "%~dp0"
echo Building Flaky Test Analyzer...
call npm run build
echo.
echo Deploying to Vercel...
echo If this is your first time, a browser window will open for you to log in.
echo.
npx vercel@latest --prod --yes dist
echo.
echo Done! Press any key to exit.
pause > nul
