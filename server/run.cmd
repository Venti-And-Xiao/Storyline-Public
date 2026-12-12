@echo off
cd /d "%~dp0.." || exit /b 1
python -m server.app %*
