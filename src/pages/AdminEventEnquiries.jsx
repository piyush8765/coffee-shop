
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./AdminEventEnquiries.css";


const BASE_API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API_URL = `${BASE_API_URL}/event-enquiries`;
const PAYMENT_API_URL = `${BASE_API_URL}/event-payments`;


const AdminEventEnquiries = () => {
  const { token } = useAuth();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState("");
  const [amountInputs, setAmountInputs] = useState({});

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // FETCH ALL EVENT ENQUIRIES
  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, authConfig);
      const data = response.data.enquiries || [];

      setEnquiries(data);

      const amounts = {};
      data.forEach((enquiry) => {
        amounts[enquiry._id] = enquiry.bookingAmount ?? "";
      });

      setAmountInputs(amounts);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Event enquiries load nahi ho payi."
      );
    } finally {
      setLoading(false);
    }
  };

  // UPDATE EVENT ENQUIRY STATUS
  const handleStatusUpdate = async (enquiryId, status) => {
    try {
      setUpdating(enquiryId);
      setError("");
      setMessage("");

      await axios.patch(
        `${API_URL}/${enquiryId}/status`,
        { status },
        authConfig
      );

      setMessage("Event enquiry status updated successfully!");
      await fetchEnquiries();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Status update nahi ho paya."
      );
    } finally {
      setUpdating("");
    }
  };

  // UPDATE BOOKING AMOUNT
  const handleBookingAmount = async (enquiryId) => {
    try {
      const inputAmount = amountInputs[enquiryId];

      if (
        inputAmount === "" ||
        inputAmount === undefined ||
        !Number.isFinite(Number(inputAmount)) ||
        Number(inputAmount) <= 0
      ) {
        setError("Please enter a valid booking amount.");
        return;
      }

      const bookingAmount = Number(inputAmount);

      setUpdating(enquiryId);
      setError("");
      setMessage("");

      await axios.patch(
        `${API_URL}/${enquiryId}/booking-amount`,
        { bookingAmount },
        authConfig
      );

      setMessage(
        `Booking amount ₹${bookingAmount} saved successfully!`
      );

      await fetchEnquiries();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Booking amount save nahi ho paya."
      );
    } finally {
      setUpdating("");
    }
  };

  // MARK PAY AT CAFE PAYMENT AS PAID
  const handleMarkAsPaid = async (enquiryId) => {
    const confirmPayment = window.confirm(
      "Confirm that payment has been received at the cafe?"
    );

    if (!confirmPayment) return;

    try {
      setUpdating(enquiryId);
      setError("");
      setMessage("");

      await axios.patch(
        `${PAYMENT_API_URL}/admin/${enquiryId}/mark-paid`,
        {},
        authConfig
      );

      setMessage("Event payment marked as paid successfully!");
      await fetchEnquiries();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Payment status update nahi ho paya."
      );
    } finally {
      setUpdating("");
    }
  };

  // DELETE EVENT ENQUIRY
  const handleDeleteEnquiry = async (enquiryId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event enquiry?"
    );

    if (!confirmDelete) return;

    try {
      setUpdating(enquiryId);
      setError("");
      setMessage("");

      await axios.delete(
        `${API_URL}/${enquiryId}`,
        authConfig
      );

      setMessage("Event enquiry deleted successfully!");
      await fetchEnquiries();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Event enquiry delete nahi ho payi."
      );
    } finally {
      setUpdating("");
    }
  };

  // FETCH ON LOGIN
  useEffect(() => {
    if (token) {
      fetchEnquiries();
    } else {
      setError("Please login as Admin.");
      setLoading(false);
    }
  }, [token]);

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // PAYMENT STATUS CLASS
  const getPaymentClass = (status) => {
    if (status === "paid") return "paid";
    if (status === "failed") return "failed";
    return "pending";
  };

  return (
    <div className="admin-event-enquiries">
      <div className="event-enquiries-container">

        {/* HEADER */}
        <div className="event-enquiries-header">
          <div>
            <h1>Event Enquiries</h1>
            <p>
              Manage your coffee shop event booking enquiries.
            </p>
          </div>

          <button
            className="event-enquiry-refresh"
            onClick={fetchEnquiries}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh Enquiries"}
          </button>
        </div>

        {/* TOTAL ENQUIRIES */}
        <div className="event-enquiry-count">
          Total Enquiries: {enquiries.length}
        </div>

        {/* SUCCESS MESSAGE */}
        {message && (
          <div className="event-enquiry-message event-enquiry-success">
            {message}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="event-enquiry-message">
            {error}
          </div>
        )}

        {/* ENQUIRY CARDS */}
        <div className="event-enquiries-grid">
          {loading ? (
            <div className="event-enquiry-empty">
              Loading event enquiries...
            </div>
          ) : enquiries.length === 0 ? (
            <div className="event-enquiry-empty">
              <h3>No Event Enquiries Found</h3>
              <p>New customer enquiries will appear here.</p>
            </div>
          ) : (
            enquiries.map((enquiry) => (
              <div
                className="event-enquiry-card"
                key={enquiry._id}
              >

                {/* CUSTOMER HEADER */}
                <div className="event-card-header">
                  <div className="event-card-customer">
                    <h3>{enquiry.name}</h3>
                    <p>{enquiry.email}</p>
                    <p>{enquiry.phone}</p>
                  </div>

                  <span className="event-type-badge">
                    {enquiry.eventType}
                  </span>
                </div>

                <div className="event-card-body">

                  {/* EVENT INFORMATION */}
                  <h4 className="event-card-section-title">
                    Event Information
                  </h4>

                  <div className="event-info-grid">
                    <div className="event-info-item">
                      <span className="event-info-label">
                        Event Date
                      </span>
                      <div className="event-info-value">
                        {formatDate(enquiry.eventDate)}
                      </div>
                    </div>

                    <div className="event-info-item">
                      <span className="event-info-label">
                        Event Time
                      </span>
                      <div className="event-info-value">
                        {enquiry.eventTime}
                      </div>
                    </div>

                    <div className="event-info-item">
                      <span className="event-info-label">
                        Total Guests
                      </span>
                      <div className="event-info-value">
                        {enquiry.guests} Guests
                      </div>
                    </div>

                    <div className="event-info-item">
                      <span className="event-info-label">
                        Enquiry Status
                      </span>
                      <div className="event-info-value">
                        {enquiry.status}
                      </div>
                    </div>
                  </div>

                  {/* CUSTOMER MESSAGE */}
                  <h4 className="event-card-section-title">
                    Customer Message
                  </h4>

                  <div className="event-message-box">
                    {enquiry.message ||
                      "No additional message provided."}
                  </div>

                  <hr className="event-card-divider" />

                  {/* BOOKING AMOUNT */}
                  <h4 className="event-card-section-title">
                    Booking Amount
                  </h4>

                  <div
                    className={`event-booking-current ${
                      enquiry.bookingAmount ? "" : "not-set"
                    }`}
                  >
                    {enquiry.bookingAmount
                      ? `₹${enquiry.bookingAmount}`
                      : "Amount not set"}
                  </div>

                  <div className="event-booking-form">
                    <input
                      type="number"
                      min="1"
                      step="1"
                      className="event-booking-input"
                      placeholder="Enter advance amount (₹)"
                      value={amountInputs[enquiry._id] ?? ""}
                      onChange={(e) =>
                        setAmountInputs((prev) => ({
                          ...prev,
                          [enquiry._id]: e.target.value,
                        }))
                      }
                      disabled={
                        updating === enquiry._id ||
                        enquiry.paymentStatus === "paid"
                      }
                    />

                    <button
                      className="event-booking-save"
                      onClick={() =>
                        handleBookingAmount(enquiry._id)
                      }
                      disabled={
                        updating === enquiry._id ||
                        enquiry.paymentStatus === "paid"
                      }
                    >
                      {updating === enquiry._id
                        ? "Saving..."
                        : "Save Amount"}
                    </button>
                  </div>

                  {enquiry.paymentStatus === "paid" && (
                    <p className="event-info-label">
                      Amount is locked after successful payment.
                    </p>
                  )}

                  <hr className="event-card-divider" />

                  {/* PAYMENT DETAILS */}
                  <h4 className="event-card-section-title">
                    Payment Details
                  </h4>

                  <div className="event-payment-details">

                    <div className="event-payment-row">
                      <span className="event-payment-label">
                        Payment Status
                      </span>

                      <span
                        className={`event-payment-status ${getPaymentClass(
                          enquiry.paymentStatus
                        )}`}
                      >
                        {enquiry.paymentStatus || "pending"}
                      </span>
                    </div>

                    <div className="event-payment-row">
                      <span className="event-payment-label">
                        Payment Method
                      </span>

                      <span className="event-payment-value">
                        {enquiry.paymentMethod === "pay_at_cafe"
                          ? "Pay at Cafe"
                          : enquiry.paymentMethod === "razorpay"
                            ? "Razorpay"
                            : "Not Selected"}
                      </span>
                    </div>

                    <div className="event-payment-row">
                      <span className="event-payment-label">
                        Transaction ID
                      </span>

                      <span className="event-payment-value">
                        {enquiry.razorpayPaymentId || "Not Paid"}
                      </span>
                    </div>

                    <div className="event-payment-row">
                      <span className="event-payment-label">
                        Payment Updated
                      </span>

                      <span className="event-payment-value">
                        {formatDate(enquiry.paymentUpdatedAt)}
                      </span>
                    </div>

                    {/* MARK AS PAID BUTTON */}
                    {enquiry.paymentMethod === "pay_at_cafe" &&
                      enquiry.paymentStatus !== "paid" && (
                        <button
                          type="button"
                          className="event-mark-paid-btn"
                          onClick={() =>
                            handleMarkAsPaid(enquiry._id)
                          }
                          disabled={updating === enquiry._id}
                        >
                          {updating === enquiry._id
                            ? "Updating..."
                            : "Mark as Paid"}
                        </button>
                      )}
                  </div>

                  <hr className="event-card-divider" />

                  {/* UPDATE ENQUIRY STATUS */}
                  <h4 className="event-card-section-title">
                    Update Enquiry Status
                  </h4>

                  <select
                    className="event-enquiry-status-select"
                    value={enquiry.status}
                    disabled={updating === enquiry._id}
                    onChange={(e) =>
                      handleStatusUpdate(
                        enquiry._id,
                        e.target.value
                      )
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="contacted">Contacted</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                {/* CARD FOOTER */}
                <div className="event-card-footer">
                  <div className="event-submitted-date">
                    Submitted: {formatDate(enquiry.createdAt)}
                  </div>

                  <button
                    className="event-enquiry-delete-btn"
                    onClick={() =>
                      handleDeleteEnquiry(enquiry._id)
                    }
                    disabled={updating === enquiry._id}
                  >
                    {updating === enquiry._id
                      ? "Please wait..."
                      : "Delete Enquiry"}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminEventEnquiries;
