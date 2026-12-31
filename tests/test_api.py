import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, enable_foreign_keys, get_db
from app.main import app


@pytest.fixture
def client():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False},
                           poolclass=StaticPool)
    event.listen(engine, "connect", enable_foreign_keys)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, autoflush=False)

    def override():
        with Session() as db:
            yield db

    app.dependency_overrides[get_db] = override
    yield TestClient(app)
    app.dependency_overrides.clear()


def make_event(client, seats=5):
    body = {"name": "Event A", "total_seats": seats, "date": "2027-02-01T10:00:00"}
    return client.post("/events/", json=body).json()["id"]


def book(client, event_id, name="user"):
    return client.post(f"/events/{event_id}/book", json={"user_name": name})


def test_create_and_list(client):
    event_id = make_event(client)
    assert client.get("/events/").json()[0]["id"] == event_id
    assert client.get(f"/events/{event_id}").json()["available_seats"] == 5


def test_full_event_rejects_then_cancel_frees_seat(client):
    event_id = make_event(client)
    bookings = [book(client, event_id) for _ in range(5)]
    assert all(r.status_code == 201 for r in bookings)
    assert book(client, event_id).status_code == 409
    booking_id = bookings[0].json()["id"]
    assert client.delete(f"/bookings/{booking_id}").status_code == 204
    assert client.get(f"/events/{event_id}").json()["available_seats"] == 1
    assert client.delete(f"/bookings/{booking_id}").status_code == 404
    assert book(client, event_id).status_code == 201


def test_errors(client):
    assert client.get("/events/999").status_code == 404
    assert book(client, 999).status_code == 404
    assert book(client, make_event(client), "   ").status_code == 422
    bad = {"name": "", "total_seats": 0, "date": "x"}
    assert client.post("/events/", json=bad).status_code == 422


def test_delete_event(client):
    event_id = make_event(client)
    booking_id = book(client, event_id).json()["id"]
    assert client.delete(f"/events/{event_id}").status_code == 204
    assert client.get(f"/events/{event_id}").status_code == 404
    assert client.delete(f"/bookings/{booking_id}").status_code == 404
    assert client.delete(f"/events/{event_id}").status_code == 404