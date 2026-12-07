
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./EventPayment.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function EventPayment() {
  const { token } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchEventDetails();
  }, [token]);

  // GET EVENT DETAILS
  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/event-payments/${encodeURIComponent(token)}}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load event details");
      }

      setEvent(data.event);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // LOAD RAZORPAY SDK
  const loadRazorpayScript = () => {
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

  // RAZORPAY PAYMENT
  const handleRazorpayPayment = async () => {
    if (!event?.bookingAmount || paying) return;

    try {
      setPaying(true);
      setError("");
      setMessage("");

      const loaded = await loadRazorpayScript();

      if (!loaded) {
        throw new Error("Razorpay SDK could not be loaded");
      }

      const orderResponse = await fetch(
        `${API_URL}/event-payments/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok || !orderData.success) {
        throw new Error(orderData.message || "Unable to create order");
      }

      const options = {
        key: orderData.key,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "Coffee House",
        description: "Event Booking Advance",
        order_id: orderData.order.id,

        prefill: {
          name: orderData.customer.name,
          email: orderData.customer.email,
          contact: orderData.customer.phone,
        },

        theme: {
          color: "#EA8D15",
        },

        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch(
              `${API_URL}/event-payments/verify-payment`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(paymentResponse),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(
                verifyData.message || "Payment verification failed"
              );
            }

            setMessage("Payment successfully verified!");
            await fetchEventDetails();
          } catch (err) {
            setError(
              err.message || "Payment verification failed"
            );
          } finally {
            setPaying(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPaying(false);
            setMessage("Payment window closed. You can try again.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setPaying(false);
        setError(
          response.error?.description ||
            "Payment failed. Please try again."
        );
      });

      razorpay.open();
    } catch (err) {
      setError(err.message || "Unable to start payment");
      setPaying(false);
    }
  };

  // PAY AT CAFE
  const handlePayAtCafe = async () => {
    if (!event?.bookingAmount || paying) return;

    try {
      setPaying(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/event-payments/pay-at-cafe`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to select Pay at Cafe"
        );
      }

      setMessage(
        "Pay at Cafe selected successfully! Please pay your advance at the cafe."
      );

      await fetchEventDetails();
    } catch (err) {
      setError(err.message || "Unable to select Pay at Cafe");
    } finally {
      setPaying(false);
    }
  };

  // FORMAT AMOUNT
  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  if (loading) {
    return (
      <div className="event-payment-page">
        <div className="event-payment-card payment-loading">
          <div className="payment-loader"></div>
          <p>Loading your event details...</p>
        </div>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="event-payment-page">
        <div className="event-payment-card payment-loading">
          <div className="payment-icon error-icon">!</div>
          <h2>Payment Link Unavailable</h2>
          <p>{error}</p>

          <button
            onClick={fetchEventDetails}
            className="payment-button"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const isPaid = event.paymentStatus === "paid";
  const isCafeSelected = event.paymentMethod === "pay_at_cafe";
  const amountNotSet =
    !event.bookingAmount || event.bookingAmount <= 0;

  return (
    <div className="event-payment-page">
      <div className="event-payment-container">

        <div className="payment-heading">
          <span className="payment-eyebrow">
            COFFEE HOUSE EVENTS
          </span>

          <h1>Complete Your Event Booking</h1>

          <p>
            Review your event details and complete your booking advance.
          </p>
        </div>

        <div className="event-payment-card">

          <div className="payment-card-header">
            <div>
              <span className="payment-label">
                EVENT BOOKING
              </span>

              <h2>{event.eventType}</h2>
            </div>

            <span
              className={`payment-status ${
                isPaid ? "status-paid" : "status-pending"
              }`}
            >
              {isPaid
                ? "Paid"
                : isCafeSelected
                  ? "Pay at Cafe Selected"
                  : "Payment Pending"}
            </span>
          </div>

          {/* EVENT DETAILS */}
          <div className="event-details">

            <div className="event-detail">
              <span>Customer Name</span>
              <strong>{event.name}</strong>
            </div>

            <div className="event-detail">
              <span>Event Date</span>
              <strong>
                {new Date(event.eventDate).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )}
              </strong>
            </div>

            <div className="event-detail">
              <span>Event Time</span>
              <strong>{event.eventTime}</strong>
            </div>

            <div className="event-detail">
              <span>Number of Guests</span>
              <strong>{event.guests}</strong>
            </div>

          </div>

          {/* BOOKING AMOUNT */}
          <div className="payment-amount-section">
            <span>Booking Advance Amount</span>

            <h2>
              {event.bookingAmount
                ? formatAmount(event.bookingAmount)
                : "Not Set Yet"}
            </h2>

            {amountNotSet && (
              <p className="payment-note">
                The cafe admin has not set your booking amount yet.
                Please check again later.
              </p>
            )}
          </div>

          {/* SUCCESS MESSAGE */}
          {message && (
            <div className="payment-success-message">
              {message}
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div className="payment-error-message">
              {error}
            </div>
          )}

          {/* PAYMENT SECTION */}
          {isPaid ? (
            <div className="payment-completed">
              <div className="payment-icon success-icon">
                ✓
              </div>

              <h3>Payment Completed!</h3>

              <p>
                Your booking advance has been received successfully.
              </p>
            </div>
          ) : (
            <div className="payment-actions">

              <button
                type="button"
                className="payment-button"
                onClick={handleRazorpayPayment}
                disabled={paying || amountNotSet}
              >
                {paying
                  ? "Processing..."
                  : `Pay ${
                      event.bookingAmount
                        ? formatAmount(event.bookingAmount)
                        : "Now"
                    } Online`}
              </button>

              <button
                type="button"
                className="payment-cafe-button"
                onClick={handlePayAtCafe}
                disabled={paying || amountNotSet || isCafeSelected}
              >
                {isCafeSelected
                  ? "Pay at Cafe Selected"
                  : "Pay at Cafe"}
              </button>

              <p className="payment-secure-note">
                Online payment supports UPI, cards and net banking.
                You can also pay your advance directly at the cafe.
              </p>

              {isCafeSelected && (
                <p className="payment-note">
                  You have selected Pay at Cafe. Your payment is still
                  pending. Please pay at the cafe counter.
                </p>
              )}

            </div>
          )}

          <div className="payment-footer">
            <span>Secure Event Payment</span>
            <span>Thank you for choosing Coffee House</span>
          </div>

        </div>
      </div>
    </div>
  );
}

export default EventPayment;
