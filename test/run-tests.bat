@echo off
setlocal

if exist .env.local (
  copy /Y .env.local .env.local.bak >nul
)

copy /Y .env.test .env.local >nul

start "dev" cmd /c "npm run dev"
echo Starting dev server...
timeout /t 5 >nul

:waitloop
curl -s http://localhost:3000 >nul
if errorlevel 1 (
  timeout /t 1 >nul
  goto waitloop
)

node test\verify-lib.mjs
set LIBEXIT=%ERRORLEVEL%
if %LIBEXIT% neq 0 exit /b %LIBEXIT%

npx playwright test
set EXITCODE=%ERRORLEVEL%

taskkill /FI "WINDOWTITLE eq *dev*" /T /F >nul 2>&1

if exist .env.local.bak (
  move /Y .env.local.bak .env.local >nul
)

node test\generate-report.mjs

exit /b %EXITCODE%
