from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta, timezone
from typing import Annotated

from dateutil.relativedelta import relativedelta
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import DataRecord
from ..schemas import DataRecordOut, Period, SeriesOut, SummaryOut

router = APIRouter(prefix="/api", tags=["data"])


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


@router.get("/summary", response_model=SummaryOut)
def get_summary(db: Annotated[Session, Depends(get_db)]) -> SummaryOut:
    total_count = db.execute(select(func.count(DataRecord.id))).scalar_one()
    total_value = db.execute(select(func.coalesce(func.sum(DataRecord.value), 0.0))).scalar_one()
    avg_value = db.execute(select(func.coalesce(func.avg(DataRecord.value), 0.0))).scalar_one()
    latest_dt = db.execute(select(func.max(DataRecord.recorded_at))).scalar_one()

    return SummaryOut(
        kpis=[
            {"key": "total_count", "label": "件数", "value": int(total_count)},
            {"key": "total_value", "label": "合計", "value": float(total_value)},
            {"key": "avg_value", "label": "平均", "value": float(avg_value)},
            {"key": "latest", "label": "最終更新", "value": latest_dt.isoformat() if latest_dt else None},
        ]
    )


@router.get("/items", response_model=list[DataRecordOut])
def get_items(
    db: Annotated[Session, Depends(get_db)],
    limit: int = Query(20, ge=1, le=100),
) -> list[DataRecordOut]:
    rows = db.execute(select(DataRecord).order_by(DataRecord.recorded_at.desc()).limit(limit)).scalars().all()
    return [DataRecordOut.model_validate(r, from_attributes=True) for r in rows]


def _bucket_key(dt: datetime, period: Period) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    dt = dt.astimezone(timezone.utc)

    if period == "daily":
        return dt.strftime("%Y-%m-%d")
    if period == "weekly":
        iso_year, iso_week, _ = dt.isocalendar()
        return f"{iso_year}-W{iso_week:02d}"
    return dt.strftime("%Y-%m")


@router.get("/data", response_model=SeriesOut)
def get_series(
    db: Annotated[Session, Depends(get_db)],
    period: Period = Query("weekly"),
) -> SeriesOut:
    now = _utc_now()
    if period == "daily":
        since = now - timedelta(days=30)
    elif period == "weekly":
        since = now - timedelta(weeks=12)
    else:
        since = now - relativedelta(months=12)

    rows = (
        db.execute(
            select(DataRecord.recorded_at, DataRecord.value).where(DataRecord.recorded_at >= since).order_by(DataRecord.recorded_at.asc())
        )
        .all()
    )

    buckets: dict[str, list[float]] = defaultdict(list)
    for recorded_at, value in rows:
        buckets[_bucket_key(recorded_at, period)].append(float(value))

    points = [{"x": k, "y": sum(v)} for k, v in sorted(buckets.items(), key=lambda kv: kv[0])]
    return SeriesOut(period=period, points=points)

