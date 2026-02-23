@echo off

echo ===========================================
echo Git Initialization and GitHub Push Script
echo ===========================================
echo Make sure you have reviewed .gitignore and .env.example
echo.

echo 1. Initializing Git Repository...
git init

echo 2. Renaming default branch to "main"...
git branch -m main

echo 3. Adding the GitHub remote repository...
git remote add origin https://github.com/ashishprince/order-management.git

echo 4. Adding all files to staging...
git add .

echo 5. Creating initial commit...
git commit -m "feat: initial commit with Smart Order Management architecture"

echo 6. Pushing to GitHub (origin main)...
git push -u origin main

echo.
echo If you get a "remote origin already exists" error, run:
echo git remote set-url origin https://github.com/ashishprince/order-management.git
echo Then try to push again.
echo.
echo ===========================================
echo Push complete!
echo ===========================================
pause
