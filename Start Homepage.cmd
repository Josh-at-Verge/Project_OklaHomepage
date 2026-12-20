@echo off
cd /d "%~dp0"
if not exist "Project Homepage.html" node build.cjs
if not exist "Project Homepage.html" (pause & exit /b 1)
start "" "Project Homepage.html"
echo Keep this window open for live updates.
node traffic.cjs
