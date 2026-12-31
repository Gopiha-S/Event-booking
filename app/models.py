from sqlalchemy import CheckConstraint, Column, DateTime, ForeignKey, Integer, Text, func

from .database import Base


class Event(Base):
    __tablename__ = "events"
    __table_args__ = (CheckConstraint("available_seats >= 0"), {"sqlite_autoincrement": True})
    id = Column(Integer, primary_key=True)
    name = Column(Text, nullable=False)
    description = Column(Text)
    total_seats = Column(Integer, nullable=False)
    available_seats = Column(Integer, nullable=False)
    date = Column(DateTime, nullable=False)


class Booking(Base):
    __tablename__ = "bookings"
    __table_args__ = {"sqlite_autoincrement": True}
    id = Column(Integer, primary_key=True)
    event_id = Column(Integer, ForeignKey("events.id", ondelete="CASCADE"), nullable=False)
    user_name = Column(Text, nullable=False)
    booking_date = Column(DateTime, server_default=func.current_timestamp())
