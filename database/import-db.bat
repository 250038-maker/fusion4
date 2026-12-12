@echo off
chcp 65001 >nul
title Ijara Kvartiralari - bazani yaratish
set MYSQL=C:\xampp\mysql\bin\mysql.exe
if not exist "%MYSQL%" (
  echo XAMPP topilmadi: %MYSQL%
  echo XAMPP boshqa papkaga o'rnatilgan bo'lsa, shu fayldagi MYSQL qatorini o'zgartiring.
  pause
  exit /b 1
)
echo DIQQAT: bazadagi BARCHA ma'lumotlar (hisoblar, e'lonlar, arizalar) O'CHADI!
echo Sayt birinchi marta yonganda baza o'zi yaratiladi, bu fayl faqat tozalash uchun.
echo (XAMPP'da MySQL yoqilgan bo'lishi kerak)
set /p JAVOB=Davom etish uchun HA deb yozing: 
if /i not "%JAVOB%"=="HA" (echo Bekor qilindi. & pause & exit /b 0)
"%MYSQL%" -u root --default-character-set=utf8mb4 < "%~dp0schema.sql" || goto xato
"%MYSQL%" -u root --default-character-set=utf8mb4 < "%~dp0seed.sql" || goto xato
echo.
echo Tayyor! Baza yaratildi: 6 ta jadval, 8 ta namuna e'lon (rasmlari bilan).
pause
exit /b 0
:xato
echo.
echo Xatolik! XAMPP'da MySQL yoqilganini tekshiring.
pause
exit /b 1
