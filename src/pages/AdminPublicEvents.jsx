
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_BASE = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
}/public-events`;

const initialForm = {
  title: "",
  description: "",
  category: "Live Music",
  eventDate: "",
  startTime: "",
  endTime: "",
  venue: "Coffee Shop",
  price: 0,
  capacity: 30,
  image: "",
  includes: "",
  status: "draft",
  bookingOpen: true,
};


const styles = {
  page: {
    minHeight: "100vh",
    background: "#F5F0E3",
    color: "#3B1719",
    padding: "130px 30px 45px",
    fontFamily: "inherit",
    boxSizing: "border-box",
  },

  heading: {
    fontSize: "30px",
    color: "#3B1719",
    marginBottom: "8px",
  },

  muted: {
    color: "#8B766A",
    fontSize: "14px",
  },

  button: {
    background: "#3B1719",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "7px",
    padding: "11px 18px",
    cursor: "pointer",
    fontWeight: "600",
  },

  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #E1D5C3",
    borderRadius: "7px",
    background: "#FFFFFF",
    color: "#3B1719",
    outline: "none",
    boxSizing: "border-box",
  },

  label: {
    display: "block",
    marginBottom: "7px",
    color: "#3B1719",
    fontSize: "13px",
    fontWeight: "600",
  },

  card: {
    background: "#FFFFFF",
    border: "1px solid #E9DDCA",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 4px 15px rgba(59,23,25,0.05)",
  },
};


const AdminPublicEvents = () => {
  const { token } = useAuth();

  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  // FETCH EVENTS
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE}/admin/all`, {
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Events fetch nahi ho paye.");
      }

      setEvents(
        Array.isArray(data)
          ? data
          : data.events || data.data || []
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchEvents();
  }, [token]);

  // FORM INPUT CHANGE
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox"
        ? checked
        : value,
    }));
  };

  // OPEN ADD FORM
  const handleAdd = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = (event) => {
    setEditingId(event._id);

    setForm({
      title: event.title || "",
      description: event.description || "",
      category: event.category || "Live Music",
      eventDate: event.eventDate
        ? new Date(event.eventDate).toISOString().slice(0, 10)
        : "",
      startTime: event.startTime || "",
      endTime: event.endTime || "",
      venue: event.venue || "Coffee Shop",
      price: event.price ?? 0,
      capacity: event.capacity ?? 30,
      image: event.image || "",
      includes: Array.isArray(event.includes)
        ? event.includes.join("\n")
        : "",
      status: event.status || "draft",
      bookingOpen: event.bookingOpen ?? true,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // SAVE EVENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        price: Number(form.price),
        capacity: Number(form.capacity),
        includes: form.includes
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      const url = editingId
        ? `${API_BASE}/${editingId}`
        : API_BASE;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Event save nahi hua.");
      }

      setSuccess(
        editingId
          ? "Event successfully updated!"
          : "Event successfully created!"
      );

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchEvents();
    } catch (err) {
      setError(err.message || "Unable to save event.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE EVENT
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Kya aap sure hain? Ye event permanently delete ho jayega."
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      setSuccess("Event successfully deleted!");
      await fetchEvents();
    } catch (err) {
      setError(err.message);
    }
  };

  // TOGGLE BOOKING
  const toggleBooking = async (event) => {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API_BASE}/${event._id}`, {
        method: "PUT",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingOpen: !event.bookingOpen,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking status update failed.");
      }

      setSuccess(
        `Booking ${
          !event.bookingOpen ? "opened" : "closed"
        } successfully!`
      );

      await fetchEvents();
    } catch (err) {
      setError(err.message);
    }
  };

  // CHANGE EVENT STATUS
  const updateStatus = async (event, status) => {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API_BASE}/${event._id}`, {
        method: "PUT",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      setSuccess(`Event status changed to ${status}.`);
      await fetchEvents();
    } catch (err) {
      setError(err.message);
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  const availableSeats = (event) =>
    Math.max(
      0,
      Number(event.capacity || 0) -
        Number(event.bookedSeats || 0)
    );

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "30px",
        }}
      >
        <div>
          <h1 style={styles.heading}>Public Events</h1>
          <p style={styles.muted}>
            Manage Coffee Shop events and bookings.
          </p>
        </div>

        <button style={styles.button} onClick={handleAdd}>
          + Add New Event
        </button>
      </div>

      {/* ALERTS */}
      {error && (
        <div
          style={{
            background: "#4b211e",
            color: "#ffaaa0",
            padding: "13px",
            borderRadius: "7px",
            marginBottom: "20px",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          style={{
            background: "#183c28",
            color: "#9ce5ad",
            padding: "13px",
            borderRadius: "7px",
            marginBottom: "20px",
          }}
        >
          {success}
        </div>
      )}

      {/* STATISTICS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: "15px",
          marginBottom: "30px",
        }}
      >
        {[
          ["Total Events", events.length],
          [
            "Published",
            events.filter((e) => e.status === "published").length,
          ],
          [
            "Drafts",
            events.filter((e) => e.status === "draft").length,
          ],
          [
            "Bookings Open",
            events.filter((e) => e.bookingOpen).length,
          ],
        ].map(([label, value]) => (
          <div key={label} style={styles.card}>
            <p style={styles.muted}>{label}</p>
            <h2 style={{ color: "#d6a45d", margin: 0 }}>
              {value}
            </h2>
          </div>
        ))}
      </div>

      {/* EVENT FORM */}
      {showForm && (
        <div
          style={{
            ...styles.card,
            marginBottom: "30px",
          }}
        >
          <h2 style={{ color: "#d6a45d" }}>
            {editingId ? "Edit Event" : "Create New Event"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
                gap: "18px",
              }}
            >
              {/* TITLE */}
              <div>
                <label style={styles.label}>Event Title *</label>
                <input
                  style={styles.input}
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Live Music Night"
                  required
                />
              </div>

              {/* CATEGORY */}
              <div>
                <label style={styles.label}>Category *</label>
                <select
                  style={styles.input}
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="Live Music">Live Music</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Coffee Tasting">Coffee Tasting</option>
                  <option value="Food Event">Food Event</option>
                  <option value="Special Event">Special Event</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* DATE */}
              <div>
                <label style={styles.label}>Event Date *</label>
                <input
                  style={styles.input}
                  type="date"
                  name="eventDate"
                  value={form.eventDate}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* START TIME */}
              <div>
                <label style={styles.label}>Start Time *</label>
                <input
                  style={styles.input}
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* END TIME */}
              <div>
                <label style={styles.label}>End Time *</label>
                <input
                  style={styles.input}
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* VENUE */}
              <div>
                <label style={styles.label}>Venue</label>
                <input
                  style={styles.input}
                  name="venue"
                  value={form.venue}
                  onChange={handleChange}
                  placeholder="Coffee Shop"
                />
              </div>

              {/* PRICE */}
              <div>
                <label style={styles.label}>Ticket Price (₹) *</label>
                <input
                  style={styles.input}
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

              {/* CAPACITY */}
              <div>
                <label style={styles.label}>Total Seats *</label>
                <input
                  style={styles.input}
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              {/* IMAGE */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={styles.label}>Event Image URL</label>
                <input
                  style={styles.input}
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/event-image.jpg"
                />

                {form.image && (
                  <img
                    src={form.image}
                    alt="Event preview"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    style={{
                      width: "150px",
                      height: "100px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      marginTop: "12px",
                    }}
                  />
                )}
              </div>

              {/* DESCRIPTION */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={styles.label}>Description *</label>
                <textarea
                  style={{
                    ...styles.input,
                    minHeight: "110px",
                    resize: "vertical",
                  }}
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your event..."
                  required
                />
              </div>

              {/* INCLUDES */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={styles.label}>
                  What's Included (One item per line)
                </label>
                <textarea
                  style={{
                    ...styles.input,
                    minHeight: "100px",
                    resize: "vertical",
                  }}
                  name="includes"
                  value={form.includes}
                  onChange={handleChange}
                  placeholder={
                    "Welcome Coffee\nLive Music\nSnacks"
                  }
                />
              </div>

              {/* STATUS */}
              <div>
                <label style={styles.label}>Event Status</label>
                <select
                  style={styles.input}
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* BOOKING */}
              <div>
                <label style={styles.label}>
                  Booking Availability
                </label>

                <label
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center",
                    marginTop: "12px",
                  }}
                >
                  <input
                    type="checkbox"
                    name="bookingOpen"
                    checked={form.bookingOpen}
                    onChange={handleChange}
                  />
                  Booking Open
                </label>
              </div>
            </div>

            {/* FORM BUTTONS */}
            <div
              style={{
                display: "flex",
                gap: "12px",
                marginTop: "25px",
                flexWrap: "wrap",
              }}
            >
              <button
                style={styles.button}
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Event"
                    : "Create Event"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                style={{
                  ...styles.button,
                  background: "#514238",
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EVENTS LIST */}
      <h2 style={{ color: "#d6a45d", marginBottom: "18px" }}>
        All Events
      </h2>

      {loading ? (
        <p style={styles.muted}>Loading events...</p>
      ) : events.length === 0 ? (
        <div style={styles.card}>
          <h3>No Events Found</h3>
          <p style={styles.muted}>
            Create your first Coffee Shop event.
          </p>
          <button style={styles.button} onClick={handleAdd}>
            + Create Event
          </button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
            gap: "20px",
          }}
        >
          {events.map((event) => (
            <div
              key={event._id}
              style={{
                ...styles.card,
                overflow: "hidden",
              }}
            >
              {event.image && (
                <img
                  src={event.image}
                  alt={event.title}
                  style={{
                    width: "100%",
                    height: "180px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    marginBottom: "14px",
                  }}
                />
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "8px",
                  flexWrap: "wrap",
                }}
              >
                <span style={{ color: "#d6a45d" }}>
                  {event.category}
                </span>

                <span
                  style={{
                    color:
                      event.status === "published"
                        ? "#83d99a"
                        : event.status === "cancelled"
                          ? "#ff8888"
                          : "#e7c17e",
                    textTransform: "capitalize",
                  }}
                >
                  {event.status}
                </span>
              </div>

              <h3 style={{ marginBottom: "8px" }}>
                {event.title}
              </h3>

              <p style={styles.muted}>
                {event.description}
              </p>

              <div
                style={{
                  borderTop: "1px solid #49372b",
                  borderBottom: "1px solid #49372b",
                  padding: "13px 0",
                  margin: "15px 0",
                  lineHeight: "1.9",
                  fontSize: "13px",
                }}
              >
                <div>
                  📅{" "}
                  {event.eventDate
                    ? new Date(event.eventDate).toLocaleDateString(
                        "en-IN"
                      )
                    : "Date not set"}
                </div>
                <div>
                  🕒 {event.startTime} - {event.endTime}
                </div>
                <div>📍 {event.venue}</div>
                <div>💰 ₹{event.price}</div>
                <div>
                  🪑 {event.bookedSeats || 0} Booked /{" "}
                  {event.capacity} Total
                </div>
                <div>
                  ✅ {availableSeats(event)} Seats Available
                </div>
              </div>

              {/* BOOKING STATUS */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "15px",
                  gap: "10px",
                }}
              >
                <span style={styles.muted}>
                  Booking:{" "}
                  <strong
                    style={{
                      color: event.bookingOpen
                        ? "#83d99a"
                        : "#ff8888",
                    }}
                  >
                    {event.bookingOpen ? "OPEN" : "CLOSED"}
                  </strong>
                </span>

                <button
                  onClick={() => toggleBooking(event)}
                  style={{
                    ...styles.button,
                    background: event.bookingOpen
                      ? "#873b32"
                      : "#287044",
                    padding: "8px 12px",
                    fontSize: "12px",
                  }}
                >
                  {event.bookingOpen ? "Close Booking" : "Open Booking"}
                </button>
              </div>

              {/* STATUS CHANGE */}
              <div style={{ marginBottom: "15px" }}>
                <label style={styles.label}>Change Status</label>
                <select
                  style={styles.input}
                  value={event.status}
                  onChange={(e) =>
                    updateStatus(event, e.target.value)
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* ACTIONS */}
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                }}
              >
                <button
                  style={{ ...styles.button, flex: 1 }}
                  onClick={() => handleEdit(event)}
                >
                  Edit
                </button>

                <button
                  style={{
                    ...styles.button,
                    flex: 1,
                    background: "#873b32",
                  }}
                  onClick={() => handleDelete(event._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPublicEvents;
