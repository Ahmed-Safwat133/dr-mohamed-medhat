@echo off
rem Opens the site from a local web server so the YouTube videos can play inside it.
rem (Opening index.html directly from disk makes YouTube refuse to embed: Error 153.)
cd /d "%~dp0"
start "" "http://127.0.0.1:5510/"
python -m http.server 5510 --bind 127.0.0.1
