@echo off
cd /d "%~dp0" || exit /b 1
start "Storyline API" /d "%~dp0server" cmd /c run.cmd %*
start "Storyline Web" /d "%~dp0FrontEnd" cmd /c run.cmd
