
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import {
  FaEnvelope,
  FaUser,
  FaCalendarAlt,
  FaSyncAlt,
  FaTrash,
  FaEnvelopeOpen,
  FaCheckCircle,
  FaClock,
} from "react-icons/fa";
import "./AdminContactEnquiries.css";

const API_URL = `${
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "")
}/contact`;
const AdminContactEnquiries = () => {
  const { token } = useAuth();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState("");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // FETCH ALL CONTACT ENQUIRIES
  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, authConfig);

      setEnquiries(response.data.enquiries || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Contact enquiries load nahi ho payi."
      );
    } finally {
      setLoading(false);
    }
  };

  // UPDATE ENQUIRY STATUS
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

      setMessage("Enquiry status updated successfully!");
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

  // DELETE CONTACT ENQUIRY
  const handleDeleteEnquiry = async (enquiryId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this contact enquiry?"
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

      setMessage("Contact enquiry deleted successfully!");
      await fetchEnquiries();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Contact enquiry delete nahi ho payi."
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

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const newCount = enquiries.filter(
    (item) => item.status === "new"
  ).length;

  const readCount = enquiries.filter(
    (item) => item.status === "read"
  ).length;

  return (
    <div className="admin-contact-enquiries">
      <div className="contact-enquiries-container">

        {/* HEADER */}
        <div className="contact-enquiries-header">
          <div>
            <h1>Contact Enquiries</h1>
            <p>
              Manage messages received from your coffee shop customers.
            </p>
          </div>

          <button
            className="contact-enquiry-refresh"
            onClick={fetchEnquiries}
            disabled={loading}
          >
            <FaSyncAlt />
            {loading ? "Loading..." : "Refresh Enquiries"}
          </button>
        </div>

        {/* STATISTICS */}
        <div className="contact-enquiry-stats">
          <div className="contact-stat-card">
            <FaEnvelope />
            <div>
              <span>Total Enquiries</span>
              <h3>{enquiries.length}</h3>
            </div>
          </div>

          <div className="contact-stat-card">
            <FaClock />
            <div>
              <span>New Enquiries</span>
              <h3>{newCount}</h3>
            </div>
          </div>

          <div className="contact-stat-card">
            <FaCheckCircle />
            <div>
              <span>Read Enquiries</span>
              <h3>{readCount}</h3>
            </div>
          </div>
        </div>

        {/* SUCCESS MESSAGE */}
        {message && (
          <div className="contact-enquiry-alert contact-alert-success">
            {message}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="contact-enquiry-alert">
            {error}
          </div>
        )}

        {/* ENQUIRY CARDS */}
        <div className="contact-enquiries-grid">
          {loading ? (
            <div className="contact-enquiry-empty">
              Loading contact enquiries...
            </div>
          ) : enquiries.length === 0 ? (
            <div className="contact-enquiry-empty">
              <FaEnvelopeOpen className="contact-empty-icon" />
              <h3>No Contact Enquiries Found</h3>
              <p>New customer messages will appear here.</p>
            </div>
          ) : (
            enquiries.map((enquiry) => (
              <div
                className="contact-enquiry-card"
                key={enquiry._id}
              >
                {/* CARD HEADER */}
                <div className="contact-card-header">
                  <div className="contact-card-customer">
                    <div className="contact-customer-icon">
                      <FaUser />
                    </div>

                    <div>
                      <h3>{enquiry.name}</h3>
                      <p>{enquiry.email}</p>
                    </div>
                  </div>

                  <span
                    className={`contact-status-badge ${
                      enquiry.status === "read" ? "read" : "new"
                    }`}
                  >
                    {enquiry.status === "read" ? (
                      <FaCheckCircle />
                    ) : (
                      <FaClock />
                    )}
                    {enquiry.status || "new"}
                  </span>
                </div>

                {/* CARD BODY */}
                <div className="contact-card-body">
                  <span className="contact-info-label">
                    Subject
                  </span>

                  <h4 className="contact-enquiry-subject">
                    {enquiry.subject}
                  </h4>

                  <hr className="contact-card-divider" />

                  <h4 className="contact-card-section-title">
                    Customer Message
                  </h4>

                  <div className="contact-message-box">
                    {enquiry.message}
                  </div>

                  <hr className="contact-card-divider" />

                  {/* STATUS */}
                  <h4 className="contact-card-section-title">
                    Update Enquiry Status
                  </h4>

                  <select
                    className="contact-status-select"
                    value={enquiry.status || "new"}
                    disabled={updating === enquiry._id}
                    onChange={(e) =>
                      handleStatusUpdate(
                        enquiry._id,
                        e.target.value
                      )
                    }
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                  </select>
                </div>

                {/* CARD FOOTER */}
                <div className="contact-card-footer">
                  <div className="contact-submitted-date">
                    <FaCalendarAlt />
                    <span>
                      {formatDate(enquiry.createdAt)}
                    </span>
                  </div>

                  <button
                    className="contact-delete-btn"
                    onClick={() =>
                      handleDeleteEnquiry(enquiry._id)
                    }
                    disabled={updating === enquiry._id}
                  >
                    <FaTrash />
                    {updating === enquiry._id
                      ? "Please wait..."
                      : "Delete"}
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

export default AdminContactEnquiries;
