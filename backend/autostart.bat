@echo off
chcp 65001 >nul
title Ijara Kvartiralari - avtomatik ishga tushish
set "LNK=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Ijara Kvartiralari.lnk"
if exist "%LNK%" (
  del "%LNK%"
  echo Avtomatik yonish O'CHIRILDI. Qayta yoqish uchun shu faylni yana bosing.
  timeout /t 5 >nul
  exit /b 0
)
set "VBS=%~dp0scripts\yashirin.vbs"
powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut($env:LNK); $s.TargetPath=\"$env:WINDIR\System32\wscript.exe\"; $s.Arguments='\"'+$env:VBS+'\"'; $s.Save()"
if errorlevel 1 (echo Xatolik yuz berdi. & pause & exit /b 1)
echo Avtomatik yonish YOQILDI: kompyuter yonganda sayt o'zi ishlaydi. O'chirish uchun shu faylni yana bosing.
timeout /t 5 >nul
