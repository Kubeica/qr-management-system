@echo off
echo ============================================================
echo   QR Management System - GitHub Upload Script
echo ============================================================
echo.

:: Check if git is installed
where git >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Git is not installed!
    echo Please install Git from: https://git-scm.com/download/win
    echo.
    pause
    exit /b 1
)

cd /d "%~dp0"

echo Step 1: Checking git status...
echo.

:: Check if already a git repository
if exist ".git" (
    echo This is already a git repository.
    echo.
) else (
    echo Initializing git repository...
    git init
    echo.
)

echo Step 2: Adding all files...
git add .
echo.

echo Step 3: Creating commit...
git commit -m "Initial commit: QR Management System - Enterprise asset tracking with React + Laravel"
echo.

echo Step 4: GitHub Repository Setup
echo ============================================================
echo.
echo Please create a new repository on GitHub:
echo   1. Go to: https://github.com/new
echo   2. Repository name: qr-management-system
echo   3. Description: Enterprise QR code asset management system
echo   4. Keep it PUBLIC or PRIVATE (your choice)
echo   5. DO NOT initialize with README, .gitignore, or license
echo   6. Click "Create repository"
echo.
echo After creating, copy the repository URL
echo Example: https://github.com/yourusername/qr-management-system.git
echo.
set /p REPO_URL="Paste your GitHub repository URL here: "

if "%REPO_URL%"=="" (
    echo ERROR: No URL provided!
    pause
    exit /b 1
)

echo.
echo Step 5: Adding remote repository...
git remote remove origin 2>nul
git remote add origin %REPO_URL%
echo.

echo Step 6: Renaming branch to main...
git branch -M main
echo.

echo Step 7: Pushing to GitHub...
echo.
echo This may ask for your GitHub credentials:
echo   - Username: your-github-username
echo   - Password: use Personal Access Token (not your password!)
echo.
echo To create a token: https://github.com/settings/tokens
echo   - Click "Generate new token (classic)"
echo   - Select "repo" scope
echo   - Copy the token and use it as password
echo.
pause

git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================================
    echo   SUCCESS! Project uploaded to GitHub!
    echo ============================================================
    echo.
    echo Your repository: %REPO_URL%
    echo.
    echo View it at: %REPO_URL:~0,-4%
    echo.
) else (
    echo.
    echo ============================================================
    echo   ERROR: Failed to push to GitHub
    echo ============================================================
    echo.
    echo Common issues:
    echo   1. Wrong repository URL
    echo   2. Need to authenticate (use Personal Access Token)
    echo   3. Repository already has content (delete and recreate it)
    echo.
    echo Try again or push manually:
    echo   git push -u origin main
    echo.
)

echo.
pause
