from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class EventCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=200)
    description: Optional[str] = None
    total_seats: int = Field(gt=0, le=100000)
    date: datetime


class EventOut(EventCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    available_seats: int


class BookingCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    user_name: str = Field(min_length=1, max_length=100)


class BookingOut(BookingCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    event_id: int
    booking_date: datetime
