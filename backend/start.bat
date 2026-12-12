@echo off
chcp 65001 >nul
title Ijara Kvartiralari
echo ============================================
echo   IJARA KVARTIRALARI - saytni ishga tushirish
echo ============================================
where node >nul 2>nul || (echo Node.js topilmadi. https://nodejs.org dan o'rnating. & pause & exit /b 1)
cd /d "%~dp0"
if not exist node_modules (
  echo Kutubxonalar o'rnatilmoqda: birinchi marta, internet kerak...
  call npm install || (pause & exit /b 1)
)
node scripts\doimiy.js och || (pause & exit /b 1)
echo Bu oynani yopsangiz ham sayt ishlayveradi. To'xtatish uchun: stop.bat
timeout /t 5 >nul
