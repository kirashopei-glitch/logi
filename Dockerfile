# 社内在庫検索 MVP（FastAPI + Playwright/Chromium）
# ビルド例: docker build -t yogibo-stock-mvp .
# 実行例: docker run -p 8000:8000 -e YOGIBO_STOCK_USER=... -e YOGIBO_STOCK_PASS=... yogibo-stock-mvp

# Playwright の pip パッケージとベースイメージのバージョンを一致させてください。
# https://playwright.dev/python/docs/docker を参照。
FROM mcr.microsoft.com/playwright/python:v1.56.0-noble

WORKDIR /app

COPY requirements-stock.txt .
RUN pip install --no-cache-dir -r requirements-stock.txt \
    && playwright install chromium

COPY stock_lookup_app_mvp.py .

ENV PORT=8000
ENV PYTHONUNBUFFERED=1

EXPOSE 8000

CMD sh -c 'exec uvicorn stock_lookup_app_mvp:app --host 0.0.0.0 --port "${PORT}"'
