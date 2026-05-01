## モバイルダッシュボードアプリ（React Native + FastAPI）

### 構成
- `backend/`: FastAPI + SQLAlchemy + Alembic + PostgreSQL
- `mobile/`: React Native（TypeScript）+ React Navigation + Chart + Axios

---

## バックエンド（FastAPI）

### 事前準備
- Python 3.11+ 推奨
- PostgreSQL を起動（例: `dashboard` DB を作成）

### 環境変数
- **`DATABASE_URL`**: 例 `postgresql+psycopg://postgres:postgres@localhost:5432/dashboard`

### セットアップ & 起動

```bash
cd project
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

初回起動時、テーブルが無ければ作成し、サンプルデータを自動投入します。

### API
- `GET /api/summary`
- `GET /api/data?period=weekly`（`daily | weekly | monthly`）
- `GET /api/items`

---

## マイグレーション（Alembic）

```bash
cd project/backend
alembic upgrade head
```

---

## モバイル（React Native）

このプロジェクトは Expo 前提の最小構成です（Metro bundler で起動します）。

### セットアップ & 起動

```bash
cd project/mobile
npm install
npm run start
```

### 設定画面
- **APIエンドポイントURL**: 例 `http://localhost:8000`（実機の場合はPCのIPに変更）
- **テーマ**: ライト/ダーク

