@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
where node >nul 2>&1
if errorlevel 1 (
  echo Instale o Node.js LTS: https://nodejs.org/
  pause
  exit /b 1
)
echo.
echo JORNADA DO SUS - GEMINI TTS
echo.
echo [1] Testar a voz do Andre - 1 audio
echo [2] Gerar as sete apresentacoes
echo [3] Completar todas as falas
echo [4] Conferir o catalogo sem usar a API
echo.
choice /c 1234 /n /m "Escolha: "
if errorlevel 4 goto planejar
if errorlevel 3 goto todos
if errorlevel 2 goto apresentacoes
if errorlevel 1 goto teste
goto fim
:teste
set "JORNADA_MODE=--teste"
goto gerar
:apresentacoes
set "JORNADA_MODE=--apresentacoes"
goto gerar
:todos
set "JORNADA_MODE=--todos"
goto gerar
:planejar
node ferramentas\gerar-vozes.cjs --planejar
goto fim
:gerar
where ffmpeg >nul 2>&1
if errorlevel 1 (
  echo FFmpeg nao encontrado. Consulte CONFIGURAR-VOZES.txt.
  goto fim
)
echo Utilize apenas uma chave de projeto Free Tier, sem faturamento pago.
powershell.exe -NoProfile -Command "$secret=Read-Host 'Cole a chave Gemini API (oculta)' -AsSecureString; try { $env:GEMINI_API_KEY=[System.Net.NetworkCredential]::new('', $secret).Password; & node ferramentas/gerar-vozes.cjs $env:JORNADA_MODE; exit $LASTEXITCODE } finally { Remove-Item Env:GEMINI_API_KEY -ErrorAction SilentlyContinue; $secret.Dispose() }"
:fim
echo.
pause
endlocal
