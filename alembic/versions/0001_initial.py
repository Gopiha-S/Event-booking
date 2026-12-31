from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "events",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("name", sa.Text, nullable=False),
        sa.Column("description", sa.Text),
        sa.Column("total_seats", sa.Integer, nullable=False),
        sa.Column("available_seats", sa.Integer, nullable=False),
        sa.Column("date", sa.DateTime, nullable=False),
        sa.CheckConstraint("available_seats >= 0"),
        sqlite_autoincrement=True,
    )
    op.create_table(
        "bookings",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("event_id", sa.Integer,
                  sa.ForeignKey("events.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_name", sa.Text, nullable=False),
        sa.Column("booking_date", sa.DateTime, server_default=sa.func.current_timestamp()),
        sqlite_autoincrement=True,
    )


def downgrade():
    op.drop_table("bookings")
    op.drop_table("events")
