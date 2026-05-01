from __future__ import annotations

import random
from datetime import datetime, timedelta, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from .database import SessionLocal, engine
from .models import Base, DataRecord
from .routers.data import router as data_router


def seed_if_empty() -> None:
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        exists = db.execute(select(DataRecord.id).limit(1)).first()
        if exists:
            return

        now = datetime.now(timezone.utc)
        categories = ["sales", "traffic", "support"]

        records: list[DataRecord] = []
        for i in range(120):
            dt = now - timedelta(days=(119 - i))
            for cat in categories:
                records.append(
                    DataRecord(
                        label=f"{cat}-{dt.strftime('%Y%m%d')}",
                        value=round(random.uniform(10, 200), 2),
                        category=cat,
                        recorded_at=dt,
                    )
                )

        db.add_all(records)
        db.commit()


app = FastAPI(title="Mobile Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(data_router)


@app.on_event("startup")
def _on_startup() -> None:
    seed_if_empty()

