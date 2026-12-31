@echo off
cd /d %~dp0
echo Setting up backend...
python -m venv env || exit /b 1
call env\Scripts\activate
pip install -r requirements.txt || exit /b 1
alembic upgrade head || exit /b 1
python seed.py || exit /b 1
echo Setting up frontend...
cd frontend
call npm install || exit /b 1
cd ..
echo Setup complete.
