# Event Booking System

FastAPI + SQLite backend, React frontend, Python SDK generated from OpenAPI.

## Prerequisites
Windows, Python 3.10+, Node.js 18+, Java 11+ (for SDK generation).

## Setup and run
1. `setupdev.bat` (installs, migrates, adds test data)
2. `runapplication.bat`
3. App: http://localhost:3000, Swagger UI: http://localhost:8000/docs

## SDK
With the backend running, run `generate_sdk.bat`. It creates `event_sdk/` and runs `sdk_example.py`.

## Tests
    call env\Scripts\activate
    python -m pytest

## API
| Method | Path | Result |
|---|---|---|
| POST | /events/ | 201, 422 |
| GET | /events/ | 200 |
| GET | /events/{event_id} | 200, 404 |
| POST | /events/{event_id}/book | 201, 404, 409, 422 |
| GET | /events/{event_id}/bookings | 200, 404 (added so users can cancel) |
| DELETE | /events/{event_id} | 204, 404 (extra; also removes its bookings) |

## Design notes
- A seat is taken with one conditional UPDATE, which prevents overbooking.
- The frontend polls every 3 seconds for seat counts.
- There is no login, so anyone can cancel any booking.
