@echo off
cd /d "%~dp0" || exit /b 1
python -m pip install -r requirements.txt || exit /b 1
call npm --prefix FrontEnd ci || exit /b 1
