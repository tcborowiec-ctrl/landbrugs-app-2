@echo off
rem Slaar automatisk hentning af tal fra Danmarks Statistik til og fra. Se README.md, afsnittet "Opdater tallene".
chcp 65001 >nul
title Automatisk hentning
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0vaerktoejer\automatisk-hentning.ps1" -Opsaet
echo.
pause
