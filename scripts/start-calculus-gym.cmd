@echo off
title Calculus Gym
cd /d "%~dp0.."
if not exist node_modules (
  echo Installing packages, this happens only once...
  call npm install
)
echo.
echo  Calculus Gym is starting.
echo  - The app opens in your browser.
echo  - On your phone: scan the QR code below with Expo Go.
echo  - Close this window to stop the app.
echo.
call npx expo start --web
pause
