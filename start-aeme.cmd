@echo off
setlocal
title Aeme Storefront
cd /d "%~dp0"
if errorlevel 1 goto folder_error

where node.exe >nul 2>nul
if errorlevel 1 goto node_error
where npm.cmd >nul 2>nul
if errorlevel 1 goto node_error

if "%~1"=="--check" goto check
if exist "node_modules\astro\package.json" goto launch

echo Starting the local Aeme preview...
node scripts/local-preview.mjs
if errorlevel 1 goto launch_error
exit /b 0

:launch
echo.
echo Starting Aeme. Keep this window open while using the store.
echo Open the Local URL printed by Astro below.
echo.
call npm.cmd run dev
if errorlevel 1 goto launch_error
exit /b 0

:check
if not exist "scripts\local-preview.mjs" (
  echo Aeme cannot start: its local preview script is missing.
  exit /b 1
)
echo Aeme startup prerequisites are available.
exit /b 0

:launch_error
echo.
echo Aeme could not start. Copy the error above so it can be diagnosed.
pause
exit /b 1

:node_error
echo Node.js and npm are required but could not be found in this terminal.
echo Install Node.js 22 LTS, then reopen this launcher.
pause
exit /b 1

:folder_error
echo Keep this launcher in the Aeme project folder.
pause
exit /b 1
