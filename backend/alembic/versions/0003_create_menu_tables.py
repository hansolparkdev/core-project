"""create menu tables

Revision ID: 0003
Revises: 0002
Create Date: 2026-04-07 09:00:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID

from alembic import op

revision: str = "0003"
down_revision: Union[str, None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "menus",
        sa.Column("id", UUID(as_uuid=True), primary_key=True),
        sa.Column("parent_id", UUID(as_uuid=True), sa.ForeignKey("menus.id"), nullable=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("path", sa.String(255), nullable=False),
        sa.Column("icon", sa.String(100), nullable=True),
        sa.Column("sort_order", sa.Integer, nullable=False, server_default="0"),
        sa.Column("is_active", sa.Boolean, nullable=False, server_default=sa.text("true")),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
    )
    op.create_index("idx_menus_parent_id", "menus", ["parent_id"])
    op.create_index("idx_menus_sort_order", "menus", ["parent_id", "sort_order"])

    op.create_table(
        "menu_roles",
        sa.Column("id", UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "menu_id",
            UUID(as_uuid=True),
            sa.ForeignKey("menus.id"),
            nullable=False,
        ),
        sa.Column("role", sa.String(50), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.text("now()"),
        ),
        sa.UniqueConstraint("menu_id", "role", name="uq_menu_roles_menu_role"),
    )
    op.create_index("idx_menu_roles_menu_id", "menu_roles", ["menu_id"])
    op.create_index("idx_menu_roles_role", "menu_roles", ["role"])


def downgrade() -> None:
    op.drop_index("idx_menu_roles_role", table_name="menu_roles")
    op.drop_index("idx_menu_roles_menu_id", table_name="menu_roles")
    op.drop_table("menu_roles")
    op.drop_index("idx_menus_sort_order", table_name="menus")
    op.drop_index("idx_menus_parent_id", table_name="menus")
    op.drop_table("menus")
