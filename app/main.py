from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import crud, schemas
from .database import get_db

app = FastAPI(title="Event Booking API", version="1.0.0",
              generate_unique_id_function=lambda route: route.name)
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"],
                   allow_methods=["*"], allow_headers=["*"])

NOT_FOUND = {404: {"description": "Not found"}}


@app.post("/events/", response_model=schemas.EventOut, status_code=201, tags=["events"])
def create_event(data: schemas.EventCreate, db: Session = Depends(get_db)):
    return crud.create_event(db, data)


@app.get("/events/", response_model=list[schemas.EventOut], tags=["events"])
def get_events(db: Session = Depends(get_db)):
    return crud.list_events(db)


@app.get("/events/{event_id}", response_model=schemas.EventOut, responses=NOT_FOUND, tags=["events"])
def get_event(event_id: int, db: Session = Depends(get_db)):
    return crud.get_event(db, event_id)


@app.post("/events/{event_id}/book", response_model=schemas.BookingOut, status_code=201,
          responses={**NOT_FOUND, 409: {"description": "Fully booked"}}, tags=["events"])
def book_seat(event_id: int, data: schemas.BookingCreate, db: Session = Depends(get_db)):
    return crud.book_seat(db, event_id, data)


@app.get("/events/{event_id}/bookings", response_model=list[schemas.BookingOut],
         responses=NOT_FOUND, tags=["events"])
def get_bookings(event_id: int, db: Session = Depends(get_db)):
    return crud.list_bookings(db, event_id)


@app.delete("/bookings/{booking_id}", status_code=204, responses=NOT_FOUND, tags=["events"])
def cancel_booking(booking_id: int, db: Session = Depends(get_db)):
    crud.cancel_booking(db, booking_id)

@app.delete("/events/{event_id}", status_code=204, responses=NOT_FOUND, tags=["events"])
def delete_event(event_id: int, db: Session = Depends(get_db)):
    crud.delete_event(db, event_id)