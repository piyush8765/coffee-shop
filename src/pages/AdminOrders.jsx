
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
}/event-seat-bookings`;

const AdminBookings = () => {
  const { token } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // FETCH BOOKINGS
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/admin/all`,
        authConfig
      );

      setBookings(response.data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Bookings load nahi ho payi."
      );
    } finally {
      setLoading(false);
    }
  };

  // CANCEL BOOKING
  const handleCancelBooking = async (booking) => {
    const confirmed = window.confirm(
      `Kya aap booking ${booking.bookingId} cancel karna chahte hain?`
    );

    if (!confirmed) return;

    try {
      setUpdating(booking._id);
      setError("");
      setMessage("");

      const response = await axios.patch(
        `${API_URL}/admin/cancel/${booking._id}`,
        {},
        authConfig
      );

      setMessage(
        response.data.message || "Booking cancelled successfully!"
      );

      await fetchBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Booking cancel nahi ho payi."
      );
    } finally {
      setUpdating("");
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // STATUS CLASS
  const getStatusClass = (status) => {
    return (status || "pending").toLowerCase();
  };

  // FILTER BOOKINGS
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const query = search.toLowerCase();

      const matchesSearch =
        !query ||
        booking.bookingId?.toLowerCase().includes(query) ||
        booking.customer?.name?.toLowerCase().includes(query) ||
        booking.customer?.email?.toLowerCase().includes(query) ||
        booking.customer?.phone?.includes(query) ||
        booking.event?.title?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        booking.bookingStatus === statusFilter;

      const matchesPayment =
        paymentFilter === "all" ||
        booking.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [bookings, search, statusFilter, paymentFilter]);

  // DASHBOARD COUNTS
  const totalSeats = bookings
    .filter((b) => b.bookingStatus === "confirmed")
    .reduce((total, b) => total + Number(b.seats || 0), 0);

  const confirmedCount = bookings.filter(
    (b) => b.bookingStatus === "confirmed"
  ).length;

  const pendingCount = bookings.filter(
    (b) => b.bookingStatus === "pending_payment"
  ).length;

  const cancelledCount = bookings.filter(
    (b) =>
      b.bookingStatus === "cancelled" ||
      b.bookingStatus === "expired"
  ).length;

  const paidAmount = bookings
    .filter((b) => b.paymentStatus === "paid")
    .reduce((total, b) => total + Number(b.totalAmount || 0), 0);

  // FETCH ON LOGIN
  useEffect(() => {
    if (token) {
      fetchBookings();
    } else {
      setError("Please login as Admin.");
      setLoading(false);
    }
  }, [token]);

  return (
    <div className="admin-bookings">
      <style>{`
        .admin-bookings {
          min-height: 100vh;
          width: 100%;
          box-sizing: border-box;
          padding: 160px 5% 60px;
          background: #F5F0E1;
          color: #291914;
        }

        .admin-bookings * {
          box-sizing: border-box;
        }

        .admin-bookings-container {
          width: 100%;
          max-width: 1350px;
          margin: 0 auto;
        }

        .admin-bookings-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 28px;
        }

        .admin-bookings-header h1 {
          margin: 0 0 8px;
          font-family: 'Playfair Display', serif;
          font-size: 34px;
          color: #3F181C;
        }

        .admin-bookings-header p {
          margin: 0;
          color: #765B50;
          line-height: 1.6;
        }

        .admin-bookings-refresh {
          background: #EA8D15;
          color: #291914;
          border: none;
          border-radius: 8px;
          padding: 13px 20px;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
        }

        .admin-bookings-refresh:disabled {
          opacity: .6;
          cursor: wait;
        }

        .admin-bookings-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 17px;
          margin-bottom: 28px;
        }

        .admin-booking-stat {
          background: white;
          padding: 21px;
          border: 1px solid #eadfce;
          border-radius: 12px;
          box-shadow: 0 4px 15px rgba(41,25,20,.05);
        }

        .admin-booking-stat span {
          display: block;
          font-size: 13px;
          color: #765B50;
          margin-bottom: 10px;
        }

        .admin-booking-stat strong {
          font-size: 28px;
          color: #3F181C;
          font-family: 'Playfair Display', serif;
        }

        .admin-bookings-revenue {
          background: #3F181C;
          color: white;
          padding: 19px 22px;
          border-radius: 10px;
          margin-bottom: 25px;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
        }

        .admin-bookings-revenue strong {
          color: #EA8D15;
          font-size: 23px;
        }

        .admin-bookings-message {
          padding: 14px 17px;
          border-radius: 8px;
          margin-bottom: 20px;
          background: #e4f4e5;
          color: #216b31;
          line-height: 1.5;
        }

        .admin-bookings-error {
          background: #fbe5e5;
          color: #a52a2a;
        }

        .admin-bookings-filters {
          background: white;
          padding: 19px;
          border-radius: 12px;
          border: 1px solid #eadfce;
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 13px;
          margin-bottom: 25px;
        }

        .admin-bookings-input,
        .admin-bookings-select {
          width: 100%;
          padding: 13px 14px;
          border: 1px solid #ded4c4;
          border-radius: 8px;
          background: white;
          color: #291914;
          font: inherit;
          outline: none;
        }

        .admin-bookings-input:focus,
        .admin-bookings-select:focus {
          border-color: #EA8D15;
        }

        .admin-bookings-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }

        .admin-booking-card {
          background: white;
          border: 1px solid #eadfce;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 5px 20px rgba(41,25,20,.06);
        }

        .admin-booking-card-header {
          background: #3F181C;
          color: white;
          padding: 20px 23px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .admin-booking-id {
          color: #EA8D15;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          margin-bottom: 7px;
          overflow-wrap: anywhere;
        }

        .admin-booking-card-header h3 {
          margin: 0;
          font-family: 'Playfair Display', serif;
          font-size: 23px;
          color: white;
        }

        .admin-booking-event {
          background: #EA8D15;
          color: #291914;
          padding: 8px 13px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }

        .admin-booking-card-body {
          padding: 23px;
        }

        .admin-booking-section-title {
          font-family: 'Playfair Display', serif;
          color: #3F181C;
          font-size: 18px;
          margin: 0 0 15px;
        }

        .admin-booking-customer {
          font-size: 16px;
          font-weight: 700;
          color: #291914;
          margin-bottom: 8px;
        }

        .admin-booking-small {
          color: #765B50;
          font-size: 13px;
          margin-top: 7px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .admin-booking-divider {
          border: 0;
          border-top: 1px solid #eee5d9;
          margin: 22px 0;
        }

        .admin-booking-info-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .admin-booking-info-item {
          min-width: 0;
        }

        .admin-booking-info-label {
          display: block;
          color: #927a6e;
          font-size: 12px;
          margin-bottom: 7px;
        }

        .admin-booking-info-value {
          color: #3F181C;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .admin-booking-status {
          display: inline-block;
          padding: 6px 11px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          text-transform: capitalize;
          background: #fff0d6;
          color: #9b6000;
        }

        .admin-booking-status.confirmed,
        .admin-booking-status.paid,
        .admin-booking-status.not_required {
          background: #e2f4e5;
          color: #216b31;
        }

        .admin-booking-status.cancelled,
        .admin-booking-status.failed,
        .admin-booking-status.expired {
          background: #fbe5e5;
          color: #a52a2a;
        }

        .admin-booking-actions {
          display: flex;
          justify-content: flex-end;
          margin-top: 22px;
        }

        .admin-booking-cancel {
          background: #a52a2a;
          color: white;
          border: none;
          border-radius: 7px;
          padding: 11px 17px;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
        }

        .admin-booking-cancel:disabled {
          opacity: .5;
          cursor: wait;
        }

        .admin-booking-empty {
          background: white;
          padding: 45px 20px;
          text-align: center;
          border-radius: 12px;
          color: #765B50;
        }

        .admin-booking-empty h3 {
          color: #3F181C;
        }

        @media(max-width: 900px) {
          .admin-bookings-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .admin-booking-info-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media(max-width: 600px) {
          .admin-bookings {
            padding: 125px 4% 40px;
          }

          .admin-bookings-header {
            align-items: flex-start;
          }

          .admin-bookings-header h1 {
            font-size: 27px;
          }

          .admin-bookings-refresh {
            width: 100%;
          }

          .admin-bookings-filters {
            grid-template-columns: 1fr;
          }

          .admin-booking-card-header,
          .admin-booking-card-body {
            padding: 17px;
          }

          .admin-booking-card-header h3 {
            font-size: 19px;
          }

          .admin-booking-info-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 17px 12px;
          }

          .admin-booking-actions {
            justify-content: stretch;
          }

          .admin-booking-cancel {
            width: 100%;
          }
        }
      `}</style>

      <div className="admin-bookings-container">

        {/* HEADER */}
        <div className="admin-bookings-header">
          <div>
            <h1>Event Bookings</h1>
            <p>Manage customer event seat reservations.</p>
          </div>

          <button
            className="admin-bookings-refresh"
            onClick={fetchBookings}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh Bookings"}
          </button>
        </div>

        {/* STATS */}
        <div className="admin-bookings-stats">
          <div className="admin-booking-stat">
            <span>Total Bookings</span>
            <strong>{bookings.length}</strong>
          </div>

          <div className="admin-booking-stat">
            <span>Confirmed Bookings</span>
            <strong>{confirmedCount}</strong>
          </div>

          <div className="admin-booking-stat">
            <span>Pending Payments</span>
            <strong>{pendingCount}</strong>
          </div>

          <div className="admin-booking-stat">
            <span>Confirmed Seats</span>
            <strong>{totalSeats}</strong>
          </div>
        </div>

        <div className="admin-bookings-revenue">
          <span>Successfully Paid Amount</span>
          <strong>₹{paidAmount.toLocaleString("en-IN")}</strong>
        </div>

        {/* MESSAGES */}
        {message && (
          <div className="admin-bookings-message">
            {message}
          </div>
        )}

        {error && (
          <div className="admin-bookings-message admin-bookings-error">
            {error}
          </div>
        )}

        {/* FILTERS */}
        <div className="admin-bookings-filters">
          <input
            className="admin-bookings-input"
            type="text"
            placeholder="Search booking, customer, phone or event..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="admin-bookings-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Booking Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending_payment">Pending Payment</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>

          <select
            className="admin-bookings-select"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
          >
            <option value="all">All Payment Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="not_required">Not Required</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {/* BOOKINGS */}
        <div className="admin-bookings-grid">
          {loading ? (
            <div className="admin-booking-empty">
              Loading bookings...
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="admin-booking-empty">
              <h3>No Bookings Found</h3>
              <p>Customer event bookings will appear here.</p>
            </div>
          ) : (
            filteredBookings.map((booking) => (
              <div className="admin-booking-card" key={booking._id}>

                <div className="admin-booking-card-header">
                  <div>
                    <div className="admin-booking-id">
                      BOOKING #{booking.bookingId}
                    </div>

                    <h3>
                      {booking.customer?.name || "Customer"}
                    </h3>
                  </div>

                  <span className="admin-booking-event">
                    {booking.event?.title || "Event"}
                  </span>
                </div>

                <div className="admin-booking-card-body">

                  {/* CUSTOMER */}
                  <h4 className="admin-booking-section-title">
                    Customer Details
                  </h4>

                  <div className="admin-booking-customer">
                    {booking.customer?.name || "N/A"}
                  </div>

                  <div className="admin-booking-small">
                    Phone: {booking.customer?.phone || "N/A"}
                  </div>

                  <div className="admin-booking-small">
                    Email: {booking.customer?.email || "N/A"}
                  </div>

                  <hr className="admin-booking-divider" />

                  {/* EVENT INFORMATION */}
                  <h4 className="admin-booking-section-title">
                    Booking Information
                  </h4>

                  <div className="admin-booking-info-grid">
                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Event Date
                      </span>
                      <div className="admin-booking-info-value">
                        {formatDate(booking.event?.eventDate)}
                      </div>
                    </div>

                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Event Time
                      </span>
                      <div className="admin-booking-info-value">
                        {booking.event?.startTime || "N/A"}
                      </div>
                    </div>

                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Venue
                      </span>
                      <div className="admin-booking-info-value">
                        {booking.event?.venue || "N/A"}
                      </div>
                    </div>

                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Seats Booked
                      </span>
                      <div className="admin-booking-info-value">
                        {booking.seats}
                      </div>
                    </div>

                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Ticket Price
                      </span>
                      <div className="admin-booking-info-value">
                        ₹{booking.ticketPrice}
                      </div>
                    </div>

                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Total Amount
                      </span>
                      <div className="admin-booking-info-value">
                        ₹{booking.totalAmount}
                      </div>
                    </div>

                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Payment Method
                      </span>
                      <div className="admin-booking-info-value">
                        {booking.paymentMethod === "pay_at_cafe"
                          ? "Pay at Cafe"
                          : booking.paymentMethod === "razorpay"
                          ? "Razorpay"
                          : "Free"}
                      </div>
                    </div>

                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Booking Date
                      </span>
                      <div className="admin-booking-info-value">
                        {formatDateTime(booking.createdAt)}
                      </div>
                    </div>

                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Booking Status
                      </span>
                      <span
                        className={`admin-booking-status ${getStatusClass(
                          booking.bookingStatus
                        )}`}
                      >
                        {booking.bookingStatus?.replaceAll("_", " ") || "N/A"}
                      </span>
                    </div>

                    <div className="admin-booking-info-item">
                      <span className="admin-booking-info-label">
                        Payment Status
                      </span>
                      <span
                        className={`admin-booking-status ${getStatusClass(
                          booking.paymentStatus
                        )}`}
                      >
                        {booking.paymentStatus?.replaceAll("_", " ") || "N/A"}
                      </span>
                    </div>
                  </div>

                  {/* CANCEL */}
                  {booking.bookingStatus !== "cancelled" &&
                    booking.bookingStatus !== "expired" &&
                    booking.paymentStatus !== "paid" && (
                      <div className="admin-booking-actions">
                        <button
                          className="admin-booking-cancel"
                          disabled={updating === booking._id}
                          onClick={() => handleCancelBooking(booking)}
                        >
                          {updating === booking._id
                            ? "Cancelling..."
                            : "Cancel Booking"}
                        </button>
                      </div>
                    )}

                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminBookings;
