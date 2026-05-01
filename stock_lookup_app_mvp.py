"""
社内在庫検索MVP

目的:
- 商品コードを入力すると、社内在庫ページにログインして対象在庫を取得する
- ログイン情報はコードに直書きせず、環境変数から読み込む

事前準備:
  pip install fastapi uvicorn playwright python-dotenv
  playwright install chromium

.env ファイル例:
  YOGIBO_STOCK_USER=your_login_id
  YOGIBO_STOCK_PASS=your_login_password
  YOGIBO_STOCK_URL=https://staff.yogibo.jp/stock/all.php

起動（この .py があるフォルダで実行）。どちらか一方でOK。
  • ダブルクリック: run_stock_mvp.bat（ブラウザを自動で試しに開きます）
  • 手動: python stock_lookup_app_mvp.py
  • uvicorn を直接: uvicorn stock_lookup_app_mvp:app --host 127.0.0.1 --port 8000

アクセス（メンバーには共有用のブラウザURLを渡せば、そのまま利用画面になる）:
  ローカル例: http://127.0.0.1:8000 （クラウドなら発行された https://〜）
  PC: URLをブックマークまたはタスクバーにピン止めすると「アプリ感」がある
  スマホ（HTTPS環境時）: ブラウザメニューの「ホーム画面に追加」でアイコンから起動可
  動作確認: GET …/health
"""

import os
from typing import Any, Dict, List

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse, JSONResponse
from pydantic import BaseModel

load_dotenv()

LOGIN_USER = os.getenv("YOGIBO_STOCK_USER")
LOGIN_PASS = os.getenv("YOGIBO_STOCK_PASS")
STOCK_URL = os.getenv("YOGIBO_STOCK_URL", "https://staff.yogibo.jp/stock/all.php")

app = FastAPI(title="Yogibo Stock Lookup MVP")


class StockSearchRequest(BaseModel):
    product_code: str


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.get("/manifest.webmanifest", include_in_schema=False)
def web_app_manifest() -> JSONResponse:
    """ブラウザの「ホーム画面に追加」用（HTTPS で配信したときに有効になりやすい）。"""
    return JSONResponse(
        {
            "name": "Yogibo 在庫検索",
            "short_name": "在庫検索",
            "start_url": "/",
            "display": "standalone",
            "background_color": "#ffffff",
            "theme_color": "#1e40af",
            "lang": "ja",
        },
        media_type="application/manifest+json",
    )


_INDEX_HTML = """
<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>在庫検索MVP</title>
  <link rel="manifest" href="/manifest.webmanifest" />
  <meta name="theme-color" content="#1e40af" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="在庫検索" />
  <style>
    body { font-family: system-ui, sans-serif; max-width: 760px; margin: 0 auto; padding: 16px; box-sizing: border-box; }
    input { padding: 10px; width: 100%; max-width: 320px; font-size: 16px; box-sizing: border-box; }
    button { padding: 10px 18px; font-size: 16px; cursor: pointer; margin-top: 8px; }
    pre { background: #f6f6f6; padding: 16px; white-space: pre-wrap; overflow-x: auto; border-radius: 8px; }
  </style>
</head>
<body>
  <h1>在庫検索MVP</h1>
  <p>商品コードを入力してください。</p>
  <form id="searchForm" action="#" onsubmit="event.preventDefault(); searchStock(); return false;">
    <input id="productCode" name="productCode" autocomplete="off" placeholder="例：商品コード" enterkeyhint="search" />
    <button type="submit">検索</button>
  </form>
  <h2>結果</h2>
  <pre id="result">未検索</pre>

  <script>
    async function searchStock() {
      const productCode = document.getElementById('productCode').value.trim();
      const result = document.getElementById('result');
      if (!productCode) {
        result.textContent = '商品コードを入力してください。';
        return;
      }
      result.textContent = '検索中...';
      try {
        const res = await fetch('/api/stock/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product_code: productCode })
        });
        let data;
        const text = await res.text();
        try {
          data = JSON.parse(text);
        } catch {
          result.textContent = 'HTTP ' + res.status + String.fromCharCode(10) + text.slice(0, 2000);
          return;
        }
        if (!res.ok) {
          const msg = data.detail != null
            ? (Array.isArray(data.detail) ? data.detail.map(d => d.msg || d).join(String.fromCharCode(10)) : String(data.detail))
            : JSON.stringify(data, null, 2);
          result.textContent = 'HTTP ' + res.status + String.fromCharCode(10) + msg;
          return;
        }
        result.textContent = JSON.stringify(data, null, 2);
      } catch (e) {
        result.textContent = '検索に失敗しました: ' + e;
      }
    }
  </script>
</body>
</html>
"""


@app.get("/", response_class=HTMLResponse)
def index() -> HTMLResponse:
    return HTMLResponse(
        content=_INDEX_HTML.strip(),
        media_type="text/html; charset=utf-8",
    )


@app.post("/api/stock/search")
async def search_stock(req: StockSearchRequest) -> Dict[str, Any]:
    if not LOGIN_USER or not LOGIN_PASS:
        raise HTTPException(
            status_code=500,
            detail="ログイン情報が設定されていません。.env に YOGIBO_STOCK_USER / YOGIBO_STOCK_PASS を設定してください。",
        )

    product_code = req.product_code.strip()
    if not product_code:
        raise HTTPException(status_code=400, detail="商品コードが空です。")

    try:
        from playwright.async_api import async_playwright, TimeoutError as PlaywrightTimeoutError
    except ImportError as e:
        raise HTTPException(
            status_code=500,
            detail="Playwright が未インストールです。pip install playwright のあと playwright install chromium を実行してください。",
        ) from e

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            try:
                page = await browser.new_page()
                await page.goto(STOCK_URL, wait_until="domcontentloaded")

                # --- ログイン処理 ---
                # 実画面のname/idに合わせて調整してください。
                # よくある候補を順に試します。
                await fill_first_available(page, [
                    'input[name="login_id"]',
                    'input[name="user"]',
                    'input[name="username"]',
                    'input[type="text"]',
                ], LOGIN_USER)
                await fill_first_available(page, [
                    'input[name="password"]',
                    'input[name="pass"]',
                    'input[type="password"]',
                ], LOGIN_PASS)
                await click_first_available(page, [
                    'button[type="submit"]',
                    'input[type="submit"]',
                    'button:has-text("ログイン")',
                    'input[value*="ログイン"]',
                ])

                await page.wait_for_load_state("networkidle")

                # --- 商品コード検索 ---
                # 実画面の検索欄name/idに合わせて調整してください。
                await fill_first_available(page, [
                    'input[name="code"]',
                    'input[name="product_code"]',
                    'input[name="jan"]',
                    'input[type="search"]',
                    'input[type="text"]',
                ], product_code)
                await click_first_available(page, [
                    'button[type="submit"]',
                    'input[type="submit"]',
                    'button:has-text("検索")',
                    'input[value*="検索"]',
                ])

                await page.wait_for_load_state("networkidle")

                rows = await extract_table_rows(page)
            finally:
                await browser.close()

            return {
                "product_code": product_code,
                "source_url": STOCK_URL,
                "count": len(rows),
                "rows": rows,
            }

    except PlaywrightTimeoutError:
        raise HTTPException(status_code=504, detail="社内システムの応答がタイムアウトしました。")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"検索処理でエラーが発生しました: {e}")


async def fill_first_available(page, selectors: List[str], value: str) -> None:
    for selector in selectors:
        locator = page.locator(selector).first
        if await locator.count() > 0:
            try:
                await locator.fill(value, timeout=3000)
                return
            except Exception:
                pass
    raise RuntimeError(f"入力欄が見つかりません。候補: {selectors}")


async def click_first_available(page, selectors: List[str]) -> None:
    for selector in selectors:
        locator = page.locator(selector).first
        if await locator.count() > 0:
            try:
                await locator.click(timeout=3000)
                return
            except Exception:
                pass
    raise RuntimeError(f"クリック対象が見つかりません。候補: {selectors}")


async def extract_table_rows(page) -> List[Dict[str, str]]:
    """画面内の最初のテーブルをJSON化する簡易処理。"""
    table_count = await page.locator("table").count()
    if table_count == 0:
        # テーブルでない画面の場合の保険
        body_text = await page.locator("body").inner_text()
        return [{"text": body_text[:3000]}]

    table = page.locator("table").first
    headers = await table.locator("tr").first.locator("th,td").all_inner_texts()
    rows: List[Dict[str, str]] = []

    tr_count = await table.locator("tr").count()
    for i in range(1, tr_count):
        cells = await table.locator("tr").nth(i).locator("th,td").all_inner_texts()
        if not cells:
            continue
        row: Dict[str, str] = {}
        for idx, cell in enumerate(cells):
            key = headers[idx].strip() if idx < len(headers) and headers[idx].strip() else f"col_{idx + 1}"
            row[key] = cell.strip()
        rows.append(row)

    return rows


if __name__ == "__main__":
    import uvicorn

    print("listening on http://127.0.0.1:8000/ （このウィンドウを閉じると終了します）", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="info")
