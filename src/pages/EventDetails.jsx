
import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

import {
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaTicketAlt,
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaUsers,
} from "react-icons/fa";

import "./EventDetails.css";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function EventDetails() {
  const { eventId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    seats: 1,
    paymentMethod: "razorpay",
  });

  // FETCH EVENT
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_BASE}/public-events/${eventId}`
        );

        setEvent(response.data.event);
      } catch (err) {
        setError(
          err.response?.data?.message || "Event load nahi ho paya."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId]);

  const refreshEvent = async () => {
    try {
      const response = await axios.get(
        `${API_BASE}/public-events/${eventId}`
      );

      setEvent(response.data.event);
    } catch (err) {
      console.error("Event refresh failed:", err);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // UPDATE FORM
  const updateForm = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "seats" ? Number(value) : value,
    }));
  };

  // VERIFY RAZORPAY PAYMENT
  const verifyPayment = async (paymentResponse) => {
    try {
      const response = await axios.post(
        `${API_BASE}/event-seat-bookings/verify-payment`,
        paymentResponse,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        `Booking confirmed! Your Booking ID is ${response.data.booking.bookingId}`
      );

      setError("");

      setForm((previous) => ({
        ...previous,
        seats: 1,
      }));

      await refreshEvent();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Payment verification failed. Please contact the cafe."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  // CREATE BOOKING
  const handleBooking = async (e) => {
    e.preventDefault();

    // LOGIN COMPULSORY
    if (!token) {
      navigate("/login", {
        state: {
          from: `${location.pathname}${location.search}${location.hash}`,
        },
      });
      return;
    }

    setError("");
    setMessage("");

    if (!event.bookingOpen) {
      setError("Bookings are currently closed for this event.");
      return;
    }

    if (Number(event.availableSeats) < form.seats) {
      setError("Selected seats are not available.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim()
    ) {
      setError("Please fill all customer details.");
      return;
    }

    try {
      setBookingLoading(true);

      const response = await axios.post(
        `${API_BASE}/event-seat-bookings/create`,
        {
          eventId: event._id,
          seats: form.seats,
          customer: {
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
          },
          paymentMethod: form.paymentMethod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // FREE EVENT OR PAY AT CAFE
      if (
        response.data.booking.paymentMethod === "free" ||
        response.data.booking.paymentMethod === "pay_at_cafe"
      ) {
        setMessage(
          `${response.data.message}. Booking ID: ${response.data.booking.bookingId}`
        );

        setError("");

        setForm((previous) => ({
          ...previous,
          seats: 1,
        }));

        await refreshEvent();

        setBookingLoading(false);
        return;
      }

      // RAZORPAY CHECKOUT
      const loaded = await loadRazorpay();

      if (!loaded) {
        setError("Razorpay checkout load nahi ho paya.");
        setBookingLoading(false);
        return;
      }

      const options = {
        key: response.data.key,
        amount: response.data.order.amount,
        currency: response.data.order.currency,
        name: "Coffee Shop",
        description: event.title,
        order_id: response.data.order.id,

        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone,
        },

        theme: {
          color: "#3F181C",
        },

        handler: async (paymentResponse) => {
          await verifyPayment(paymentResponse);
        },

        modal: {
          ondismiss: () => {
            setBookingLoading(false);
            setError(
              "Payment window closed. Your reservation will expire if payment is not completed within 10 minutes."
            );
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (failureResponse) => {
        setBookingLoading(false);

        setError(
          failureResponse.error?.description ||
            "Payment failed. Please try again."
        );
      });

      razorpay.open();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Booking create nahi ho payi."
      );

      setBookingLoading(false);
    }
  };

  // LOADING
  if (loading) {
    return (
      <section className="event-not-found">
        <h2>Loading Event...</h2>
      </section>
    );
  }

  // EVENT NOT FOUND
  if (error && !event) {
    return (
      <section className="event-not-found">
        <h2>Event Not Found</h2>
        <p>{error}</p>

        <Link to="/events">
          <FaArrowLeft /> Back to Events
        </Link>
      </section>
    );
  }

  if (!event) return null;

  const totalAmount = Number(event.price || 0) * form.seats;

  return (
    <section className="event-details-page">

      {/* BREADCRUMB */}
      <div className="event-details-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/events">Events</Link>
        <span>/</span>
        <span>{event.title}</span>
      </div>

      {/* EVENT HERO */}
      <div className="event-details-hero">

        <div className="event-details-image">
          <img
            src={
              event.image ||
              "https://placehold.co/1200x700?text=Event"
            }
            alt={event.title}
          />

          <span className="event-details-category">
            {event.category}
          </span>
        </div>

        <div className="event-details-intro">

          <span className="event-details-eyebrow">
            EXPERIENCE SOMETHING SPECIAL
          </span>

          <h1>{event.title}</h1>

          <p>{event.description}</p>

          <div className="event-details-meta">

            <div>
              <FaCalendarAlt />
              <span>{formatDate(event.eventDate)}</span>
            </div>

            <div>
              <FaClock />
              <span>
                {event.startTime}
                {event.endTime ? ` - ${event.endTime}` : ""}
              </span>
            </div>

            <div>
              <FaMapMarkerAlt />
              <span>{event.venue}</span>
            </div>

            <div>
              <FaUsers />
              <span>{event.availableSeats} seats available</span>
            </div>

          </div>

          <div className="event-details-price">

            <div>
              <span>EVENT PRICE</span>

              <h2>
                {Number(event.price) === 0
                  ? "Free Entry"
                  : `₹${event.price} / Person`}
              </h2>
            </div>

            <a
              href="#event-seat-booking"
              className="event-booking-btn"
            >
              BOOK YOUR SEAT <FaArrowRight />
            </a>

          </div>
        </div>

      </div>

      {/* ABOUT EVENT */}
      <div className="event-details-content">

        <div className="event-about">

          <span className="event-details-eyebrow">
            ABOUT THE EXPERIENCE
          </span>

          <h2>
            Make Every Moment <em>Special.</em>
          </h2>

          <p>{event.description}</p>

          <div className="event-includes">

            <h3>What's Included</h3>

            {event.includes?.length > 0 ? (
              event.includes.map((item, index) => (
                <div key={index}>
                  <FaCheckCircle />
                  <span>{item}</span>
                </div>
              ))
            ) : (
              <p>Event details will be updated soon.</p>
            )}

          </div>
        </div>

        {/* SEAT BOOKING CARD */}
        <aside
          className="event-booking-card"
          id="event-seat-booking"
        >

          <div className="event-booking-icon">
            <FaTicketAlt />
          </div>

          <span>YOUR NEXT EXPERIENCE</span>

          <h3>Reserve Your Seats</h3>

          {/* EVENT INFORMATION */}
          <div className="event-booking-info">

            <p>
              <FaCalendarAlt />
              {formatDate(event.eventDate)}
            </p>

            <p>
              <FaClock />
              {event.startTime}
            </p>

            <p>
              <FaMapMarkerAlt />
              {event.venue}
            </p>

            <p>
              <FaTicketAlt />
              ₹{event.price} per person
            </p>

          </div>

          {/* SUCCESS MESSAGE */}
          {message && (
            <div className="event-booking-message success">
              {message}
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div className="event-booking-message error">
              {error}
            </div>
          )}

          {!event.bookingOpen || event.availableSeats <= 0 ? (

            <p className="event-booking-message error">
              {event.availableSeats <= 0
                ? "All seats are booked."
                : "Booking is currently closed."}
            </p>

          ) : (

            /* BOOKING FORM */
            <form
              onSubmit={handleBooking}
              className="event-seat-form"
            >

              <div className="booking-form-grid">

                {/* NAME */}
                <div className="booking-field">
                  <label htmlFor="booking-name">
                    Full Name
                  </label>

                  <input
                    id="booking-name"
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={updateForm}
                    required
                  />
                </div>

                {/* EMAIL */}
                <div className="booking-field">
                  <label htmlFor="booking-email">
                    Email Address
                  </label>

                  <input
                    id="booking-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={updateForm}
                    required
                  />
                </div>

                {/* PHONE */}
                <div className="booking-field">
                  <label htmlFor="booking-phone">
                    Phone Number
                  </label>

                  <input
                    id="booking-phone"
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone"
                    value={form.phone}
                    onChange={updateForm}
                    required
                  />
                </div>

                {/* SEATS */}
                <div className="booking-field">
                  <label htmlFor="booking-seats">
                    Number of Seats
                  </label>

                  <select
                    id="booking-seats"
                    name="seats"
                    value={form.seats}
                    onChange={updateForm}
                  >
                    {Array.from(
                      {
                        length: Math.min(
                          10,
                          Number(event.availableSeats)
                        ),
                      },
                      (_, index) => index + 1
                    ).map((number) => (
                      <option key={number} value={number}>
                        {number} {number === 1 ? "Seat" : "Seats"}
                      </option>
                    ))}
                  </select>
                </div>

                {/* TOTAL AMOUNT */}
                <div className="event-booking-total">
                  <span>Total Amount</span>
                  <strong>₹{totalAmount}</strong>
                </div>

                {/* PAYMENT METHOD */}
                {Number(event.price) > 0 && (
                  <div className="booking-field">
                    <label htmlFor="booking-payment">
                      Payment Method
                    </label>

                    <select
                      id="booking-payment"
                      name="paymentMethod"
                      value={form.paymentMethod}
                      onChange={updateForm}
                    >
                      <option value="razorpay">
                        Pay Online (Razorpay)
                      </option>

                      <option value="pay_at_cafe">
                        Pay at Cafe
                      </option>
                    </select>
                  </div>
                )}

              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="event-booking-btn"
                disabled={bookingLoading}
              >
                {bookingLoading
                  ? "Processing..."
                  : Number(event.price) === 0
                  ? "CONFIRM FREE BOOKING"
                  : "BOOK NOW"}

                <FaArrowRight />
              </button>

              <small>
                {form.paymentMethod === "pay_at_cafe"
                  ? "Reserve your seats now and pay at the cafe."
                  : "Secure payment powered by Razorpay."}
              </small>

            </form>

          )}

        </aside>

      </div>

      {/* BACK TO EVENTS */}
      <div className="related-events">
        <Link to="/events" className="back-events-link">
          <FaArrowLeft /> EXPLORE ALL EVENTS
        </Link>
      </div>

    </section>
  );
}

export default EventDetails;
