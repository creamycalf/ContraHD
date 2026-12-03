@echo off
cd /d "%~dp0"
set ELECTRON_RUN_AS_NODE=
if exist "dist\ContraHD-PC-v063\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v063\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v062\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v062\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v061\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v061\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v060\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v060\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v059\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v059\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v058\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v058\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v057\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v057\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v056\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v056\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v055\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v055\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v050\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v050\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v049\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v049\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v048\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v048\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v047\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v047\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v046\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v046\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v045\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v045\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v044\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v044\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v043\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v043\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v042\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v042\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v041\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v041\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v040\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v040\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v039\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v039\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v038\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v038\ContraHD.exe"
) else if exist "dist\ContraHD-PC-v036\ContraHD.exe" (
  start "" "dist\ContraHD-PC-v036\ContraHD.exe"
) else (
  python playtest\launch.py
)

