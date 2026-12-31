import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000" });

export const getEvents = () => api.get("/events/");
export const getBookings = (eventId) => api.get(`/events/${eventId}/bookings`);
export const createEvent = (event) => api.post("/events/", event);
export const bookSeat = (eventId, userName) =>
  api.post(`/events/${eventId}/book`, { user_name: userName });
export const cancelBooking = (bookingId) => api.delete(`/bookings/${bookingId}`);
export const deleteEvent = (eventId) => api.delete(`/events/${eventId}`);
