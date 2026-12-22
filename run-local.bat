@echo off
cd /d "%~dp0"

if not exist node_modules (
  echo [1/3] Installing packages...
  call npm install
  if errorlevel 1 goto fail
)

echo [2/3] Running tests...
call npm test
if errorlevel 1 goto fail

echo [3/3] Building and starting preview server...
call npm run build
if errorlevel 1 goto fail

rem open browser 3 seconds after the server starts
start "" /min cmd /c "timeout /t 3 >nul & start http://localhost:4173"
call npm run preview -- --port 4173 --strictPort
goto end

:fail
echo.
echo FAILED. Check the messages above.
pause

:end
