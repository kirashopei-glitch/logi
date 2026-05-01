from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class DataRecordOut(BaseModel):
    id: int
    label: str
    value: float
    category: str
    recorded_at: datetime


class SummaryOut(BaseModel):
    kpis: list[dict[str, float | int | str | None]] = Field(default_factory=list)


Period = Literal["daily", "weekly", "monthly"]


class SeriesPoint(BaseModel):
    x: str
    y: float


class SeriesOut(BaseModel):
    period: Period
    points: list[SeriesPoint]

