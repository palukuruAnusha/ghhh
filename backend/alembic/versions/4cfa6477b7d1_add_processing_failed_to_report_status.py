"""add_processing_failed_to_report_status

Revision ID: 4cfa6477b7d1
Revises: a56a8400169d
Create Date: 2026-06-09 23:59:56.213749

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '4cfa6477b7d1'
down_revision: Union[str, None] = 'a56a8400169d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # PostgreSQL enums cannot be modified with ALTER TABLE directly.
    # We must use ALTER TYPE to add new values to the existing enum.
    # The BEFORE clause controls insertion ordering for clarity.
    op.execute("ALTER TYPE reportstatus ADD VALUE IF NOT EXISTS 'PROCESSING' BEFORE 'REVIEWED'")
    op.execute("ALTER TYPE reportstatus ADD VALUE IF NOT EXISTS 'FAILED' AFTER 'REJECTED'")


def downgrade() -> None:
    # PostgreSQL does not support removing values from an enum type.
    # To fully revert, the enum would need to be recreated — skipping for now.
    # In production, handle this with a full migration plan.
    pass
