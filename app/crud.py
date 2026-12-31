from fastapi import HTTPException
from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from . import models, schemas


def get_event(db: Session, event_id: int):
    event = db.get(models.Event, event_id)
    if event is None:
        raise HTTPException(404, "Event not found")
    return event


def create_event(db: Session, data: schemas.EventCreate):
    event = models.Event(**data.model_dump(), available_seats=data.total_seats)
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def list_events(db: Session):
    return db.scalars(select(models.Event).order_by(models.Event.date)).all()


def book_seat(db: Session, event_id: int, data: schemas.BookingCreate):
    get_event(db, event_id)
    # One conditional UPDATE, so two requests cannot both take the last seat.
    result = db.execute(
        update(models.Event)
        .where(models.Event.id == event_id, models.Event.available_seats > 0)
        .values(available_seats=models.Event.available_seats - 1)
    )
    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(409, "Event is fully booked")
    booking = models.Booking(event_id=event_id, user_name=data.user_name)
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


def list_bookings(db: Session, event_id: int):
    get_event(db, event_id)
    query = select(models.Booking).where(models.Booking.event_id == event_id)
    return db.scalars(query).all()


def cancel_booking(db: Session, booking_id: int):
    booking = db.get(models.Booking, booking_id)
    if booking is None:
        raise HTTPException(404, "Booking not found")
    event_id = booking.event_id
    result = db.execute(delete(models.Booking).where(models.Booking.id == booking_id))
    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(404, "Booking not found")
    db.execute(
        update(models.Event)
        .where(models.Event.id == event_id)
        .values(available_seats=models.Event.available_seats + 1)
    )
    db.commit()

def delete_event(db: Session, event_id: int):
    db.delete(get_event(db, event_id))  # bookings are removed by ON DELETE CASCADE
    db.commit()