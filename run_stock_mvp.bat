@echo off
REM 社内在庫検索 MVP（stock_lookup_app_mvp.py と同じフォルダでダブルクリック）
cd /d "%~dp0"
chcp 65001 >nul

echo.
echo ========== Yogibo Stock MVP ==========
echo フォルダ: %CD%
echo.

REM ブラウザを少し待って開く（別ウィンドウ・サーバー起動との順序ゆれ対策）
start "" cmd /c "ping -n 4 127.0.0.1 >nul & start \"\" http://127.0.0.1:8000/"

where py >nul 2>nul
if not errorlevel 1 goto :with_py

where python >nul 2>nul
if not errorlevel 1 goto :with_python

echo [エラー] python が見つかりません。（Microsoft Storeのダミーだけだと実行できません）
goto :help_python

:with_py
echo Python: py -3
py -3 -c "import uvicorn; import fastapi" 2>nul
if errorlevel 1 (
  echo [エラー] パッケージ不足です。実行: py -3 -m pip install fastapi uvicorn python-dotenv
  goto :pause_only
)
py -3 "%~dp0stock_lookup_app_mvp.py"
goto :pause_only

:with_python
echo Python: python
python -c "import uvicorn; import fastapi" 2>nul
if errorlevel 1 (
  echo [エラー] パッケージ不足です。実行: python -m pip install fastapi uvicorn python-dotenv
  goto :pause_only
)
python "%~dp0stock_lookup_app_mvp.py"
goto :pause_only

:help_python
echo.
echo 対処の例:
echo   公式 Python を https://www.python.org/downloads/ からインストール
echo   インストール画面で 「Add Python to PATH」をオンにする
echo.

:pause_only
echo.
pause
