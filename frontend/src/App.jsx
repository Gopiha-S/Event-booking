import { useEffect, useState } from "react";
import * as api from "./api.js";

const EMPTY = { name: "", description: "", total_seats: 10, date: "" };

function formatEventDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function CalendarIcon() {
  return (
    <svg
      className="meta-icon"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg
      className="input-icon"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export default function App() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState({});
  const [userName, setUserName] = useState("");
  const [draft, setDraft] = useState(EMPTY);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [offline, setOffline] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.getEvents();
      const lists = await Promise.all(data.map((e) => api.getBookings(e.id)));
      setEvents(data);
      setBookings(Object.fromEntries(data.map((e, i) => [e.id, lists[i].data])));
      setOffline(false);
    } catch {
      setOffline(true);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 3000); // near real-time seat counts
    return () => clearInterval(timer);
  }, []);

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

  const run = async (action, success) => {
    try {
      await action();
      showMessage(success, "success");
    } catch (error) {
      const detail = error.response?.data?.detail;
      showMessage(
        typeof detail === "string" ? detail : "Check your input and try again",
        "error"
      );
    }
    load();
  };

  const book = (eventId) => {
    if (!userName.trim()) {
      return showMessage("Enter your name first", "error");
    }
    run(() => api.bookSeat(eventId, userName.trim()), "Seat booked");
  };

  const removeEvent = (event) => {
    if (!window.confirm(`Delete "${event.name}" and all its bookings?`)) return;
    run(() => api.deleteEvent(event.id), "Event deleted");
  };

  const addEvent = (e) => {
    e.preventDefault();
    run(async () => {
      await api.createEvent({ ...draft, total_seats: Number(draft.total_seats) });
      setDraft(EMPTY);
    }, "Event added");
  };

  const field = (key, props) => (
    <input
      {...props}
      className="field-input"
      value={draft[key]}
      required={key !== "description"}
      onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
    />
  );

  return (
    <div className="page-shell">
      <main className="page-container">
        <header className="hero-header">
          <span className="hero-eyebrow">Schedule &amp; Reservations</span>
          <h1>Event booking</h1>
          <p className="hero-subtitle">
            Browse upcoming sessions, reserve your seat, and manage events effortlessly.
          </p>

          {offline && (
            <p className="alert-banner" role="alert">
              Cannot reach the server. Is the backend running?
            </p>
          )}

          <div className="name-bar">
            <label htmlFor="attendee-name" className="name-label">
              Your name
            </label>
            <div className="input-with-icon">
              <UserIcon />
              <input
                id="attendee-name"
                className="name-input"
                placeholder="Enter your full name to book"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>
          </div>

          <p
            className={`status-toast ${message ? `is-visible is-${messageType}` : ""}`}
            role="status"
          >
            {message}
          </p>
        </header>

        <section className="events-area" aria-label="Upcoming events">
          {events.length === 0 ? (
            <div className="empty-state">
              <p>No events scheduled yet. Use the form below to add your first event.</p>
            </div>
          ) : (
            <div className="events-grid">
              {events.map((event) => {
                const eventBookings = bookings[event.id] || [];
                const total = Math.max(event.total_seats || 0, 1);
                const bookedCount = Math.max(event.total_seats - event.available_seats, 0);
                const percentFilled = Math.min(100, Math.round((bookedCount / total) * 100));
                const isFull = event.available_seats === 0;
                const isLow = !isFull && event.available_seats <= Math.ceil(total * 0.25);

                return (
                  <article key={event.id} className="event-card">
                    <div className="card-accent" aria-hidden="true" />
                    <div className="card-body">
                      <div className="card-top-row">
                        <h2 className="event-title">{event.name}</h2>
                        <span
                          className={`availability-badge ${
                            isFull ? "badge-full" : isLow ? "badge-low" : "badge-open"
                          }`}
                        >
                          {isFull ? "Full" : isLow ? "Low seats" : "Open"}
                        </span>
                      </div>

                      <p className="event-meta">
                        <CalendarIcon />
                        <span>{formatEventDate(event.date)}</span>
                      </p>

                      <p className="event-description">
                        {event.description || "No description provided."}
                      </p>

                      <div className="seats-block">
                        <div className="seats-text">
                          <strong>{event.available_seats}</strong> of {event.total_seats} seats
                          available
                        </div>
                        <div
                          className="seats-track"
                          role="progressbar"
                          aria-valuenow={percentFilled}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${event.name} seat occupancy`}
                        >
                          <div
                            className={`seats-fill ${isFull ? "fill-full" : ""}`}
                            style={{ width: `${percentFilled}%` }}
                          />
                        </div>
                      </div>

                      <div className="card-actions">
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={isFull}
                          onClick={() => book(event.id)}
                        >
                          {isFull ? "Fully booked" : "Book a seat"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline"
                          onClick={() => removeEvent(event)}
                        >
                          Delete event
                        </button>
                      </div>

                      {eventBookings.length > 0 && (
                        <div className="bookings-section">
                          <div className="bookings-heading">
                            Attendees ({eventBookings.length})
                          </div>
                          <ul className="bookings-list">
                            {eventBookings.map((b) => (
                              <li key={b.id} className="booking-item">
                                <span className="attendee-name">{b.user_name}</span>
                                <button
                                  type="button"
                                  className="btn-link-cancel"
                                  onClick={() =>
                                    run(() => api.cancelBooking(b.id), "Booking cancelled")
                                  }
                                >
                                  Cancel booking
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="add-event-section" aria-labelledby="add-event-heading">
          <div className="add-event-card">
            <div className="add-event-header">
              <div className="add-event-icon" aria-hidden="true">
                <PlusIcon />
              </div>
              <div>
                <h2 id="add-event-heading">Add an event</h2>
                <p className="add-event-subtitle">
                  Create a new event card and make seats available for booking.
                </p>
              </div>
            </div>

            <form className="event-form" onSubmit={addEvent}>
              <div className="form-group">
                <label className="field-label" htmlFor="event-name">
                  Name
                </label>
                {field("name", {
                  id: "event-name",
                  placeholder: "e.g., Cloud Architecture Workshop",
                })}
              </div>

              <div className="form-group">
                <label className="field-label" htmlFor="event-description">
                  Description
                </label>
                {field("description", {
                  id: "event-description",
                  placeholder: "Short overview of topics, speakers, or agenda",
                })}
              </div>

              <div className="form-row-two">
                <div className="form-group">
                  <label className="field-label" htmlFor="event-seats">
                    Total seats
                  </label>
                  {field("total_seats", {
                    id: "event-seats",
                    type: "number",
                    min: 1,
                    "aria-label": "Total seats",
                  })}
                </div>

                <div className="form-group">
                  <label className="field-label" htmlFor="event-date">
                    Date and time
                  </label>
                  {field("date", {
                    id: "event-date",
                    type: "datetime-local",
                    "aria-label": "Date and time",
                  })}
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-submit">
                  Add event
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
