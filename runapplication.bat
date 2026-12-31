@echo off
cd /d %~dp0
echo Starting backend...
start "backend" cmd /k "call env\Scripts\activate && python main.py"
echo Starting frontend...
cd frontend
call npm start
