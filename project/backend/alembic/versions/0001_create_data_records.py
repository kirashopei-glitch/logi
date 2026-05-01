"""create data_records

Revision ID: 0001_create_data_records
Revises: 
Create Date: 2026-04-01

"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = "0001_create_data_records"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "data_records",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("label", sa.String(length=200), nullable=False),
        sa.Column("value", sa.Float(), nullable=False),
        sa.Column("category", sa.String(length=100), nullable=False),
        sa.Column("recorded_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_data_records_category", "data_records", ["category"])
    op.create_index("ix_data_records_recorded_at", "data_records", ["recorded_at"])


def downgrade() -> None:
    op.drop_index("ix_data_records_recorded_at", table_name="data_records")
    op.drop_index("ix_data_records_category", table_name="data_records")
    op.drop_table("data_records")

