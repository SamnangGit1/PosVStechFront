@echo off
title VSTECHPOS - Dev Server

:: Change to the project directory
cd /d "c:\Users\Samnang\Music\Mini Pos\vstechposspices"

:: Start the development server
echo ================================
echo Starting Dev Server...
echo ================================
echo.

call npm run dev

:: Keep window open if server stops
pause
