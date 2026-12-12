@echo off
chcp 65001 >nul
title Ijara Kvartiralari - to'xtatish
cd /d "%~dp0"
node scripts\doimiy.js toxta
timeout /t 3 >nul
