@echo off
cd /d "%~dp0"
set ELECTRON_RUN_AS_NODE=
start "" "%~dp0dist\ContraHD-PC-v039\ContraHD.exe"
