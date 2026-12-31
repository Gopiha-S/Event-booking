@echo off
cd /d %~dp0
rem Needs Java 11+ and a running backend.
call env\Scripts\activate
call npm install -g @openapitools/openapi-generator-cli || exit /b 1
call openapi-generator-cli generate -i http://localhost:8000/openapi.json -g python -o event_sdk --additional-properties=packageName=event_sdk || exit /b 1
pip install .\event_sdk || exit /b 1
python sdk_example.py
