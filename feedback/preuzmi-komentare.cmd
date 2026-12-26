@echo off
chcp 65001 >nul
cd /d "%~dp0"
node preuzmi.mts
if errorlevel 1 (
  pause
  exit /b 1
)
start "" komentari.txt
