@echo off
cd /d "%~dp0"
set ELECTRON_RUN_AS_NODE=
start "" "%~dp0pc-runtime\electron.exe" "%~dp0tools\run-unified-v038.cjs" --mode=play
