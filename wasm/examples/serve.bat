@echo off
echo ====================================
echo Starting HTTP Server for Testing
echo ====================================
echo.
echo Open browser and navigate to:
echo   http://localhost:8000
echo.
echo Press Ctrl+C to stop server
echo.

REM Try Python 3 first
python -m http.server 8000 2>nul
if errorlevel 1 (
    REM Try Python 2
    python -m SimpleHTTPServer 8000 2>nul
    if errorlevel 1 (
        echo ERROR: Python not found
        echo Please install Python or use another HTTP server
        pause
    )
)