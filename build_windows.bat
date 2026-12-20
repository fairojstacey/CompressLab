@echo off
setlocal
cd /d "%~dp0"
where g++ >nul 2>nul
if errorlevel 1 (
  echo ERROR: g++ was not found. Install MinGW and add its bin folder to PATH.
  pause
  exit /b 1
)
echo Building Simple File Compression Tool...
g++ -std=c++17 -O2 -Wall -Wextra cpp\main.cpp -o file_compressor.exe
if errorlevel 1 (
  echo Build failed. Check the compiler messages above.
  pause
  exit /b 1
)
echo.
echo Build successful. Run file_compressor.exe to start.
pause
