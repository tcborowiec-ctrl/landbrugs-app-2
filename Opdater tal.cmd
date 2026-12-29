@echo off
rem Henter nye tal til siden. Se README.md, afsnittet "Opdater tallene".
chcp 65001 >nul
title Opdater tal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0vaerktoejer\opdater.ps1"
echo.
pause
