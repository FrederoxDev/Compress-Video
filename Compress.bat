@echo off
:: %~1 = path of file clicked
:: %~dp0 = directory path of this .bat file
deno run --allow-all "%~dp0CompressVideo.ts" "%~1"
pause